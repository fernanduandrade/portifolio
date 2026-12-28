create table if not exists room_members (
  id uuid primary key default gen_random_uuid(),
  member_iss text not null,
  member_sub text not null,
  member_name text not null,
  joined_at timestamptz not null default now(),
  seen_at timestamptz,
  left_at timestamptz,
  unique (member_iss, member_sub)
);

create table if not exists room_messages (
  id uuid primary key default gen_random_uuid(),
  room_member_id uuid not null references room_members (id) on delete cascade,
  body text not null check (char_length(body) between 1 and 280),
  created_at timestamptz not null default now()
);

create index if not exists room_messages_created_idx on room_messages (created_at);
