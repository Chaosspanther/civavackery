-- Reseñas y votos — ejecutar en SQL Editor si ya corriste schema.sql antes

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references public.profiles (id) on delete cascade,
  user_name text not null,
  rating smallint not null check (rating >= 1 and rating <= 5),
  comment text not null default '',
  created_at timestamptz not null default now(),
  constraint reviews_comment_length check (char_length(comment) <= 500),
  updated_at timestamptz not null default now()
);

create index if not exists reviews_created_at_idx
  on public.reviews (created_at desc);

create table if not exists public.review_votes (
  id uuid primary key default gen_random_uuid(),
  review_id uuid not null references public.reviews (id) on delete cascade,
  user_id uuid not null references public.profiles (id) on delete cascade,
  vote_type text not null check (vote_type in ('like', 'dislike')),
  created_at timestamptz not null default now(),
  unique (review_id, user_id)
);

create index if not exists review_votes_review_id_idx
  on public.review_votes (review_id);

alter table public.reviews enable row level security;
alter table public.review_votes enable row level security;

drop policy if exists "reviews_select_public" on public.reviews;
create policy "reviews_select_public"
  on public.reviews for select
  using (true);

drop policy if exists "reviews_insert_own" on public.reviews;
create policy "reviews_insert_own"
  on public.reviews for insert
  with check (auth.uid() = user_id);

drop policy if exists "reviews_update_own" on public.reviews;
create policy "reviews_update_own"
  on public.reviews for update
  using (auth.uid() = user_id);

drop policy if exists "review_votes_select_public" on public.review_votes;
create policy "review_votes_select_public"
  on public.review_votes for select
  using (true);

drop policy if exists "review_votes_insert_not_own_review" on public.review_votes;
create policy "review_votes_insert_not_own_review"
  on public.review_votes for insert
  with check (
    auth.uid() = user_id
    and not exists (
      select 1 from public.reviews r
      where r.id = review_id and r.user_id = auth.uid()
    )
  );

drop policy if exists "review_votes_update_own" on public.review_votes;
create policy "review_votes_update_own"
  on public.review_votes for update
  using (auth.uid() = user_id);

drop policy if exists "review_votes_delete_own" on public.review_votes;
create policy "review_votes_delete_own"
  on public.review_votes for delete
  using (auth.uid() = user_id);
