import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { useAuth } from '../../../shared/auth/AuthContext';
import {
  deleteDiagnosis,
  updateDiagnosis,
} from '../api/diagnosesApi';
import {
  DeleteDiagnosisDialog,
  DiagnosisDetails,
  DiagnosisFeedback,
  DiagnosisUpdateForm,
} from '../components';
import { useDiagnosis } from '../hooks/useDiagnosis';
import { useDiagnosisMutation } from '../hooks/useDiagnosisMutation';
import type {
  DiagnosisDetailResponseDto,
  DiagnosisRequestDto,
} from '../types/diagnoses';

const guidPattern = /^[0-9a-f]{8}-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

export function DiagnosisDetailsPage() {
  const { diagnosisId } = useParams<{ diagnosisId: string }>();
  const validDiagnosisId =
    diagnosisId && guidPattern.test(diagnosisId) ? diagnosisId : '';
  const navigate = useNavigate();
  const { role } = useAuth();
  const { data: loadedDiagnosis, error, isLoading, reload } =
    useDiagnosis(validDiagnosisId);
  const {
    execute: saveDiagnosis,
    error: updateError,
    isLoading: isUpdating,
  } = useDiagnosisMutation(updateDiagnosis);
  const {
    execute: removeDiagnosis,
    error: deleteError,
    isLoading: isDeleting,
  } = useDiagnosisMutation(deleteDiagnosis);
  const [updatedDiagnosis, setUpdatedDiagnosis] =
    useState<DiagnosisDetailResponseDto | null>(null);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const diagnosis =
    updatedDiagnosis?.diagnosisId === validDiagnosisId
      ? updatedDiagnosis
      : loadedDiagnosis;

  if (!validDiagnosisId) {
    return <Navigate to="/diagnoses" replace />;
  }

  async function handleUpdate(request: DiagnosisRequestDto) {
    const updated = await saveDiagnosis(validDiagnosisId, request);
    if (updated) {
      setUpdatedDiagnosis(updated);
      reload();
    }
    return updated;
  }

  async function handleDelete(): Promise<boolean> {
    const deleted = await removeDiagnosis(validDiagnosisId);
    if (deleted) {
      navigate('/diagnoses', { replace: true });
      return true;
    }
    return false;
  }

  return (
    <main className="min-h-screen bg-background px-5 py-10 text-on-background sm:px-8">
      <div className="mx-auto max-w-[900px] space-y-7">
        <Link
          className="inline-flex items-center gap-2 text-sm font-semibold text-primary"
          to="/diagnoses"
        >
          <span
            className="material-symbols-outlined text-[18px]"
            aria-hidden="true"
          >
            arrow_back
          </span>
          Volver al catálogo
        </Link>
        <header>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-primary">
            Detalle del catálogo
          </p>
          <h1 className="mt-2 font-editorial text-4xl tracking-tight">
            Diagnóstico
          </h1>
        </header>
        {isLoading && (
          <p aria-live="polite" className="text-sm text-on-surface-variant">
            Cargando diagnóstico…
          </p>
        )}
        {error && (
          <div className="space-y-3">
            <DiagnosisFeedback>{error}</DiagnosisFeedback>
            <button
              className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high"
              onClick={reload}
              type="button"
            >
              Reintentar
            </button>
          </div>
        )}
        {diagnosis && (
          <>
            <DiagnosisDetails diagnosis={diagnosis} />
            {(role === 'ADMIN' || role === 'SUPER_ADMIN') && (
              <>
                <DiagnosisUpdateForm
                  diagnosis={diagnosis}
                  error={updateError}
                  isLoading={isUpdating}
                  onSubmit={handleUpdate}
                />
                <div className="rounded-xl bg-surface-container-lowest p-5 shadow-sm">
                  <h2 className="font-editorial text-xl tracking-tight text-on-surface">
                    Retirar del catálogo activo
                  </h2>
                  <p className="mt-2 text-sm leading-6 text-on-surface-variant">
                    Los diagnósticos referenciados se conservan en registros
                    existentes, pero dejan de estar disponibles para nuevas
                    asignaciones.
                  </p>
                  <button
                    className="mt-4 rounded-lg bg-secondary px-4 py-2.5 text-sm font-semibold text-on-secondary transition-colors hover:bg-on-secondary-container"
                    onClick={() => setIsDeleteDialogOpen(true)}
                    type="button"
                  >
                    Retirar diagnóstico
                  </button>
                </div>
              </>
            )}
          </>
        )}
      </div>
      {diagnosis && isDeleteDialogOpen && (
        <DeleteDiagnosisDialog
          diagnosis={diagnosis}
          error={deleteError}
          isLoading={isDeleting}
          onCancel={() => setIsDeleteDialogOpen(false)}
          onConfirm={handleDelete}
        />
      )}
    </main>
  );
}
