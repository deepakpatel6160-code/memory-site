begin;

-- Use the final supplied UI with the live 001–013 schema.
alter table public.profiles
 add column if not exists invite_approval boolean not null default true,
 add column if not exists show_online boolean not null default false,
 add column if not exists typing_seen boolean not null default true,
 add column if not exists theme text not null default 'Berry',
 add column if not exists text_size smallint not null default 16,
 add column if not exists reduced_motion boolean not null default false;
alter table public.profiles drop constraint if exists profiles_theme_check;
alter table public.profiles add constraint profiles_theme_check check(theme in ('Berry','Ocean','Forest','Sunset','Lavender','Midnight'));
alter table public.profiles drop constraint if exists profiles_text_size_check;
alter table public.profiles add constraint profiles_text_size_check check(text_size in (16,18,20,24));
alter table public.memories add column if not exists mood text;

alter table public.messages
 add column if not exists kind text not null default 'text',
 add column if not exists storage_path text,
 add column if not exists quote_id uuid references public.messages(id) on delete set null,
 add column if not exists edited_at timestamptz,
 add column if not exists deleted_at timestamptz;
alter table public.messages drop constraint if exists messages_body_check;
alter table public.messages add constraint messages_body_check check(
 (body is null or char_length(body)<=2000) and
 (coalesce(char_length(body),0)>0 or memory_id is not null or storage_path is not null or deleted_at is not null));
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check check(kind in ('text','photo','video','audio'));
alter table public.messages drop constraint if exists messages_storage_path_check;
alter table public.messages add constraint messages_storage_path_check check(storage_path is null or storage_path like sender_id::text||'/%');
create or replace function public.messages_attachment_guard() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
 if new.memory_id is not null and not exists(select 1 from public.shares s where s.memory_id=new.memory_id and s.connection_id=new.connection_id) then raise exception 'memory_not_available_to_friend'; end if;
 if new.storage_path is not null and new.storage_path not like new.sender_id::text||'/%' then raise exception 'invalid_message_file'; end if;
 if char_length(coalesce(new.body,''))=0 and new.memory_id is null and new.storage_path is null and new.deleted_at is null then raise exception 'empty_message'; end if;
 if char_length(coalesce(new.body,''))>2000 then raise exception 'message_too_long'; end if;
 return new;
end $$;
create or replace function public.memory_ui_message_sync() returns trigger
language plpgsql set search_path = '' as $$
begin
 if new.quote_id is not null then new.quoted_message_id:=new.quote_id; elsif new.quoted_message_id is not null then new.quote_id:=new.quoted_message_id; end if;
 return new;
end $$;
drop trigger if exists memory_ui_message_sync on public.messages;
create trigger memory_ui_message_sync before insert or update on public.messages for each row execute function public.memory_ui_message_sync();
create or replace function public.messages_ui_edit_guard() returns trigger language plpgsql set search_path = '' as $$
begin
 if new.id<>old.id or new.connection_id<>old.connection_id or new.sender_id<>old.sender_id or new.created_at<>old.created_at then raise exception 'message_identity_locked'; end if;
 if new.body is distinct from old.body and old.created_at<now()-interval '15 minutes' and new.deleted_at is null then raise exception 'edit_window_closed'; end if;
 return new;
end $$;
drop trigger if exists messages_ui_edit_guard on public.messages;
create trigger messages_ui_edit_guard before update on public.messages for each row execute function public.messages_ui_edit_guard();
drop policy if exists messages_update_own on public.messages;
create policy messages_update_own on public.messages for update to authenticated using(sender_id=auth.uid() and connection_id in(select public.my_connections())) with check(sender_id=auth.uid() and connection_id in(select public.my_connections()));
grant update on public.messages to authenticated;

