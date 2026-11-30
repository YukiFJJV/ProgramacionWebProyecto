# Actúa como un Senior Full-Stack Engineer (.NET 10 / Clean Architecture + CQRS / React + TypeScript / SignalR + WebRTC)

Tenemos **3 bugs críticos** reportados en QA. **NO empieces a editar archivos a ciegas.** Tu tarea es investigar el código base (backend y frontend), evaluar cada una de las hipótesis listadas abajo para cada bug, **ir descartándolas una por una con evidencia exacta del código** (archivo, clase, método y línea), identificar la causa raíz real y aplicar únicamente las correcciones mínimas y limpias necesarias sin romper flujos existentes.

---

## Metodología obligatoria de trabajo
1. Para cada uno de los 3 bugs, inspecciona tanto el **Backend (.NET)** como el **Frontend (React/TS)**.
2. Evalúa las hipótesis en orden (`H1`, `H2`, `H3`...). Para cada una responde explícitamente:
   - **Estado:** `[DESCARTADA]` o `[CONFIRMADA]`
   - **Evidencia en código:** Ruta del archivo, método/componente y qué hace exactamente.
3. Solo cuando confirmes la causa raíz de cada bug, propón y aplica el fix respetando Clean Architecture, Vertical Slicing, CQRS y las convenciones actuales del proyecto.
4. Al finalizar, entrega un resumen ejecutivo con qué hipótesis se descartaron, cuál fue la causa real de cada bug y qué archivos se modificaron.

---

## Bug 1: No deja actualizar horarios del psicólogo siendo Psicólogo o Admin

### Hipótesis a evaluar y descartar una a una:
- **H1 — Autorización / Roles / Claims JWT:**
  - Verificar la política de autorización en el endpoint de actualización de horarios (atributos `[Authorize(Roles = ...)]`, Policies o validación manual de claims).
  - Revisar si el nombre del rol en el token JWT (`role` vs `ClaimTypes.Role`, mayúsculas/minúsculas como `"Psychologist"` vs `"Psicologo"` o `"Admin"`) coincide exactamente con lo que espera el handler o el endpoint.
- **H2 — Validación de propiedad (`PsychologistId` vs `UserId`):**
  - Revisar si el Command Handler compara el `UserId` del token contra el `PsychologistId` de la entidad sin hacer la traducción de `UserId -> Psychologist.Id`, provocando un `403 Forbidden` o `404 NotFound` incluso cuando el psicólogo edita su propio horario, o bloqueando al `Admin` por exigir que el `UserId` sea dueño del perfil de psicólogo.
- **H3 — Validación de negocio / FluentValidation / Solapamiento o estado:**
  - Revisar el `AbstractValidator<UpdateScheduleCommand>` o reglas de dominio:
    - ¿Falla la validación al actualizar un horario que ya existe porque detecta "solapamiento consigo mismo" al no excluir el `ScheduleId` actual?
    - ¿Se está rechazando el payload por formato de `TimeOnly` / `DateTime` / `DayOfWeek` o zona horaria (UTC vs local)?
- **H4 — Concurrencia / EF Core Tracking / Transacción:**
  - Revisar si EF Core lanza `DbUpdateConcurrencyException`, error de llave foránea o si la entidad no está siendo marcada como modificada / guardada con `SaveChangesAsync()`.
- **H5 — Frontend (Payload, Ruta HTTP o Permisos UI):**
  - Revisar el servicio/hook en React que envía la actualización: ¿usa `PUT` vs `PATCH`, envía el `psychologistId` correcto cuando actúa un `Admin` frente a un `Psychologist`, o bloquea el submit por validación del formulario?

---

## Bug 2: No deja consultar el mismo día de disponibilidad del psicólogo siendo Paciente

### Hipótesis a evaluar y descartar una a una:
- **H1 — Comparación estricta de fecha (`>` en lugar de `>=`) en Backend:**
  - Revisar el Query Handler / Validator de consulta de disponibilidad (