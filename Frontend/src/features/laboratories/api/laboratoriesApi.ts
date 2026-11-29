import {
  apiRequest,
  apiRequestNoContent,
} from '../../../shared/api/httpClient';
import type {
  CreateLaboratoryRequestDto,
  LaboratoryResponseDto,
  UpdateLaboratoryRequestDto,
} from '../types/laboratories';

export function getLaboratories(
  signal?: AbortSignal,
): Promise<LaboratoryResponseDto[]> {
  return apiRequest('/laboratories', { signal });
}

export function createLaboratory(
  request: CreateLaboratoryRequestDto,
): Promise<LaboratoryResponseDto> {
  return apiRequest('/laboratories', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateLaboratory(
  laboratoryId: string,
  request: UpdateLaboratoryRequestDto,
): Promise<LaboratoryResponseDto> {
  return apiRequest(`/laboratories/${encodeURIComponent(laboratoryId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export async function deleteLaboratory(
  laboratoryId: string,
): Promise<true> {
  await apiRequestNoContent(
    `/laboratories/${encodeURIComponent(laboratoryId)}`,
    { method: 'DELETE' },
  );
  return true;
}
