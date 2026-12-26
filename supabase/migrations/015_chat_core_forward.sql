begin;

alter table public.messages
  add column if not exists forwarded boolean not null default false;

alter table public.messages drop constraint if exists messages_body_check;
alter table public.messages add constraint messages_body_check check (
  (body is null or char_length(body) <= 4000) and
  (coalesce(char_length(body), 0) > 0 or memory_id is not null or storage_path is not null or deleted_at is not null)
);

notify pgrst, 'reload schema';
commit;
