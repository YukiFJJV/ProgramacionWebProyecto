import type { PageResponseDto, PatientResponseDto } from '../types/patients';

interface PatientsPaginationProps {
  page: PageResponseDto<PatientResponseDto>;
  onPageChange: (page: number) => void;
}

export function PatientsPagination({
  page,
  onPageChange,
}: PatientsPaginationProps) {
  return (
    <nav
      aria-label="Paginación de pacientes"
      className="flex items-center justify-between gap-4 rounded-xl bg-surface-container-lowest p-4 shadow-sm"
    >
      <button
        className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!page.hasPrevious}
        onClick={() => onPageChange(page.page - 1)}
        type="button"
      >
        Anterior
      </button>
      <p className="text-sm tabular-nums text-on-surface-variant">
        Página <span className="font-semibold text-on-surface">{page.page}</span>
        {' de '}
        <span className="font-semibold text-on-surface">{page.totalPages}</span>
      </p>
      <button
        className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!page.hasNext}
        onClick={() => onPageChange(page.page + 1)}
        type="button"
      >
        Siguiente
      </button>
    </nav>
  );
}
