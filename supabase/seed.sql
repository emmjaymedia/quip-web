-- Global fallback resources. Add country rows (region = ISO code) only after verifying
-- each number with the service itself, and set verified_at.
insert into public.support_resources (region, name, description, url, sort, verified_at) values
  ('GLOBAL', 'Find A Helpline', 'Free, confidential helplines in your country, searchable by topic.', 'https://findahelpline.com', 10, null),
  ('GLOBAL', 'Befrienders Worldwide', 'Emotional support centres around the world.', 'https://befrienders.org', 20, null);

-- Make yourself a moderator after signing in once:
-- update public.profiles set role = 'admin' where id = (select id from auth.users where email = 'you@example.com');
