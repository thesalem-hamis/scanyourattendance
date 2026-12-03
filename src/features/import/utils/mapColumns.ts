import { IMPORT_FIELDS, type ColumnMapping, type ImportField } from '../types';

/** Header names (lower-case, letters and digits only) we recognise for each field. */
const SYNONYMS: Record<ImportField, readonly string[]> = {
  fullName: ['fullname', 'fullnames', 'name', 'names', 'membername', 'teenname', 'studentname', 'nameofteen'],
  firstName: ['firstname', 'firstnames', 'givenname', 'forename'],
  lastName: ['lastname', 'surname', 'familyname'],
  phone: [
    'phone',
    'phones',
    'phonenumber',
    'phonenumbers',
    'phoneno',
    'mobile',
    'mobilenumber',
    'mobileno',
    'tel',
    'telephone',
    'whatsapp',
    'whatsappnumber',
    'contact',
    'contactnumber',
    'gsm',
    'gsmnumber',
  ],
  address: ['address', 'addresses', 'homeaddress', 'houseaddress', 'residentialaddress', 'residence', 'streetaddress', 'homeadd'],
  location: ['location', 'locations', 'area', 'neighbourhood', 'neighborhood', 'locality', 'whereyoulive', 'areaofresidence'],
  age: ['age', 'ages'],
  birthday: ['birthday', 'birthdays', 'birthdate', 'dateofbirth', 'dob', 'bday', 'birthdayddmm', 'birthdaydm'],
  title: ['title', 'titles', 'salutation', 'prefix', 'honorific'],
  gender: ['gender', 'sex'],
  churchGroup: ['churchgroup', 'church', 'group', 'branch', 'churchbranch', 'assembly', 'churchname'],
};

/**
 * Long, question-style headers ("Location where you live (e.g Ikeja, Ogba)", "Which Church do you
 * usually attend?") that no fixed list could cover. Only tried for fields the exact names missed.
 */
const PATTERNS: Partial<Record<ImportField, RegExp>> = {
  location: /^location|wheredoyoulive|whereyoulive|areaofresidence/,
  birthday: /^birthday|^birthdate|^dateofbirth|^dob/,
  churchGroup: /whichchurch|churchdoyou|churchyou|churchattend/,
};

const simplify = (header: string): string => header.toLowerCase().replace(/[^a-z0-9]/g, '');

/** Guesses which CSV column holds which field. The admin can correct any guess. */
export function autoMapColumns(headers: readonly string[]): ColumnMapping {
  const mapping = Object.fromEntries(IMPORT_FIELDS.map((field) => [field, null])) as ColumnMapping;
  const used = new Set<string>();

  const assign = (field: ImportField, matches: (header: string) => boolean) => {
    const match = headers.find((header) => !used.has(header) && matches(header));
    if (match) {
      mapping[field] = match;
      used.add(match);
    }
  };

  for (const field of IMPORT_FIELDS) assign(field, (header) => SYNONYMS[field].includes(simplify(header)));
  for (const field of IMPORT_FIELDS) {
    const pattern = PATTERNS[field];
    if (pattern && !mapping[field]) assign(field, (header) => pattern.test(simplify(header)));
  }
  return mapping;
}

/** What still has to be matched before the import can go ahead. Empty = good to go. */
export function missingRequired(mapping: ColumnMapping, fixedChurch: string | null): string[] {
  const missing: string[] = [];
  if (!mapping.fullName && !(mapping.firstName && mapping.lastName)) missing.push('Name (a full-name column, or first and last name)');
  if (!mapping.phone) missing.push('Phone number');
  if (!mapping.gender && !mapping.title) missing.push('Gender (or a Title column with Brother / Sister)');
  if (!fixedChurch && !mapping.churchGroup) missing.push('Church (or choose one church for the whole file)');
  return missing;
}
