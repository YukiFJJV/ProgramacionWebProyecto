import { useEffect, useMemo, useState } from 'react';
import type { AppointmentResponseDto } from '../../appointments/types/appointments';

const appointmentTimeZone = 'America/Tegucigalpa';
const earlyJoinMinutes = 15;

export function useAppointmentCallWindow(appointment: AppointmentResponseDto) {
  const [now, setNow] = useState(() => Date.now());
  const callWindow = useMemo(() => {
    const scheduledStart = localAppointmentTimeToUtc(
      appointment.dateAt,
      appointment.startsAt,
    );
    const scheduledEnd = localAppointmentTimeToUtc(
      appointment.dateAt,
      appointment.endsAt,
    );

    return {
      opensAt: scheduledStart.getTime() - earlyJoinMinutes * 60_000,
      closesAt: scheduledEnd.getTime(),
    };
  }, [appointment.dateAt, appointment.endsAt, appointment.startsAt]);

  useEffect(() => {
    const intervalId = window.setInterval(() => setNow(Date.now()), 5_000);
    return () => window.clearInterval(intervalId);
  }, []);

  const confirmed = appointment.status === 'Confirmed';
  const canJoin =
    confirmed && now >= callWindow.opensAt && now <= callWindow.closesAt;
  const reason = !confirmed
    ? 'Disponible cuando la cita sea confirmada.'
    : now < callWindow.opensAt
      ? 'Disponible 15 minutos antes de la cita.'
      : now > callWindow.closesAt
        ? 'La ventana de la llamada terminó.'
        : null;

  return { canJoin, reason };
}

function localAppointmentTimeToUtc(dateAt: string, timeAt: string): Date {
  const [year, month, day] = dateAt.split('-').map(Number);
  const [hours, minutes, seconds = 0] = timeAt.split(':').map(Number);
  const intendedAsUtc = Date.UTC(year, month - 1, day, hours, minutes, seconds);
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: appointmentTimeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(new Date(intendedAsUtc));
  const values = Object.fromEntries(
    parts.map(({ type, value }) => [type, value]),
  );
  const representedAsUtc = Date.UTC(
    Number(values.year),
    Number(values.month) - 1,
    Number(values.day),
    Number(values.hour),
    Number(values.minute),
    Number(values.second),
  );

  return new Date(intendedAsUtc - (representedAsUtc - intendedAsUtc));
}
