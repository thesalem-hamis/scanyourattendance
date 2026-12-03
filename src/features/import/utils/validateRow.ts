import { AGE_LIMITS } from '../constants';
import { ADDRESS_IMPORT_MIN, ADDRESS_MAX, LOCATION_MAX, LOCATION_MIN, cleanPlace } from '@/lib/address';
import { parseBirthday } from '@/lib/birthday';
import { normalizePhone } from '@/lib/phone';
import type { ChurchGroup, Gender } from '@/types';
import type { ColumnMapping, ImportRow, RowIssue, ValidationResult } from '../types';

/**
 * Reads a gender, or a title that says one: "Brother" and "Sister" (the way church lists are
 * usually written), and "Mr", "Mrs", "Miss" and friends.
 */
export function normalizeGender(value: string): Gender | null {
  const text = value.trim().toLowerCase().replace(/\./g, '');
  if (['m', 'male', 'boy', 'man', 'masculine', 'brother', 'bro', 'mr', 'mister', 'master', 'sir'].includes(text)) return 'Male';
  if (['f', 'female', 'girl', 'woman', 'feminine', 'sister', 'sis', 'miss', 'ms', 'mrs', 'madam'].includes(text)) return 'Female';
  return null;
}

export function normalizeChurch(value: string): ChurchGroup | null {
  const text = value.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (['1', 'one', 'c1', 'church1', 'churchone', 'first'].includes(text)) return 'Church 1';
  if (['2', 'two', 'c2', 'church2', 'churchtwo', 'second'].includes(text)) return 'Church 2';
  // "Church 1 (8:00am)": the service time after the number is not part of the name
  const withTime = value.toLowerCase().match(/^\s*(?:church|c)?\s*(1|2|one|two)\b\s*[(\-–:,]/);
  if (withTime) return withTime[1] === '1' || withTime[1] === 'one' ? 'Church 1' : 'Church 2';
  return null;
}

/** "15", "15 yrs", "15 years" -> 15. Blank -> no age. Anything else -> invalid. */
export function parseAge(value: string): { ok: true; age: number | null } | { ok: false } {
  const text = value.trim();
  if (text === '') return { ok: true, age: null };
  const match = text.match(/^(\d{1,2})\s*(y|yr|yrs|year|years)?$/i);
  if (!match) return { ok: false };
  const age = Number(match[1]);
  return age >= AGE_LIMITS.min && age <= AGE_LIMITS.max ? { ok: true, age } : { ok: false };
}

const cell = (raw: Record<string, string>, header: string | null): string => (header ? (raw[header] ?? '').trim() : '');

export function validateRow(
  raw: Record<string, string>,
  rowNumber: number,
  mapping: ColumnMapping,
  fixedChurch: ChurchGroup | null,
): { ok: true; row: ImportRow; notes: string[] } | { ok: false; reason: string } {
  const problems: string[] = [];
  /** Optional details we could not use: the row still imports, without them. */
  const notes: string[] = [];

  const fullName =
    cell(raw, mapping.fullName) ||
    [cell(raw, mapping.firstName), cell(raw, mapping.lastName)].filter(Boolean).join(' ');
  const name = fullName.replace(/\s+/g, ' ').trim();
  if (name.length < 2) problems.push('Name is missing or too short');
  else if (name.length > 100) problems.push('Name is too long');

  const rawPhone = cell(raw, mapping.phone);
  const phone = normalizePhone(rawPhone);
  if (!phone) {
    problems.push(
      /\d\.?\d*e\+\d+/i.test(rawPhone)
        ? 'Phone number was turned into scientific notation by Excel (format the column as Text and re-enter it)'
        : rawPhone === ''
          ? 'Phone number is missing'
          : 'Invalid phone number',
    );
  }

  // The address and the area are both optional, and either can be given without the other
  let address = cleanPlace(cell(raw, mapping.address));
  if (address !== '' && (address.length < ADDRESS_IMPORT_MIN || address.length > ADDRESS_MAX)) {
    notes.push('The address was too short or too long to use, so it was left blank');
    address = '';
  }
  let location = cleanPlace(cell(raw, mapping.location));
  if (location !== '' && (location.length < LOCATION_MIN || location.length > LOCATION_MAX)) {
    notes.push('The location was too short or too long to use, so it was left blank');
    location = '';
  }

  const rawBirthday = cell(raw, mapping.birthday);
  const birthday = parseBirthday(rawBirthday);
  if (!birthday.ok) notes.push(`The birthday "${rawBirthday}" could not be read as a day and month, so it was left blank`);

  const age = parseAge(cell(raw, mapping.age));
  if (!age.ok) problems.push(`Age must be a number from ${AGE_LIMITS.min} to ${AGE_LIMITS.max}`);

  // A gender column wins; otherwise "Brother" / "Sister" in the title column decides it
  const gender = normalizeGender(cell(raw, mapping.gender)) ?? normalizeGender(cell(raw, mapping.title));
  if (!gender) {
    problems.push(mapping.title ? 'Gender must be Male or Female (or the title Brother or Sister)' : 'Gender must be Male or Female');
  }

  const church = fixedChurch ?? normalizeChurch(cell(raw, mapping.churchGroup));
  if (!church) problems.push('Church must be Church 1 or Church 2');

  if (problems.length > 0 || !phone || !age.ok || !gender || !church) {
    return { ok: false, reason: problems.join('; ') };
  }
  return {
    ok: true,
    row: {
      rowNumber,
      fullName: name,
      phone,
      address: address === '' ? null : address,
      location: location === '' ? null : location,
      age: age.age,
      birthday: birthday.ok ? birthday.birthday : null,
      gender,
      churchGroup: church,
    },
    notes,
  };
}

/** Checks every row. If a phone number appears twice in the file, the first one wins. */
export function validateRows(
  rows: readonly Record<string, string>[],
  mapping: ColumnMapping,
  fixedChurch: ChurchGroup | null,
): ValidationResult {
  const valid: ImportRow[] = [];
  const invalid: RowIssue[] = [];
  const duplicates: RowIssue[] = [];
  const warnings: RowIssue[] = [];
  const firstSeen = new Map<string, number>();

  rows.forEach((raw, index) => {
    const rowNumber = index + 2; // row 1 is the header
    const result = validateRow(raw, rowNumber, mapping, fixedChurch);

      if ('reason' in result) { //{ if (!result.ok) { corrected this so no error on ts.
      invalid.push({ rowNumber, reason: result.reason, raw });
      return;
    }
    const earlier = firstSeen.get(result.row.phone);
    if (earlier !== undefined) {
      duplicates.push({ rowNumber, reason: `Same phone number as row ${earlier}`, raw });
      return;
    }
    firstSeen.set(result.row.phone, rowNumber);
    valid.push(result.row);
    if (result.notes.length > 0) warnings.push({ rowNumber, reason: result.notes.join('; '), raw });
  });

  return { valid, invalid, duplicates, warnings };
}