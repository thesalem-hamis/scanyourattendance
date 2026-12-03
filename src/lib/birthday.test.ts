import { describe, expect, it } from 'vitest';
import { formatBirthday, isValidDayMonth, parseBirthday } from './birthday';

const NOW = new Date('2026-11-21T12:00:00Z');
const read = (text: string) => parseBirthday(text, NOW);
const bday = (day: number, month: number, year: number | null = null) => ({ ok: true, birthday: { day, month, year } });

describe('parseBirthday', () => {
  it('treats blank as "no birthday"', () => {
    expect(read('')).toEqual({ ok: true, birthday: null });
    expect(read('   ')).toEqual({ ok: true, birthday: null });
  });

  it.each([
    ['21/04', 21, 4],
    ['9/02', 9, 2],
    ['14/8', 14, 8],
    ['12 1', 12, 1],
    ['014/01', 14, 1],
    ['0101', 1, 1],
    ['1203', 12, 3],
    ['29th/07', 29, 7],
    ['30th/7', 30, 7],
  ])('reads %j (day and month only) as day %i, month %i', (text, day, month) => {
    expect(read(text)).toEqual(bday(day, month));
  });

  it.each([
    ['17 may', 17, 5],
    ['27 March', 27, 3],
    ['7th march', 7, 3],
    ['21st August', 21, 8],
    ['31may', 31, 5],
    ['16 oct', 16, 10],
    ['10 Sept', 10, 9],
    ['July 16', 16, 7],
    ['Oct 16', 16, 10],
    ['Dec 5th', 5, 12],
    ['Feb 02', 2, 2],
    ['March 18', 18, 3],
    ['16th August', 16, 8],
    ['6th of June', 6, 6],
  ])('reads the month name in %j', (text, day, month) => {
    expect(read(text)).toEqual(bday(day, month));
  });

  it.each([
    ['20/04/2009', 20, 4, 2009],
    ['25/05/12', 25, 5, 2012],
    ['3/4/2009', 3, 4, 2009],
    ['17-04-2002', 17, 4, 2002],
    ['17 02 14', 17, 2, 2014],
    ['13 may 2012', 13, 5, 2012],
    ['June 23 2012', 23, 6, 2012],
    ['September 22 2010', 22, 9, 2010],
    ['2 January 2012', 2, 1, 2012],
    ['20072007', 20, 7, 2007],
    ['20022010', 20, 2, 2010],
    ['2009-04-20', 20, 4, 2009],
  ])('reads %j with its year', (text, day, month, year) => {
    expect(read(text)).toEqual(bday(day, month, year));
  });

  it('understands month-first dates when the second number cannot be a month', () => {
    expect(read('6/26/2013')).toEqual(bday(26, 6, 2013));
    expect(read('09/19/2012')).toEqual(bday(19, 9, 2012));
  });

  it('reads day-first when both numbers could be the month', () => {
    expect(read('03/04')).toEqual(bday(3, 4));
  });

  it('keeps the day and month when the year makes no sense', () => {
    expect(read('6.01.20212')).toEqual(bday(6, 1));
    expect(read('01/01/1850')).toEqual(bday(1, 1));
  });

  it('allows 29 February', () => {
    expect(read('29/02')).toEqual(bday(29, 2));
  });

  it.each([['222'], ['20008'], ['15'], ['0'], ['12/2013'], ['31/04'], ['30/02'], ['32/01'], ['0/5'], ['soon'], ['2009'], ['May'], ['13/13']])(
    'cannot read %j',
    (text) => expect(read(text)).toEqual({ ok: false }),
  );
});

describe('isValidDayMonth', () => {
  it('knows how long each month is', () => {
    expect(isValidDayMonth(31, 1)).toBe(true);
    expect(isValidDayMonth(31, 4)).toBe(false);
    expect(isValidDayMonth(29, 2)).toBe(true);
    expect(isValidDayMonth(30, 2)).toBe(false);
    expect(isValidDayMonth(1, 13)).toBe(false);
  });
});

describe('formatBirthday', () => {
  it('shows the day and month, and the year when known', () => {
    expect(formatBirthday({ day: 21, month: 4, year: null })).toBe('21 April');
    expect(formatBirthday({ day: 5, month: 12, year: 2009 })).toBe('5 December 2009');
  });
});
