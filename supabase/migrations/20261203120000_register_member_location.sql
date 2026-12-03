-- =====================================================================
-- register_member(): location is now required on public sign-up
--   * replaces the 7-argument version (and any 8-argument one from an earlier attempt)
--   * p_location is required: 2..100 characters
-- Run via `npx supabase db push`, or paste into the Supabase SQL Editor.
-- =====================================================================

drop function if exists public.register_member(
  text, text, integer, public.gender_enum, public.church_group_enum, boolean, text
);
drop function if exists public.register_member(
  text, text, integer, public.gender_enum, public.church_group_enum, boolean, text, text
);

create or replace function public.register_member(
  p_full_name text,
  p_phone text,
  p_age integer,
  p_gender public.gender_enum,
  p_church_group public.church_group_enum,
  p_consent boolean,
  p_address text,
  p_location text
)
returns jsonb
language plpgsql security definer set search_path = ''
as $$
declare
  v_token text;
  v_address text := btrim(regexp_replace(coalesce(p_address, ''), '\s+', ' ', 'g'));
  v_location text := btrim(regexp_replace(coalesce(p_location, ''), '\s+', ' ', 'g'));
begin
  if p_consent is not true then
    raise exception 'Consent is required to register';
  end if;

  if char_length(v_address) not between 5 and 250 then
    raise exception 'A house address is required to register';
  end if;

  if char_length(v_location) not between 2 and 100 then
    raise exception 'A location is required to register';
  end if;

  if exists (select 1 from public.members m where m.phone = p_phone) then
    return jsonb_build_object('result', 'exists');
  end if;

  insert into public.members (full_name, phone, age, gender, church_group, address, location, consent_at)
  values (trim(p_full_name), p_phone, p_age, p_gender, p_church_group, v_address, v_location, now())
  returning qr_token into v_token;

  return jsonb_build_object('result', 'created', 'qr_token', v_token);

exception
  when unique_violation then
    return jsonb_build_object('result', 'exists');
end;
$$;

revoke all on function public.register_member(
  text, text, integer, public.gender_enum, public.church_group_enum, boolean, text, text
) from public;

grant execute on function public.register_member(
  text, text, integer, public.gender_enum, public.church_group_enum, boolean, text, text
) to anon, authenticated;

notify pgrst, 'reload schema';