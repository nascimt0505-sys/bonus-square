-- Sqiggle accounts and saved games. Safe to run again.
-- They sit in their own schema. The server logs in as scrabbler_api, which can only reach that schema
-- (see README.md).
create schema if not exists scrabbler;
set search_path = scrabbler;
create table if not exists users (
  id uuid primary key default gen_random_uuid(),
  email text unique,               -- only ever an address the person proved they own
  name text not null default '',   -- from Google or Discord
  username text,                   -- picked by the person
  rev bigint not null default 0,   -- goes up with every change to this person's items
  created timestamptz not null default now()
);
create unique index if not exists users_username on users (lower(username));
-- How a person signs in. One account can have several.
create table if not exists identities (
  provider text not null,          -- password, email, google or discord
  subject text not null,           -- the provider's own id for the person, or their email address
  secret text,                     -- the scrambled password (scrypt), for password only
  user_id uuid not null references users on delete cascade,
  primary key (provider, subject)
);
create index if not exists identities_user on identities (user_id);
create table if not exists sessions (
  token_hash text primary key,     -- the token itself is only on the person's phone
  user_id uuid not null references users on delete cascade,
  expires timestamptz not null
);
create index if not exists sessions_user on sessions (user_id);
-- A Google or Discord sign-in that is under way. Lives for ten minutes.
create table if not exists flows (
  state text primary key,
  provider text not null,
  verifier text not null,
  claim text not null,             -- hash of a secret that only the phone that started has
  target text not null,            -- web or app
  code_hash text unique,
  user_id uuid references users on delete cascade,
  expires timestamptz not null
);
create table if not exists items (
  user_id uuid not null references users on delete cascade,
  kind text not null,              -- g game, p player, s settings
  id text not null,
  upd bigint not null,             -- when it last changed on a phone, in ms
  rev bigint not null,
  deleted boolean not null default false,
  data jsonb,
  primary key (user_id, kind, id)
);
create index if not exists items_rev on items (user_id, rev);
create table if not exists hits (
  key text primary key,
  n int not null,
  expires timestamptz not null
);
-- The latest email code for an address. Lives for ten minutes.
create table if not exists codes (
  email text primary key,
  code_hash text not null,
  tries int not null,
  expires timestamptz not null
);
-- What friends may see of a person: the small profile card their phone works out from their games.
alter table users add column if not exists card jsonb;
-- Set by hand for the developer's account, which has an avatar nobody else can use.
alter table users add column if not exists dev boolean not null default false;
-- When this person's app last said it was on screen, and whether they switched their online status off.
alter table users add column if not exists seen timestamptz;
alter table users add column if not exists hide_online boolean not null default false;
-- A friend request, and the friendship once it is accepted. One row for each pair of people.
create table if not exists friends (
  id uuid primary key default gen_random_uuid(),
  asker uuid not null references users on delete cascade,
  asked uuid not null references users on delete cascade,
  accepted boolean not null default false,
  created timestamptz not null default now(),
  check (asker <> asked)
);
create unique index if not exists friends_pair on friends (least(asker,asked), greatest(asker,asked));
create index if not exists friends_asked on friends (asked);
create index if not exists friends_asker on friends (asker);
-- An online game between two friends. The bag and racks stay here: each phone is only told its own rack.
create table if not exists matches (
  id uuid primary key default gen_random_uuid(),
  p0 uuid not null references users on delete cascade,  -- started the game and plays first
  p1 uuid not null references users on delete cascade,
  cur int not null default 0,      -- whose turn: 0 or 1
  cells text not null,             -- the board, see web/engine.js
  bag text not null,
  racks jsonb not null,
  turns jsonb not null default '[]',
  skips int not null default 0,    -- turns in a row without a word
  last jsonb not null default '[]',
  over text,                       -- how it ended: out, pass, resign or quiet
  adj jsonb,                       -- points added or taken off at the end
  created timestamptz not null default now(),
  updated timestamptz not null default now(),
  check (p0 <> p1)
);
-- Games for three or four (3.32). gone lists the ids of players who left while the rest play on.
alter table matches add column if not exists p2 uuid references users on delete cascade;
alter table matches add column if not exists p3 uuid references users on delete cascade;
alter table matches add column if not exists gone jsonb not null default '[]';
-- True once this person's app has said that it can show those games.
alter table users add column if not exists many boolean not null default false;
create index if not exists matches_p2 on matches (p2, updated) where p2 is not null;
create index if not exists matches_p3 on matches (p3, updated) where p3 is not null;
create index if not exists matches_p0 on matches (p0, updated);
create index if not exists matches_p1 on matches (p1, updated);
-- Phones that want notifications. The id is OneSignal's for that phone. Signing out ends the session and removes the row.
create table if not exists pushes (
  sub uuid primary key,
  session text not null references sessions on delete cascade,
  user_id uuid not null references users on delete cascade,
  turn boolean not null,           -- a friend played, or the game ended
  friend boolean not null,         -- someone asked to be friends, or said yes
  updated timestamptz not null default now()
);
create index if not exists pushes_user on pushes (user_id);
create index if not exists pushes_session on pushes (session);
alter table pushes add column if not exists nudge boolean not null default true; -- a friend nudged them (3.37)
-- The last time one person nudged another. game is the online game they were waiting on, or empty for "want to play?".
create table if not exists nudges (
  from_id uuid not null references users on delete cascade,
  to_id uuid not null references users on delete cascade,
  game uuid references matches on delete cascade,
  at timestamptz not null default now(),
  primary key (from_id, to_id)
);
create index if not exists nudges_to on nudges (to_id, at);
-- Progress in the daily puzzles, one row for each puzzle a person has started.
create table if not exists puzzles (
  user_id uuid not null references users on delete cascade,
  id text not null,                -- the game, its level if it has any, and the day: rack:20815, sudoku2:20815
  day int not null,                -- the day number in the id
  done smallint not null default 0, -- 0 under way, 1 solved, 2 finished without solving it
  upd bigint not null,             -- when it last changed on a phone, in ms
  rev bigint not null,             -- counts along with users.rev
  state jsonb not null,            -- as web/puzzles.js keeps it
  primary key (user_id, id)
);
create index if not exists puzzles_rev on puzzles (user_id, rev);
create index if not exists puzzles_day on puzzles (user_id, day);
-- Poker tables for friends (3.44). The deck and everyone's cards are in state, which never leaves the server whole.
create table if not exists tables (
  id uuid primary key default gen_random_uuid(),
  people uuid[] not null,          -- who sits there
  asked uuid[] not null default '{}', -- who may join
  state jsonb not null,            -- see server/poker.js and web/deck.js
  created timestamptz not null default now(),
  updated timestamptz not null default now()
);
create index if not exists tables_people on tables using gin (people);
create index if not exists tables_asked on tables using gin (asked);
-- Credits on their way to or from someone's app: what they brought to a table, and what they left with.
create table if not exists chips (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references users on delete cascade,
  n bigint not null,
  phone text,                      -- the sign-in that counts it
  at timestamptz not null default now()
);
create index if not exists chips_user on chips (user_id);
-- True once this person's app has said that it knows poker with friends.
alter table users add column if not exists poker boolean not null default false;
