import { describe, expect, it } from 'vitest';
import { memberFormSchema } from './memberSchema';

const valid = {
  fullName: ' Ada Obi ',
  phone: '0803 123 4567',
  age: 15,
  address: '12 Allen Avenue, Ikeja',
  location: '',
  birthDay: null,
  birthMonth: null,
  birthYear: null,
  gender: 'Female',
  churchGroup: 'Church 1',
  consentGiven: false,
};

const firstMessage = (input: unknown) => {
  const result = memberFormSchema.safeParse(input);
  return result.success ? null : result.error.issues[0].message;
};

describe('memberFormSchema', () => {
  it('accepts a valid member and trims the name', () => {
    const result = memberFormSchema.safeParse(valid);
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.fullName).toBe('Ada Obi');
  });

  it('allows the age to be left empty', () => {
    expect(memberFormSchema.safeParse({ ...valid, age: null }).success).toBe(true);
  });

  it('rejects ages outside what the database allows', () => {
    expect(firstMessage({ ...valid, age: 0 })).toContain('at least 1');
    expect(firstMessage({ ...valid, age: 25 })).toContain('24 or less');
    expect(firstMessage({ ...valid, age: 15.5 })).toBe('Enter a whole number');
    expect(firstMessage({ ...valid, age: Number.NaN })).toBe('Enter a number, or leave it empty');
  });

  it('accepts a young member that the public form would refuse (imported lists can have them)', () => {
    expect(memberFormSchema.safeParse({ ...valid, age: 6 }).success).toBe(true);
  });

  it('requires a house address', () => {
    expect(firstMessage({ ...valid, address: '' })).toBe('Enter the house address');
    expect(firstMessage({ ...valid, address: 'x'.repeat(251) })).toBe('That address is too long');
  });

  it('checks name, phone, gender and church', () => {
    expect(firstMessage({ ...valid, fullName: 'A' })).toBe('Enter a full name');
    expect(firstMessage({ ...valid, phone: '' })).toBe('Enter a phone number');
    expect(firstMessage({ ...valid, phone: '12345' })).toContain('valid mobile number');
    expect(firstMessage({ ...valid, gender: null })).toBe('Choose one');
    expect(firstMessage({ ...valid, churchGroup: '' })).toBe('Choose a church');
  });

  describe('location', () => {
    it('is optional', () => {
      expect(memberFormSchema.safeParse({ ...valid, location: '' }).success).toBe(true);
      expect(memberFormSchema.safeParse({ ...valid, location: 'Ogba' }).success).toBe(true);
    });

    it('rejects one character or more than 100', () => {
      expect(firstMessage({ ...valid, location: 'O' })).toBe('Use at least 2 characters');
      expect(firstMessage({ ...valid, location: 'x'.repeat(101) })).toBe('That location is too long');
    });
  });

  describe('birthday', () => {
    it('is optional', () => {
      expect(memberFormSchema.safeParse(valid).success).toBe(true);
    });

    it('accepts a day and month without a year', () => {
      expect(memberFormSchema.safeParse({ ...valid, birthDay: 21, birthMonth: 4 }).success).toBe(true);
    });

    it('accepts a day, month and year', () => {
      expect(memberFormSchema.safeParse({ ...valid, birthDay: 21, birthMonth: 4, birthYear: 2008 }).success).toBe(true);
    });

    it('accepts 29 February', () => {
      expect(memberFormSchema.safeParse({ ...valid, birthDay: 29, birthMonth: 2 }).success).toBe(true);
    });

    it('needs the day and the month together', () => {
      expect(firstMessage({ ...valid, birthDay: 21, birthMonth: null })).toBe('Choose the month');
      expect(firstMessage({ ...valid, birthDay: null, birthMonth: 4 })).toBe('Choose the day');
    });

    it('does not allow a year on its own', () => {
      expect(firstMessage({ ...valid, birthYear: 2008 })).toBe('Add the day and month too');
    });

    it('rejects a day that does not exist in that month', () => {
      expect(firstMessage({ ...valid, birthDay: 31, birthMonth: 4 })).toBe("That day doesn't exist in this month");
      expect(firstMessage({ ...valid, birthDay: 30, birthMonth: 2 })).toBe("That day doesn't exist in this month");
    });

    it('rejects a year before 1980 or in the future', () => {
      expect(firstMessage({ ...valid, birthDay: 1, birthMonth: 1, birthYear: 1979 })).toBe('Year must be 1980 or later');
      const nextYear = new Date().getFullYear() + 1;
      expect(firstMessage({ ...valid, birthDay: 1, birthMonth: 1, birthYear: nextYear })).toBe('That year is in the future');
    });
  });
});

