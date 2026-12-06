import React, { useEffect, useState } from 'react';
import { authRequest, scoRequest } from './sco-api.js';
import { supporterTopics } from './supporter-topics.js';
import { access, dateLabel, displayLabel, finance, groups, invite, labels, money, records } from './staff-fields.js';

const templates = ['welcome', 'confirm', 'monthly', 'thank_you', 'receipt', 'sponsorship_opportunity', 'sponsor_due', 'emergency', 'ramadan', 'eid', 'project_update', 'impact', 'annual'];
const campaignTemplates = ['sponsorship_opportunity', 'emergency', 'ramadan', 'eid', 'project_update', 'impact'];
const initialToken = () => new window.URLSearchParams(window.location.search).get('token') ?? '';
const resetUrl = () => window.location.origin + '/staff';
function clearResetUrl() {
  window.history.replaceState(window.history.state, '', '/staff');
}
const errorMessages = {
  'verification-mismatch': 'The recorded amount, currency or verification status does not match.',
  'duplicate-transaction': 'That payment reference is already linked to another donation.',
  'record-conflict': 'The record conflicts with an existing entry or references an unavailable record.',
  'test-address-required': 'Use an approved preview test address.',
  'draft-required': 'Only drafts can be approved.',
  'invalid-slug': 'Use a URL slug with lowercase letters, numbers and hyphens.',
  'invalid-media-path': 'Enter an uploaded website media path, such as /slides/example.jpg.',
  'invalid-number': 'Check that the amount, date and numeric values are within the allowed range.',
  'invalid-period': 'Choose a valid reporting month.',
  forbidden: 'Your staff role cannot make that change.',
  'email-exists': 'This email already belongs to a staff account.',
};
const errorText = error => error.status === 429 ? 'Too many requests. Try again later.' : errorMessages[error.message] ?? 'The request could not be completed. Check the fields and try again.';

function SignIn({ ready, signedIn }) {
  const [token, setToken] = useState(initialToken);
  const [mode, setMode] = useState(token ? 'reset' : 'login');
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');
  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new window.FormData(form);
    setBusy(true);
    setNotice('');
    try {
      if (mode === 'recover') {
        await authRequest('request-password-reset', { email: values.get('email'), redirectTo: resetUrl() });
        setNotice('If this address belongs to an active SCO staff account, look for a reset link.');
      } else if (mode === 'reset') {
        await authRequest('reset-password', { newPassword: values.get('password'), token });
        clearResetUrl();
        setMode('login');
        setToken('');
        form.reset();
        setNotice('Your password was updated. Sign in to continue.');
      } else {
        await authRequest('sign-in/email', { email: values.get('email'), password: values.get('password'), rememberMe: false });
        await signedIn();
      }
    } catch (error) {
      setNotice(mode === 'login' && error.status === 401 ? 'The email or password could not be verified.' : errorText(error));
    } finally { setBusy(false); }
  }
  return <section className="staff-login">
    <h1>{mode === 'login' ? 'Staff sign-in' : mode === 'recover' ? 'Reset your password' : 'Set a new password'}</h1>
    {ready === false && <p className="supporter-notice">Staff sign-in is unavailable in this environment.</p>}
    {ready === null && <p role="status">Checking staff access…</p>}
    <form onSubmit={submit} key={mode}><fieldset disabled={!ready || busy}>
      {mode !== 'reset' && <label>Work email<input type="email" name="email" autoComplete="username" maxLength={254} required /></label>}
      {mode !== 'recover' && <label>{mode === 'reset' ? 'New password (at least 12 characters)' : 'Password'}<input type="password" name="password" autoComplete={mode === 'reset' ? 'new-password' : 'current-password'} minLength={mode === 'reset' ? 12 : undefined} required /></label>}
      <button className="primary">{busy ? 'Please wait…' : mode === 'login' ? 'Sign in' : mode === 'recover' ? 'Request reset link' : 'Save new password'}</button>
    </fieldset></form>
    {notice && <p role="status" className="supporter-notice">{notice}</p>}
    <button className="text-button" type="button" onClick={() => { setNotice(''); if (mode === 'reset') clearResetUrl(); setMode(mode === 'login' ? 'recover' : 'login'); }}>{mode === 'login' ? 'Forgot your password?' : 'Back to sign-in'}</button>
  </section>;
}

