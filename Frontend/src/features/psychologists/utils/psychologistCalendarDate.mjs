export function dateOffsetInTimeZone(now, timeZone, days = 0) {
  let dateParts;
  try {
    dateParts = new Intl.DateTimeFormat('en-US', {
      calendar: 'gregory',
      day: '2-digit',
      month: '2-digit',
      numberingSystem: 'latn',
      timeZone,
      year: 'numeric',
    }).formatToParts(now);
  } catch (error) {
    if (error instanceof RangeError) {
      return null;
    }

    throw error;
  }

  const values = Object.fromEntries(
    dateParts.map(({ type, value }) => [type, value]),
  );
  const calendarDate = new Date(
    Date.UTC(
      Number(values.year),
      Number(values.month) - 1,
      Number(values.day) + days,
    ),
  );

  return calendarDate.toISOString().slice(0, 10);
}
