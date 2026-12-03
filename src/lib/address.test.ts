import { describe, expect, it } from 'vitest';
import { cleanAddress, cleanPlace } from './address';

describe('cleanAddress', () => {
  it('trims and collapses spaces and line breaks', () => {
    expect(cleanAddress('  12   Allen Avenue,\n Ikeja  ')).toBe('12 Allen Avenue, Ikeja');
  });

  it('turns blank text into an empty string', () => {
    expect(cleanAddress('  \n ')).toBe('');
  });
});

describe('cleanPlace', () => {
  it('tidies spaces and a trailing comma or full stop', () => {
    expect(cleanPlace('  No 5   Gentil Gardens estate ')).toBe('No 5 Gentil Gardens estate');
    expect(cleanPlace('Morgan close,')).toBe('Morgan close');
    expect(cleanPlace('Ikosi-Ketu.')).toBe('Ikosi-Ketu');
  });

  it.each([['N/A'], ['n/a'], ['NA'], ['none'], ['Nil'], ["I don't know"], ['I don’t know'], ['idk'], ['-'], ['  ']])(
    'turns %j into nothing',
    (input) => expect(cleanPlace(input)).toBe(''),
  );

  it('keeps real places that merely start like a placeholder', () => {
    expect(cleanPlace('Nigeria')).toBe('Nigeria');
    expect(cleanPlace('Naira Street')).toBe('Naira Street');
  });
});
