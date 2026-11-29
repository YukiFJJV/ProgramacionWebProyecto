import { apiRequest } from '../../../shared/api/httpClient';
import type { DiagnosisStatusResponseDto } from '../types/diagnosisStatuses';

export function getDiagnosisStatuses(
  signal?: AbortSignal,
): Promise<DiagnosisStatusResponseDto[]> {
  return apiRequest('/diagnosis-statuses', { signal });
}
