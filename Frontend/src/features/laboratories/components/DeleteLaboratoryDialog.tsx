import type { LaboratoryResponseDto } from '../types/laboratories';
import { LaboratoryFeedback } from './LaboratoryFeedback';

interface DeleteLaboratoryDialogProps {
  error: string | null;
  isLoading: boolean;
  laboratory: LaboratoryResponseDto;
  onCancel: () => void;
  onConfirm: () => Promise<boolean>;
}

export function DeleteLaboratoryDialog({
  error,
  isLoading,
  laboratory,
  onCancel,
  onConfirm,
}: DeleteLaboratoryDialogProps) {
  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-inverse-surface/40 px-5 py-8"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !isLoading) onCancel();
      }}
    >
      <section
        aria-labelledby="delete-laboratory-title"
        aria-modal="true"
        className="w-full max-w-[480px] space-y-5 rounded-2xl bg-surface-container-lowest p-6 shadow-organic"
        role="alertdialog"
      >
        <div>
          <span
            className="material-symbols-outlined text-[28px] text-secondary"
            aria-hidden="true"
          >
            warning
          </span>
          <h2
            className="mt-3 font-editorial text-2xl tracking-tight text-on-surface"
            id="delete-laboratory-title"
          >
            Eliminar laboratorio
          </h2>
          <p className="mt-2 text-sm leading-6 text-on-surface-variant">
            ¿Deseas eliminar <strong>{laboratory.name}</strong>? No podrá
            eliminarse si tiene medicamentos asociados.
          </p>
        </div>
        {error && <LaboratoryFeedback>{error}</LaboratoryFeedback>}
        <div className="flex flex-wrap justify-end gap-3">
          <button
            className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
            disabled={isLoading}
            onClick={onCancel}
            autoFocus
            type="button"
          >
            Cancelar
          </button>
          <button
            className="rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-on-secondary transition-colors hover:bg-on-secondary-container disabled:cursor-wait disabled:opacity-60"
            disabled={isLoading}
            onClick={() => void onConfirm()}
            type="button"
          >
            {isLoading ? 'Eliminando…' : 'Confirmar eliminación'}
          </button>
        </div>
      </section>
    </div>
  );
}
