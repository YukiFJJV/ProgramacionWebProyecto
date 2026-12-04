import {
  apiRequest,
  apiRequestNoContent,
} from '../../../shared/api/httpClient';
import type {
  PrescriptionRequestDto,
  PrescriptionResponseDto,
  PrescriptionUpdateRequestDto,
  RecordCreateRequestDto,
  RecordDetailResponseDto,
  RecordAppointmentCandidateSearchQueryDto,
  RecordAppointmentCandidateSearchResponseDto,
  RecordDiagnosisRequestDto,
  RecordDiagnosisResponseDto,
  RecordSearchQueryDto,
  RecordSearchResponseDto,
  RecordUpdateRequestDto,
} from '../types/records';

export function searchRecords(
  query: RecordSearchQueryDto,
  signal?: AbortSignal,
): Promise<RecordSearchResponseDto> {
  const searchParams = new URLSearchParams({
    search: query.search.trim(),
    page: String(query.page),
    pageSize: String(query.pageSize),
  });
  return apiRequest(`/records/search?${searchParams.toString()}`, { signal });
}

export function searchRecordAppointmentCandidates(
  query: RecordAppointmentCandidateSearchQueryDto,
  signal?: AbortSignal,
): Promise<RecordAppointmentCandidateSearchResponseDto> {
  const searchParams = new URLSearchParams({
    page: String(query.page),
    pageSize: String(query.pageSize),
  });

  if (query.patientName?.trim()) {
    searchParams.set('patientName', query.patientName.trim());
  }
  if (query.patientEmail?.trim()) {
    searchParams.set('patientEmail', query.patientEmail.trim());
  }
  if (query.dateAt) {
    searchParams.set('dateAt', query.dateAt);
  }

  return apiRequest(
    `/records/appointment-candidates?${searchParams.toString()}`,
    { signal },
  );
}

export function createRecord(
  request: RecordCreateRequestDto,
): Promise<RecordDetailResponseDto> {
  return apiRequest('/records', {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function getRecord(
  recordId: string,
  signal?: AbortSignal,
): Promise<RecordDetailResponseDto> {
  return apiRequest(`/records/${encodeURIComponent(recordId)}`, { signal });
}

export function updateRecord(
  recordId: string,
  request: RecordUpdateRequestDto,
): Promise<RecordDetailResponseDto> {
  return apiRequest(`/records/${encodeURIComponent(recordId)}`, {
    method: 'PATCH',
    body: JSON.stringify(request),
  });
}

export function upsertRecordDiagnosis(
  recordId: string,
  diagnosisId: string,
  request: RecordDiagnosisRequestDto,
): Promise<RecordDiagnosisResponseDto> {
  return apiRequest(
    `/records/${encodeURIComponent(recordId)}/diagnoses/${encodeURIComponent(diagnosisId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(request),
    },
  );
}

export async function deleteRecordDiagnosis(
  recordId: string,
  diagnosisId: string,
): Promise<true> {
  await apiRequestNoContent(
    `/records/${encodeURIComponent(recordId)}/diagnoses/${encodeURIComponent(diagnosisId)}`,
    { method: 'DELETE' },
  );
  return true;
}

export function createPrescription(
  recordId: string,
  request: PrescriptionRequestDto,
): Promise<PrescriptionResponseDto> {
  return apiRequest(`/records/${encodeURIComponent(recordId)}/prescriptions`, {
    method: 'POST',
    body: JSON.stringify(request),
  });
}

export function updatePrescription(
  recordId: string,
  prescriptionId: string,
  request: PrescriptionUpdateRequestDto,
): Promise<PrescriptionResponseDto> {
  return apiRequest(
    `/records/${encodeURIComponent(recordId)}/prescriptions/${encodeURIComponent(prescriptionId)}`,
    {
      method: 'PUT',
      body: JSON.stringify(request),
    },
  );
}

export async function deletePrescription(
  recordId: string,
  prescriptionId: string,
): Promise<true> {
  await apiRequestNoContent(
    `/records/${encodeURIComponent(recordId)}/prescriptions/${encodeURIComponent(prescriptionId)}`,
    { method: 'DELETE' },
  );
  return true;
}
