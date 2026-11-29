import { apiRequest } from '../../../shared/api/httpClient';
import type {
  AssignPatientTenantRequestDto,
  PageResponseDto,
  PatientCreateRequestDto,
  PatientDiagnosisResponseDto,
  PatientDiagnosisUpsertRequestDto,
  PatientQueryDto,
  RecordDetailResponseDto,
  PatientResponseDto,
  PatientUpdateRequestDto,
} from '../types/patients';

export function registerPatient(
  request: PatientCreateRequestDto,
): Promise<PatientResponseDto> {
  return apiRequest('/patients', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function getPatients(
  query: PatientQueryDto,
  signal?: AbortSignal,
): Promise<PageResponseDto<PatientResponseDto>> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
    sortBy: query.sortBy,
    sortDirection: query.sortDirection,
  });

  if (query.search?.trim()) {
    searchParams.set('search', query.search.trim());
  }
  if (query.psychologistId?.trim()) {
    searchParams.set('psychologistId', query.psychologistId.trim());
  }

  return apiRequest(`/patients?${searchParams.toString()}`, { signal });
}

export function getPatient(
  patientId: string,
  signal?: AbortSignal,
): Promise<PatientResponseDto> {
  return apiRequest(`/patients/${encodeURIComponent(patientId)}`, { signal });
}

export function assignPatientToTenant(
  patientId: string,
  request: AssignPatientTenantRequestDto,
): Promise<PatientResponseDto> {
  return apiRequest(
    `/patients/${encodeURIComponent(patientId)}/tenant`,
    {
      method: 'PATCH',
      body: JSON.stringify(request),
    },
  );
}

export function getPatientRecord(
  patientId: string,
  signal?: AbortSignal,
): Promise<RecordDetailResponseDto> {
  return apiRequest(
    `/patients/${encodeURIComponent(patientId)}/record`,
    { signal },
  );
}

export function updatePatient(
  patientId: string,
  request: PatientUpdateRequestDto,
): Promise<PatientResponseDto> {
  return apiRequest(`/patients/${encodeURIComponent(patientId)}`, {
    method: 'PUT',
    body: JSON.stringify(request),
  });
}

export function getPatientDiagnoses(
  patientId: string,
  signal?: AbortSignal,
): Promise<PatientDiagnosisResponseDto[]> {
  return apiRequest(
    `/patients/${encodeURIComponent(patientId)}/diagnoses`,
    { signal },
  );
}

export function upsertPatientDiagnosis(
  patientId: string,
  diagnosisId: string,
  request: PatientDiagnosisUpsertRequestDto,
): Promise<PatientDiagnosisResponseDto> {
  return apiRequest(
    `/patients/${encodeURIComponent(patientId)}/diagnoses/${encodeURIComponent(diagnosisId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(request),
    },
  );
}
