import type { PageResponseDto } from '../types/psychologists';

interface PsychologistsPaginationProps {
  onPageChange: (page: number) => void;
  page: PageResponseDto<unknown>;
}

export function PsychologistsPagination({
  onPageChange,
  page,
}: PsychologistsPaginationProps) {
  const totalPages = Math.max(page.totalPages, 1);

  return (
    <nav
      aria-label="Paginación del directorio de psicólogos"
      className="flex flex-col items-center justify-between gap-4 rounded-xl bg-surface-container-low p-4 sm:flex-row"
    >
      <p className="text-sm text-on-surface-variant">
        {page.totalItems} resultados · Página {page.page} de {totalPages}
      </p>
      <div className="flex gap-3">
        <button
          className="rounded-lg bg-surface-container px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!page.hasPrevious}
          onClick={() => onPageChange(page.page - 1)}
          type="button"
        >
          Anterior
        </button>
        <button
          className="rounded-lg bg-surface-container px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
          disabled={!page.hasNext}
          onClick={() => onPageChange(page.page + 1)}
          type="button"
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}