function Statistic({ label, value }) {
  return <article><span>{label}</span><strong>{value}</strong></article>;
}

function RecordTable({ data, onSelect, preferred }) {
  if (!data.length) return <p>No records found.</p>;
  const cols = (preferred ?? Object.keys(data[0]).filter(key => !['note', 'body_en', 'body_so', 'message', 'detail', 'snapshot'].includes(key)));
  function valueOf(row, key) {
    const value = row[key];
    if (value == null) return '—';
    if (key.endsWith('_at') && Number.isFinite(value)) return dateLabel(value);
    if (key.endsWith('_minor') && Number.isFinite(value)) return money(value, row.currency);
    if (key === 'active' || key === 'reminder_consent') return value ? 'Yes' : 'No';
    if (key === 'language') return displayLabel(value);
    return String(value);
  }
  return <div className="staff-table-scroll" tabIndex={0} aria-label="Records table"><table className="staff-table">
    <thead><tr>{cols.map(key => <th scope="col" key={key}>{displayLabel(key.replace(/_minor$/, ''))}</th>)}{onSelect && <th scope="col">Details</th>}</tr></thead>
    <tbody>{data.map((row, index) => <tr key={row.id ?? row.key ?? index}>{cols.map(key => <td key={key}>{valueOf(row, key)}</td>)}{onSelect && <td><button className="text-button" onClick={() => onSelect(row)}>Open</button></td>}</tr>)}</tbody>
  </table></div>;
}

function Field({ info, record, modules }) {
  const { key, label, type, options, optional } = info;
  const [choices, setChoices] = useState([]);
  const [unavailable, setUnavailable] = useState(false);
  const value = record?.[key] ?? (key === 'id' ? record?.key : undefined) ?? '';
  useEffect(() => {
    if (type !== 'reference' || !modules.includes(options)) return;
    let active = true;
    scoRequest('list', { module: options }).then(result => { if (active) setChoices(result.records); }).catch(() => { if (active) setUnavailable(true); });
    return () => { active = false; };
  }, [type, options, modules]);
  if (type === 'checkbox') return <label className="staff-check"><input type="checkbox" name={key} defaultChecked={Boolean(value)} />{label}</label>;
  if (type === 'textarea') return <label>{label}<textarea name={key} defaultValue={value} required={!optional} rows={5} /></label>;
  if (type === 'select') return <label>{label}<select name={key} defaultValue={value} required><option value="" disabled>Choose an option</option>{options.map(option => <option key={option} value={option}>{displayLabel(option)}</option>)}</select></label>;
  if (type === 'reference') return <label>{label}{optional ? ' (optional)' : ''}<input name={key} list={key + '-records'} defaultValue={value} required={!optional} placeholder="Enter record ID" autoComplete="off" /><datalist id={key + '-records'}>{choices.map(row => <option key={row.id} value={row.id}>{row.name ?? row.name_en ?? row.title_en ?? (row.amount_minor ? money(row.amount_minor, row.currency) : row.id)}</option>)}</datalist>{unavailable && <small>Use the ID from the related record.</small>}</label>;
  return <label>{label}{optional ? ' (optional)' : ''}<input name={key} type={type === 'amount' ? 'number' : type} defaultValue={type === 'amount' && value !== '' ? value / 100 : value} min={type === 'amount' ? '0.01' : type === 'number' ? 1 : undefined} max={type === 'number' ? 31 : undefined} step={type === 'amount' ? '0.01' : undefined} required={!optional} /></label>;
}

function EntryForm({ title, fields, record, modules, onSubmit, busy, submitText = 'Save' }) {
  return <form className="staff-editor" onSubmit={event => {
    event.preventDefault();
    const data = new window.FormData(event.currentTarget);
    const values = Object.fromEntries(fields.map(({ key, type }) => {
      const value = data.get(key);
      return [key, type === 'checkbox' ? Number(data.has(key)) : type === 'amount' ? Math.round(Number(value) * 100) : type === 'number' ? Number(value) : value];
    }));
    onSubmit(values);
  }}>
    <h3>{title}</h3>
    <fieldset disabled={busy}>{fields.map(info => <Field key={info.key} info={info} record={record} modules={modules} />)}<button className="primary">{submitText}</button></fieldset>
  </form>;
}

