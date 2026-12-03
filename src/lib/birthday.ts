/** A birthday is a day and a month; the year is optional because many people prefer not to give it. */
export interface Birthday {
  day: number;
  month: number;
  year: number | null;
}

export type BirthdayParse = { ok: true; birthday: Birthday | null } | { ok: false };

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
] as const;

const MONTHS: Record<string, number> = {
  jan: 1, january: 1,
  feb: 2, february: 2,
  mar: 3, march: 3,
  apr: 4, april: 4,
  may: 5,
  jun: 6, june: 6,
  jul: 7, july: 7,
  aug: 8, august: 8,
  sep: 9, sept: 9, september: 9,
  oct: 10, october: 10,
  nov: 11, november: 11,
  dec: 12, december: 12,
};

/** Little words people write in a date: "21st of April". */
const FILLER = new Set(['of', 'the', 'on']);

/** February has 29 days: a birthday on the 29th is real. */
const DAYS_IN_MONTH = [31, 29, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

const OLDEST_BIRTH_YEAR = 1980;

export const isValidDayMonth = (day: number, month: number): boolean =>
  Number.isInteger(day) && Number.isInteger(month) && month >= 1 && month <= 12 && day >= 1 && day <= DAYS_IN_MONTH[month - 1];

/** "09" -> 2009, "2011" -> 2011. Anything that is not a believable birth year -> null. */
function readYear(token: string | undefined, now: Date): number | null {
  if (!token) return null;
  const thisYear = now.getFullYear();
  let year: number;
  if (token.length === 4) {
    year = Number(token);
  } else if (token.length === 2) {
    year = 2000 + Number(token);
    if (year > thisYear) year -= 100;
  } else {
    return null;
  }
  return year >= OLDEST_BIRTH_YEAR && year <= thisYear ? year : null;
}

const fail: BirthdayParse = { ok: false };

/**
 * Reads the many ways people write a birthday. Day-first, like Nigerian spreadsheets: "21/04",
 * "21-04-2009", "21 April", "April 21st", "0421"... A month first ("09/19/2012") is understood
 * when the second number cannot be a month. Blank is fine (no birthday). Something we cannot
 * read as a real day and month returns { ok: false }. A year that makes no sense is ignored.
 */
export function parseBirthday(input: string, now: Date = new Date()): BirthdayParse {
  const text = input.trim().toLowerCase();
  if (text === '') return { ok: true, birthday: null };

  const tokens = text.replace(/(\d)(?:st|nd|rd|th)\b/g, '$1').match(/[a-z]+|\d+/g) ?? [];
  const words = tokens.filter((token) => /^[a-z]/.test(token));
  const nums = tokens.filter((token) => /^\d/.test(token));
  if (words.some((word) => !(word in MONTHS) && !FILLER.has(word))) return fail;
  const monthWords = words.filter((word) => word in MONTHS);

  let day: number;
  let month: number;
  let yearToken: string | undefined;

  if (monthWords.length === 1) {
    // "21 April", "April 21st", "13 May 2012", "June 23 2012"
    month = MONTHS[monthWords[0]];
    const dayIndex = nums.findIndex((token) => token.length <= 3);
    if (dayIndex === -1) return fail;
    day = Number(nums[dayIndex]);
    const rest = nums.filter((_, index) => index !== dayIndex);
    if (rest.length > 1) return fail;
    yearToken = rest[0];
  } else if (monthWords.length === 0) {
    if (nums.length === 1) {
      // Joined together: "0421", "210409", "21042009"
      const digits = nums[0];
      const looksLikeAYear = digits.length === 4 && Number(digits) >= OLDEST_BIRTH_YEAR && Number(digits) <= now.getFullYear();
      if (looksLikeAYear) return fail;
      if (digits.length === 4) {
        day = Number(digits.slice(0, 2));
        month = Number(digits.slice(2));
      } else if (digits.length === 6) {
        day = Number(digits.slice(0, 2));
        month = Number(digits.slice(2, 4));
        yearToken = digits.slice(4);
      } else if (digits.length === 8) {
        day = Number(digits.slice(0, 2));
        month = Number(digits.slice(2, 4));
        yearToken = digits.slice(4);
      } else {
        return fail;
      }
    } else if (nums.length === 2) {
      // "21/04". A month and year with no day ("12/2013") is not a birthday we can use.
      if (nums.some((token) => token.length > 3)) return fail;
      day = Number(nums[0]);
      month = Number(nums[1]);
    } else if (nums.length === 3) {
      if (nums[0].length === 4) {
        // 2009-04-21
        yearToken = nums[0];
        month = Number(nums[1]);
        day = Number(nums[2]);
      } else {
        day = Number(nums[0]);
        month = Number(nums[1]);
        yearToken = nums[2];
      }
    } else {
      return fail;
    }
    // "09/19/2012": the middle number cannot be a month, so the first one must be
    if (month > 12 && day <= 12) [day, month] = [month, day];
  } else {
    return fail;
  }

  if (!isValidDayMonth(day, month)) return fail;
  return { ok: true, birthday: { day, month, year: readYear(yearToken, now) } };
}

/** "21 April", or "21 April 2009" when the year is known. */
export function formatBirthday({ day, month, year }: Birthday): string {
  return `${day} ${MONTH_NAMES[month - 1]}${year ? ` ${year}` : ''}`;
}
