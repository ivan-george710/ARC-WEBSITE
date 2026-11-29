begin;

create table public.beta_signups (
  id uuid primary key default gen_random_uuid(),
  full_name text not null check (char_length(full_name) between 1 and 120 and btrim(full_name) = full_name),
  email text not null check (char_length(email) between 3 and 254 and lower(btrim(email)) = email),
  status text not null default 'pending' check (status in ('pending', 'invited', 'accepted', 'declined', 'withdrawn')),
  source text not null default 'website',
  utm_source text check (char_length(utm_source) <= 100),
  utm_medium text check (char_length(utm_medium) <= 100),
  utm_campaign text check (char_length(utm_campaign) <= 100),
  consent_at timestamptz not null default now(),
  consent_version text not null check (char_length(consent_version) between 1 and 40),
  created_at timestamptz not null default now()
);

create unique index beta_signups_normalized_email_key on public.beta_signups (lower(email));

create table public.beta_signup_rate_limits (
  rate_key text not null,
  bucket_start timestamptz not null,
  attempts integer not null check (attempts between 1 and 240),
  primary key (rate_key, bucket_start)
);
create index beta_signup_rate_limits_expiry on public.beta_signup_rate_limits (bucket_start);

alter table public.beta_signups enable row level security;
alter table public.beta_signup_rate_limits enable row level security;
revoke all on public.beta_signups, public.beta_signup_rate_limits from public, anon, authenticated, service_role;
grant insert on public.beta_signups to service_role;
grant select (email) on public.beta_signups to service_role;
grant select, insert, update, delete on public.beta_signup_rate_limits to service_role;

create function public.register_arc_beta(
  p_full_name text,
  p_email text,
  p_consent_version text,
  p_rate_key text,
  p_utm_source text,
  p_utm_medium text,
  p_utm_campaign text
) returns text
language plpgsql
security invoker
set search_path = ''
as $$
declare
  time_bucket timestamptz := date_bin(interval '10 minutes', statement_timestamp(), '2000-01-01 UTC'::timestamptz);
  counter integer;
begin
  insert into public.beta_signup_rate_limits as rate (rate_key, bucket_start, attempts)
    values ('global', time_bucket, 1)
    on conflict (rate_key, bucket_start) do update set attempts = rate.attempts + 1
      where rate.attempts < 240
    returning attempts into counter;
  if counter is null then
    return 'limited';
  end if;

  if counter = 1 then
    delete from public.beta_signup_rate_limits where bucket_start < time_bucket;
  end if;

  insert into public.beta_signup_rate_limits as rate (rate_key, bucket_start, attempts)
    values (p_rate_key, time_bucket, 1)
    on conflict (rate_key, bucket_start) do update set attempts = rate.attempts + 1
      where rate.attempts < 12
    returning attempts into counter;
  if counter is null then
    return 'limited';
  end if;

  insert into public.beta_signups (full_name, email, consent_version, utm_source, utm_medium, utm_campaign)
    values (p_full_name, lower(btrim(p_email)), p_consent_version, p_utm_source, p_utm_medium, p_utm_campaign)
    on conflict (lower(email)) do nothing;

  return 'registered';
end;
$$;

revoke all on function public.register_arc_beta(text, text, text, text, text, text, text) from public, anon, authenticated;
grant execute on function public.register_arc_beta(text, text, text, text, text, text, text) to service_role;

commit;
