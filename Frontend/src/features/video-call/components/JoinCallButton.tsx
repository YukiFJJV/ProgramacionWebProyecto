import { useNavigate } from 'react-router-dom';
import type { AppointmentResponseDto } from '../../appointments/types/appointments';
import { useAppointmentCallWindow } from '../hooks/useAppointmentCallWindow';

interface JoinCallButtonProps {
  appointment: AppointmentResponseDto;
  className?: string;
}

export function JoinCallButton({
  appointment,
  className = '',
}: JoinCallButtonProps) {
  const navigate = useNavigate();
  const { canJoin, reason } = useAppointmentCallWindow(appointment);

  if (
    appointment.status === 'Cancelled' ||
    appointment.status === 'Completed'
  ) {
    return null;
  }

  return (
    <div className={`flex shrink-0 flex-col items-start gap-1 sm:items-end ${className}`}>
      <button
        aria-disabled={!canJoin}
        className={`inline-flex min-h-11 max-w-full items-center justify-center gap-2 whitespace-normal rounded-xl px-3 py-2.5 text-center text-sm font-semibold leading-tight transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:px-4 ${
          canJoin
            ? 'bg-primary text-on-primary hover:bg-primary-container'
            : 'cursor-not-allowed bg-primary-fixed text-on-primary-fixed'
        }`}
        disabled={!canJoin}
        onClick={() =>
          navigate(
            `/appointments/${encodeURIComponent(appointment.appointmentId)}/video-call`,
          )
        }
        type="button"
      >
        <span className="material-symbols-outlined text-[19px]" aria-hidden="true">
          videocam
        </span>
        Unirse a la llamada
      </button>
      {reason && (
        <p className="text-xs text-on-surface-variant" role="status">
          {reason}
        </p>
      )}
    </div>
  );
}
