-- users table
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text unique not null,
  created_at timestamptz default now()
);

-- digest_log table
create table if not exists digest_log (
  id bigint generated always as identity primary key,
  sent_at timestamptz default now(),
  user_count integer,
  recipient text,
  status text
);

-- RLS: allow anon read on both tables for the dashboard
alter table users enable row level security;
alter table digest_log enable row level security;

create policy "anon can read users"
  on users for select using (true);

create policy "anon can read digest_log"
  on digest_log for select using (true);
