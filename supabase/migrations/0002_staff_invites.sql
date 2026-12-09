-- Emails listed here get their staff role automatically when they first sign up.
create table public.staff_invites (
  email text primary key,
  role text not null check (role in ('moderator','admin')),
  created_at timestamptz not null default now()
);
alter table public.staff_invites enable row level security;
grant select, insert, update, delete on public.staff_invites to service_role;

create or replace function public.handle_new_user() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into public.profiles (id, alias, role)
  values (
    new.id,
    public.new_alias(),
    coalesce((select role from public.staff_invites where lower(email) = lower(new.email)), 'member')
  )
  on conflict (id) do nothing;
  return new;
end $$;
revoke execute on function public.handle_new_user() from public, anon, authenticated;

-- Add staff with:  insert into public.staff_invites (email, role) values ('you@example.com', 'admin');
-- Existing account: update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
