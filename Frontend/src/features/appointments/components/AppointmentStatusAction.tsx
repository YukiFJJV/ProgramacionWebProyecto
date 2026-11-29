import { useState } from 'react';
import { confirmAppointment } from '../api/appointmentsApi';
import { useAppointmentMutation } from '../hooks/useAppointmentMutation';
import type { AppointmentResponseDto } from '../types/appointments';
import { JoinCallButton } from '../../video-call/components/JoinCallButton';

interface AppointmentStatusActionProps {
  appointment: AppointmentResponseDto;
  onUpdated: () => void;
  className?: string;
}

function ConfirmAppointmentButton({
  appointment,
  onUpdated,
  className,
}: AppointmentStatusActionProps) {
  const [confirmed, setConfirmed] = useState(false);
  const {
    execute,
    error,
    isLoading,
  } = useAppointmentMutation(confirmAppointment);

  async function handleConfirm() {
    const result = await execute(appointment.appointmentId);
    if (result) {
      setConfirmed(true);
      onUpdated();
    }
  }

  return (
    <div className={`flex shrink-0 flex-col items-start gap-1 sm:items-end ${className ?? ''}`}>
      {confirmed ? (
        <p className="text-sm font-semibold text-primary" role="status">
          Cita confirmada
        </p>
      ) : (
        <button
          className="inline-flex min-h-11 max-w-full items-center justify-center gap-2 whitespace-normal rounded-xl bg-primary px-3 py-2.5 text-center text-sm font-semibold leading-tight text-on-primary transition-colors hover:bg-primary-container focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 disabled:cursor-wait disabled:opacity-60 sm:px-4"
          disabled={isLoading}
          onClick={handleConfirm}
          type="button"
        >
          <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
            event_available
          </span>
          {isLoading ? 'Confirmando…' : 'Confirmar cita'}
        </button>
      )}
      {error && (
        <p className="max-w-48 text-xs text-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

export function AppointmentStatusAction({
  appointment,
  onUpdated,
  className,
}: AppointmentStatusActionProps) {
  if (appointment.status === 'Pending') {
    return (
      <ConfirmAppointmentButton
        appointment={appointment}
        className={className}
        onUpdated={onUpdated}
      />
    );
  }

  return <JoinCallButton appointment={appointment} className={className} />;
}
