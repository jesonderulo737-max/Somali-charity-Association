const field = (key, label, type = 'text', options, optional = false) => ({ key, label, type, options, optional });
const pick = (key, label, options) => field(key, label, 'select', options);
const ref = (key, label, resource, optional = false) => field(key, label, 'reference', resource, optional);
const amount = field('amount_minor', 'Amount', 'amount');
const language = pick('language', 'Language', ['en', 'so']);
const currency = pick('currency', 'Currency', ['USD', 'KES', 'SOS']);
const active = pick('status', 'Status', ['active', 'paused', 'ended']);
const day = field('day_of_month', 'Day of the month', 'number');
const role = pick('role', 'Role', ['administrator', 'finance', 'content_manager', 'viewer']);
const publication = [
  field('slug', 'URL slug'), field('title_en', 'English title'), field('title_so', 'Somali title'),
  field('body_en', 'English text', 'textarea'), field('body_so', 'Somali text', 'textarea'),
  pick('status', 'Status', ['draft', 'published', 'archived']),
];

export const labels = {
  subscribers: 'Subscribers', consent_events: 'Consent history', campaigns: 'Campaigns', email_template_overrides: 'Email templates',
  email_jobs: 'Delivery queue', email_events: 'Delivery events', email_suppression: 'Unsubscribes and failures',
  donors: 'Donors', donations: 'Donations', payment_transactions: 'Payment transactions', giving_commitments: 'Monthly giving commitments',
  financial_reports: 'Financial reports', sponsorship_packages: 'Sponsorship packages', sponsorships: 'Sponsors',
  sponsorship_payments: 'Sponsorship payments', projects: 'Projects', news_articles: 'News articles', media: 'Photos and videos',
  settings: 'Homepage, impact and service areas', staff: 'Staff accounts', audit_log: 'Audit log',
};

export const groups = [
  ['Email', ['subscribers', 'campaigns', 'email_template_overrides', 'email_jobs', 'email_events', 'email_suppression', 'consent_events']],
  ['Donations & finance', ['donors', 'donations', 'payment_transactions', 'giving_commitments', 'financial_reports']],
  ['Sponsorships', ['sponsorship_packages', 'sponsorships', 'sponsorship_payments']],
  ['Website content', ['projects', 'news_articles', 'media', 'settings']],
  ['Administration', ['staff', 'audit_log']],
];

export const records = {
  donors: [field('name', 'Name'), field('email', 'Email', 'email', null, true), field('phone', 'Phone', 'tel', null, true)],
  giving_commitments: [ref('donor_id', 'Donor', 'donors'), amount, currency, day, active],
  sponsorship_packages: [field('name_en', 'English name'), field('name_so', 'Somali name'), amount, field('active', 'Available', 'checkbox')],
  sponsorships: [ref('donor_id', 'Donor', 'donors'), ref('package_id', 'Package', 'sponsorship_packages'), amount, day, active, language, field('reminder_consent', 'Sponsor agreed to receive payment reminders', 'checkbox')],
  projects: publication,
  news_articles: publication,
  media: [field('path', 'Website asset path'), pick('kind', 'Media type', ['photo', 'video']), field('alt_en', 'English description'), field('alt_so', 'Somali description'), ref('project_id', 'Published project', 'projects', true)],
  settings: [pick('id', 'Website setting', ['home-introduction', 'impact-note', 'service-areas']), field('value_en', 'English text', 'textarea'), field('value_so', 'Somali text', 'textarea')],
};

const period = field('period', 'Reporting month', 'month');
export const finance = {
  'create-donation': [ref('donor_id', 'Donor', 'donors', true), amount, currency, language, field('note', 'Finance note', 'textarea', null, true)],
  'verify-donation': [pick('method', 'Payment method', ['evc', 'mpesa', 'zaad', 'sahal', 'edahab', 'salaam', 'cash']), field('reference', 'Transaction reference from payment record'), amount, currency],
  'finance-report': [period],
  'sponsor-status': [period],
  'sponsor-payment': [ref('sponsorship_id', 'Sponsorship', 'sponsorships'), ref('donation_id', 'Verified donation', 'donations'), period],
};

export const invite = [field('name', 'Full name'), field('email', 'Work email', 'email'), role];
export const access = [role, field('active', 'Allow sign-in', 'checkbox')];

const methodLabels = { evc: 'EVC Plus', mpesa: 'M-Pesa', zaad: 'Telesom ZAAD', sahal: 'Golis Sahal', edahab: 'E-Dahab', salaam: 'Salaam Bank', cash: 'Cash', en: 'English', so: 'Somali', 'home-introduction': 'Homepage introduction', 'impact-note': 'Homepage impact note', 'service-areas': 'Service area description' };
export const displayLabel = value => methodLabels[value] || value.replace(/_/g, ' ').replace(/^./, c => c.toUpperCase());

export function dateLabel(value) {
  return new Intl.DateTimeFormat('en', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Africa/Mogadishu' }).format(new Date(value));
}

export function money(value, code = 'USD') {
  return new Intl.NumberFormat('en', { style: 'currency', currency: code, currencyDisplay: 'code' }).format(value / 100);
}
