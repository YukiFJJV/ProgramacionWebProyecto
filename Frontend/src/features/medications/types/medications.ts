export interface MedicationQueryDto {
  search?: string;
  laboratoryId?: string;
  ingredientId?: string;
  page: number;
  pageSize: number;
}

export interface MedicationCreateRequestDto {
  laboratoryId: string | null;
  name: string;
  content: number;
  presentation: string;
  ingredientIds: string[];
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

export interface PhoneNumberResponseDto {
  phoneId: string;
  phoneNumber: string;
}

export interface IngredientResponseDto {
  ingredientId: string;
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
