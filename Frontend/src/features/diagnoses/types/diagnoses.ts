export interface DiagnosisQueryDto {
  search?: string;
  page: number;
  pageSize: number;
  sortDirection: 'asc' | 'desc';
}

export interface DiagnosisRequestDto {
  name: string;
  description: string | null;
}

export interface DiagnosisResponseDto {
  diagnosisId: string;
  name: string;
  description: string | null;
}

export interface DiagnosisDetailResponseDto {
  diagnosisId: string;
  name: string;
  description: string | null;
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
