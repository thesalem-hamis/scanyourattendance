import { describe, expect, it } from 'vitest';
import type { ColumnMapping } from '../types';
import { normalizeChurch, normalizeGender, parseAge, validateRow, validateRows } from './validateRow';

const mapping: ColumnMapping = {
  fullName: 'Name',
  firstName: null,
  lastName: null,
  phone: 'Phone',
  address: 'Address',
  location: null,
  age: 'Age',
  birthday: null,
  title: null,
  gender: 'Sex',
  churchGroup: 'Church',
};

const good = { Name: 'Ada Obi', Phone: '0803 123 4567', Address: '12  Allen Avenue,\nIkeja', Age: '15', Sex: 'F', Church: 'Church 1' };

describe('normalizeGender', () => {
  it.each([
    ['Male', 'Male'], ['male', 'Male'], ['M', 'Male'], [' boy ', 'Male'],
    ['Female', 'Female'], ['F', 'Female'], ['girl', 'Female'], ['WOMAN', 'Female'],
    ['Brother', 'Male'], ['bro', 'Male'], ['Mr.', 'Male'], [' BROTHER ', 'Male'],
    ['Sister', 'Female'], ['sis', 'Female'], ['Mrs', 'Female'], ['Miss', 'Female'],
  ])('%j -> %s', (input, expected) => expect(normalizeGender(input)).toBe(expected));

  it.each([[''], ['x'], ['other'], ['mf']])('%j -> null', (input) => expect(normalizeGender(input)).toBeNull());
});

describe('normalizeChurch', () => {
  it.each([
    ['Church 1', 'Church 1'], ['church1', 'Church 1'], ['1', 'Church 1'], ['C1', 'Church 1'], ['One', 'Church 1'],
    ['Church 2', 'Church 2'], ['CHURCH-2', 'Church 2'], ['2', 'Church 2'], ['c2', 'Church 2'],
    ['Church 1 (8:00am)', 'Church 1'], ['Church 2 (10:30am)', 'Church 2'], ['church 2 - second service', 'Church 2'],
  ])('%j -> %s', (input, expected) => expect(normalizeChurch(input)).toBe(expected));

  it.each([[''], ['3'], ['church'], ['Church 12'], ['Lagos']])('%j -> null', (input) => expect(normalizeChurch(input)).toBeNull());
});

describe('parseAge', () => {
  it('reads plain numbers and "15 yrs" style', () => {
    expect(parseAge('15')).toEqual({ ok: true, age: 15 });
    expect(parseAge(' 9 ')).toEqual({ ok: true, age: 9 });
    expect(parseAge('15 yrs')).toEqual({ ok: true, age: 15 });
    expect(parseAge('16years')).toEqual({ ok: true, age: 16 });
  });
  it('treats blank as "no age"', () => {
    expect(parseAge('')).toEqual({ ok: true, age: null });
    expect(parseAge('   ')).toEqual({ ok: true, age: null });
  });
  it.each([['0'], ['25'], ['99'], ['abc'], ['15.5'], ['-3'], ['1 5'], ['100']])('rejects %j', (input) => {
    expect(parseAge(input)).toEqual({ ok: false });
  });
});

