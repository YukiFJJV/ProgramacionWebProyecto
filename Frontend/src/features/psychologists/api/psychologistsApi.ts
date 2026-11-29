import { apiRequest } from '../../../shared/api/httpClient';
import type {
  AvailabilityQueryDto,
  AvailabilityResponseDto,
  PageResponseDto,
  PsychologistCreateRequestDto,
  PsychologistDetailResponseDto,
  PsychologistQueryDto,
  PsychologistSummaryResponseDto,
  ScheduleRequestDto,
  ScheduleResponseDto,
} from '../types/psychologists';

export function getPsychologists(
  query: PsychologistQueryDto,
  signal?: AbortSignal,
): Promise<PageResponseDto<PsychologistSummaryResponseDto>> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
  });

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }
  if (query.specialtyId?.trim()) {
    searchParams.set('specialtyId', query.specialtyId.trim());
  }
  if (query.availableOn) {
    searchParams.set('availableOn', query.availableOn);
  }

  return apiRequest(`/psychologists?${searchParams.toString()}`, { signal });
}

export function createPsychologist(
  request: PsychologistCreateRequestDto,
): Promise<PsychologistDetailResponseDto> {
  return apiRequest('/psychologists', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function getCurrentPsychologistProfile(
  signal?: AbortSignal,
): Promise<PsychologistDetailResponseDto> {
  return apiRequest('/psychologists/me', { signal });
}

export function getPsychologistProfile(
  psychologistId: string,
  signal?: AbortSignal,
): Promise<PsychologistDetailResponseDto> {
  return apiRequest(
    `/psychologists/${encodeURIComponent(psychologistId)}`,
    { signal },
  );
}

export function createPsychologistSchedule(
  psychologistId: string,
  request: ScheduleRequestDto,
): Promise<ScheduleResponseDto> {
  return apiRequest(
    `/psychologists/${encodeURIComponent(psychologistId)}/schedules`,
    {
      method: 'POST',
      body: JSON.stringify(request),
    },
  );
}

export function getPsychologistSchedules(
  psychologistId: string,
  signal?: AbortSignal,
): Promise<ScheduleResponseDto[]> {
  return apiRequest(
    `/psychologists/${encodeURIComponent(psychologistId)}/schedules`,
    { signal },
  );
}

export function getPsychologistAvailability(
  psychologistId: string,
  query: AvailabilityQueryDto,
  signal?: AbortSignal,
): Promise<AvailabilityResponseDto[]> {
  const searchParams = new URLSearchParams({
    dateFrom: query.dateFrom,
    dateTo: query.dateTo,
    durationMinutes: String(query.durationMinutes),
    timezone: query.timezone,
  });

  return apiRequest(
    `/psychologists/${encodeURIComponent(psychologistId)}/availability?${searchParams.toString()}`,
    { signal },
  );
}
