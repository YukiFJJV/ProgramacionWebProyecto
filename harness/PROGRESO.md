# Progreso

Máximo 5 líneas por tarea: estado, archivos tocados, endpoint/patrón reutilizable, verificación, pendientes.

| Tarea | Estado |

|---|---|
| 01 Expedientes | resuelto, confirmado por el usuario |
| 02 Citas | resuelto; archivos: query/validator/repository y pruebas de citas, filtros/detalle en `Frontend/src/features/appointments`; endpoint/patrón: `GET /appointments` filtra y pagina por tenant, `GET /appointments/{id}` entrega detalle con autorización existente; verificación: `harness/verificar.ps1` (build, tests y frontend OK); pendientes: ninguno. |
| 03 Risk score | resuelto; archivos: `Frontend/src/features/records/components/RecordRiskForm.tsx`, `RecordDetails.tsx`; endpoint/patrón: `PATCH /records/{id}` mediante `useRecordMutation` y `RecordFeedback`; verificación: `harness/verificar.ps1` (build, tests y frontend OK); pendientes: ninguno. |
| 04 Diagnósticos | resuelto; archivos: respuesta de catálogo/handler, test `DiagnosisCatalogSearchTests`, `useDiagnoses` y `RecordDiagnoses`; endpoint/patrón: reutiliza `GET /diagnoses` paginado y `GET /diagnoses/{id}` protegido para psicólogos; verificación: `harness/verificar.ps1` (build, tests y frontend OK); tildes: case-insensitive, accent-sensitive; pendientes: ninguno. |
| 05 Medicamentos | resuelto; archivos: selector `MedicationSearchSelect.tsx`, integración en `RecordPrescriptions.tsx` y `useMedications`; endpoint/patrón: reutiliza `GET /medications` paginado, autorizado para psicólogos, con detalle completo en el resultado; verificación: `harness/verificar.ps1` (build, tests y frontend OK); tildes: case-insensitive, accent-sensitive; pendientes: ninguno. |

## Notas
