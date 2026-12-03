alter table public.admin_notification_deliveries
  drop constraint admin_notification_deliveries_kind_check,
  add constraint admin_notification_deliveries_kind_check
    check (kind in ('verification_request', 'signup_digest', 'verification_reminder', 'new_signup', 'new_review'));