function Overview({ data }) {
  return <>
    <h1>Overview</h1>
    <div className="staff-metrics">
      <Statistic label="Verified donations" value={data.metrics.donations} /><Statistic label="Confirmed subscribers" value={data.metrics.supporters} />
      <Statistic label="Monthly commitments" value={data.metrics.commitments} /><Statistic label="Active sponsorships" value={data.metrics.sponsorships} />
    </div>
    <div className="staff-workspace">
      {data.delivery && <section className="staff-panel"><h2>Email capacity</h2><p>{data.delivery.remaining === null ? 'Email delivery is unavailable in this environment.' : data.delivery.remaining + ' emails available today. ' + data.delivery.reserved + ' daily slots are reserved for confirmations, receipts and other transactional emails.'}</p><dl className="staff-counts">{Object.entries(data.delivery.statuses).map(([key, value]) => <div key={key}><dt>{displayLabel(key)}</dt><dd>{value}</dd></div>)}</dl></section>}
      {data.totals.length > 0 && <section className="staff-panel"><h2>Verified totals by currency</h2>{data.totals.map(row => <p key={row.currency}><strong>{money(row.amount_minor, row.currency)}</strong></p>)}</section>}
      {data.integration && <section className="staff-panel"><h2>Integrations</h2><dl className="staff-counts"><div><dt>Turso</dt><dd>Connected</dd></div><div><dt>Brevo configuration</dt><dd>{data.integration.email ? 'Present' : 'Pending'}</dd></div><div><dt>Campaign delivery</dt><dd>{data.integration.campaignSending ? 'Enabled' : 'Disabled'}</dd></div><div><dt>Database backups</dt><dd>{data.integration.backup}</dd></div></dl></section>}
      {data.campaigns.length > 0 && <section className="staff-panel"><h2>Recent campaigns</h2><RecordTable data={data.campaigns} preferred={['title','status','accepted','delivered']} /></section>}
      {data.activity.length > 0 && <section className="staff-panel"><h2>Recent activity</h2><RecordTable data={data.activity} /></section>}
    </div>
  </>;
}

function ContentComposer({ moduleName, busy, run, record }) {
  const editor = moduleName === 'email_template_overrides';
  const [preview, setPreview] = useState(null);
  return <form className="staff-editor" onSubmit={event => {
    event.preventDefault();
    const data = Object.fromEntries(new window.FormData(event.currentTarget));
    if (!editor && record?.status === 'draft') data.id = record.id;
    const action = event.nativeEvent.submitter?.value;
    run(action, data, action === 'preview-campaign' ? setPreview : undefined);
  }}>
    <h3>{editor ? 'Edit a template' : 'Create a campaign draft'}</h3>
    <fieldset disabled={busy}>
      <label>Email template<select name="template" defaultValue={record?.template ?? record?.kind ?? undefined} required>{(editor ? templates : campaignTemplates).map(template => <option key={template} value={template}>{displayLabel(template)}</option>)}</select></label>
      <label>Language<select name="language" defaultValue={record?.language ?? 'en'}><option value="en">English</option><option value="so">Soomaali</option></select></label>
      {!editor && <label>Audience<select name="audience" defaultValue={record?.topic}>{supporterTopics.map(topic => <option key={topic.id} value={topic.id}>{topic.en}</option>)}</select></label>}
      <label>Email subject<input name="title" defaultValue={record?.title} maxLength={140} required /></label>
      <label>Message<textarea name="message" defaultValue={record?.message} maxLength={8000} rows={7} required /></label>
      {!editor && <button className="text-button" value="preview-campaign">Preview email</button>}
      <button className="primary" value={editor ? 'edit-template' : 'create-campaign'}>{editor ? 'Save template' : 'Save as draft'}</button>
    </fieldset>
    {preview && <div className="staff-email-preview"><h4>{preview.subject}</h4><iframe title="Email preview" sandbox="" srcDoc={preview.htmlContent} /></div>}
  </form>;
}

