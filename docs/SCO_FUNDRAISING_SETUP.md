# SCO fundraising and administration

## Integration tracker

| Area | Status |
| --- | --- |
| Scope | SCO project and `design/sco-professional-public-ui` only. Production release requires separate approval. |
| Turso | Separate free databases `sco-preview` and `sco-production` created in Virginia. Versioned migrations pass on local libSQL. Cloud migration and connectivity checks require environment-specific tokens. |
| Staff | Better Auth with database-backed sessions, staff roles, account recovery and revocation. No public staff registration. The first owner must be provisioned against a verified SCO mailbox. |
| Brevo | Existing account inspected. Domain records identified. Domain authentication, sender verification, audiences, webhooks and provider testing await setup. |
| Recurring email | Daily batches, seven opt-in topics in two languages, approved campaign drafts, and sponsorship reminders implemented. Preview recipients are allowlisted. |
| Finance | Donor records, manual payment confirmation, finance reports and verified receipt queue implemented. A hosted-card reconciliation boundary is ready for a merchant adapter. |
| Content | Staff can publish bilingual news and project updates, associate existing website media and edit approved homepage, impact and geographic descriptions. The existing map locations, statistical figures, public articles and payment instructions remain source-controlled. |
| Verification | Production build and 53 tests pass. Chromium at 390, 768 and 1440px passed, including sign-in, draft storage, sign-out, confirmation and unsubscribe on local libSQL with simulated Brevo. |
| Costs | No paid services were purchased. The existing domain and Vercel plan are outside the new integration cost. |

## Local development

1. Install with `pnpm install --frozen-lockfile`.
2. Configure `.env.local` from `.env.example`, including a long random `SCO_AUTH_SECRET`. Local databases use the `file:` scheme. Vercel environments require a Turso URL and a token.
3. Run `pnpm db:migrate` and `pnpm check`. To provision the first owner, supply `SCO_OWNER_EMAIL` and `SCO_OWNER_NAME` through the existing environment, then run `pnpm db:migrate --owner`. The password is generated and discarded. The owner requests a password reset through `/staff` after recovery email is configured.
4. Vite alone serves the frontend. Use Vercel's development runtime or an API test server when exercising `/api/sco` and `/api/auth`.
5. Unit and integration tests use local SQLite, generated host-only session cookies, synthetic records and a fake Brevo response. They do not send real mail.

The migrations are additive and tracked by checksum. Run them once per environment and use the same deployed schema with the correct environment marker. Better Auth owns user, account, session, verification and rate-limit tables. SCO tables hold staff roles and audit entries, donors, donations, transaction evidence, monthly commitments, sponsorship contracts and payments, subscriptions and consent, campaigns, templates, delivery state, suppression, projects, news, media, reports, settings and gateway reconciliation. Staff and donor records remain restricted to the appropriate role. A Turso-managed recovery point or encrypted offline export should be tested before production data is collected.

## Vercel environments

Use separate Turso database tokens and Better Auth secrets. Scope preview secrets to this review branch when possible. Set `SCO_APP_ENV` to the Vercel environment name and set `SCO_PUBLIC_ORIGIN` to the canonical HTTPS origin used for staff sign-in and email links. The database marker is checked before staff, subscription or write operations. Production uses `https://somalicharity1.org` after separate authorization.

Store provider keys, database tokens, the auth secret, the webhook credential and `CRON_SECRET` as sensitive server variables. Never paste them into the repository, a GitHub comment or a deployment report. All production email switches should remain off until validation and approval. Preview needs a specific `SCO_TEST_EMAILS` allowlist and its own audience lists. Use a permanently accessible preview origin for opt-in and webhook testing, or test protected routes with the existing authorized Vercel session. Do not add a protection bypass to transactional emails.

## Brevo and DNS

