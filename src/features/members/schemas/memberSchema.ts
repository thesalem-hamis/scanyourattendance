import { z } from 'zod';
import { CHURCH_OPTIONS, GENDER_OPTIONS } from '@/features/registration';
import { ADDRESS_MAX, ADDRESS_MIN } from '@/lib/address';
import { normalizePhone } from '@/lib/phone';

/** The database accepts ages 1–24. (The public sign-up form is stricter: 8–24.) */
export const MEMBER_AGE_MIN = 1;
export const MEMBER_AGE_MAX = 24;

/** Same limits as the database (location: 2–100 characters when given). */
export const LOCATION_MIN = 2;
export const LOCATION_MAX = 100;
export const BIRTH_YEAR_MIN = 1980;

/** 29 February is allowed: it is a real birthday. */
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

export const memberFormSchema = z
  .object({
    fullName: z.string().trim().min(2, 'Enter a full name').max(100, 'That name is too long'),
    phone: z
      .string()
      .trim()
      .min(1, 'Enter a phone number')
      .refine((value) => normalizePhone(value) !== null, 'Enter a valid mobile number, e.g. 0803 123 4567'),
    /** Optional: empty becomes null. */
    age: z
      .number({ message: 'Enter a number, or leave it empty' })
      .int('Enter a whole number')
      .min(MEMBER_AGE_MIN, `Age must be at least ${MEMBER_AGE_MIN}`)
      .max(MEMBER_AGE_MAX, `Age must be ${MEMBER_AGE_MAX} or less`)
      .nullable(),
    address: z
      .string()
      .trim()
      .min(ADDRESS_MIN, 'Enter the house address')
      .max(ADDRESS_MAX, 'That address is too long'),
    /** Optional: the area they live in. Empty becomes null when saving. */
    location: z
      .string()
      .trim()
      .max(LOCATION_MAX, 'That location is too long')
      .refine((value) => value === '' || value.length >= LOCATION_MIN, `Use at least ${LOCATION_MIN} characters`),
    /** Optional birthday: day and month come together; the year alone is not allowed. */
    birthDay: z.number().int().min(1).max(31).nullable(),
    birthMonth: z.number().int().min(1).max(12).nullable(),
    birthYear: z
      .number({ message: 'Enter a year, or leave it empty' })
      .int('Enter a whole year')
      .min(BIRTH_YEAR_MIN, `Year must be ${BIRTH_YEAR_MIN} or later`)
      .max(new Date().getFullYear(), 'That year is in the future')
      .nullable(),
    gender: z.enum(GENDER_OPTIONS, { message: 'Choose one' }),
    churchGroup: z.enum(CHURCH_OPTIONS, { message: 'Choose a church' }),
    /** Only used when adding: records that the teen (or parent) agreed to be on the list. */
    consentGiven: z.boolean(),
  })
  .superRefine((values, ctx) => {
    const { birthDay, birthMonth, birthYear } = values;

    // Day and month must be given together
    if ((birthDay === null) !== (birthMonth === null)) {
      ctx.addIssue({
        code: 'custom',
        path: [birthDay === null ? 'birthDay' : 'birthMonth'],
        message: birthDay === null ? 'Choose the day' : 'Choose the month',
      });
      return;
    }

    // No day and month: a year on its own makes no sense
    if (birthDay === null || birthMonth === null) {
      if (birthYear !== null) {
        ctx.addIssue({ code: 'custom', path: ['birthDay'], message: 'Add the day and month too' });
      }
      return;
    }

    if (birthDay > DAYS_IN_MONTH[birthMonth - 1]) {
      ctx.addIssue({ code: 'custom', path: ['birthDay'], message: "That day doesn't exist in this month" });
    }
  });

export type MemberFormValues = z.infer<typeof memberFormSchema>;