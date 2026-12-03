-- =====================================================================
-- Member location + birthday
--   * location: the area someone lives in ("Ogba"), separate from the house address
--   * birth_day / birth_month / birth_year: a birthday. Many people give only the day and
--     month ("21/04"), so the year is optional.
--   * the address check is loosened to 2..250 characters so imported street names such as
--     "Muri" fit. The sign-up form and register_member() still ask for at least 5.
-- Everything is optional, so existing members stay valid.
-- Run via `npx supabase db push`, or paste into the Supabase SQL Editor.
-- =====================================================================

alter table public.members
  add column if not exists location text
    check (location is null or char_length(btrim(location)) between 2 and 100),
  add column if not exists birth_day smallint check (birth_day between 1 and 31),
  add column if not exists birth_month smallint check (birth_month between 1 and 12),
  add column if not exists birth_year smallint check (birth_year between 1980 and 2100);

-- A birthday always has a day and a month together (the year may be missing), and the day must
-- exist in that month (29 February is allowed: it is a real birthday).
alter table public.members drop constraint if exists members_birthday_valid;
alter table public.members add constraint members_birthday_valid check (
  (birth_day is null and birth_month is null and birth_year is null)
  or (
    birth_day is not null
    and birth_month is not null
    and birth_day <= (array[31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31])[birth_month]
  )
);

alter table public.members drop constraint if exists members_address_check;
alter table public.members add constraint members_address_check
  check (address is null or char_length(btrim(address)) between 2 and 250);
