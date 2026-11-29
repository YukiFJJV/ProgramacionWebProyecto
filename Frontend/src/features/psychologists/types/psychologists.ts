export type PsychologistSortBy =
  | 'firstName'
  | 'lastName'
  | 'licenseNumber'
  | 'specialtyName';

export interface PsychologistQueryDto {
  search?: string;
  specialtyId?: string;
  availableOn?: string;
  page: number;
  pageSize: number;
  sortBy: PsychologistSortBy;
  sortDirection: 'asc' | 'desc';
}

export interface PsychologistCreateRequestDto {
  user: UserCreateRequestDto;
  specialtyId: string;
  licenseNumber: string;
  adminId?: string | null;
  tenantId?: string | null;
}

export interface UserCreateRequestDto {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phoneNumber?: string | null;
  phoneNumbers?: string[] | null;
  roleId?: string | null;
  linkToken?: string | null;
}

export interface PsychologistSummaryResponseDto {
  psychologistId: string;
  firstName: string;
  lastName: string;
  specialty: SpecialtyResponseDto | null;
  licenseNumber: string;
}

export interface PsychologistDetailResponseDto {
  psychologistId: string;
  user: UserResponseDto;
  specialty: SpecialtyResponseDto;
  licenseNumber: string;
  biography: string | null;
  schedules: ScheduleResponseDto[];
}

export interface SpecialtyResponseDto {
  specialtyId: string;
  specialtyName: string;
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

export type WeekDay =
  | 'Monday'
  | 'Tuesday'
  | 'Wednesday'
  | 'Thursday'
  | 'Friday'
  | 'Saturday'
  | 'Sunday';

export interface ScheduleRequestDto {
  weekDay: WeekDay;
  startsAt: string;
  endsAt: string;
}

export interface ScheduleResponseDto {
  scheduleId: string;
  psychologistId: string;
  weekDay: string;
  startsAt: string;
  endsAt: string;
}

export interface AvailabilityQueryDto {
  dateFrom: string;
  dateTo: string;
  durationMinutes: number;
  timezone: string;
}

export interface AvailabilityResponseDto {
  psychologistId: string;
  date: string;
  slots: AvailabilitySlotDto[];
}

export interface AvailabilitySlotDto {
  startsAt: string;
  endsAt: string;
}
