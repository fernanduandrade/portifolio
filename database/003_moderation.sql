alter table comments add column if not exists approved_at timestamptz;

create index if not exists comments_pending_idx on comments (created_at) where approved_at is null;

create table if not exists blocked_members (
  id uuid primary key default gen_random_uuid(),
  member_iss text not null,
  member_sub text not null,
  member_name text not null,
  blocked_at timestamptz not null default now(),
  unique (member_iss, member_sub)
);
