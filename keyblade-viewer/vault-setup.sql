-- Run once in this project's SQL editor. No public access.
begin;
insert into storage.buckets (id,name,public) values ('keyblade-vault','keyblade-vault',false) on conflict (id) do update set public=false;
create table if not exists public.keyblade_vault_bundles (
  owner_id uuid not null references auth.users(id) on delete cascade,
  bundle_id uuid not null,
  manifest jsonb not null,
  updated_at timestamptz not null default now(),
  primary key(owner_id,bundle_id)
);
alter table public.keyblade_vault_bundles enable row level security;
revoke all on public.keyblade_vault_bundles from anon;
grant select,insert,update on public.keyblade_vault_bundles to authenticated;
drop policy if exists "keyblade own bundle read" on public.keyblade_vault_bundles;
create policy "keyblade own bundle read" on public.keyblade_vault_bundles for select to authenticated using (owner_id=(select auth.uid()));
drop policy if exists "keyblade own bundle insert" on public.keyblade_vault_bundles;
create policy "keyblade own bundle insert" on public.keyblade_vault_bundles for insert to authenticated with check (owner_id=(select auth.uid()));
drop policy if exists "keyblade own bundle update" on public.keyblade_vault_bundles;
create policy "keyblade own bundle update" on public.keyblade_vault_bundles for update to authenticated using (owner_id=(select auth.uid())) with check (owner_id=(select auth.uid()));
drop policy if exists "keyblade own files read" on storage.objects;
create policy "keyblade own files read" on storage.objects for select to authenticated using (bucket_id='keyblade-vault' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "keyblade own files insert" on storage.objects;
create policy "keyblade own files insert" on storage.objects for insert to authenticated with check (bucket_id='keyblade-vault' and (storage.foldername(name))[1]=(select auth.uid()::text));
drop policy if exists "keyblade own files update" on storage.objects;
create policy "keyblade own files update" on storage.objects for update to authenticated using (bucket_id='keyblade-vault' and (storage.foldername(name))[1]=(select auth.uid()::text)) with check (bucket_id='keyblade-vault' and (storage.foldername(name))[1]=(select auth.uid()::text));
commit;
