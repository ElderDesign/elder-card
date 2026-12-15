-- Elder Card: short links (?c=CODE, /c/CODE) and a preview picture per card.
-- Run once in Supabase → SQL Editor. Safe to run again.
--
-- What the public (publishable) key may do, and nothing more:
--   * add a new card (it cannot read the list, change or delete cards)
--   * read ONE card by its code, through get_card()
--   * upload a new preview picture (cannot overwrite or delete one); pictures are public to view

-- 1. the cards: a code and the card's settings (the same text that a long link carries)
create table if not exists public.cards (
  code       text primary key check (code ~ '^[A-Za-z0-9]{8}$'),
  params     text not null check (length(params) between 1 and 6000),
  created_at timestamptz not null default now()
);
alter table public.cards enable row level security;

drop policy if exists "cards: anyone can add one" on public.cards;
create policy "cards: anyone can add one" on public.cards
  for insert to anon, authenticated with check (true);
-- no select / update / delete policies: nobody can list, change or remove cards with the public key

-- one card by its code (the only way to read a card)
create or replace function public.get_card(c text)
returns text language sql stable security definer set search_path = public
as $$ select params from public.cards where code = c $$;
revoke all on function public.get_card(text) from public;
grant execute on function public.get_card(text) to anon, authenticated;

-- 2. the preview pictures: a public bucket, JPEG/PNG up to 1 MB, named CODE.jpg
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('previews', 'previews', true, 1048576, array['image/jpeg', 'image/png'])
on conflict (id) do update set public = true, file_size_limit = 1048576, allowed_mime_types = array['image/jpeg', 'image/png'];

drop policy if exists "previews: anyone can upload a new one" on storage.objects;
create policy "previews: anyone can upload a new one" on storage.objects
  for insert to anon, authenticated
  with check (bucket_id = 'previews' and name ~ '^[A-Za-z0-9]{8}\.jpg$');
