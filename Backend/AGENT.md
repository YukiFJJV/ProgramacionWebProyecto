# Implementación de Endpoint `/psychologists/me` y Resolución Segura de `PsychologistId` desde JWT — PsyLink Backend

## Objetivo

Permitir que un usuario autenticado con rol `PSYCHOLOGIST` obtenga de forma segura su propio perfil/identificador (`PsychologistId`) a partir de su **JWT** (`ICurrentUserService`) mediante el endpoint **`GET /psychologists/me`**, y que pueda gestionar/consultar sus horarios (`POST /psychologists/{psychologistId}/schedules` y `GET /psychologists/{psychologistId}/schedules`) sin depender de conocer o adivinar su `psychologistId` manualmente ni abrir brechas de autorización entre psicólogos o tenants.

El proyecto debe seguir **Clean Architecture**, **CQRS** (MediatR, FluentValidation, pipeline behaviors), las convenciones de **PsyLink** y **compilar sin errores al ejecutar `dotnet build`**.

---

## Reglas obligatorias antes de modificar código

1. **Explora el repositorio real primero:** Revisa `PsychologistsController`, `GetPsychologistProfileQuery` / `GetPsychologistProfileHandler`, `CreateWorkScheduleCommand` / `CreateWorkScheduleHandler`, `GetWorkSchedulesQuery` / `GetWorkSchedulesHandler`, `IPsychologistRepository` (y su implementación en EF Core), `ICurrentUserService` (y su implementación), claims de JWT, `Roles` / `RoleNames`, filtros globales de `ApplicationDbContext` y excepciones (`ForbiddenException`, `NotFoundException`, `ConflictException`, etc.).
2. **Respeta la estructura existente del proyecto:** Sigue el árbol de carpetas de `PsyLink.Application/Features/` (`DTOs`, `Validators`, `Services/Commands`, `Services/Queries`, `Handlers`) y las convenciones de `PsyLink.API`.
3. **No rompas funcionalidad existente:** Conserva el comportamiento de `Roles.Admin` en los endpoints existentes, los behaviors de MediatR (`LoggingBehavior`, `AuthorizationBehavior`, `ValidationBehavior`, `TransactionBehavior`) y `ApiExceptionHandler`.

---

## Alcance funcional requerido

### 1. Extracción segura de identidad desde JWT (`ICurrentUserService` / Repositorio)

* Obtener siempre el `UserId` (y `TenantId` si aplica) del usuario autenticado desde `ICurrentUserService` (construido a partir de los claims del JWT).
* **Nunca** aceptar un `psychologistId` o `userId` arbitrario desde el cuerpo de la petición o query string para suplantar a otro psicólogo.
* En el repositorio de psicólogos (`IPsychologistRepository` / implementación), asegurar que exista un método para consultar el perfil del psicólogo por `userId` (respetando el `tenant_id` o filtros globales de `ApplicationDbContext` según corresponda).

### 2. Endpoint `GET /psychologists/me` (`PsyLink.API` + `PsyLink.Application`)

* Crear la Query y Handler correspondientes (por ejemplo `GetCurrentPsychologistProfileQuery` / `GetCurrentPsychologistProfileHandler` o reutilizando el mapeo de `PsychologistDetailResponseDto` / DTO de perfil del psicólogo).
* Resolver `currentUser.UserId` desde el JWT:
  * Si el usuario autenticado no tiene `UserId` válido o no tiene un perfil de `Psychologist` asociado, lanzar la excepción correspondiente (`NotFoundException` o `ForbiddenException` según la convención del proyecto, evitando `500`).
  * Respetar el aislamiento multi-tenant (`TenantId`).
* Exponer `GET /psychologists/me` en `PsychologistsController` protegido con `[Authorize(Roles = Roles.Psychologist)]` (o incluyendo los roles que correspondan según el diseño del proyecto), documentando sus `ProducesResponseType`.

### 3. Autorización segura en horarios de psicólogo (`Schedules`)

* En `PsychologistsController`:
  * Revisar `CreateSchedule` (`[HttpPost("{psychologistId:guid}/schedules")]`): permitir `Roles.Admin + "," + Roles.Psychologist` si el psicólogo debe poder crear sus propios bloques de horario.
  * Revisar `GetSchedules` (`[HttpGet("{psychologistId:guid}/schedules")]`): incluir `Roles.Psychologist` junto con `Roles.Admin + "," + Roles.Patient` si el psicólogo consulta su propia agenda semanal.
* En los handlers (`CreateWorkScheduleHandler` y `GetWorkSchedulesHandler` o validadores/reglas de autorización):
  * Si `currentUser.RoleName == RoleNames.Psychologist`: verificar que el `Psychologist` correspondiente a `psychologistId` pertenezca realmente a `currentUser.UserId` (y al mismo `TenantId`); si no coincide, lanzar `ForbiddenException` (`403 Forbidden`).
  * Si `currentUser.RoleName == RoleNames.Admin`: mantener la validación de que el psicólogo pertenezca al `TenantId` del administrador autenticado.

---

## Seguridad y Casos Borde

* Token JWT ausente, inválido o expirado -> `401 Unauthorized`.
* Usuario autenticado con otro rol (por ejemplo `Patient` intentando llamar a `GET /psychologists/me`) o psicólogo intentando operar sobre el `psychologistId` de otro psicólogo -> `403 Forbidden`.
* Usuario con rol `Psychologist` sin registro en `psychologists` o `Guid.Empty` -> error controlado (`403` / `404`), nunca `500`.
* Aislamiento entre tenants: un usuario de un tenant no debe acceder a datos de otro tenant.

---

## Verificación Obligatoria al Finalizar

1. Ejecuta `dotnet build` en la solución y confirma que compile con código `0` y sin errores.
2. Resume claramente:
   * Archivos creados y modificados.
   * Cómo queda el flujo de obtención del `PsychologistId` desde el JWT (`GET /psychologists/me` -> uso del `psychologistId` en frontend/cliente).
   * Reglas de autorización aplicadas en `PsychologistsController` y en los handlers de `Schedules`.
