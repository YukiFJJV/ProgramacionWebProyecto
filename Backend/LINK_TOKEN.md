# Implementación: Enlace de Registro por Tenant con Vigencia de Fechas (Opción 1) — PsyLink Backend

## Objetivo

Implementar el flujo de **enlace de afiliación/registro asociado a un `Tenant`** con **rango de fechas de validez** (`ValidFrom` / `ValidTo` o `ExpiresAt`, según convenga al modelo y migraciones existentes), de modo que al abrir el enlace el usuario pueda registrarse vinculado a esa empresa (`Tenant`) únicamente mientras el enlace esté vigente y la empresa esté activa.

El resultado debe respetar la arquitectura del proyecto (`PsyLink.Domain`, `PsyLink.Application`, `PsyLink.Infrastructure`, `PsyLink.API`) y **compilar sin errores ni advertencias críticas al ejecutar `dotnet build`**.

---

## Reglas obligatorias antes de editar código

1. **Explora el repositorio primero:** Revisa entidades, DTOs, comandos/queries de MediatR, validadores FluentValidation, repositorios, `ApplicationDbContext`, configuraciones de EF Core, migraciones, controladores/endpoints, middlewares de autenticación/tenant (`ICurrentUserService`, filtros globales de EF Core) y excepciones (`BusinessRuleException`, `NotFoundException`, `ConflictException`, `ForbiddenException`, etc.).
2. **Respeta las convenciones del proyecto:** Mantén el estilo de carpetas, nombres, inyección de dependencias, `CancellationToken`, filtros globales por `tenant_id` y manejo centralizado de errores (`ApiExceptionHandler`).
3. **No rompas funcionalidad existente:** Si ya existe `link_token` o campos relacionados en `Tenant` o en migraciones previas, reutilízalos o extiéndelos de forma coherente y genera/actualiza la migración de EF Core si se añaden columnas o tablas.

---

## Alcance funcional requerido

### 1. Modelo de Dominio y Persistencia (`PsyLink.Domain` / `PsyLink.Infrastructure`)

* Asegurar que un `Tenant` pueda tener un token/identificador de enlace de invitación o registro y un rango de fechas de validez (por ejemplo, fecha/hora de inicio y fin en UTC, o fecha/hora de expiración).

* Definir reglas de dominio claras para validar si el enlace está:
  * Configurado / presente.
  * Dentro del rango de fechas válido respecto a la hora actual (`DateTimeOffset.UtcNow` o `DateTime.UtcNow`, manteniendo consistencia con el resto del proyecto).
  * Asociado a un `Tenant` existente y activo (`tenant.Active`).
* Si se modifican entidades o configuraciones de EF Core (`IEntityTypeConfiguration` / `OnModelCreating`), crear la migración correspondiente de PostgreSQL (`dotnet ef migrations add ...`) y verificar que aplique limpiamente.

### 2. Generación / Gestión del enlace para el Tenant (`PsyLink.Application` & `PsyLink.API`)

* Crear el caso de uso (Command + Handler + Validator) para **generar o rotar/actualizar el enlace de registro de un `Tenant`** indicando el rango de fechas de validez (y, si aplica, la URL base del frontend o devolver el token/código y URL construida de forma segura).
* Definir autorización adecuada (p. ej., administrador autorizado / rol correspondiente según las políticas del proyecto; revisar cómo se autorizan operaciones de `Tenants` actualmente).
* Exponer el endpoint correspondiente en `PsyLink.API` siguiendo el patrón actual del proyecto (Controllers o Minimal APIs).

### 3. Consulta / Validación pública del enlace para preseleccionar el Tenant en el registro

* Crear un endpoint y Query/Handler público (o accesible antes del registro) que reciba el token/código del enlace y devuelva la información pública mínima necesaria para preseleccionar la empresa en el formulario de registro (por ejemplo: `tenantId`, nombre de la empresa, vigencia y si el enlace es válido/vigente en este momento), sin exponer datos sensibles del tenant.
* Si el token no existe, está expirado, aún no ha iniciado su vigencia o el tenant está inactivo, devolver una respuesta clara y controlada (no un `500`).

### 4. Registro de usuario validando el enlace y rango de fechas en backend

* **Nunca confiar solo en el `tenantId` enviado por el cliente cuando se registra mediante enlace:** Si el flujo de registro recibe un token/enlace de tenant, el backend debe:

  1. Resolver y validar el token y su rango de fechas en servidor.
  2. Verificar que el `Tenant` exista y esté activo.
  3. Asignar el `TenantId` correspondiente desde el `Tenant` validado (y rechazar inconsistencias o enlaces vencidos/inválidos con excepciones de aplicación mapeadas a su código HTTP correcto, como `400`/`404`/`409`/`422`, evitando `500`).
  4. Permitir que el usuario seleccione el rol `USER` o `PATIENT`; la afiliación no requiere que exista previamente un perfil clínico de paciente.
* Asegurar que los filtros globales de EF Core (`tenant_id`) no bloqueen por error la validación del token/tenant cuando se consulta o registra sin tenant autenticado previo.

---

## Validaciones y Casos Borde a Cubrir

* Token vacío, inexistente o mal formado.
* Fecha actual anterior a `ValidFrom` (si existe fecha de inicio) o posterior a `ValidTo` / `ExpiresAt`.
* `Tenant` inactivo (`Active == false`) o eliminado.
* Correo duplicado u otras reglas de negocio ya existentes en el registro de usuarios.
* `Guid.Empty` o valores inválidos en validadores FluentValidation.

---

## Verificación Obligatoria al Finalizar

1. Ejecuta `dotnet build` en la solución/proyecto y asegúrate de que termine con código `0` y sin errores de compilación.
2. Si agregaste o modificaste pruebas unitarias/de integración, ejecuta `dotnet test`.
3. Resume claramente:
   * Archivos creados y modificados.
   * Cambios en base de datos / migraciones (si aplican).
   * Endpoints nuevos o modificados con ejemplos breves de request/response.
   * Cualquier detalle pendiente (por ejemplo, variable de configuración para la URL base del frontend).
