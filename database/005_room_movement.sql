alter table room_members add column if not exists position_x smallint;
alter table room_members add column if not exists position_y smallint;
alter table room_members add column if not exists drink text check (drink in ('coffee', 'energy'));