describe('validateRow', () => {
  it('accepts a good row and normalises every value', () => {
    expect(validateRow(good, 2, mapping, null)).toEqual({
      ok: true,
      row: {
        rowNumber: 2,
        fullName: 'Ada Obi',
        phone: '+2348031234567',
        address: '12 Allen Avenue, Ikeja',
        location: null,
        age: 15,
        birthday: null,
        gender: 'Female',
        churchGroup: 'Church 1',
      },
      notes: [],
    });
  });

  it('treats an empty address as fine (older lists have none)', () => {
    const blank = validateRow({ ...good, Address: '' }, 2, mapping, null);
    expect(blank.ok && blank.row.address).toBeNull();
    expect(blank.ok && blank.notes).toEqual([]);
  });

  it('turns "N/A" and "I don\'t know" into no address, without complaint', () => {
    for (const Address of ['N/A', 'n/a', 'none', "I don't know", 'I don’t know', '-']) {
      const result = validateRow({ ...good, Address }, 2, mapping, null);
      expect(result.ok && result.row.address).toBeNull();
      expect(result.ok && result.notes).toEqual([]);
    }
  });

  it('keeps a short street name, and never rejects the row over the address', () => {
    const short = validateRow({ ...good, Address: 'Muri' }, 2, mapping, null);
    expect(short.ok && short.row.address).toBe('Muri');
    const tiny = validateRow({ ...good, Address: 'x' }, 2, mapping, null);
    expect(tiny.ok && tiny.row.address).toBeNull();
    expect(tiny.ok && tiny.notes).toHaveLength(1);
    const huge = validateRow({ ...good, Address: 'a'.repeat(300) }, 2, mapping, null);
    expect(huge.ok && huge.row.address).toBeNull();
  });

  describe('location', () => {
    const withLocation: ColumnMapping = { ...mapping, location: 'Area' };

    it('is read on its own, next to the address', () => {
      const result = validateRow({ ...good, Address: 'No 5  Gentil Gardens estate', Area: 'Ogba' }, 2, withLocation, null);
      expect(result.ok && result.row.address).toBe('No 5 Gentil Gardens estate');
      expect(result.ok && result.row.location).toBe('Ogba');
    });

    it('accepts a location with no address', () => {
      const result = validateRow({ ...good, Address: '', Area: 'Ogba' }, 2, withLocation, null);
      expect(result.ok && result.row.address).toBeNull();
      expect(result.ok && result.row.location).toBe('Ogba');
    });

    it('accepts an address with no location', () => {
      const result = validateRow({ ...good, Area: '' }, 2, withLocation, null);
      expect(result.ok && result.row.address).toBe('12 Allen Avenue, Ikeja');
      expect(result.ok && result.row.location).toBeNull();
    });

    it('accepts neither', () => {
      const result = validateRow({ ...good, Address: '', Area: '' }, 2, withLocation, null);
      expect(result.ok).toBe(true);
    });

    it('tidies stray punctuation', () => {
      const result = validateRow({ ...good, Area: 'Morgan close,' }, 2, withLocation, null);
      expect(result.ok && result.row.location).toBe('Morgan close');
    });
  });

  describe('title as gender', () => {
    const byTitle: ColumnMapping = { ...mapping, gender: null, title: 'Title' };

    it('reads Brother as Male and Sister as Female', () => {
      expect(validateRow({ ...good, Title: 'Brother' }, 2, byTitle, null)).toMatchObject({ ok: true, row: { gender: 'Male' } });
      expect(validateRow({ ...good, Title: 'Sister' }, 2, byTitle, null)).toMatchObject({ ok: true, row: { gender: 'Female' } });
    });

    it('lets a gender column win over the title', () => {
      const both: ColumnMapping = { ...byTitle, gender: 'Sex' };
      expect(validateRow({ ...good, Sex: 'M', Title: 'Sister' }, 2, both, null)).toMatchObject({ row: { gender: 'Male' } });
    });

    it('falls back to the title when the gender cell is blank', () => {
      const both: ColumnMapping = { ...byTitle, gender: 'Sex' };
      expect(validateRow({ ...good, Sex: '', Title: 'Sister' }, 2, both, null)).toMatchObject({ row: { gender: 'Female' } });
    });

    it('explains the problem when the title says nothing about gender', () => {
      const result = validateRow({ ...good, Title: 'Pastor' }, 2, byTitle, null);
      expect('reason' in result && result.reason).toBe('Gender must be Male or Female (or the title Brother or Sister)');
    });
  });

  describe('birthday', () => {
    const withBirthday: ColumnMapping = { ...mapping, birthday: 'Birthday' };

    it('reads day and month with no year', () => {
      const result = validateRow({ ...good, Birthday: '21/04' }, 2, withBirthday, null);
      expect(result.ok && result.row.birthday).toEqual({ day: 21, month: 4, year: null });
    });

    it('reads a full date', () => {
      const result = validateRow({ ...good, Birthday: '20/04/2009' }, 2, withBirthday, null);
      expect(result.ok && result.row.birthday).toEqual({ day: 20, month: 4, year: 2009 });
    });

    it('is optional', () => {
      const result = validateRow({ ...good, Birthday: '' }, 2, withBirthday, null);
      expect(result.ok && result.row.birthday).toBeNull();
      expect(result.ok && result.notes).toEqual([]);
    });

    it('imports the person anyway when the birthday cannot be read, and says so', () => {
      const result = validateRow({ ...good, Birthday: '222' }, 2, withBirthday, null);
      expect(result.ok && result.row.birthday).toBeNull();
      expect(result.ok && result.notes[0]).toContain('"222"');
    });
  });

  it('tidies the name', () => {
    const result = validateRow({ ...good, Name: '  Ada    Obi ' }, 2, mapping, null);
    expect(result.ok && result.row.fullName).toBe('Ada Obi');
  });

  it('builds the name from first + last when there is no full-name column', () => {
    const split: ColumnMapping = { ...mapping, fullName: null, firstName: 'First', lastName: 'Last' };
    const result = validateRow({ ...good, First: 'Ada', Last: 'Obi' }, 2, split, null);
    expect(result.ok && result.row.fullName).toBe('Ada Obi');
  });

  it('uses the fixed church and ignores the church column', () => {
    const result = validateRow({ ...good, Church: 'nonsense' }, 2, mapping, 'Church 2');
    expect(result.ok && result.row.churchGroup).toBe('Church 2');
  });

  it('allows a missing age', () => {
    const result = validateRow({ ...good, Age: '' }, 2, mapping, null);
    expect(result.ok && result.row.age).toBeNull();
  });

  it('keeps Excel-stripped phone numbers (leading zero lost)', () => {
    const result = validateRow({ ...good, Phone: '8031234567' }, 2, mapping, null);
    expect(result.ok && result.row.phone).toBe('+2348031234567');
  });

  it('lists every problem in a bad row, so it can be fixed in one go', () => {
    const result = validateRow({ Name: 'A', Phone: '123', Age: '40', Sex: '?', Church: '9' }, 7, mapping, null);
    expect(result.ok).toBe(false);
    // if (!result.ok) {
      if ('reason' in result) {
      expect(result.reason).toBe(
        'Name is missing or too short; Invalid phone number; Age must be a number from 1 to 24; Gender must be Male or Female; Church must be Church 1 or Church 2',
      );
    }
  });

  it('explains the Excel scientific-notation phone problem', () => {
    const result = validateRow({ ...good, Phone: '8.03E+09' }, 2, mapping, null);
    // expect(!result.ok && result.reason).toContain('scientific notation');
    expect('reason' in result && result.reason).toContain('scientific notation');
  });

  it('says when the phone is simply missing', () => {
    const result = validateRow({ ...good, Phone: '' }, 2, mapping, null);
    // expect(!result.ok && result.reason).toBe('Phone number is missing');
    expect('reason' in result && result.reason).toBe('Phone number is missing');
  });
});

