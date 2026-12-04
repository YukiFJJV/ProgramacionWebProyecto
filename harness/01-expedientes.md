# Tarea 01: buscar expediente por nombre de paciente
**Hoy:** "Expediente existente" exige el UUID; no hay endpoint de listado.
**Requisito previo:** regla de relación asistencial implementada.

**Buscar primero:** `RecordsController`, `PatientRecords`, `PatientRecordAccess`, `Frontend/src/features/records`.

**Hacer**
- Endpoint de listado/búsqueda por nombre de paciente para el psicólogo autenticado.
- Solo expedientes de pacientes con relación activa con él.
- Resultado: nombre del paciente y datos mínimos para distinguir expedientes (verifica qué campos existen).
- Al seleccionar, abrir la vista actual del expediente.

**Aceptación**
- [ ] Busca por nombre parcial y lista varios expedientes si los hay.
- [ ] Sin relación activa: no aparece, y la consulta directa por ID se deniega (si hoy no ocurre, repórtalo antes de cambiarlo).
- [ ] Otro tenant: no aparece.
- [ ] Otros roles conservan su comportamiento.
