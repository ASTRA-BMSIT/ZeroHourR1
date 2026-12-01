/**
 * A team leader's password is their USN with all spaces removed, in upper case.
 * The team import script MUST use this same function when it creates accounts.
 */
export function normalizeUsn(value: string): string {
  return value.replace(/\s+/g, "").toUpperCase();
}
