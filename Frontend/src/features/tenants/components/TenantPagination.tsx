interface TenantPaginationProps {
  hasNext: boolean;
  hasPrevious: boolean;
  onPageChange: (page: number) => void;
  page: number;
  totalPages: number;
}

export function TenantPagination({
  hasNext,
  hasPrevious,
  onPageChange,
  page,
  totalPages,
}: TenantPaginationProps) {
  return (
    <nav aria-label="Paginación de empresas" className="flex items-center justify-between gap-4">
      <button
        className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!hasPrevious}
        onClick={() => onPageChange(page - 1)}
        type="button"
      >
        Anterior
      </button>
      <p className="text-sm tabular-nums text-on-surface-variant">
        Página <span className="font-semibold text-on-surface">{page}</span> de{' '}
        <span className="font-semibold text-on-surface">{totalPages}</span>
      </p>
      <button
        className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!hasNext}
        onClick={() => onPageChange(page + 1)}
        type="button"
      >
        Siguiente
      </button>
    </nav>
  );
}
