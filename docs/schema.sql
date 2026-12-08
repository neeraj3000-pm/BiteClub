-- Bite Club: Postgres schema for moving from localStorage to Supabase.
-- A "schema" is the blueprint of the database: which tables exist and what each column holds.

create extension if not exists postgis; -- fast "stalls near me" queries

create table people (
  id uuid primary key default gen_random_uuid(),
  handle text not null,                     -- e.g. "Dosa Detective #1765"
  phone_hash text unique,                   -- phase 2: phone-OTP login, stored hashed
  points int not null default 0,
  tier text not null default 'taster' check (tier in ('taster','regular','streetcred','legend')),
  created_at timestamptz not null default now()
);

create table vendors (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  landmark text,
  area text not null,
  location geography(point) not null,       -- lat/lng
  category text not null,
  photo_url text,
  opens numeric(4,2), closes numeric(4,2),  -- usual hours, 16.5 = 4:30pm
  seating text check (seating in ('standing','stools','seating')),
  hygiene_cues text[] default '{}',         -- covered, water, gloves, bin
  story text, story_by uuid references people(id),
  added_by uuid references people(id),
  claimed_by_vendor boolean default false,  -- phase 2
  created_at timestamptz not null default now()
);
create index vendors_location_idx on vendors using gist (location);

create table dishes (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  name text not null,
  price int not null check (price > 0)
);

create table ratings (
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  person_id uuid not null references people(id),
  dish_id uuid references dishes(id),
  stars smallint not null check (stars between 1 and 5),
  hygiene text check (hygiene in ('clean','okay','skip')),
  tags text[] default '{}',
  photo_url text,
  seconds_to_rate int,                      -- friction metric, never shown as a score
  source text check (source in ('direct','nudge','qr')),
  created_at timestamptz not null default now(),
  unique (vendor_id, person_id)             -- one rating per person per stall (re-rating updates it)
);

create table sightings (                    -- "spotted open" check-ins
  id bigint generated always as identity primary key,
  vendor_id uuid not null references vendors(id) on delete cascade,
  person_id uuid not null references people(id),
  rush text check (rush in ('quiet','busy','packed')),
  created_at timestamptz not null default now()
);
create index sightings_recent_idx on sightings (vendor_id, created_at desc);

create table visits (                       -- drives the post-visit "How was it?" nudge
  id uuid primary key default gen_random_uuid(),
  vendor_id uuid not null references vendors(id) on delete cascade,
  person_id uuid not null references people(id),
  source text not null check (source in ('checkin','directions','nearby','qr')),
  visited_at timestamptz not null default now(),
  notify_at timestamptz not null,
  notified_at timestamptz,
  closed boolean not null default false
);

create table walks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  blurb text,
  by_person uuid not null references people(id),  -- must be streetcred or legend (enforced in a policy)
  stops uuid[] not null,                          -- vendor ids, in order
  created_at timestamptz not null default now()
);

-- Row-level security: anyone can read; you can only write rows as yourself.
alter table ratings enable row level security;
create policy "read all" on ratings for select using (true);
create policy "write own" on ratings for insert with check (person_id = auth.uid());
