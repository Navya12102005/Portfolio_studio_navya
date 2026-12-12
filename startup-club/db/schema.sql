-- Phase 2: Postgres / Supabase schema. The prototype uses data/db.json through the `Store`
-- interface in src/lib/store/types.ts; implement that interface against these tables.
-- Every state-changing method in `Store` must run in ONE transaction (see "seat reservation" below).

create table bookings (
  id            text primary key,
  ref           text unique not null,
  idem_key      text unique not null,
  status        text not null check (status in ('pending','paid','failed','expired','needs_refund')),
  audience      text not null check (audience in ('vit','external')),
  scope         text not null check (scope in ('day1','day2','full')),
  days          text[] not null,
  quantity      int  not null check (quantity between 1 and 6),
  amount_paise  int  not null check (amount_paise >= 0),
  buyer         jsonb not null,
  provider      text not null,
  order_id      text unique not null,
  payment_id    text,
  payment_note  text,
  created_at    timestamptz not null default now(),
  expires_at    timestamptz not null,
  paid_at       timestamptz,
  emailed_at    timestamptz
);

create table tickets (
  code        text primary key,                       -- SS27-XXXXXXXX
  booking_id  text not null references bookings(id) on delete cascade,
  attendee    jsonb not null,
  day1_in     timestamptz,
  day2_in     timestamptz
);
create index on tickets (booking_id);

-- Capacity is per day. One row per day, updated under a row lock, so two buyers can never
-- both take the last seat.
create table day_capacity (day text primary key, capacity int not null);
insert into day_capacity values ('day1', 500), ('day2', 400);  -- TODO(open item): real capacities

create table nirman_teams (
  id text primary key, ref text unique not null,
  name text not null, name_key text unique not null,
  track text not null check (track in ('HW','SW')),
  members jsonb not null, idea text not null, internal boolean not null,
  ppt jsonb, key_hash text not null,
  round int not null default 1, status text not null default 'active',
  log jsonb not null default '[]', created_at timestamptz not null default now()
);

create table team_cards (id text primary key, grp text not null, name text not null, role text not null, bio text not null default '', linkedin text not null default '', photo text not null default '', sort int not null default 0);
create table gallery_items (id text primary key, event text not null, title text not null, caption text not null default '', date date not null, src text not null default '', tone int not null default 1);

-- Seat reservation (the double-booking guard). Run inside a transaction:
--   select day, capacity from day_capacity where day = any($days) order by day for update;   -- lock rows in a fixed order
--   select coalesce(sum(quantity),0) from bookings
--     where $day = any(days) and (status='paid' or (status='pending' and expires_at > now()));
--   -- if taken + $qty > capacity for ANY day: rollback and return sold out; else insert the booking.
-- Idempotency: `insert ... on conflict (idem_key) do nothing returning *`, then select the existing row.
-- confirmPayment: select ... where order_id = $1 for update, then follow the same rules as fileStore.confirmPayment.

-- Row level security: enable RLS on every table and give the browser NO direct access. All reads and
-- writes go through the Next.js server using the service-role key (never exposed to the client).
alter table bookings enable row level security;
alter table tickets enable row level security;
alter table nirman_teams enable row level security;
alter table day_capacity enable row level security;
alter table team_cards enable row level security;
alter table gallery_items enable row level security;