describe('validateRows', () => {
  it('numbers rows like a spreadsheet (header is row 1)', () => {
    const result = validateRows([good, { ...good, Phone: 'bad' }], mapping, null);
    expect(result.valid.map((row) => row.rowNumber)).toEqual([2]);
    expect(result.invalid.map((issue) => issue.rowNumber)).toEqual([3]);
  });

  it('keeps the first of two rows with the same phone number, and flags the second', () => {
    const rows = [
      good,
      { ...good, Name: 'Someone Else', Phone: '+234 803 123 4567' }, // same number, different format
      { ...good, Name: 'Third Person', Phone: '08039999999' },
    ];
    const result = validateRows(rows, mapping, null);
    expect(result.valid.map((row) => row.fullName)).toEqual(['Ada Obi', 'Third Person']);
    expect(result.duplicates).toHaveLength(1);
    expect(result.duplicates[0]).toMatchObject({ rowNumber: 3, reason: 'Same phone number as row 2' });
  });

  it('handles an empty list', () => {
    expect(validateRows([], mapping, null)).toEqual({ valid: [], invalid: [], duplicates: [], warnings: [] });
  });

  it('lists the rows that imported but had a detail left blank', () => {
    const withBirthday: ColumnMapping = { ...mapping, birthday: 'Birthday' };
    const rows = [
      { ...good, Birthday: '21/04' },
      { ...good, Name: 'Second Person', Phone: '08039999999', Birthday: '20008' },
    ];
    const result = validateRows(rows, withBirthday, null);
    expect(result.valid).toHaveLength(2);
    expect(result.warnings.map((warning) => warning.rowNumber)).toEqual([3]);
  });
});