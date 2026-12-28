-- One durable request per scope. The Mac acknowledges only the exact tickets it read.
create table public.garmin_mac_sync (
 user_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
 scope text not null check (scope in ('window','report') or scope ~ '^run-w[0-9]{2}-(quality|long|easy)$'),
 ticket uuid not null,
 payload jsonb not null check (jsonb_typeof(payload)='object' and octet_length(payload::text)<16000),
 primary key(user_id,scope)
);
alter table public.garmin_mac_sync enable row level security;
revoke all on public.garmin_mac_sync from public,anon,authenticated;
grant select,insert,update,delete on public.garmin_mac_sync to authenticated;
create policy own_mac_sync on public.garmin_mac_sync for all to authenticated
 using (user_id=(select auth.uid())) with check (user_id=(select auth.uid()));
