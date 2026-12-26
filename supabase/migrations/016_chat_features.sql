begin;

-- Chat organization and privacy settings.
alter table public.chat_settings
  add column if not exists pinned boolean not null default false,
  add column if not exists archived boolean not null default false,
  add column if not exists mute_until timestamptz,
  add column if not exists disappearing_seconds integer not null default 0,
  add column if not exists lock_hash text;
alter table public.chat_settings drop constraint if exists chat_settings_disappearing_seconds_check;
alter table public.chat_settings add constraint chat_settings_disappearing_seconds_check
  check (disappearing_seconds in (0, 86400, 604800, 7776000));

alter table public.profiles add column if not exists read_receipts boolean not null default true;

alter table public.messages
  add column if not exists expires_at timestamptz,
  add column if not exists pinned_until timestamptz,
  add column if not exists view_once boolean not null default false,
  add column if not exists opened_at timestamptz,
  add column if not exists file_name text;
alter table public.messages drop constraint if exists messages_kind_check;
alter table public.messages add constraint messages_kind_check
  check (kind in ('text','photo','video','audio','file','location','poll','event','system'));

-- Polls and votes are scoped through their parent private one-to-one message.
create table if not exists public.polls (
  message_id uuid primary key references public.messages(id) on delete cascade,
  created_by uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  question text not null check (char_length(trim(question)) between 1 and 500),
  options jsonb not null check (jsonb_typeof(options)='array' and jsonb_array_length(options) between 2 and 12),
  multiple boolean not null default false,
  closes_at timestamptz,
  created_at timestamptz not null default now()
);
alter table public.polls enable row level security;
drop policy if exists polls_pair on public.polls;
create policy polls_pair on public.polls for all to authenticated
  using (exists(select 1 from public.messages m where m.id=polls.message_id and m.connection_id in(select public.my_connections())))
  with check (created_by=auth.uid() and exists(select 1 from public.messages m where m.id=polls.message_id and m.sender_id=auth.uid() and m.connection_id in(select public.my_connections())));

create table if not exists public.poll_votes (
  message_id uuid not null references public.polls(message_id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  option_indexes smallint[] not null check (cardinality(option_indexes) between 1 and 12),
  updated_at timestamptz not null default now(),
  primary key(message_id,user_id)
);
alter table public.poll_votes enable row level security;
drop policy if exists poll_votes_pair on public.poll_votes;
create policy poll_votes_pair on public.poll_votes for all to authenticated
  using (user_id=auth.uid() and exists(select 1 from public.messages m where m.id=poll_votes.message_id and m.connection_id in(select public.my_connections())))
  with check (user_id=auth.uid() and exists(select 1 from public.messages m where m.id=poll_votes.message_id and m.connection_id in(select public.my_connections())));

-- Events and RSVP answers are also private to the two chat members.
create table if not exists public.chat_events (
  message_id uuid primary key references public.messages(id) on delete cascade,
  created_by uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  title text not null check (char_length(trim(title)) between 1 and 160),
  details text not null default '' check (char_length(details)<=2000),
  starts_at timestamptz not null,
  place text not null default '' check (char_length(place)<=300),
  created_at timestamptz not null default now()
);
alter table public.chat_events enable row level security;
drop policy if exists chat_events_pair on public.chat_events;
create policy chat_events_pair on public.chat_events for all to authenticated
  using (exists(select 1 from public.messages m where m.id=chat_events.message_id and m.connection_id in(select public.my_connections())))
  with check (created_by=auth.uid() and exists(select 1 from public.messages m where m.id=chat_events.message_id and m.sender_id=auth.uid() and m.connection_id in(select public.my_connections())));

create table if not exists public.chat_event_rsvps (
  message_id uuid not null references public.chat_events(message_id) on delete cascade,
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  response text not null check (response in ('yes','no','maybe')),
  updated_at timestamptz not null default now(),
  primary key(message_id,user_id)
);
alter table public.chat_event_rsvps enable row level security;
drop policy if exists chat_event_rsvps_pair on public.chat_event_rsvps;
create policy chat_event_rsvps_pair on public.chat_event_rsvps for all to authenticated
  using (user_id=auth.uid() and exists(select 1 from public.messages m where m.id=chat_event_rsvps.message_id and m.connection_id in(select public.my_connections())))
  with check (user_id=auth.uid() and exists(select 1 from public.messages m where m.id=chat_event_rsvps.message_id and m.connection_id in(select public.my_connections())));

-- Messages scheduled by a user can only target their own two-person chats.
create table if not exists public.scheduled_messages (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null default auth.uid() references public.profiles(id) on delete cascade,
  connection_id uuid not null references public.connections(id) on delete cascade,
  body text not null check (char_length(trim(body)) between 1 and 4000),
  send_at timestamptz not null,
  sent_at timestamptz,
  cancelled_at timestamptz,
  created_at timestamptz not null default now(),
  check (send_at between created_at + interval '10 minutes' and created_at + interval '14 days')
);
alter table public.scheduled_messages enable row level security;
drop policy if exists scheduled_messages_own on public.scheduled_messages;
create policy scheduled_messages_own on public.scheduled_messages for all to authenticated
  using (user_id=auth.uid() and connection_id in(select public.my_connections()))
  with check (user_id=auth.uid() and connection_id in(select public.my_connections()));

-- Allow common documents in the existing private media bucket.
update storage.buckets set allowed_mime_types=array[
  'image/jpeg','image/png','image/webp','image/heic','video/mp4','video/quicktime',
  'audio/mp4','audio/mpeg','audio/wav','audio/ogg','audio/webm',
  'application/pdf','text/plain','application/zip',
  'application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel','application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
] where id='memories';

grant select,insert,update,delete on public.polls,public.poll_votes,public.chat_events,public.chat_event_rsvps,public.scheduled_messages to authenticated;
revoke all on public.polls,public.poll_votes,public.chat_events,public.chat_event_rsvps,public.scheduled_messages from anon;
notify pgrst,'reload schema';
commit;
