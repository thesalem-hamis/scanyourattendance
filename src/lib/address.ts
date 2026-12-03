/** A house address is free text: "12 Allen Avenue, Ikeja". These limits match the database check. */
export const ADDRESS_MIN = 5;
export const ADDRESS_MAX = 250;

/** Imported lists are looser than the sign-up form: short street names like "Muri" are real. */
export const ADDRESS_IMPORT_MIN = 2;

/** The area someone lives in, e.g. "Ogba" or "Magodo Phase 1". */
export const LOCATION_MIN = 2;
export const LOCATION_MAX = 100;

/** Collapses runs of spaces and line breaks into single spaces, and trims the ends. */
export const cleanAddress = (value: string): string => value.replace(/\s+/g, ' ').trim();

/** What people type when they have nothing to put: "N/A", "none", "I don't know", "-". */
const NOTHING = /^(?:n\/?a|nil|nill|none|null|unknown|not sure|no address|idk|i\s*don['’`]?t\s*know|don['’`]?t\s*know|[-–—.?_]+)$/i;

/**
 * Tidies an optional place (address or location) from a spreadsheet: collapses spaces, drops a
 * trailing comma or full stop, and turns "N/A"-style answers into an empty string.
 */
export const cleanPlace = (value: string): string => {
  const text = cleanAddress(value).replace(/[\s,.;]+$/, '');
  return NOTHING.test(text) ? '' : text;
};