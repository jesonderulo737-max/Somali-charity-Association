-- Initial provisioning script. Apply ONLY to a new dedicated SCO project, never Boss Baby.
begin;
create table if not exists public.sco_staff (
 user_id uuid primary key references auth.users(id) on delete cascade,
 active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.sco_campaign_drafts (
 id uuid primary key default gen_random_uuid(),
 title text not null check (char_length(title) between 1 and 140),
 message text not null check (char_length(message) between 1 and 8000),
 audience text not null check (audience in ('monthly','sponsorship','emergency','impact')),
 language text not null check (language in ('en','so')),
 created_by uuid references auth.users(id) on delete set null,
 created_at timestamptz not null default now()
);
-- Ledger foundation only. Do not insert verified records without independent payment reconciliation.
create table if not exists public.sco_donations (
 id uuid primary key default gen_random_uuid(),
 amount_minor bigint not null check (amount_minor>0),
 currency text not null default 'USD' check (currency ~ '^[A-Z]{3}$'),
 cause text not null,
 provider text not null,
 provider_reference text,
 status text not null default 'pending' check (status in ('pending','verified','failed','refunded')),
 verified_at timestamptz,
 created_at timestamptz not null default now(),
 unique(provider,provider_reference),
 check(status<>'verified' or (provider_reference is not null and verified_at is not null))
);
create table if not exists public.sco_rate_limits (
 bucket text primary key,
 period_start timestamptz not null,
 attempts integer not null check(attempts>0)
);
alter table public.sco_staff enable row level security;
alter table public.sco_campaign_drafts enable row level security;
alter table public.sco_donations enable row level security;
alter table public.sco_rate_limits enable row level security;
revoke all on public.sco_staff, public.sco_campaign_drafts, public.sco_donations, public.sco_rate_limits from public, anon, authenticated;
grant select on public.sco_staff, public.sco_donations to service_role;
grant select,insert on public.sco_campaign_drafts to service_role;
grant select,insert,update,delete on public.sco_rate_limits to service_role;
-- Atomic request caps: IP hourly, address daily, global daily. Stores keyed digests, never raw IP/email.
create or replace function public.sco_take_rate_limit(p_scope text,p_ip text,p_identity text)
returns boolean language plpgsql security invoker set search_path='' as $$
declare bucket_key text; bucket_time timestamptz; max_attempts integer; n integer; allowed boolean:=true; i integer;
begin
 if p_scope not in ('subscribe','login') or p_ip !~ '^[a-f0-9]{64}$' or p_identity !~ '^[a-f0-9]{64}$' then return false; end if;
 delete from public.sco_rate_limits where period_start < now()-interval '2 days';
 for i in 1..3 loop
  bucket_key:=p_scope||case i when 1 then ':global' when 2 then ':ip:'||p_ip else ':id:'||p_identity end;
  bucket_time:=date_trunc(case i when 2 then 'hour' else 'day' end,now(),'UTC');
  max_attempts:=case when i=1 then case when p_scope='subscribe' then 100 else 300 end when i=2 then case when p_scope='subscribe' then 5 else 20 end else case when p_scope='subscribe' then 1 else 10 end end;
  insert into public.sco_rate_limits as r(bucket,period_start,attempts) values(bucket_key,bucket_time,1)
  on conflict(bucket) do update set period_start=excluded.period_start,attempts=case when r.period_start=excluded.period_start then r.attempts+1 else 1 end
  returning attempts into n;
  if n>max_attempts then allowed:=false; exit; end if;
 end loop;
 return allowed;
end; $$;
revoke all on function public.sco_take_rate_limit(text,text,text) from public, anon, authenticated;
grant execute on function public.sco_take_rate_limit(text,text,text) to service_role;
commit;
