export interface AppointmentResponseDto {
  appointmentId: string;
  patientId: string | null;
  patientName: string | null;
  psychologistId: string;
  psychologistName: string | null;
  dateAt: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
}

export type AppointmentStatus =
  | 'Pending'
  | 'Confirmed'
  | 'Cancelled'
  | 'Completed';

export interface AppointmentQueryDto {
  search?: string;
  patientId?: string;
  psychologistId?: string;
  dateFrom?: string;
  dateTo?: string;
  timeFrom?: string;
  timeTo?: string;
  page: number;
  pageSize: number;
  sortDirection: 'asc' | 'desc';
}

export interface AppointmentDetailResponseDto {
  appointmentId: string;
  patient: {
    user: {
      firstName: string;
      lastName: string;
    };
  } | null;
  psychologist: {
    firstName: string;
    lastName: string;
    specialty?: {
      specialtyName: string;
    } | null;
  } | null;
  dateAt: string;
  startsAt: string;
  endsAt: string;
  status: AppointmentStatus;
}

export interface PageResponseDto<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface AppointmentCreateRequestDto {
  psychologistId?: string;
  patientId?: string;
  dateAt: string;
  startsAt: string;
  endsAt: string;
}

export interface AppointmentUpdateRequestDto {
  psychologistId?: string;
  dateAt: string;
  startsAt: string;
  endsAt: string;
}

export interface AppointmentAvailabilityQueryDto {
  dateFrom: string;
  dateTo: string;
  durationMinutes: number;
  timezone: string;
  excludeAppointmentId?: string;
}

export interface AppointmentAvailabilityDto {
  psychologistId: string;
  date: string;
  slots: AppointmentAvailabilitySlotDto[];
}

export interface AppointmentAvailabilitySlotDto {
  startsAt: string;
  endsAt: string;
}

export interface AppointmentSlotSelection {
  dateAt: string;
  startsAt: string;
  endsAt: string;
}

export interface AppointmentPsychologistContextDto {
  psychologistId: string;
  user: {
    firstName: string;
    lastName: string;
  };
  specialty: {
    specialtyName: string;
  };
}

export interface AppointmentPatientRecordContextDto {
  riskScore: number;
  patient: {
    patientId: string;
    user: {
      firstName: string;
      lastName: string;
    };
  };
}
