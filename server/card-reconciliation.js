import { randomUUID } from 'node:crypto';
import { audit, one, sql, write } from './fundraising-db.js';

// Gateway adapters must validate the vendor's signature over the exact raw
// request body and independently verify settlement with that vendor first.
export async function reconcileCheckout(db, verified) {
  const { provider, eventId, order, currency, amountMinor, transactionId } = verified;
  if (![provider, eventId, order, transactionId].every(value => typeof value === 'string' && value.length > 0 && value.length <= 160) ||
      !Number.isSafeInteger(amountMinor) || amountMinor <= 0) return 'invalid';
  return write(db, async tx => {
    const checkout = await one(tx, sql(
      'SELECT c.*,d.status AS donation_status,d.currency AS donation_currency,d.amount_minor AS donation_amount FROM hosted_checkout c JOIN donations d ON d.id=c.donation_id WHERE c.provider=? AND c.provider_order=?', provider, order,
    ));
    if (!checkout || checkout.currency !== currency || checkout.amount_minor !== amountMinor || checkout.donation_currency !== currency ||
        checkout.donation_amount !== amountMinor || checkout.donation_status !== 'pending' || checkout.status !== 'pending') return 'unmatched';

    const event = await tx.execute(sql('INSERT INTO gateway_events VALUES (?,?,?) ON CONFLICT(provider,event_id) DO NOTHING', provider, eventId, Date.now()));
    if (!event.rowsAffected) return 'duplicate';
    const payment = await tx.execute(sql(
      "INSERT INTO payment_transactions VALUES (?,?,'card',?,?,?,?) ON CONFLICT(method,external_reference) DO NOTHING",
      randomUUID(), checkout.donation_id, provider + ':' + transactionId, amountMinor, currency, Date.now(),
    ));
    if (!payment.rowsAffected) return 'duplicate';
    await tx.execute(sql("UPDATE hosted_checkout SET status='verified' WHERE id=?", checkout.id));
    await tx.execute(sql("UPDATE donations SET status='verified',verified_at=? WHERE id=?", Date.now(), checkout.donation_id));
    await audit(tx, null, 'verified-settlement', 'donation', checkout.donation_id, { provider });
    return 'verified';
  });
}
