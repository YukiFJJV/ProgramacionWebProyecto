export interface PatientCreateRequestDto {
  birthDate: string;
  description: string | null;
}

export interface PatientUpdateRequestDto {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phoneNumber?: string | null;
  birthDate?: string | null;
  description?: string | null;
}

export interface PatientQueryDto {
  search?: string;
  psychologistId?: string;
  page: number;
  pageSize: number;
  sortBy: PatientSortBy;
  sortDirection: 'asc' | 'desc';
}

export type PatientSortBy =
  | 'firstName'
  | 'lastName'
  | 'email'
  | 'birthDate'
  | 'patientId';

export interface AssignPatientTenantRequestDto {
  tenantId: string;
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

export interface PageResponseDto<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalItems: number;
  totalPages: number;
  hasPrevious: boolean;
  hasNext: boolean;
}

export interface PatientDiagnosisUpsertRequestDto {
  statusId: string;
  notes: string | null;
}

export interface PatientDiagnosisResponseDto {
  patientId: string;
  diagnosis: DiagnosisDetailResponseDto;
  status: DiagnosisStatusResponseDto;
  updatedAt: string;
}

export interface DiagnosisDetailResponseDto {
  diagnosisId: string;
  name: string;
  description: string | null;
}

export interface DiagnosisStatusResponseDto {
  statusId: string;
  name: string;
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