- Keep Hostinger as DNS provider. Add the exact Brevo domain verification TXT and two DKIM CNAMEs. Update the existing DMARC TXT record with the Brevo aggregate-reporting address after approval. Retain the existing Vercel apex and `www` records, the active SPF record and Hostinger Reach DKIM selectors.
- Verify an organizational sender under the authenticated domain. Confirm separately that the Reply-To address receives mail. Domain authentication signs outbound email. Hostinger mailbox entitlement and existing organizational inbox still need verification. If eligible, free forwarding such as ImprovMX can receive replies via Hostinger DNS without a nameserver migration, subject to an MX-record review.
- For each environment create seven lists per language. Map the numeric IDs in `SCO_BREVO_LISTS_JSON` as `{"en":{"monthly":1,"sponsorship":2,"emergency":3,"impact":4,"ramadan":5,"eid":6,"news":7},"so":{"monthly":8,"sponsorship":9,"emergency":10,"impact":11,"ramadan":12,"eid":13,"news":14}}`. These numbers illustrate the structure. Use the actual lists and separate preview IDs.
- Register a commercial-free transactional delivery webhook at `/api/sco?action=brevo` with the configured authentication header `X-SCO-Webhook`. Send supported delivery, hard and soft bounce, spam, unsubscribe, and blocked events. Events are accepted for matching SCO messages, deduplicated, and applied to the correct database. Keep bulk campaign sends inside the SCO queue so the app's consent and quota checks remain effective.
- Test with an approved address. Verify the confirmation in the inbox, confirm, observe contact list synchronization, change language and topics, then unsubscribe. Use a deliberately signed simulated event or an authorized sandbox bounce to verify failure handling. Record sanitized message status and the scope of verification.

[Brevo free limits](https://help.brevo.com/hc/en-us/articles/208580669-FAQs-What-are-the-limits-of-the-Free-plan) · [Brevo DNS setup](https://help.brevo.com/hc/en-us/articles/12163873383186-Authenticate-your-domain-with-Brevo-Brevo-code-DKIM-DMARC) · [Brevo contact lists](https://developers.brevo.com/docs/synchronise-contact-lists) · [Brevo webhook authentication](https://developers.brevo.com/docs/secured-webhooks) · [Hostinger mailboxes](https://www.hostinger.com/support/1583217-how-to-create-and-manage-mailboxes-for-hostinger-email/)

## Email operations

The application allocates at most 280 outbound messages per UTC day to production and ten to the isolated preview, leaving ten free-plan sends for dashboard and operational variance. Production reserves its last 40 slots for transactions. Preview reserves five. Manual Brevo sends and additional integrations also draw on the same account quota. Check remaining provider quota before allowing substantial batches.

Vercel Hobby runs one daily production schedule between 06:00 and 06:59 Mogadishu time. Monthly sadaqah is first due on the first day, with a two-day catch-up window. Sponsorship reminders follow the agreed day, adjusted to the last day in shorter months. Confirmations and verified receipts attempt immediate delivery. Pending work carries forward across batches. Ambiguous provider outcomes are held for reconciliation before any resend.

The portal distinguishes the queue state from a webhook-confirmed delivery. Campaigns begin as drafts and require administrator or owner approval. Marketing uses confirmed, language-specific consent and a preference and unsubscribe link. Confirmation and management tokens are appended as URL fragments to avoid routine server URL logging. One-click unsubscribe uses a dedicated POST action.

[Vercel cron precision](https://vercel.com/i/event-driven-architecture) · [Better Auth sessions](https://better-auth.com/docs/concepts/session-management)

## Finance and international card support

The payment recipients shown on the public site are maintained in the existing site configuration. A finance user records a donation as pending and verifies its amount, currency and reference against the actual payment record. The database rejects a repeated method and reference. A donor with an email can receive a receipt after verification. The finance report groups by currency and method instead of combining unconverted currencies. No card details or financial PINs are stored or requested.

| Provider | Evidence and open items |
| --- | --- |
| Premier Bank | Mastercard has publicly confirmed the Premier Bank gateway partnership in Somalia. Confirm current Visa support, charity eligibility, settlement currencies, rates, signatures, reconciliation exports and hosted checkout during merchant onboarding. |
| Sifalo Pay | Developer documentation describes hosted checkout and transaction verification. Request current merchant eligibility, fees, currencies, Visa/Mastercard processing, webhook signing specifications and sandbox credentials before choosing. |

A provider adapter will verify the exact raw webhook signature and reconcile the payment against the vendor's API, then pass verified values to the checkout reconciliation function. The function requires a matching pending order, amount and currency, with database deduplication. No public card endpoint or merchant enrollment is active. Merchant approval and verified credentials are separate prerequisites.

[Premier Bank gateway](https://www.premierbank.so/service/premier-payment-gateway-services-2/) · [Mastercard partnership announcement](https://mastercardcontentexchange.com/news/eemea/en/newsroom/press-releases/en/2024/july-1/mastercard-and-premier-bank-collaborate-to-expand-digital-payment-capabilities-for-somali-businesses/) · [Sifalo Pay developer documentation](https://developer.sifalopay.com/docs/getting-started)
