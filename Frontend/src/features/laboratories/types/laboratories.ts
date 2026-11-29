export interface CreateLaboratoryRequestDto {
  name: string;
  phoneId?: string | null;
}

export interface UpdateLaboratoryRequestDto {
  name: string;
  phoneId?: string | null;
}

export interface LaboratoryResponseDto {
  laboratoryId: string;
  name: string;
  phone: PhoneNumberResponseDto | null;
}

export interface PhoneNumberResponseDto {
  phoneId: string;
  phoneNumber: string;
}
