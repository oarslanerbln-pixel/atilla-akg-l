-- Meine Weltkarte: optional e-mail sign-in for the map's online backup, and the opt-in for travel news.
-- Only the site's server reaches this table (service role); RLS without policies shuts out the public key.
-- The address is stored sealed (src/lib/concierge/crypto.ts), looked up by its blind index.
create table if not exists public.weltkarte_konten (
  email_hash       text primary key,                 -- blindIndex(address, 'weltkarte.email')
  email_enc        text not null,                    -- seal(address, 'weltkarte_konten.email:' || email_hash)
  code_hash        text not null,                    -- sha256 hex of the backup code, to delete with the backup
  code_enc         text not null,                    -- seal(code, 'weltkarte_konten.code:' || email_hash)
  sprache          text not null default 'de' check (sprache in ('de', 'en', 'tr')),
  news_token_hash  text unique,                      -- sha256 hex of the confirmation token, until confirmed
  news_angefragt   timestamptz,                      -- ticked the box (not yet consent)
  news_bestaetigt  timestamptz,                      -- clicked the link in the mail: double opt-in
  news_abgemeldet  timestamptz,
  mails            smallint not null default 0,      -- mails sent in the current hour (throttle)
  mails_seit       timestamptz not null default now(),
  erstellt         timestamptz not null default now(),
  geaendert        timestamptz not null default now()
);
create index if not exists weltkarte_konten_code_hash on public.weltkarte_konten (code_hash);
alter table public.weltkarte_konten enable row level security;
revoke all on public.weltkarte_konten from anon, authenticated;
