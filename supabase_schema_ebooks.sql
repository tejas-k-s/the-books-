-- THE BOOKS — Ebook Library Migration
-- Run this in the Supabase SQL Editor to add ebook support to the existing books table.
-- This extends supabase_schema.sql without modifying existing tables.

-- 1. Add ebook fields to the books table
alter table books add column if not exists ebook_format text check (ebook_format in ('epub', 'pdf', 'txt', 'html'));
alter table books add column if not exists ebook_file_url text;
alter table books add column if not exists source_provider text;
alter table books add column if not exists source_book_id text;
alter table books add column if not exists source_url text;
alter table books add column if not exists licence_name text;
alter table books add column if not exists licence_url text;
alter table books add column if not exists redistribution_allowed boolean default false;
alter table books add column if not exists access_type text check (access_type in ('full_text', 'preview', 'external_link', 'metadata_only')) default 'metadata_only';

-- 2. Add indexes for ebook fields
create index if not exists idx_books_ebook_format on books(ebook_format);
create index if not exists idx_books_source_provider on books(source_provider);
create index if not exists idx_books_access_type on books(access_type);
create index if not exists idx_books_redistribution on books(redistribution_allowed);

-- 3. Extend user_library with ebook-specific progress fields
alter table user_library add column if not exists current_chapter text;
alter table user_library add column if not exists current_chapter_index integer;
alter table user_library add column if not exists progress_percentage numeric default 0;

-- 4. Extend bookmarks with chapter_index and title
alter table bookmarks add column if not exists chapter_index integer;
alter table bookmarks add column if not exists bookmark_title text;

-- 5. Create reading_notes table (if not exists)
create table if not exists reading_notes (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  book_id uuid references books(id) on delete cascade not null,
  chapter text,
  chapter_index integer,
  note_content text not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. Extend reading_history with chapter index
alter table reading_history add column if not exists last_chapter_index integer;

-- 7. Indexes for new tables/fields
create index if not exists idx_reading_notes_user_id on reading_notes(user_id);
create index if not exists idx_reading_notes_book_id on reading_notes(book_id);
create index if not exists idx_reading_history_chapter_index on reading_history(last_chapter_index);

-- 8. RLS for reading_notes
alter table reading_notes enable row level security;
create policy "Users manage own reading notes" on reading_notes
  for all using (auth.uid() = user_id);

-- 9. Helper: update updated_at on reading_notes
create or replace function update_reading_notes_updated_at()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger update_reading_notes_updated_at
  before update on reading_notes
  for each row
  execute function update_reading_notes_updated_at();