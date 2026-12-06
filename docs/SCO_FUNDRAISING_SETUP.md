# SCO fundraising foundation — activation runbook

This branch introduces a bilingual email-preference form, an opt-in endpoint, a staff-only dashboard and campaign draft workspace. **No live email, payment, database or sender-domain configuration is included.** Defaults are intentionally fail-closed. The existing mobile-money instructions are unchanged.

## Database and staff

1. Create a dedicated SCO Supabase project in an approved organization/region within the agreed plan. Do not use Boss Baby or other projects.
2. Apply docs/sco-backend.sql using the new project's SQL Editor after review. Verify RLS, table grants and function grants using advisors and direct anon/authenticated access tests.
3. Disable open self-registration; create approved staff Auth users and confirm their addresses. Insert their verified user UUIDs into sco_staff. Require MFA and review session duration before production rollout; this initial password sign-in preview does not enforce MFA.
4. Set the server-only Vercel environment variables for the correct environment, never commit credentials:
   - SCO_SUPABASE_URL
   - SCO_SUPABASE_ANON_KEY (legacy anon key)
   - SCO_SUPABASE_SERVICE_ROLE_KEY (legacy service role, server only)
   - SCO_RATE_LIMIT_SECRET (random high-entropy secret)
   - SCO_PUBLIC_ORIGIN (https://somalicharity1.org)
   - SCO_PREVIEW_ORIGIN (optional explicit preview origin)
   - SCO_STAFF_ENABLED=true only after provisioning.
5. Test /staff as unauthorized user, authorized user, expired token, and revoked staff member. The staff UI holds the access token only in memory. Staff membership is checked by the backend on every operation. No public staff navigation; X-Robots-Tag noindex. Login and subscriber requests share no data between environments.

## Brevo
Create a dedicated SCO Brevo workspace. Authenticate the sending domain using the exact DNS records supplied by Brevo; never guess DNS values or alter existing Vercel records. Decide the real sender mailbox and confirm ownership. Create eight separate lists (English and Somali × monthly, sponsorship, emergency, impact), and two localized double-opt-in templates with the required DOI link. Configure:
- SCO_BREVO_API_KEY (server-only)
- SCO_BREVO_LISTS_JSON = {"en":{"monthly":1,"sponsorship":2,"emergency":3,"impact":4},"so":{"monthly":5,"sponsorship":6,"emergency":7,"impact":8}} (example IDs only; replace with real IDs)
- SCO_BREVO_TEMPLATES_JSON = {"en":1,"so":2} (example IDs only)
- SCO_EMAIL_ENABLED=true only after successful test consent/unsubscribe and domain authentication.
Brevo owns confirmed subscriptions. No donor card or email data is stored in the frontend. A public POST sends a double-opt-in request only for selected audiences, with database rate limits. The confirmation response is intentionally generic; verify actual delivery and confirmed list membership in Brevo. Existing subscriptions/preferences can be managed through Brevo's preference/unsubscribe process; repeat opt-ins do not automatically remove other lists.

Create monthly reminder automation in Brevo using confirmed monthly lists (separate language templates), first day of each month, respecting suppression/unsubscribe. Create draft sponsorship and emergency campaigns in the staff workspace; no send button or automatic campaign sends in this version. Review recipient segments and actual copy before activating campaigns. Verify sender domain, bounce handling, opt-out, plan quota and data policy. Production privacy notice and preference-centre link must be approved before enabling.

## Card payments
Visa/Mastercard are informational only until a provider approves SCO as a merchant. Get documented fees, supported currencies, settlement destination, recurring billing rules and test credentials from Premier Bank or another approved provider. Implement hosted checkout, server-created immutable order amount/currency, verified signed webhook and idempotent provider reference; reconcile before issuing receipts. Never accept card details directly or trust a client redirect as proof of payment. No checkout endpoint or fake payment success is included. Monthly emails are not recurring charges.

## Release
Review the preview, run all automated tests and test the actual Vercel API with a dedicated sandbox database and email account before production. Verify the public source/history for existing sensitive records; this change does not remove previously committed data. No DNS, mailbox creation, paid plan change or production deployment is authorized by this implementation.
