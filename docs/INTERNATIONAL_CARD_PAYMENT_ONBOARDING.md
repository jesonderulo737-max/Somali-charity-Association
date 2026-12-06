# International card donations — onboarding and release checklist

Status: provider research only; no live payments or credentials have been configured.
Do not activate Mastercard/Visa until the legal SCO merchant entity and payout account are verified.

## Shortlist
- Premier Bank Somalia — https://www.premierbank.so/mastercard-and-premier-bank-collaborate-to-expand-digital-payment-capabilities-for-somali-businesses/ (official announcement of Mastercard Payment Gateway Services for Somali merchants).
- Sifalo Pay — https://sifalopay.com/ and https://developer.sifalopay.com/docs/getting-started (advertised hosted checkout, cards and Somali wallets).
- Sifalo webhook docs — https://developer.sifalopay.com/docs/webhooks.
Both providers require confirmation that charitable donations are permitted and that SCO can be onboarded. Do not assume free software means zero payment fees.

## Merchant application questions
1. Can a registered Somali charity accept donations from international cards?
2. Which legal documents, registration certificate, authorized signatory and organizational bank account are required?
3. What are setup, monthly, transaction, chargeback, refund and settlement fees? Minimum and maximum amounts?
4. Can USD donations settle in USD? Settlement timing, reserves and supported card countries?
5. Is hosted checkout available, with test credentials and 3-D Secure?
6. How are webhooks authenticated, replayed and retried? Is a separate transaction verification API available?
7. Are donor-authorized recurring charges available? Cancellation, tokenization and retry rules?
8. How are chargebacks, sanctions screening and fraud reviewed?
9. What is the process for issuing or obtaining verified receipts and reconciliation exports?

## Integration boundaries
Codex owns the current Turso/Brevo backend branch. This public-site branch does not create a second ledger or payment implementation.
When a provider approves SCO, integrate one hosted checkout through the existing ledger.
Use an immutable server-side order reference, amount in minor units, currency and donation cause. Keep secrets server-side. Never request PINs, raw card numbers or CVVs. Validate the merchant, amount, currency, order and provider status independently before confirming payment; do not trust a success redirect. Deduplicate provider events and protect against replay. Store payment references and audit transitions; do not issue duplicate receipts. Test cancellation, failure, expiry, incorrect amount, replay, duplicate success, refunds and reconciliation in sandbox. Keep manual mobile money unchanged. Do not alter any recipient without explicit approval.