create table if not exists public.message_hidden(message_id uuid not null references public.messages(id) on delete cascade,user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,hidden_at timestamptz not null default now(),primary key(message_id,user_id));
alter table public.message_hidden enable row level security;
drop policy if exists message_hidden_own on public.message_hidden;
create policy message_hidden_own on public.message_hidden for all to authenticated using(user_id=auth.uid() and exists(select 1 from public.messages m where m.id=message_id and m.connection_id in(select public.my_connections()))) with check(user_id=auth.uid() and exists(select 1 from public.messages m where m.id=message_id and m.connection_id in(select public.my_connections())));
create table if not exists public.message_stars(message_id uuid not null references public.messages(id) on delete cascade,user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,created_at timestamptz not null default now(),primary key(message_id,user_id));
alter table public.message_stars enable row level security;
drop policy if exists message_stars_own on public.message_stars;
create policy message_stars_own on public.message_stars for all to authenticated using(user_id=auth.uid() and exists(select 1 from public.messages m where m.id=message_id and m.connection_id in(select public.my_connections()))) with check(user_id=auth.uid() and exists(select 1 from public.messages m where m.id=message_id and m.connection_id in(select public.my_connections())));
create table if not exists public.chat_settings(user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,connection_id uuid not null references public.connections(id) on delete cascade,wallpaper text,muted boolean not null default false,hide_previews boolean not null default false,updated_at timestamptz not null default now(),primary key(user_id,connection_id));
alter table public.chat_settings enable row level security;
drop policy if exists chat_settings_own on public.chat_settings;
create policy chat_settings_own on public.chat_settings for all to authenticated using(user_id=auth.uid() and connection_id in(select public.my_connections())) with check(user_id=auth.uid() and connection_id in(select public.my_connections()));
create table if not exists public.message_reads(message_id uuid not null references public.messages(id) on delete cascade,user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,read_at timestamptz not null default now(),primary key(message_id,user_id));
alter table public.message_reads enable row level security;
drop policy if exists message_reads_pair on public.message_reads;
create policy message_reads_pair on public.message_reads for all to authenticated using(user_id=auth.uid() and exists(select 1 from public.messages m where m.id=message_id and m.connection_id in(select public.my_connections()))) with check(user_id=auth.uid() and exists(select 1 from public.messages m where m.id=message_id and m.connection_id in(select public.my_connections()) and m.sender_id<>auth.uid()));
create table if not exists public.chat_presence(user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,connection_id uuid not null references public.connections(id) on delete cascade,typing boolean not null default false,online boolean not null default false,updated_at timestamptz not null default now(),primary key(user_id,connection_id));
alter table public.chat_presence enable row level security;
drop policy if exists chat_presence_pair on public.chat_presence;
create policy chat_presence_pair on public.chat_presence for all to authenticated using(user_id=auth.uid() and connection_id in(select public.my_connections())) with check(user_id=auth.uid() and connection_id in(select public.my_connections()));

create table if not exists public.blocks(blocker_id uuid not null references public.profiles(id) on delete cascade,blocked_id uuid not null references public.profiles(id) on delete cascade,created_at timestamptz not null default now(),primary key(blocker_id,blocked_id),check(blocker_id<>blocked_id));
alter table public.blocks enable row level security;
drop policy if exists blocks_own on public.blocks;
create policy blocks_own on public.blocks for select to authenticated using(blocker_id=auth.uid());
create table if not exists public.reports(id uuid primary key default gen_random_uuid(),reporter_id uuid not null references public.profiles(id) on delete cascade,reported_id uuid not null references public.profiles(id) on delete cascade,reason text not null check(char_length(reason) between 1 and 2000),created_at timestamptz not null default now(),check(reporter_id<>reported_id));
alter table public.reports enable row level security;
create or replace function public.block_user(p_user uuid) returns void language plpgsql security definer set search_path = '' as $$
begin
 if auth.uid() is null or p_user=auth.uid() then raise exception 'invalid_user'; end if;
 insert into public.blocks(blocker_id,blocked_id) values(auth.uid(),p_user) on conflict do nothing;
 update public.invitations set status='cancelled',approval_status='declined' where status='pending' and ((inviter_id=auth.uid() and requested_by=p_user) or (inviter_id=p_user and requested_by=auth.uid()));
end $$;
create or replace function public.report_user(p_user uuid,p_reason text) returns uuid language plpgsql security definer set search_path = '' as $$
declare rid uuid;
begin
 if auth.uid() is null or p_user=auth.uid() or char_length(trim(coalesce(p_reason,''))) not between 1 and 2000 then raise exception 'invalid_report'; end if;
 insert into public.reports(reporter_id,reported_id,reason) values(auth.uid(),p_user,trim(p_reason)) returning id into rid; return rid;
end $$;

