-- Quip · initial schema
-- Access model: every table has RLS enabled with NO policies for anon/authenticated.
-- The Next.js server reads and writes with the service role and returns only allow-listed columns.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- aliases
create or replace function public.new_alias() returns text
language plpgsql volatile set search_path = public as $$
declare
  adj text[] := array['Quiet','Gentle','Steady','Soft','Kind','Still','Warm','Patient','Brave','Calm','Bright','Tender','Hopeful','Easy','Open','Slow'];
  noun text[] := array['Heron','Lantern','Willow','Harbor','Sparrow','Moss','River','Otter','Ember','Meadow','Finch','Cedar','Tide','Pebble','Fern','Owl'];
  candidate text;
begin
  loop
    candidate := adj[1 + floor(random() * array_length(adj, 1))::int] || ' ' ||
                 noun[1 + floor(random() * array_length(noun, 1))::int] || ' ' ||
                 lpad((floor(random() * 100))::text, 2, '0');
    exit when not exists (select 1 from public.profiles where alias = candidate);
  end loop;
  return candidate;
end $$;

-- ---------------------------------------------------------------- profiles
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  alias text not null unique,
  role text not null default 'member' check (role in ('member','moderator','admin')),
  status text not null default 'active' check (status in ('active','suspended')),
  created_at timestamptz not null default now()
);

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, alias) values (new.id, public.new_alias())
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------------------------------------------------------------- talk
create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  mode text not null default 'listen' check (mode in ('listen','think','calm')),
  title text not null default 'A conversation',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index on public.conversations (user_id, updated_at desc);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  role text not null check (role in ('you','quip','support')),
  body text not null check (char_length(body) <= 4000),
  created_at timestamptz not null default now()
);
create index on public.messages (conversation_id, created_at);

create table public.reply_usage (
  user_id uuid not null references public.profiles(id) on delete cascade,
  day date not null,
  count int not null default 0,
  primary key (user_id, day)
);

-- Atomically spend one reply. Returns the new count, or 0 when the limit is reached.
create or replace function public.reserve_reply(p_user uuid, p_limit int) returns int
language plpgsql set search_path = public as $$
declare
  d date := (now() at time zone 'utc')::date;
  c int;
begin
  perform pg_advisory_xact_lock(hashtext(p_user::text));
  insert into public.reply_usage (user_id, day, count) values (p_user, d, 0)
    on conflict (user_id, day) do nothing;
  select count into c from public.reply_usage where user_id = p_user and day = d for update;
  if c >= p_limit then return 0; end if;
  update public.reply_usage set count = c + 1 where user_id = p_user and day = d;
  return c + 1;
end $$;

-- ---------------------------------------------------------------- rooms
create table public.threads (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  topic text not null default 'everyday',
  title text not null check (char_length(title) between 3 and 120),
  body text not null check (char_length(body) between 10 and 4000),
  respond_by text not null default 'anyone' check (respond_by in ('anyone','listeners','nobody')),
  status text not null default 'published' check (status in ('published','pending','hidden','removed')),
  flag_reason text,
  created_at timestamptz not null default now()
);
create index on public.threads (status, created_at desc);
create index on public.threads (author_id);

create table public.replies (
  id uuid primary key default gen_random_uuid(),
  thread_id uuid not null references public.threads(id) on delete cascade,
  author_id uuid references public.profiles(id) on delete set null,
  body text not null check (char_length(body) between 2 and 2000),
  status text not null default 'published' check (status in ('published','pending','hidden','removed')),
  created_at timestamptz not null default now()
);
create index on public.replies (thread_id, created_at);
create index on public.replies (author_id);

create table public.hidden_threads (
  user_id uuid not null references public.profiles(id) on delete cascade,
  thread_id uuid not null references public.threads(id) on delete cascade,
  primary key (user_id, thread_id)
);
create index on public.hidden_threads (thread_id);

-- ---------------------------------------------------------------- lantern sky
create table public.lanterns (
  id uuid primary key default gen_random_uuid(),
  author_id uuid references public.profiles(id) on delete set null,
  body text not null check (char_length(body) between 2 and 140),
  status text not null default 'lit' check (status in ('lit','pending','hidden')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default now() + interval '24 hours'
);
create index on public.lanterns (status, expires_at);
create index on public.lanterns (author_id);

create table public.warmth (
  lantern_id uuid not null references public.lanterns(id) on delete cascade,
  giver_key text not null,
  created_at timestamptz not null default now(),
  primary key (lantern_id, giver_key)
);

-- ---------------------------------------------------------------- safety
create table public.reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid references public.profiles(id) on delete set null,
  target_type text not null check (target_type in ('thread','reply','lantern')),
  target_id uuid not null,
  reason text not null check (reason in ('risk','harassment','personal_info','spam','other')),
  note text check (char_length(note) <= 500),
  status text not null default 'open' check (status in ('open','actioned','dismissed')),
  created_at timestamptz not null default now(),
  resolved_by uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz
);
create index on public.reports (status, created_at);
create index on public.reports (reporter_id);
create index on public.reports (resolved_by);

create table public.moderation_actions (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  subject_id uuid references public.profiles(id) on delete set null,
  target_type text not null,
  target_id uuid,
  action text not null,
  note text,
  created_at timestamptz not null default now()
);
create index on public.moderation_actions (created_at desc);
create index on public.moderation_actions (subject_id);
create index on public.moderation_actions (actor_id);

create table public.appeals (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  action_id uuid references public.moderation_actions(id) on delete set null,
  message text not null check (char_length(message) between 10 and 1000),
  status text not null default 'open' check (status in ('open','upheld','overturned')),
  decision_note text,
  decided_by uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now(),
  decided_at timestamptz
);
create index on public.appeals (user_id);
create index on public.appeals (action_id);
create index on public.appeals (decided_by);

-- ---------------------------------------------------------------- help
create table public.support_resources (
  id uuid primary key default gen_random_uuid(),
  region text not null,               -- ISO 3166-1 alpha-2, or 'GLOBAL'
  name text not null,
  description text,
  phone text,
  sms text,
  url text,
  hours text,
  verified_at date,
  sort int not null default 100
);
create index on public.support_resources (region, sort);

-- ---------------------------------------------------------------- RLS on, no client policies
alter table public.profiles enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.reply_usage enable row level security;
alter table public.threads enable row level security;
alter table public.replies enable row level security;
alter table public.hidden_threads enable row level security;
alter table public.lanterns enable row level security;
alter table public.warmth enable row level security;
alter table public.reports enable row level security;
alter table public.moderation_actions enable row level security;
alter table public.appeals enable row level security;
alter table public.support_resources enable row level security;

revoke execute on function public.reserve_reply(uuid, int) from public, anon, authenticated;
revoke execute on function public.new_alias() from public, anon, authenticated;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- The server's service role needs table privileges explicitly (RLS still blocks anon/authenticated).
grant usage on schema public to service_role;
grant select, insert, update, delete on all tables in schema public to service_role;
grant execute on function public.reserve_reply(uuid, int) to service_role;
grant execute on function public.new_alias() to service_role;
alter default privileges in schema public grant select, insert, update, delete on tables to service_role;
