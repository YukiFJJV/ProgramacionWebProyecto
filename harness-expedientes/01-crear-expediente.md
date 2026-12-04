# Tarea 01: crear expediente sin pedir ID de cita

## Objetivo

En "Crear expediente clínico", reemplazar el campo "ID de la cita" por una búsqueda con tres criterios: **nombre del paciente**, **correo del paciente** y **fecha de atención**. Devuelve una lista de citas posibles para seleccionar una.

## Regla estricta: qué citas se pueden listar

Solo citas que **ya tuvieron su videollamada y fueron terminadas**, del psicólogo autenticado y su tenant, de pacientes con relación activa.

- Excluye pendientes, canceladas, programadas, en curso o no terminadas.
- Una fecha pasada o un estado "confirmada" **no demuestran** que la videollamada ocurrió.

## Investigar primero

- [ ] Estados en `AppointmentStatus.cs` y quién asigna cada uno.
- [ ] Cómo registra el sistema el inicio y fin de una videollamada (entidad, campo, evento o endpoint).
- [ ] `RecordCreateForm.tsx`, `RecordCreateRequestDto`, `CreatePatientRecordHandler.cs`, `AppointmentRepository.cs`.
- [ ] Si ya existe una restricción de un expediente por cita.

Si no hay un dato fiable de "videollamada terminada", o las citas reales nunca llegan a ese estado, pregúntame y muestra la evidencia. No lo sustituyas por la fecha ni propongas una migración sin aprobación.

## Implementar

- Búsqueda en backend: criterios solos o combinados; devuelve nombre, correo, fecha, hora y el ID de cita (interno, no visible como campo).
- Al seleccionar, completa paciente y cita de forma coherente; cambiar de paciente limpia la cita.
- La cita sigue siendo opcional, como hoy. Pregúntame si debe ser obligatoria.
- Al crear, el backend vuelve a validar: cita terminada, del mismo paciente, psicólogo y tenant.

## Aceptación

- [ ] No existe el campo para escribir el ID de la cita.
- [ ] Funciona por nombre, correo y fecha.
- [ ] Solo aparecen citas con videollamada terminada.
- [ ] Enviar a la API una cita no terminada o ajena se rechaza.
- [ ] Sin resultados: mensaje claro. Sin cita seleccionada: se mantiene el comportamiento actual.
- [ ] Pruebas: terminada, programada, pasada sin terminar, cancelada, otro psicólogo, otro tenant.
