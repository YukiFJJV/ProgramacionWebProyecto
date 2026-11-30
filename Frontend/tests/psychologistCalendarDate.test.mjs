import assert from 'node:assert/strict';
import test from 'node:test';
import { dateOffsetInTimeZone } from '../src/features/psychologists/utils/psychologistCalendarDate.mjs';

test('uses the selected timezone calendar date when UTC has rolled over', () => {
  const now = new Date('2026-11-30T04:55:00.000Z');

  assert.equal(
    dateOffsetInTimeZone(now, 'America/Tegucigalpa'),
    '2026-11-29',
  );
  assert.equal(
    dateOffsetInTimeZone(now, 'America/Tegucigalpa', 7),
    '2026-12-06',
  );
});

test('uses the calendar date in the selected timezone', () => {
  const now = new Date('2026-11-29T22:55:00.000Z');

  assert.equal(dateOffsetInTimeZone(now, 'Asia/Tokyo'), '2026-11-30');
});

test('keeps the same Tegucigalpa date at 00:00, 12:00, 18:00 and 23:59', () => {
  const cases = [
    '2026-11-29T06:00:00.000Z',
    '2026-11-29T18:00:00.000Z',
    '2026-11-30T00:00:00.000Z',
    '2026-11-30T05:59:00.000Z',
  ];

  for (const instant of cases) {
    assert.equal(
      dateOffsetInTimeZone(new Date(instant), 'America/Tegucigalpa'),
      '2026-11-29',
    );
  }
});

test('the minimum excludes yesterday but includes today and tomorrow', () => {
  const now = new Date('2026-11-30T04:55:00.000Z');
  const timeZone = 'America/Tegucigalpa';
  const minimum = dateOffsetInTimeZone(now, timeZone);
  const yesterday = dateOffsetInTimeZone(now, timeZone, -1);
  const tomorrow = dateOffsetInTimeZone(now, timeZone, 1);

  assert.equal(yesterday, '2026-11-28');
  assert.equal(minimum, '2026-11-29');
  assert.equal(tomorrow, '2026-11-30');
  assert.ok(yesterday < minimum);
  assert.ok(tomorrow > minimum);
});

test('offsets across month and year boundaries stay calendar-based', () => {
  const now = new Date('2027-01-01T05:59:00.000Z');

  assert.equal(
    dateOffsetInTimeZone(now, 'America/Tegucigalpa'),
    '2026-12-31',
  );
  assert.equal(
    dateOffsetInTimeZone(now, 'America/Tegucigalpa', 1),
    '2027-01-01',
  );
});

test('returns no date for an invalid timezone', () => {
  const now = new Date('2026-11-30T04:55:00.000Z');

  assert.equal(dateOffsetInTimeZone(now, 'Invalid/Timezone'), null);
});
