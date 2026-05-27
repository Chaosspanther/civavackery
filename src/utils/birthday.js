/**
 * Utilidades para promoción de cumpleaños del suscriptor.
 */

const MS_PER_DAY = 24 * 60 * 60 * 1000;

const parseBirthDate = (birthDateStr) => {
  if (!birthDateStr) return null;
  const d = new Date(`${birthDateStr}T12:00:00`);
  return Number.isNaN(d.getTime()) ? null : d;
};

/** Próximo cumpleaños desde hoy (este año o el siguiente). */
export const getNextBirthday = (birthDateStr) => {
  const birth = parseBirthDate(birthDateStr);
  if (!birth) return null;

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  let next = new Date(
    today.getFullYear(),
    birth.getMonth(),
    birth.getDate(),
    12,
    0,
    0,
    0,
  );
  if (next < today) {
    next = new Date(
      today.getFullYear() + 1,
      birth.getMonth(),
      birth.getDate(),
      12,
      0,
      0,
      0,
    );
  }
  return next;
};

/** Días hasta el próximo cumpleaños (0 = es hoy). */
export const getDaysUntilBirthday = (birthDateStr) => {
  const next = getNextBirthday(birthDateStr);
  if (!next) return null;

  const today = new Date();
  today.setHours(12, 0, 0, 0);
  return Math.round((next - today) / MS_PER_DAY);
};

/** Mes actual coincide con el mes de nacimiento. */
export const isBirthdayMonth = (birthDateStr) => {
  const birth = parseBirthDate(birthDateStr);
  if (!birth) return false;

  const today = new Date();
  return today.getMonth() === birth.getMonth();
};

/**
 * Cerca del cumpleaños: mes de cumpleaños o faltan ≤ 14 días.
 */
export const isNearBirthday = (birthDateStr, daysBefore = 14) => {
  if (!birthDateStr) return false;
  if (isBirthdayMonth(birthDateStr)) return true;

  const days = getDaysUntilBirthday(birthDateStr);
  return days !== null && days <= daysBefore;
};

export const getBirthdayMonthName = (birthDateStr, locale = 'es-CL') => {
  const birth = parseBirthDate(birthDateStr);
  if (!birth) return '';

  return birth.toLocaleString(locale, { month: 'long' });
};
