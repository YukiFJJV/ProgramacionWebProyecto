# Tarea 02: buscar cita sin identificador
**Hoy:** "Buscar cita" exige el ID.

**Buscar primero:** `GetPsychologistAppointmentsHandler`, controlador de citas, `AppointmentRepository`, `Frontend/src/features` (citas). Reutiliza el endpoint existente si sirve.

**Hacer**
- Lista de las citas del psicólogo autenticado con fecha, hora y nombre del paciente.
- Tres filtros, solos o combinados: fecha, hora y nombre del paciente.
- Alcance por defecto: todas sus citas, mostrando el estado. Confírmalo en el plan.
- La relación activa no recorta su propio historial de citas, pero no da acceso al expediente.
- Seleccionar una cita muestra el detalle actual.
- Respeta la zona horaria que ya usa el proyecto.

**Aceptación**
- [ ] Cada filtro funciona solo y combinado; limpiar restaura la lista.
- [ ] Nunca aparecen citas de otro psicólogo o tenant.
- [ ] Paginación y total correctos; sin desfase de fecha u hora.
