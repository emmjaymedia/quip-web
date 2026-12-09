-- Posts and lanterns go live straight away. Only content that sounds like someone is in
-- danger is held (decided in src/lib/moderation.ts, where AI guideline checks will plug in).
alter table public.threads alter column status set default 'published';
alter table public.lanterns alter column status set default 'lit';
update public.threads set status = 'published' where status = 'pending' and flag_reason is null;
update public.lanterns set status = 'lit', expires_at = now() + interval '24 hours' where status = 'pending';
