import { apiRequest } from '../../../shared/api/httpClient';
import type {
  MedicationCreateRequestDto,
  MedicationQueryDto,
  MedicationResponseDto,
  PageResponseDto,
  IngredientResponseDto,
} from '../types/medications';

export function getMedications(
  query: MedicationQueryDto,
  signal?: AbortSignal,
): Promise<PageResponseDto<MedicationResponseDto>> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
  });

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }
  if (query.laboratoryId?.trim()) {
    searchParams.set('laboratoryId', query.laboratoryId.trim());
  }
  if (query.ingredientId?.trim()) {
    searchParams.set('ingredientId', query.ingredientId.trim());
  }

  return apiRequest(`/medications?${searchParams.toString()}`, { signal });
}

export function createMedication(
  request: MedicationCreateRequestDto,
): Promise<MedicationResponseDto> {
  return apiRequest('/medications', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function getActiveIngredients(
  signal?: AbortSignal,
): Promise<IngredientResponseDto[]> {
  return apiRequest('/active-ingredients', { signal });
}
