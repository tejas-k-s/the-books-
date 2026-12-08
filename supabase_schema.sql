-- Throught the Books — Supabase Database Schema
-- Run this in the Supabase SQL Editor to set up the database.
-- Then copy your project URL and anon key into .env

-- 1. Enable extensions
-- (uuid-ossp is usually enabled by default in Supabase)

-- 2. profiles table
create table if not exists profiles (
  id uuid references auth.users on delete cascade primary key,
  username text unique,
  email text,
  avatar_url text,
  preferred_language text default 'en',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. books table (catalog metadata from Open Library / other sources)
create table if not exists books (
  id uuid default gen_random_uuid() primary key,
  external_book_id text unique not null,
  title text not null,
  author text,
  description text,
  cover_url text,
  language text,
  publication_year integer,
  subjects text[],
  source text default 'open_library',
  availability_type text default 'metadata_only', -- public_domain, open_access, authorized, preview, metadata_only
  full_text_url text,
  preview_url text,
  isbn text[],
  publisher text[],
  page_count integer,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. user_library table (user's personal library with status + progress)
create table if not exists user_library (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  book_id uuid references books(id) on delete cascade not null,
  status text default 'to_read', -- to_read, reading, completed, saved
  reading_progress numeric default 0, -- 0-100
  listening_progress numeric default 0, -- 0-100
  last_position text, -- chapter / position string
  added_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, book_id)
);

-- 5. bookmarks table (saved reading positions per chapter)
create table if not exists bookmarks (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  book_id uuid references books(id) on delete cascade not null,
  chapter text,
  position numeric,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. summaries table (editorially prepared summaries)
create table if not exists summaries (
  id uuid default gen_random_uuid() primary key,
  book_id uuid references books(id) on delete cascade not null,
  summary_type text not null, -- 30s, 2min, 5min, chapter, takeaways
  summary_content text not null,
  source text, -- 'editorial', 'public_domain', etc.
  chapter_id text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. reading_history table (track reading sessions)
create table if not exists reading_history (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  book_id uuid references books(id) on delete cascade not null,
  reading_duration numeric default 0, -- minutes
  last_position text,
  accessed_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. user_preferences table
create table if not exists user_preferences (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade unique not null,
  preferred_genres text[] default '{}',
  preferred_theme text default 'dark', -- dark, light, sepia
  preferred_font_size integer default 18,
  preferred_reading_mode text default 'read', -- read, listen
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. Indexes
create index if not exists idx_books_external_book_id on books(external_book_id);
create index if not exists idx_books_source on books(source);
create index if not exists idx_books_availability on books(availability_type);
create index if not exists idx_user_library_user_id on user_library(user_id);
create index if not exists idx_user_library_book_id on user_library(book_id);
create index if not exists idx_bookmarks_user_id on bookmarks(user_id);
create index if not exists idx_summaries_book_id on summaries(book_id);
create unique index if not exists uniq_summaries_book_type on summaries(book_id, summary_type);
create index if not exists idx_reading_history_user_id on reading_history(user_id);
create index if not exists idx_profiles_username on profiles(username);

-- 10. Row Level Security
alter table profiles enable row level security;
alter table books enable row level security;
alter table user_library enable row level security;
alter table bookmarks enable row level security;
alter table summaries enable row level security;
alter table reading_history enable row level security;
alter table user_preferences enable row level security;

-- Profiles: users can read all profiles, update their own
create policy "Profiles are viewable by everyone" on profiles
  for select using (true);
create policy "Users can update own profile" on profiles
  for update using (auth.uid() = id);
create policy "Users can insert own profile" on profiles
  for insert with check (auth.uid() = id);

-- Books: everyone can read book metadata
create policy "Books are viewable by everyone" on books
  for select using (true);

-- user_library: users manage their own library
create policy "Users manage own library" on user_library
  for all using (auth.uid() = user_id);

-- bookmarks: users manage their own bookmarks
create policy "Users manage own bookmarks" on bookmarks
  for all using (auth.uid() = user_id);

-- summaries: everyone can read summaries
create policy "Summaries are viewable by everyone" on summaries
  for select using (true);

-- reading_history: users manage their own history
create policy "Users manage own reading history" on reading_history
  for all using (auth.uid() = user_id);

-- user_preferences: users manage their own preferences
create policy "Users manage own preferences" on user_preferences
  for all using (auth.uid() = user_id);

-- 11. Helper: update updated_at on user_library
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger update_user_library_updated_at
  before update on user_library
  for each row
  execute function update_updated_at_column();

create trigger update_user_preferences_updated_at
  before update on user_preferences
  for each row
  execute function update_updated_at_column();
