-- ============================================================================
-- 0026: Report and block (App Store Review 1.2, user-generated content).
--
-- Customers and Guys message each other and leave reviews, so each side must
-- be able to report the other and block them. Reports land in the admin
-- dashboard (/admin/reports) so the team can act within 24 hours.
-- ============================================================================

create table if not exists user_blocks (
  blocker_id uuid not null references profiles(id) on delete cascade,
  blocked_id uuid not null references profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

create index if not exists user_blocks_blocked_id_idx on user_blocks(blocked_id);

alter table user_blocks enable row level security;

create policy "user_blocks_select_own" on user_blocks
  for select using (blocker_id = auth.uid() or is_admin());
create policy "user_blocks_insert_own" on user_blocks
  for insert with check (blocker_id = auth.uid());
create policy "user_blocks_delete_own" on user_blocks
  for delete using (blocker_id = auth.uid() or is_admin());

create table if not exists content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references profiles(id) on delete set null,
  reported_user_id uuid references profiles(id) on delete set null,
  job_id uuid references jobs(id) on delete set null,
  reason text not null,          -- harassment | inappropriate | unsafe | scam | other
  details text default '',
  status text not null default 'open', -- open | actioned | dismissed
  admin_note text,
  created_at timestamptz not null default now(),
  resolved_at timestamptz
);

create index if not exists content_reports_status_idx on content_reports(status, created_at desc);

alter table content_reports enable row level security;

create policy "content_reports_select_own" on content_reports
  for select using (reporter_id = auth.uid() or is_admin());
create policy "content_reports_insert_own" on content_reports
  for insert with check (reporter_id = auth.uid());
create policy "content_reports_admin_update" on content_reports
  for update using (is_admin());
