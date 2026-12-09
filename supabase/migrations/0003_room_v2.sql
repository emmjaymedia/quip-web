-- Room v2 (matches Figma flow 04): reply preference, a new alias per thread, moderator review
-- before anything appears, "Send support" on posts and "Helpful" on replies.
alter table public.threads add column if not exists wants text not null default 'perspectives' check (wants in ('listening','perspectives','ideas'));
alter table public.threads add column if not exists author_alias text;
alter table public.threads alter column status set default 'pending';
alter table public.threads drop constraint if exists threads_title_check;
alter table public.threads add constraint threads_title_check check (char_length(title) between 3 and 100);
alter table public.threads drop constraint if exists threads_body_check;
alter table public.threads add constraint threads_body_check check (char_length(body) between 10 and 2000);
alter table public.replies add column if not exists author_alias text;
alter table public.lanterns alter column status set default 'pending';

create table if not exists public.thread_aliases (
  thread_id uuid not null references public.threads(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  alias text not null,
  primary key (thread_id, user_id),
  unique (thread_id, alias)
);
create index if not exists thread_aliases_user_idx on public.thread_aliases (user_id);

create table if not exists public.thread_support (
  thread_id uuid not null references public.threads(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (thread_id, user_id)
);
create index if not exists thread_support_user_idx on public.thread_support (user_id);

create table if not exists public.reply_helpful (
  reply_id uuid not null references public.replies(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (reply_id, user_id)
);
create index if not exists reply_helpful_user_idx on public.reply_helpful (user_id);

alter table public.thread_aliases enable row level security;
alter table public.thread_support enable row level security;
alter table public.reply_helpful enable row level security;
grant select, insert, update, delete on public.thread_aliases, public.thread_support, public.reply_helpful to service_role;

create or replace function public.thread_alias(p_thread uuid, p_user uuid) returns text
language plpgsql volatile set search_path = public as $$
declare
  adj text[] := array['Quiet','Gentle','Steady','Soft','Kind','Still','Warm','Patient','Brave','Calm','Bright','Tender','Hopeful','Easy','Open','Slow','Clear','Mild','Bold','Light'];
  noun text[] := array['Pine','Harbor','Fern','Willow','Meadow','River','Heron','Lantern','Sparrow','Moss','Otter','Ember','Finch','Cedar','Tide','Pebble','Owl','Brook','Maple','Wren'];
  existing text;
  candidate text;
  tries int := 0;
begin
  select alias into existing from public.thread_aliases where thread_id = p_thread and user_id = p_user;
  if existing is not null then return existing; end if;
  loop
    tries := tries + 1;
    candidate := adj[1 + floor(random() * array_length(adj, 1))::int] || ' ' || noun[1 + floor(random() * array_length(noun, 1))::int];
    if tries > 30 then candidate := candidate || ' ' || tries::text; end if;
    begin
      insert into public.thread_aliases (thread_id, user_id, alias) values (p_thread, p_user, candidate);
      return candidate;
    exception when unique_violation then
      select alias into existing from public.thread_aliases where thread_id = p_thread and user_id = p_user;
      if existing is not null then return existing; end if;
    end;
  end loop;
end $$;
revoke execute on function public.thread_alias(uuid, uuid) from public, anon, authenticated;
grant execute on function public.thread_alias(uuid, uuid) to service_role;
