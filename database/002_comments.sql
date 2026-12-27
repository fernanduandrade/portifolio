create table if not exists comments (
  id uuid primary key default gen_random_uuid(),
  post_id text not null,
  member_iss text not null,
  member_sub text not null,
  member_name text not null,
  body text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz not null default now()
);

create index if not exists comments_post_idx on comments (post_id, created_at);
create index if not exists comments_member_idx on comments (member_iss, member_sub, created_at);