function downloadReport(report) {
  const cells = [ ['Currency', 'Payment method', 'Verified donations', 'Amount in minor units'], ...report.report.map(row => [row.currency, row.method, row.donations, row.amount_minor]) ];
  const csv = cells.map(row => row.map(value => '"' + String(value).replace(/^([=+@-])/u, "'$1").replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const url = window.URL.createObjectURL(new window.Blob([csv], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'sco-finance-' + report.period + '.csv';
  link.click();
  window.setTimeout(() => window.URL.revokeObjectURL(url), 1000);
}

function StaffModule({ moduleName, staff, modules, authExpired }) {
  const [list, setList] = useState(null);
  const [record, setRecord] = useState(null);
  const [offset, setOffset] = useState(0);
  const [reload, setReload] = useState(0);
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [output, setOutput] = useState(null);
  const owner = staff.role === 'owner';
  const admin = owner || staff.role === 'administrator';
  useEffect(() => {
    let live = true;
    scoRequest('list', { module: moduleName, offset }).then(data => { if (live) setList(data.records); }).catch(error => {
      if (!live) return;
      if (error.status === 401) authExpired();
      else setNotice(errorText(error));
    });
    return () => { live = false; };
  }, [moduleName, offset, reload, authExpired]);

  async function run(action, values, onSuccess) {
    setBusy(true);
    setNotice('');
    try {
      const result = await scoRequest(action, values);
      onSuccess?.(result);
      if (action !== 'preview-campaign') {
        setReload(value => value + 1);
        setNotice(action === 'test-email' ? 'Email queue status: ' + (result.delivery?.status ?? 'pending') : 'Saved.');
      }
    } catch (error) {
      if (error.status === 401) authExpired();
      else setNotice(errorText(error));
    } finally { setBusy(false); }
  }
  const fields = records[moduleName];
  const form = (title, fields, action, extras = {}, callback = setOutput, button = 'Save') => <EntryForm title={title} fields={fields} modules={modules} record={null} busy={busy} submitText={button} onSubmit={values => run(action, { ...values, ...extras }, callback)} />;
  return <>
    <h1>{labels[moduleName]}</h1>
    <section className="staff-panel">
      {list ? <RecordTable data={list} onSelect={setRecord} /> : <p role="status">Loading records…</p>}
      {list && (offset > 0 || list.length === 50) && <div className="staff-pagination"><button className="text-button" disabled={offset === 0} onClick={() => { setList(null); setOffset(value => value - 50); }}>Previous</button><button className="text-button" disabled={list.length < 50} onClick={() => { setList(null); setOffset(value => value + 50); }}>Next</button></div>}
    </section>
    {notice && <p className="staff-status" role="status">{notice}</p>}
    <div className="staff-actions">
      {fields && <EntryForm title={record ? 'Edit record' : 'Add record'} fields={fields} record={record} modules={modules} busy={busy}
        key={record?.id ?? record?.key ?? reload} onSubmit={values => run('save', { module: moduleName, record: { id: record?.id ?? record?.key, ...values } }, () => setRecord(null))} />}
      {!fields && record && <section className="staff-panel"><details open><summary>Record details</summary><dl className="staff-counts">{Object.entries(record).map(([key, value]) => <div key={key}><dt>{displayLabel(key)}</dt><dd>{String(value ?? '—')}</dd></div>)}</dl></details></section>}
      {record && <button className="text-button" type="button" onClick={() => setRecord(null)}>Close record</button>}
      {['campaigns','email_template_overrides'].includes(moduleName) && <ContentComposer key={record?.id ?? record?.kind ?? moduleName} moduleName={moduleName} busy={busy} run={run} record={moduleName==='campaigns' && record?.status!=='draft' ? null : record} />}
      {moduleName === 'campaigns' && admin && record && <div className="staff-actions">
        {record.status === 'draft' && <form className="staff-editor" onSubmit={event => {
          event.preventDefault();
          const date = new window.FormData(event.currentTarget).get('schedule');
          run('approve-campaign', { id: record.id, at: Date.parse(date + ':00+03:00') }, () => setRecord(null));
        }}><h3>Approve campaign</h3><p>Approved campaigns enter the next eligible daily batch after the scheduled time.</p><label>Schedule in Mogadishu time<input type="datetime-local" name="schedule" required /></label><button className="primary" disabled={busy}>Approve and schedule</button></form>}
        {['draft','approved','queued'].includes(record.status) && <button className="text-button" disabled={busy} onClick={() => run('cancel-campaign', { id: record.id }, () => setRecord(null))}>Cancel campaign</button>}
      </div>}
      {moduleName === 'email_jobs' && <>
        {record?.status === 'failed' && <button className="text-button" disabled={busy} onClick={() => run('retry-email', { id: record.id }, () => setRecord(null))}>Retry delivery</button>}
        {admin && form('Send a preview test email', [{ key:'email', label:'Approved test address', type:'email' }, { key:'language', label:'Language', type:'select', options:['en','so'] }], 'test-email', {}, undefined, 'Send test')}
      </>}
      {moduleName === 'donations' && <>{form('Record a donation', finance['create-donation'], 'create-donation')}{record?.status === 'pending' && form('Verify against a payment record', finance['verify-donation'], 'verify-donation', { id: record.id }, () => setRecord(null), 'Verify donation')}</>}
      {moduleName === 'financial_reports' && <>{form('Generate a reconciliation report', finance['finance-report'], 'finance-report')}{output?.report && <section className="staff-panel"><h2>Report for {output.period}</h2><RecordTable data={output.report} /><button className="text-button" onClick={() => downloadReport(output)}>Download CSV</button></section>}</>}
      {moduleName === 'sponsorships' && <>{form('Check monthly contributions', finance['sponsor-status'], 'sponsor-status')}{output?.records && <RecordTable data={output.records} />}</>}
      {moduleName === 'sponsorship_payments' && form('Link a verified donation', finance['sponsor-payment'], 'sponsor-payment')}
      {moduleName === 'staff' && owner && <>
        {form('Create a staff account', invite, 'invite', {}, () => setNotice('Account created. Ask the staff member to use the password reset link on the staff sign-in page.'))}
        {record && record.role !== 'owner' && <EntryForm key={record.id} title="Manage staff access" fields={access} modules={modules} record={record} busy={busy} onSubmit={values => run('staff-access', { ...values, id: record.id }, () => setRecord(null))} />}
      </>}
    </div>
  </>;
}

export function StaffPortal() {
  const [ready, setReady] = useState(null);
  const [data, setData] = useState(null);
  const [moduleName, setModuleName] = useState('');
  const [notice, setNotice] = useState('');
  const expired = React.useCallback(() => { setData(null); setModuleName(''); }, []);
  async function refresh() { setData(await scoRequest('dashboard')); }
  useEffect(() => {
    document.title = 'SCO Staff';
    let alive = true;
    window.fetch('/api/sco', { cache: 'no-store' }).then(response => response.json()).then(async config => {
      if (!alive) return;
      setReady(config.staff === true);
      if (!config.staff || initialToken()) return;
      const result = await scoRequest('dashboard');
      if (alive) setData(result);
    }).catch(error => { if (alive && error.status !== 401) setReady(false); });
    return () => { alive = false; };
  }, []);
  async function signOut() {
    try { await authRequest('sign-out', {}); expired(); }
    catch { setNotice('Sign-out could not complete. Please retry.'); }
  }
  return <main className="staff-shell" id="main" lang="en">
    <div className="staff-top"><a className="brand" href="/"><img src="/sco-logo.jpeg" alt="" /><span>SCO<small>Staff portal</small></span></a>
      {data && <div><span className="staff-identity">{data.staff.name} · {displayLabel(data.staff.role)}</span><button className="text-button" onClick={signOut}>Sign out</button></div>}
    </div>
    {notice && <p role="status" className="staff-status">{notice}</p>}
    {data ? <div className="staff-layout">
      <aside className="staff-nav" aria-label="Staff tools">
        <button type="button" aria-current={!moduleName ? 'page' : undefined} onClick={() => { setModuleName(''); refresh().catch(error => { if (error.status === 401) expired(); }); }}>Overview</button>
        {groups.map(([label, names]) => {
          const available = names.filter(name => data.modules.includes(name));
          return available.length ? <details key={label} open={available.includes(moduleName)}><summary>{label}</summary>{available.map(name => <button key={name} type="button" aria-current={moduleName === name ? 'page' : undefined} onClick={() => setModuleName(name)}>{labels[name]}</button>)}</details> : null;
        })}
      </aside>
      <section className="staff-main">{moduleName ? <StaffModule key={moduleName} moduleName={moduleName} modules={data.modules} staff={data.staff} authExpired={expired} /> : <Overview data={data} />}</section>
    </div> : <SignIn ready={ready} signedIn={refresh} />}
  </main>;
}
