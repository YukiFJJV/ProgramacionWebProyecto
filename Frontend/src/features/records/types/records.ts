export interface RecordCreateRequestDto {
  patientId: string;
  appointmentId: string | null;
  riskScore: number;
}

export interface RecordAppointmentCandidateDto {
  appointmentId: string;
  patientId: string;
  patientName: string;
  patientEmail: string;
  dateAt: string;
  startsAt: string;
  endsAt: string;
}

export interface RecordAppointmentCandidateSearchQueryDto {
  patientName?: string;
  patientEmail?: string;
  dateAt?: string;
  page: number;
  pageSize: number;
}

export interface RecordAppointmentCandidateSearchResponseDto {
  items: RecordAppointmentCandidateDto[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface RecordSearchQueryDto {
  search: string;
  page: number;
  pageSize: number;
}

export interface RecordSearchResultDto {
  recordId: string;
  patientFirstName: string;
  patientLastName: string;
  patientEmail: string;
}

export interface RecordSearchResponseDto {
  items: RecordSearchResultDto[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface RecordUpdateRequestDto {
  riskScore: number | null;
}

export interface RecordDiagnosisRequestDto {
  notes: string | null;
}

export interface PrescriptionRequestDto {
  medicationId: string;
  dosage: string;
  quantity: number;
}

export interface PrescriptionUpdateRequestDto {
  medicationId: string | null;
  dosage: string | null;
  quantity: number | null;
}

export interface RecordDetailResponseDto {
  recordId: string;
  patient: PatientResponseDto;
  appointment: AppointmentResponseDto | null;
  riskScore: number;
  appointments: AppointmentResponseDto[];
  diagnoses: RecordDiagnosisResponseDto[];
  prescriptions: PrescriptionResponseDto[];
}

export interface PatientResponseDto {
  patientId: string;
  user: UserResponseDto;
  birthDate: string;
  description: string | null;
  age: number;
}

export interface UserResponseDto {
  userId: string;
  tenantId: string;
  email: string;
  firstName: string;
  lastName: string;
  phone: PhoneNumberResponseDto | null;
  phones: PhoneNumberResponseDto[];
  role: RoleResponseDto;
}

export interface PhoneNumberResponseDto {
  phoneId: string;
  phoneNumber: string;
}

export interface RoleResponseDto {
  roleId: string;
  name: string;
}

export interface AppointmentResponseDto {
  appointmentId: string;
  patientId: string | null;
  patientName: string | null;
  psychologistId: string;
  psychologistName: string | null;
  dateAt: string;
  startsAt: string;
  endsAt: string;
}

export interface RecordDiagnosisResponseDto {
  recordId: string;
  diagnosis: DiagnosisDetailResponseDto;
  notes: string | null;
}

export interface DiagnosisDetailResponseDto {
  diagnosisId: string;
  name: string;
  description: string | null;
}

export interface PrescriptionResponseDto {
  prescriptionId: string;
  recordId: string;
  medication: MedicationResponseDto;
  dosage: string | null;
  quantity: number | null;
}

export interface MedicationResponseDto {
  medicationId: string;
  name: string;
  content: number;
  presentation: string;
  laboratory: LaboratoryResponseDto | null;
  ingredients: IngredientResponseDto[];
}

export interface LaboratoryResponseDto {
  laboratoryId: string;
  name: string;
  phone: PhoneNumberResponseDto | null;
}

export interface IngredientResponseDto {
  ingredientId: string;
  name: string;
}
