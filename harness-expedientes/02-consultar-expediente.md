# Tarea 02: consultar expediente sin pedir ID

## Objetivo
En "Expediente existente", reemplazar el campo "ID del expediente" por una búsqueda por **nombre** o **correo del paciente**, que devuelva una lista de coincidencias para abrir una.

## Regla estricta
El psicólogo solo encuentra y abre expedientes de pacientes cuya última cita no cancelada y ya iniciada sea con él, en su tenant.

## Investigar primero
- [ ] `RecordsController.cs`, `GetPatientRecordHandler.cs`, `PatientRecordAccess.cs`.
- [ ] Regla central de relación y su uso en repositorios.
- [ ] Componente actual de consulta en `Frontend/src/features/records`.
- [ ] Si un paciente puede tener varios expedientes y qué campos permiten distinguirlos.

## Implementar
- Endpoint aditivo de búsqueda paginada; el filtro de relación se aplica en la consulta.
- Resultado mínimo: nombre, correo y datos para distinguir expedientes; sin contenido clínico.
- Al seleccionar, usa la consulta por ID existente de forma interna.

## Aceptación
- [ ] No existe el campo para escribir el ID del expediente.
- [ ] Coincidencia parcial por nombre o correo, sin distinguir mayúsculas.
- [ ] Muestra todos los expedientes autorizados del paciente.
- [ ] Sin relación activa u otro tenant: no aparece y la consulta directa por ID se deniega.
- [ ] Otros roles conservan su comportamiento.
- [ ] Pruebas: autorizado, relación perdida, cita futura con otro psicólogo, sin resultados, otro tenant.
