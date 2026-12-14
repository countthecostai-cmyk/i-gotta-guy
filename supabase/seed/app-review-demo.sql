-- App Review demo customer for I Gotta Guy CC.
--
-- Step 1 (Andre, Supabase dashboard): Authentication, Users, Add user,
--   Create new user, email igg-review-customer@softwarely.ai, a password of
--   your choice, Auto Confirm User ticked. The password goes only into
--   App Store Connect's App Review sign-in fields.
-- Step 2: run this file in the SQL editor. Safe to run twice: it skips the
--   address and job if they already exist.
--
-- Gives the account a name, a phone, a Corpus Christi address and one
-- finished lawn mowing job (paid, tipped, reviewed, with messages), so the
-- reviewer sees a real job history. The Guy on the job is Andre's own Guy
-- account. Nothing is left pending, so no Guy is ever sent to this address.
do $$
declare
  v_customer uuid;
  v_guy uuid;
  v_service uuid;
  v_address uuid;
  v_job uuid;
  t0 timestamptz := date_trunc('hour', now()) - interval '3 days';
begin
  select id into v_customer from auth.users where email = 'igg-review-customer@softwarely.ai';
  if v_customer is null then
    raise exception 'Create the reviewer user in Authentication first.';
  end if;

  select g.id into v_guy
  from guy_profiles g join auth.users u on u.id = g.id
  where u.email = 'countthecostai@gmail.com';
  select id into v_service from services where slug = 'lawn-mowing';

  update profiles set full_name = 'Apple Review', phone = '(361) 555-0142' where id = v_customer;

  select id into v_address from addresses where user_id = v_customer order by is_default desc limit 1;
  if v_address is null then
    insert into addresses (user_id, label, line1, city, state, postal_code, is_default)
    values (v_customer, 'Home', '1201 Leopard St', 'Corpus Christi', 'TX', '78401', true)
    returning id into v_address;
  end if;

  if exists (select 1 from jobs where customer_id = v_customer) then
    raise notice 'Demo job already there, nothing more to add.';
    return;
  end if;

  insert into jobs (customer_id, service_id, guy_id, address_id, city, state, postal_code, status,
    description, details, quantity, requested_at, scheduled_start, scheduled_end,
    service_amount_cents, platform_fee_cents, tax_cents, tip_cents, total_cents, created_at, updated_at)
  values (v_customer, v_service, v_guy, v_address, 'Corpus Christi', 'TX', '78401', 'PAYOUT_COMPLETED',
    '', jsonb_build_object('areas', jsonb_build_array('Front yard', 'Back yard'),
      'notes', 'Side gate is unlocked. Please bag the clippings.', 'overgrown', false, 'lawn_size_sqft', 2000),
    2000, t0, t0 + interval '1 day 9 hours', t0 + interval '1 day 10 hours',
    4500, 675, 0, 500, 5675, t0, t0 + interval '1 day 11 hours')
  returning id into v_job;

  insert into job_status_history (job_id, status, changed_by, created_at) values
    (v_job, 'REQUESTED', v_customer, t0),
    (v_job, 'ACCEPTED', v_guy, t0 + interval '25 minutes'),
    (v_job, 'EN_ROUTE', v_guy, t0 + interval '1 day 8 hours 45 minutes'),
    (v_job, 'IN_PROGRESS', v_guy, t0 + interval '1 day 9 hours 5 minutes'),
    (v_job, 'COMPLETED', v_guy, t0 + interval '1 day 9 hours 55 minutes'),
    (v_job, 'PAYOUT_COMPLETED', v_customer, t0 + interval '1 day 11 hours');

  insert into messages (job_id, sender_id, recipient_id, body, read_at, created_at) values
    (v_job, v_guy, v_customer, 'Hi, I got your lawn mowing request. I can come tomorrow around 9 AM. Does that work?', t0 + interval '40 minutes', t0 + interval '30 minutes'),
    (v_job, v_customer, v_guy, 'Yes, 9 works. Thank you!', t0 + interval '50 minutes', t0 + interval '45 minutes'),
    (v_job, v_guy, v_customer, 'All done. Front and back are mowed and edged, and the clippings are bagged.', t0 + interval '1 day 10 hours', t0 + interval '1 day 9 hours 55 minutes');

  insert into payments (job_id, customer_id, amount_cents, kind, status, processor, processor_fee_cents, created_at, updated_at) values
    (v_job, v_customer, 5175, 'charge', 'succeeded', 'demo', 180, t0 + interval '1 day 11 hours', t0 + interval '1 day 11 hours'),
    (v_job, v_customer, 500, 'tip', 'succeeded', 'demo', 45, t0 + interval '1 day 11 hours', t0 + interval '1 day 11 hours');

  insert into reviews (job_id, author_id, target_id, rating, comment, created_at)
  values (v_job, v_customer, v_guy, 5, 'Showed up on time and did a great job.', t0 + interval '1 day 11 hours');
end $$;

select p.full_name, a.line1, j.status, (select count(*) from messages m where m.job_id = j.id) messages
from profiles p
join auth.users u on u.id = p.id
left join addresses a on a.user_id = p.id
left join jobs j on j.customer_id = p.id
where u.email = 'igg-review-customer@softwarely.ai';
