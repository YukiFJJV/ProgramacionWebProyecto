import { useState, type FormEvent } from 'react';
import { updateRecord } from '../api/recordsApi';
import { useRecordMutation } from '../hooks/useRecordMutation';
import type { RecordDetailResponseDto } from '../types/records';
import { RecordFeedback } from './RecordFeedback';
import { RecordField } from './RecordField';

interface RecordRiskFormProps {
  onUpdated: (riskScore: number) => void;
  record: RecordDetailResponseDto;
}

export function RecordRiskForm({ onUpdated, record }: RecordRiskFormProps) {
  const [riskScore, setRiskScore] = useState(String(record.riskScore));
  const [success, setSuccess] = useState(false);
  const { execute, error, isLoading } = useRecordMutation(updateRecord);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSuccess(false);
    const result = await execute(record.recordId, {
      riskScore: Number(riskScore),
    });

    if (result) {
      setRiskScore(String(result.riskScore));
      onUpdated(result.riskScore);
      setSuccess(true);
    }
  }

  return (
    <form className="mt-5 space-y-4" onSubmit={handleSubmit}>
      <RecordField htmlFor="record-updated-risk-score" label="Nivel de riesgo">
        <select
          className="w-full rounded-lg bg-surface-container-low px-4 py-3 text-sm text-on-surface focus:bg-surface-container-lowest focus:outline-none focus:ring-2 focus:ring-primary/20"
          id="record-updated-risk-score"
          onChange={(event) => {
            setRiskScore(event.target.value);
            setSuccess(false);
          }}
          value={riskScore}
        >
          <option value="0">0 — Primera cita o reevaluación</option>
          <option value="1">1 — Bajo</option>
          <option value="2">2 — Medio</option>
          <option value="3">3 — Urgente</option>
        </select>
      </RecordField>
      {error && <RecordFeedback>{error}</RecordFeedback>}
      {success && (
        <RecordFeedback tone="success">
          El nivel de riesgo se actualizó correctamente.
        </RecordFeedback>
      )}
      <button
        className="rounded-lg bg-surface-container px-4 py-2.5 text-sm font-semibold text-primary transition-colors hover:bg-surface-container-high disabled:cursor-not-allowed disabled:opacity-60"
        disabled={isLoading}
        type="submit"
      >
        {isLoading ? 'Guardando…' : 'Actualizar nivel'}
      </button>
    </form>
  );
}
