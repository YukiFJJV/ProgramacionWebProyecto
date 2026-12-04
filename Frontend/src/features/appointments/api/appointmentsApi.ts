import { apiRequest } from '../../../shared/api/httpClient';
import type {
  AppointmentAvailabilityDto,
  AppointmentAvailabilityQueryDto,
  AppointmentCreateRequestDto,
  AppointmentDetailResponseDto,
  AppointmentPatientRecordContextDto,
  AppointmentPsychologistContextDto,
  AppointmentQueryDto,
  AppointmentResponseDto,
  AppointmentUpdateRequestDto,
  PageResponseDto,
} from '../types/appointments';

export function getAppointments(
  query: AppointmentQueryDto,
  signal?: AbortSignal,
): Promise<PageResponseDto<AppointmentResponseDto>> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortDirection: query.sortDirection,
  });

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }
  if (query.patientId) {
    searchParams.set('patientId', query.patientId);
  }
  if (query.psychologistId) {
    searchParams.set('psychologistId', query.psychologistId);
  }
  if (query.dateFrom) {
    searchParams.set('dateFrom', query.dateFrom);
  }
  if (query.dateTo) {
    searchParams.set('dateTo', query.dateTo);
  }
  if (query.timeFrom) {
    searchParams.set('timeFrom', query.timeFrom);
  }
  if (query.timeTo) {
    searchParams.set('timeTo', query.timeTo);
  }

  return apiRequest(`/appointments?${searchParams.toString()}`, { signal });
}

export function getAppointmentDetail(
  appointmentId: string,
  signal?: AbortSignal,
): Promise<AppointmentDetailResponseDto> {
  return apiRequest(
    `/appointments/${encodeURIComponent(appointmentId)}`,
    { signal },
  );
}

export function createAppointment(
  request: AppointmentCreateRequestDto,
): Promise<AppointmentResponseDto> {
  return apiRequest('/appointments', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function rescheduleAppointment(
  appointmentId: string,
  request: AppointmentUpdateRequestDto,
): Promise<AppointmentResponseDto> {
  return apiRequest(`/appointments/${encodeURIComponent(appointmentId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function confirmAppointment(
  appointmentId: string,
): Promise<AppointmentResponseDto> {
  return apiRequest(
    `/appointments/${encodeURIComponent(appointmentId)}/confirm`,
    { method: 'POST' },
  );
}

export function getPsychologistAvailability(
  psychologistId: string,
  query: AppointmentAvailabilityQueryDto,
  signal?: AbortSignal,
): Promise<AppointmentAvailabilityDto[]> {
  const searchParams = new URLSearchParams({
    dateFrom: query.dateFrom,
    dateTo: query.dateTo,
    durationMinutes: String(query.durationMinutes),
    timezone: query.timezone,
  });
  if (query.excludeAppointmentId) {
    searchParams.set('excludeAppointmentId', query.excludeAppointmentId);
  }

  return apiRequest(
    `/psychologists/${encodeURIComponent(psychologistId)}/availability?${searchParams.toString()}`,
    { signal },
  );
}

export function getPsychologistContext(
  psychologistId: string,
  signal?: AbortSignal,
): Promise<AppointmentPsychologistContextDto> {
  return apiRequest(
    `/psychologists/${encodeURIComponent(psychologistId)}`,
    { signal },
  );
}

export function getCurrentPsychologistContext(
  signal?: AbortSignal,
): Promise<AppointmentPsychologistContextDto> {
  return apiRequest('/psychologists/me', { signal });
}

export function getPatientRecordContext(
  patientId: string,
  signal?: AbortSignal,
): Promise<AppointmentPatientRecordContextDto> {
  return apiRequest(
    `/patients/${encodeURIComponent(patientId)}/record`,
    { signal },
  );
}
