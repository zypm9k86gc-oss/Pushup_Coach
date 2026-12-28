create table public.garmin_exports (
  user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
  run_id text not null check (run_id ~ '^run-w[0-9]{2}-(easy|quality|long)$'),
  day date not null,
  request_id uuid not null default gen_random_uuid(),
  created_at timestamptz not null default now(),
  state text not null default 'waiting' check (state in ('waiting','working','sent','failed','check')),
  primary key(user_id,run_id)
);
alter table public.garmin_exports enable row level security;
revoke all on public.garmin_exports from public, anon, authenticated;
grant select,insert(run_id,day),update(state),delete on public.garmin_exports to authenticated;
create policy read_own on public.garmin_exports for select to authenticated using (user_id=(select auth.uid()));
create policy send_own on public.garmin_exports for insert to authenticated
 with check (user_id=(select auth.uid()) and day >= (now() at time zone 'Europe/Berlin')::date);
create policy claim_own on public.garmin_exports for update to authenticated
 using (user_id=(select auth.uid()) and ((state='waiting' and created_at > now()-interval '90 seconds') or state='working'))
 with check (user_id=(select auth.uid()) and state in ('working','sent','failed','check'));
create policy retry_own on public.garmin_exports for delete to authenticated
 using (user_id=(select auth.uid()) and (state in ('waiting','failed') or (state='working' and created_at < now()-interval '10 minutes') or state='check'));
