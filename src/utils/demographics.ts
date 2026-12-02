export function resolveAgeInYears(umur?: unknown, tglLahir?: unknown): number {
  if (tglLahir) {
    const raw = String(tglLahir).trim();
    if (raw) {
      let birthDate: Date | null = null;
      const dmyMatch = raw.match(/^(\d{1,2})[/-](\d{1,2})[/-](\d{4})$/);
      if (dmyMatch) {
        const day = Number(dmyMatch[1]);
        const month = Number(dmyMatch[2]) - 1;
        const year = Number(dmyMatch[3]);
        const parsed = new Date(year, month, day);
        if (!Number.isNaN(parsed.getTime()) && parsed.getFullYear() === year) {
          birthDate = parsed;
        }
      } else {
        const parsed = new Date(raw);
        if (!Number.isNaN(parsed.getTime())) {
          birthDate = parsed;
        }
      }

      if (birthDate) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
          age--;
        }
        if (Number.isFinite(age) && age >= 0 && age <= 150) {
          return age;
        }
      }
    }
  }

  if (umur !== undefined && umur !== null && String(umur).trim() !== '') {
    const parsedAge = Number(umur);
    if (Number.isFinite(parsedAge) && parsedAge >= 0 && parsedAge <= 150) {
      return Math.floor(parsedAge);
    }
  }

  return -1;
}
