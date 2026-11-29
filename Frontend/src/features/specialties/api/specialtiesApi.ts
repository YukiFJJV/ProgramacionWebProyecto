import { apiRequest } from '../../../shared/api/httpClient';
import type {
  SpecialtyRequestDto,
  SpecialtyResponseDto,
} from '../types/specialties';

export function getSpecialties(signal?: AbortSignal): Promise<SpecialtyResponseDto[]> {
  return apiRequest('/specialties', { signal });
}

export function createSpecialty(
  request: SpecialtyRequestDto,
): Promise<SpecialtyResponseDto> {
  return apiRequest('/specialties', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updateSpecialty(
  specialtyId: string,
  request: SpecialtyRequestDto,
): Promise<SpecialtyResponseDto> {
  return apiRequest(`/specialties/${encodeURIComponent(specialtyId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}