drop function if exists public.list_invitation_requests();
create function public.list_invitation_requests() returns table(invitation_id uuid,requester_id uuid,requester_name text,requested_at timestamptz)
language sql stable security definer set search_path = '' as $$
 select i.id,i.requested_by,p.display_name,i.created_at from public.invitations i join public.profiles p on p.id=i.requested_by where i.inviter_id=auth.uid() and i.status='pending' and i.approval_status='requested'
$$;
grant execute on function public.list_invitation_requests() to authenticated;
create or replace function public.pending_invitation(p_code text) returns public.invitations language plpgsql security definer set search_path = '' as $$
declare inv public.invitations; rl public.invitation_rate_limits; normalized text;
begin
 if auth.uid() is null then raise exception 'not_signed_in'; end if;
 select * into rl from public.invitation_rate_limits where user_id=auth.uid() for update;
 if found and rl.blocked_until>now() then raise exception 'too_many_tries'; end if;
 if found and rl.blocked_until is not null and rl.blocked_until<=now() then delete from public.invitation_rate_limits where user_id=auth.uid(); end if;
 normalized:=upper(regexp_replace(coalesce(p_code,''),'[^A-Za-z0-9]','','g'));
 select * into inv from public.invitations where code_hash=encode(sha256(convert_to(normalized,'UTF8')),'hex') and status='pending' and (expires_at is null or expires_at>now()) for update;
 if not found or inv.inviter_id=auth.uid() or exists(select 1 from public.blocks where (blocker_id=auth.uid() and blocked_id=inv.inviter_id) or (blocker_id=inv.inviter_id and blocked_id=auth.uid())) then
   insert into public.invitation_rate_limits(user_id,attempts,window_started) values(auth.uid(),1,now()) on conflict(user_id) do update set attempts=case when public.invitation_rate_limits.window_started<now()-interval '1 hour' then 1 else public.invitation_rate_limits.attempts+1 end,window_started=case when public.invitation_rate_limits.window_started<now()-interval '1 hour' then now() else public.invitation_rate_limits.window_started end;
   update public.invitation_rate_limits set blocked_until=now()+interval '15 minutes' where user_id=auth.uid() and attempts>=5 and blocked_until is null;
   raise exception 'invalid_code';
 end if;
 return inv;
end $$;

create table if not exists public.memory_reactions(memory_id uuid not null references public.memories(id) on delete cascade,user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,emoji text not null check(emoji in ('❤️','😂','🥺','🔥')),created_at timestamptz not null default now(),primary key(memory_id,user_id));
alter table public.memory_reactions enable row level security;
drop policy if exists memory_reactions_pair on public.memory_reactions;
create policy memory_reactions_pair on public.memory_reactions for all to authenticated using(user_id=auth.uid() and public.can_view(memory_id)) with check(user_id=auth.uid() and public.can_view(memory_id));
alter table public.message_reactions drop constraint if exists message_reactions_emoji_check;
alter table public.message_reactions add constraint message_reactions_emoji_check check(emoji in ('❤️','😂','🥰','😮','🙏','🥺','🔥','👍','😍'));
create or replace function public.can_read_object(object_name text) returns boolean language sql stable security definer set search_path = '' as $$
 select split_part(object_name,'/',1)=auth.uid()::text or exists(select 1 from public.memories m join public.shares s on s.memory_id=m.id where m.storage_path=object_name and s.connection_id in(select public.my_connections())) or exists(select 1 from public.messages m where m.storage_path=object_name and m.connection_id in(select public.my_connections())) or exists(select 1 from public.profiles p join public.connection_members cm on cm.user_id=p.id where p.avatar_path=object_name and cm.connection_id in(select public.my_connections()))
$$;
update storage.buckets set allowed_mime_types=array['image/jpeg','image/png','image/webp','image/heic','video/mp4','video/quicktime','audio/mp4','audio/mpeg','audio/wav','audio/ogg','audio/webm'] where id='memories';

grant select,insert,update,delete on public.message_hidden,public.message_stars,public.chat_settings,public.message_reads,public.chat_presence,public.blocks,public.memory_reactions to authenticated;
grant execute on function public.block_user(uuid),public.report_user(uuid,text) to authenticated;
revoke all on public.message_hidden,public.message_stars,public.chat_settings,public.message_reads,public.chat_presence,public.blocks,public.reports,public.memory_reactions from anon;
notify pgrst,'reload schema';
commit;
