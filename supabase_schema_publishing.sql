-- Throught the Books — Publishing Ecosystem Migration
-- Extends supabase_schema.sql without modifying existing tables.
-- Run this in the Supabase SQL Editor after the base schema.

-- 1. Extend profiles with role
alter table profiles add column if not exists role text default 'reader' check (role in ('reader', 'author', 'admin'));
alter table profiles add column if not exists full_name text;
alter table profiles add column if not exists phone text;
alter table profiles add column if not exists country text;
alter table profiles add column if not exists bio text;
alter table profiles add column if not exists email_verified boolean default false;
alter table profiles add column if not exists author_approved boolean default false;
alter table profiles add column if not exists author_status text default null check (author_status in ('pending', 'approved', 'rejected', 'suspended'));

-- 1b. Auto-create a profile row when a user signs up.
-- Needed because email confirmation means there is no session during signUp(),
-- so the client cannot insert the profile itself (RLS blocks it).
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email, username, full_name, role)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'username', split_part(new.email, '@', 1)),
    coalesce(new.raw_user_meta_data->>'role', 'reader')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- 2. authors table (author profiles, storefront, verification)
create table if not exists authors (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade unique not null,
  pen_name text,
  biography text,
  avatar_url text,
  storefront_slug text unique,
  country text,
  preferred_language text default 'en',
  writing_genres text[] default '{}',
  social_links jsonb default '{}',
  website text,
  verification_status text default 'pending' check (verification_status in ('pending', 'approved', 'rejected', 'suspended')),
  copyright_declaration boolean default false,
  terms_agreed boolean default false,
  identity_verified boolean default false,
  admin_feedback text,
  reviewed_at timestamp with time zone,
  commission_rate numeric default 15, -- percentage
  payout_email text,
  payout_bank text,
  payout_ifsc text,
  payout_account text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 3. books (author-published books, extends catalog concept)
create table if not exists author_books (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references authors(id) on delete cascade not null,
  title text not null,
  subtitle text,
  description text,
  synopsis text,
  genre text,
  subgenre text,
  language text default 'en',
  publication_date date,
  isbn text,
  edition text,
  page_count integer,
  copyright_info text,
  keywords text[] default '{}',
  age_suitability text,
  table_of_contents jsonb default '[]',
  cover_url text,
  back_cover_url text,
  spine_url text,
  publication_status text default 'draft' check (publication_status in ('draft', 'submitted_for_review', 'under_review', 'changes_requested', 'approved', 'published', 'rejected', 'suspended')),
  admin_feedback text,
  reviewed_at timestamp with time zone,
  is_free boolean default false,
  digital_price numeric default 0,
  currency text default 'INR',
  avg_rating numeric default 0,
  review_count integer default 0,
  total_views integer default 0,
  total_sales integer default 0,
  featured boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 4. book_editions (digital + physical formats)
create table if not exists book_editions (
  id uuid default gen_random_uuid() primary key,
  book_id uuid references author_books(id) on delete cascade not null,
  format text not null check (format in ('digital_pdf', 'digital_epub', 'paperback', 'hardcover')),
  file_storage_path text, -- private, not exposed publicly
  preview_file_path text,
  price numeric default 0,
  currency text default 'INR',
  isbn text,
  page_count integer,
  dimensions text,
  paper_type text,
  cover_type text,
  printing_type text check (printing_type in ('bw', 'color')),
  stock_quantity integer default 0,
  fulfilment_type text default 'author_managed' check (fulfilment_type in ('author_managed', 'print_on_demand')),
  is_active boolean default true,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 5. inventory (physical stock tracking)
create table if not exists inventory (
  id uuid default gen_random_uuid() primary key,
  edition_id uuid references book_editions(id) on delete cascade not null,
  stock_quantity integer default 0,
  reserved_quantity integer default 0,
  fulfilment_type text default 'author_managed',
  last_restocked timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 6. orders
create table if not exists orders (
  id uuid default gen_random_uuid() primary key,
  customer_id uuid references auth.users on delete cascade not null,
  order_number text unique not null,
  subtotal numeric default 0,
  shipping_cost numeric default 0,
  tax_amount numeric default 0,
  total_amount numeric default 0,
  currency text default 'INR',
  payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded', 'partially_refunded')),
  order_status text default 'order_placed' check (order_status in ('order_placed', 'payment_confirmed', 'processing', 'ready_for_dispatch', 'shipped', 'out_for_delivery', 'delivered', 'cancelled', 'return_requested', 'refunded')),
  customer_name text,
  customer_email text,
  customer_phone text,
  shipping_address text,
  postal_code text,
  state text,
  country text,
  tracking_number text,
  tracking_url text,
  admin_notes text,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  updated_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 7. order_items
create table if not exists order_items (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references orders(id) on delete cascade not null,
  edition_id uuid references book_editions(id) on delete cascade not null,
  author_id uuid references authors(id) on delete cascade not null,
  quantity integer default 1,
  unit_price numeric default 0,
  author_earning numeric default 0,
  commission numeric default 0,
  currency text default 'INR',
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 8. payments
create table if not exists payments (
  id uuid default gen_random_uuid() primary key,
  order_id uuid references orders(id) on delete cascade not null,
  payment_provider text default 'razorpay',
  provider_reference text unique,
  amount numeric default 0,
  currency text default 'INR',
  payment_status text default 'pending' check (payment_status in ('pending', 'paid', 'failed', 'refunded')),
  paid_at timestamp with time zone,
  raw_response jsonb,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 9. royalty_ledger (auditable author earnings)
create table if not exists royalty_ledger (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references authors(id) on delete cascade not null,
  order_item_id uuid references order_items(id),
  gross_amount numeric default 0,
  commission numeric default 0,
  deductions numeric default 0,
  net_amount numeric default 0,
  currency text default 'INR',
  payout_status text default 'pending' check (payout_status in ('pending', 'paid', 'withheld')),
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 10. payouts
create table if not exists payouts (
  id uuid default gen_random_uuid() primary key,
  author_id uuid references authors(id) on delete cascade not null,
  amount numeric default 0,
  currency text default 'INR',
  payout_status text default 'pending' check (payout_status in ('pending', 'processing', 'paid', 'failed')),
  transaction_reference text,
  paid_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 11. reviews
create table if not exists reviews (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  book_id uuid references author_books(id) on delete cascade not null,
  order_id uuid references orders(id), -- only buyers can review
  rating integer not null check (rating >= 1 and rating <= 5),
  review_text text,
  is_verified_purchase boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, book_id, order_id)
);

-- 12. wishlist
create table if not exists wishlist (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  book_id uuid references author_books(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(user_id, book_id)
);

-- 13. notifications
create table if not exists notifications (
  id uuid default gen_random_uuid() primary key,
  user_id uuid references auth.users on delete cascade not null,
  title text not null,
  message text,
  type text default 'info',
  read_status boolean default false,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 14. book_submissions (admin review queue)
create table if not exists book_submissions (
  id uuid default gen_random_uuid() primary key,
  book_id uuid references author_books(id) on delete cascade not null,
  submitted_by uuid references auth.users on delete cascade not null,
  review_status text default 'pending' check (review_status in ('pending', 'approved', 'rejected', 'changes_requested')),
  admin_feedback text,
  reviewed_by uuid references auth.users,
  reviewed_at timestamp with time zone,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null
);

-- 15. author_follows
create table if not exists author_follows (
  id uuid default gen_random_uuid() primary key,
  follower_id uuid references auth.users on delete cascade not null,
  author_id uuid references authors(id) on delete cascade not null,
  created_at timestamp with time zone default timezone('utc'::text, now()) not null,
  unique(follower_id, author_id)
);

-- 16. Indexes
create index if not exists idx_profiles_role on profiles(role);
create index if not exists idx_authors_user_id on authors(user_id);
create index if not exists idx_authors_slug on authors(storefront_slug);
create index if not exists idx_author_books_author_id on author_books(author_id);
create index if not exists idx_author_books_status on author_books(publication_status);
create index if not exists idx_book_editions_book_id on book_editions(book_id);
create index if not exists idx_orders_customer_id on orders(customer_id);
create index if not exists idx_orders_order_number on orders(order_number);
create index if not exists idx_order_items_order_id on order_items(order_id);
create index if not exists idx_order_items_edition_id on order_items(edition_id);
create index if not exists idx_payments_order_id on payments(order_id);
create index if not exists idx_royalty_ledger_author on royalty_ledger(author_id);
create index if not exists idx_reviews_book_id on reviews(book_id);
create index if not exists idx_wishlist_user_id on wishlist(user_id);
create index if not exists idx_notifications_user_id on notifications(user_id);
create index if not exists idx_book_submissions_status on book_submissions(review_status);

-- 17. RLS
alter table authors enable row level security;
alter table author_books enable row level security;
alter table book_editions enable row level security;
alter table inventory enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table payments enable row level security;
alter table royalty_ledger enable row level security;
alter table payouts enable row level security;
alter table reviews enable row level security;
alter table wishlist enable row level security;
alter table notifications enable row level security;
alter table book_submissions enable row level security;
alter table author_follows enable row level security;

-- Authors: public read, owner write
create policy "Authors are viewable by everyone" on authors for select using (true);
create policy "Authors can update own profile" on authors for all using (auth.uid() = user_id);

-- author_books: public read published; authors manage own; admins manage all
create policy "Published books are viewable by everyone" on author_books for select using (publication_status = 'published');
create policy "Authors manage own books" on author_books for all using (
  exists (select 1 from authors where authors.id = author_books.author_id and authors.user_id = auth.uid())
);
create policy "Admins manage all books" on author_books for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- book_editions: public read active; authors manage own
create policy "Active editions are viewable by everyone" on book_editions for select using (is_active = true);
create policy "Authors manage own editions" on book_editions for all using (
  exists (
    select 1 from author_books ab
    join authors a on a.id = ab.author_id
    where ab.id = book_editions.book_id and a.user_id = auth.uid()
  )
);

-- orders: customers read own, authors read own items, admins all
create policy "Customers manage own orders" on orders for all using (auth.uid() = customer_id);
create policy "Authors read orders for their books" on orders for select using (
  exists (
    select 1 from order_items oi
    join author_books ab on ab.id = (select book_id from book_editions where id = oi.edition_id)
    join authors a on a.id = ab.author_id
    where oi.order_id = orders.id and a.user_id = auth.uid()
  )
);
create policy "Admins manage all orders" on orders for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- order_items: related access
create policy "Order items viewable by parties" on order_items for all using (
  auth.uid() in (
    select customer_id from orders where id = order_id
    union
    select author_id from order_items where id = order_items.id
  )
  or exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- payments: related parties + admins
create policy "Payments viewable by parties" on payments for all using (
  exists (select 1 from orders where orders.id = payments.order_id and orders.customer_id = auth.uid())
  or exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- royalty_ledger: author own + admins
create policy "Authors view own royalties" on royalty_ledger for select using (
  exists (select 1 from authors where authors.id = royalty_ledger.author_id and authors.user_id = auth.uid())
);
create policy "Admins view all royalties" on royalty_ledger for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- payouts: author own + admins
create policy "Authors view own payouts" on payouts for select using (
  exists (select 1 from authors where authors.id = payouts.author_id and authors.user_id = auth.uid())
);
create policy "Admins manage all payouts" on payouts for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- reviews: public read, authenticated insert own
create policy "Reviews are viewable by everyone" on reviews for select using (true);
create policy "Users can insert own review" on reviews for insert with check (auth.uid() = user_id);
create policy "Users can update own review" on reviews for update using (auth.uid() = user_id);

-- wishlist: users manage own
create policy "Users manage own wishlist" on wishlist for all using (auth.uid() = user_id);

-- notifications: users manage own
create policy "Users manage own notifications" on notifications for all using (auth.uid() = user_id);

-- book_submissions: authors submit own, admins manage
create policy "Authors manage own submissions" on book_submissions for all using (auth.uid() = submitted_by);
create policy "Admins manage all submissions" on book_submissions for all using (
  exists (select 1 from profiles where profiles.id = auth.uid() and profiles.role = 'admin')
);

-- author_follows: public read, users manage own follows
create policy "Author follows are viewable by everyone" on author_follows for select using (true);
create policy "Users manage own follows" on author_follows for all using (auth.uid() = follower_id);

-- 18. Helper: updated_at triggers
create or replace function update_updated_at_column()
returns trigger as $$
begin
  new.updated_at = timezone('utc'::text, now());
  return new;
end;
$$ language plpgsql;

create trigger update_authors_updated_at before update on authors for each row execute function update_updated_at_column();
create trigger update_author_books_updated_at before update on author_books for each row execute function update_updated_at_column();
create trigger update_book_editions_updated_at before update on book_editions for each row execute function update_updated_at_column();
create trigger update_inventory_updated_at before update on inventory for each row execute function update_updated_at_column();
create trigger update_orders_updated_at before update on orders for each row execute function update_updated_at_column();
