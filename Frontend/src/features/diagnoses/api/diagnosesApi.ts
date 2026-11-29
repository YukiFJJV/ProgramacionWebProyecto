import {
  apiRequest,
  apiRequestNoContent,
} from '../../../shared/api/httpClient';
import type {
  DiagnosisDetailResponseDto,
  DiagnosisQueryDto,
  DiagnosisRequestDto,
  DiagnosisResponseDto,
  PageResponseDto,
} from '../types/diagnoses';

export function getDiagnoses(
  query: DiagnosisQueryDto,
  signal?: AbortSignal,
): Promise<PageResponseDto<DiagnosisResponseDto>> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortDirection: query.sortDirection,
  });

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }

  return apiRequest(`/diagnoses?${searchParams.toString()}`, { signal });
}

export function getDiagnosis(
  diagnosisId: string,
  signal?: AbortSignal,
): Promise<DiagnosisDetailResponseDto> {
  return apiRequest(
    `/diagnoses/${encodeURIComponent(diagnosisId)}`,
    { signal },
  );
}

export function createDiagnosis(
  request: DiagnosisRequestDto,
): Promise<DiagnosisDetailResponseDto> {
  return apiRequest('/diagnoses', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateDiagnosis(
  diagnosisId: string,
  request: DiagnosisRequestDto,
): Promise<DiagnosisDetailResponseDto> {
  return apiRequest(`/diagnoses/${encodeURIComponent(diagnosisId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export async function deleteDiagnosis(
  diagnosisId: string,
): Promise<true> {
  await apiRequestNoContent(
    `/diagnoses/${encodeURIComponent(diagnosisId)}`,
    { method: 'DELETE' },
  );
  return true;
}
