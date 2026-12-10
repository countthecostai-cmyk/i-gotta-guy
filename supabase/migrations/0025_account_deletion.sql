-- ============================================================================
-- 0025: Let people delete their own account (App Store Review 5.1.1(v)).
--
-- Deleting a user removes auth.users -> profiles (cascade) -> addresses,
-- messages, reviews, notifications, support tickets, guy_profiles (cascade).
-- A few history tables pointed at profiles/addresses with RESTRICT or NO
-- ACTION, which made the delete fail. Money and job history must be kept for
-- bookkeeping, so those references now become NULL instead of blocking the
-- delete. The rows stay; they just no longer point at a person.
-- ============================================================================

alter table jobs alter column customer_id drop not null;
alter table jobs drop constraint if exists jobs_customer_id_fkey;
alter table jobs add constraint jobs_customer_id_fkey
  foreign key (customer_id) references profiles(id) on delete set null;

alter table jobs alter column address_id drop not null;
alter table jobs drop constraint if exists jobs_address_id_fkey;
alter table jobs add constraint jobs_address_id_fkey
  foreign key (address_id) references addresses(id) on delete set null;

alter table jobs drop constraint if exists jobs_cancelled_by_fkey;
alter table jobs add constraint jobs_cancelled_by_fkey
  foreign key (cancelled_by) references profiles(id) on delete set null;

alter table job_status_history drop constraint if exists job_status_history_changed_by_fkey;
alter table job_status_history add constraint job_status_history_changed_by_fkey
  foreign key (changed_by) references profiles(id) on delete set null;

alter table job_photos drop constraint if exists job_photos_uploaded_by_fkey;
alter table job_photos add constraint job_photos_uploaded_by_fkey
  foreign key (uploaded_by) references profiles(id) on delete set null;

alter table payments alter column customer_id drop not null;
alter table payments drop constraint if exists payments_customer_id_fkey;
alter table payments add constraint payments_customer_id_fkey
  foreign key (customer_id) references profiles(id) on delete set null;

alter table provider_payouts alter column guy_id drop not null;
alter table provider_payouts drop constraint if exists provider_payouts_guy_id_fkey;
alter table provider_payouts add constraint provider_payouts_guy_id_fkey
  foreign key (guy_id) references guy_profiles(id) on delete set null;
