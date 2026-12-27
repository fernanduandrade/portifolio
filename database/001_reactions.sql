create table if not exists reactions (
  post_id text not null,
  member_iss text not null,
  member_sub text not null,
  reaction text not null,
  created_at timestamptz not null default now(),
  primary key (post_id, member_iss, member_sub, reaction)
);
