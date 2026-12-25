export const VIT_BATCH_EMAIL_REGEX =
  /^([a-zA-Z]+)\.([a-zA-Z]+)(20[2-9]\d)@vitstudent\.ac\.in$/i;

export interface ParsedVitEmail {
  email: string;
  firstName: string;
  surname: string;
  fullName: string;
  batchYear: number;
  yearOfStudy: number;
  yearLabel: string;
}

export function getCurrentAcademicStartYear(now: Date = new Date()): number {
  // VIT academic year starts around July (month index 6)
  return now.getMonth() >= 6 ? now.getFullYear() : now.getFullYear() - 1;
}

export function getYearOfStudyInfo(
  batchYear: number,
  now: Date = new Date()
): { yearOfStudy: number; yearLabel: string } {
  const academicStart = getCurrentAcademicStartYear(now);
  const yearOfStudy = academicStart - batchYear + 1;

  if (yearOfStudy < 1) {
    return { yearOfStudy: 0, yearLabel: "Incoming Batch" };
  }
  if (yearOfStudy === 1) return { yearOfStudy: 1, yearLabel: "1st Year" };
  if (yearOfStudy === 2) return { yearOfStudy: 2, yearLabel: "2nd Year" };
  if (yearOfStudy === 3) return { yearOfStudy: 3, yearLabel: "3rd Year" };
  if (yearOfStudy === 4) return { yearOfStudy: 4, yearLabel: "4th Year (Final Year)" };
  if (yearOfStudy === 5) return { yearOfStudy: 5, yearLabel: "5th Year (Integrated)" };
  return { yearOfStudy, yearLabel: "Alumni" };
}

export function parseVitEmail(raw: string): ParsedVitEmail | null {
  const trimmed = raw.trim().toLowerCase();
  const match = trimmed.match(VIT_BATCH_EMAIL_REGEX);
  if (!match) return null;

  const firstRaw = match[1];
  const surnameRaw = match[2];
  const batchYear = Number(match[3]);

  const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  const firstName = capitalize(firstRaw);
  const surname = capitalize(surnameRaw);
  const { yearOfStudy, yearLabel } = getYearOfStudyInfo(batchYear);

  return {
    email: trimmed,
    firstName,
    surname,
    fullName: `${firstName} ${surname}`,
    batchYear,
    yearOfStudy,
    yearLabel,
  };
}
