-- Meine Weltkarte: how often the map is opened, per day (Europe/Berlin) and language. Counts only, no personal data.
create table public.weltkarte_aufrufe (
  tag date not null,
  sprache text not null check (sprache in ('de', 'tr', 'en')),
  anzahl integer not null default 0,
  primary key (tag, sprache)
);
alter table public.weltkarte_aufrufe enable row level security;
revoke all on public.weltkarte_aufrufe from public, anon, authenticated;
grant select, insert, update, delete on public.weltkarte_aufrufe to service_role;

create function public.weltkarte_aufruf(p_sprache text) returns void
language sql security invoker set search_path = '' as $$
  insert into public.weltkarte_aufrufe as a (tag, sprache, anzahl)
  values ((now() at time zone 'Europe/Berlin')::date, p_sprache, 1)
  on conflict (tag, sprache) do update set anzahl = a.anzahl + 1;
$$;
revoke all on function public.weltkarte_aufruf(text) from public, anon, authenticated;
grant execute on function public.weltkarte_aufruf(text) to service_role;
