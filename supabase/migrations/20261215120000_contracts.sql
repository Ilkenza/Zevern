-- Contracts, written from templates.
--
-- Every job already had a quote and an invoice, and the paper between the two — the
-- contract the client signs before the deposit — lived in a document outside the app,
-- copied by hand for each client and filled in by hand: name, address, PIB, the price,
-- the number. That is the part of the work most likely to go out with the last client's
-- name still in it.
--
-- So two tables. A template is the text a person writes once, with `{{…}}` blanks in it;
-- a contract is one copy of a template, filled for one client and then free to be edited
-- on its own. The contract keeps the text it was made with — editing the template later
-- must never rewrite a contract somebody has already signed.

-- --------------------------------------------------------------- the client, on paper

-- A contract names the client the way a court would: the registered address, the tax
-- and company numbers, who signs for them. None of that was on a client, because a quote
-- never needed it.
--
-- `entity` is the one that decides which template fits. A company is paid under one kind
-- of contract and a private person under another — different tax, and a person has a
-- fourteen-day right to withdraw that a company does not — so a client has to say which
-- it is before the app can choose for them. Null means not said yet, and the choice is
-- then left to the person.
alter table public.clients
  add column if not exists entity text check (entity in ('company', 'person')),
  add column if not exists legal_address text,
  add column if not exists tax_id text,
  add column if not exists company_no text,
  add column if not exists email text,
  add column if not exists phone text,
  add column if not exists represented_by text;

-- And the same for the person writing the contract: the account the client pays into,
-- and a phone, are on every contract and were nowhere on the profile.
alter table public.profiles
  add column if not exists business_phone text,
  add column if not exists bank_account text;

-- -------------------------------------------------------------------- the templates

create table if not exists public.contract_templates (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null,
  body       text not null default '',
  -- Which client this template is written for. Null on either one means it fits any,
  -- so a single all-purpose template still gets suggested.
  region     text check (region in ('domestic', 'foreign')),
  entity     text check (entity in ('company', 'person')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint contract_templates_id_user_key unique (id, user_id)
);

-- --------------------------------------------------------------------- the contracts

create table if not exists public.contracts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  number      text not null,
  title       text not null,
  client_id   uuid,
  quote_id    uuid,
  template_id uuid,
  status      text not null default 'draft'
              check (status in ('draft', 'sent', 'signed', 'cancelled')),
  body        text not null default '',
  signed_at   date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

-- Ownership in the keys, not only in the policies. RLS stops anybody reading another
-- account's rows; it does not stop an insert that carries your user_id and somebody
-- else's client_id. With the pair in the foreign key, that row cannot exist.
--
-- `set null (column)` clears only the link: deleting a client must not take the contract
-- signed with them, and must not try to null `user_id` alongside it.
alter table public.clients drop constraint if exists clients_id_user_key;
alter table public.clients add constraint clients_id_user_key unique (id, user_id);
alter table public.quotes drop constraint if exists quotes_id_user_key;
alter table public.quotes add constraint quotes_id_user_key unique (id, user_id);

alter table public.contracts drop constraint if exists contracts_client_fkey;
alter table public.contracts add constraint contracts_client_fkey
  foreign key (client_id, user_id) references public.clients (id, user_id)
  on delete set null (client_id);

alter table public.contracts drop constraint if exists contracts_quote_fkey;
alter table public.contracts add constraint contracts_quote_fkey
  foreign key (quote_id, user_id) references public.quotes (id, user_id)
  on delete set null (quote_id);

alter table public.contracts drop constraint if exists contracts_template_fkey;
alter table public.contracts add constraint contracts_template_fkey
  foreign key (template_id, user_id) references public.contract_templates (id, user_id)
  on delete set null (template_id);

create index if not exists contract_templates_user_id_idx on public.contract_templates (user_id);
create index if not exists contracts_user_id_idx on public.contracts (user_id);
create index if not exists contracts_client_id_idx on public.contracts (client_id);
create index if not exists contracts_quote_id_idx on public.contracts (quote_id);
create index if not exists contracts_template_id_idx on public.contracts (template_id);

-- --------------------------------------------------------------------------- access

do $$
declare
  t text;
begin
  foreach t in array array['contract_templates', 'contracts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('drop policy if exists "Selectable by owner" on public.%I', t);
    execute format('drop policy if exists "Insertable by owner" on public.%I', t);
    execute format('drop policy if exists "Updatable by owner" on public.%I', t);
    execute format('drop policy if exists "Deletable by owner" on public.%I', t);
    execute format('create policy "Selectable by owner" on public.%I for select using ((select auth.uid()) = user_id)', t);
    execute format('create policy "Insertable by owner" on public.%I for insert with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Updatable by owner" on public.%I for update using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)', t);
    execute format('create policy "Deletable by owner" on public.%I for delete using ((select auth.uid()) = user_id)', t);
  end loop;
end $$;

-- ----------------------------------------------------------------------- length caps

-- The same bounds `limits` put on every other free-text column: far above any honest
-- input, there only to stop a request writing megabytes into a field.
do $$
declare
  rule record;
begin
  for rule in
    select * from (values
      ('clients',            'legal_address',   1000),
      ('clients',            'tax_id',            60),
      ('clients',            'company_no',        60),
      ('clients',            'email',            320),
      ('clients',            'phone',             60),
      ('clients',            'represented_by',   200),
      ('profiles',           'business_phone',    60),
      ('profiles',           'bank_account',     120),
      ('contract_templates', 'name',             200),
      ('contract_templates', 'body',          100000),
      ('contracts',          'number',            60),
      ('contracts',          'title',            300),
      ('contracts',          'body',          100000)
    ) as t(tbl, col, cap)
  loop
    execute format(
      'alter table public.%I drop constraint if exists %I',
      rule.tbl, rule.tbl || '_' || rule.col || '_len'
    );
    execute format(
      'alter table public.%I add constraint %I check (%I is null or char_length(%I) <= %s)',
      rule.tbl, rule.tbl || '_' || rule.col || '_len', rule.col, rule.col, rule.cap
    );
  end loop;
end $$;
