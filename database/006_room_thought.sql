alter table room_members add column if not exists thought text check (char_length(thought) between 1 and 60);
