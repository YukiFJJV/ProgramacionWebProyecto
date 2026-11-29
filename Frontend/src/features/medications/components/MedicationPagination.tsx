import type {
  MedicationResponseDto,
  PageResponseDto,
} from '../types/medications';

interface MedicationPaginationProps {
  page: PageResponseDto<MedicationResponseDto>;
  onPageChange: (page: number) => void;
}

export function MedicationPagination({
  page,
  onPageChange,
}: MedicationPaginationProps) {
  return (
    <nav
      aria-label="Paginación del catálogo de medicamentos"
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
