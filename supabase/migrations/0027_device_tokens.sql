-- ============================================================================
-- 0027: iPhone push notification tokens.
--
-- One row per phone. The app saves its Apple push token after the customer
-- says yes to notifications, and removes it on sign out. notify() reads these
-- with the service role to send the same message as a push. Deleting an
-- account removes its tokens (cascade).
-- ============================================================================

create table if not exists device_tokens (
  token text primary key,
  user_id uuid not null references profiles(id) on delete cascade,
  platform text not null default 'ios',
  created_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now()
);

create index if not exists device_tokens_user_id_idx on device_tokens(user_id);

alter table device_tokens enable row level security;

create policy "device_tokens_select_own" on device_tokens
  for select using (user_id = auth.uid());
create policy "device_tokens_delete_own" on device_tokens
  for delete using (user_id = auth.uid());
-- Inserts and updates go through the server (service role) after it checks
-- who is signed in, so one person can't take over another's phone token.
