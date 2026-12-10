-- Messages the desktop app shows in its Notifications page. Kept 30 days, read or not. Run once in the Supabase SQL editor.
create table if not exists app_notifications (
  id bigint generated always as identity primary key,
  osu_user_id bigint not null,
  kind text not null,
  payload jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  read_at timestamptz
);

create index if not exists app_notifications_user on app_notifications (osu_user_id, created_at desc);

-- No policies on purpose: only the server's service key can read or write this table.
alter table app_notifications enable row level security;
