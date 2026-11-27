# AGENT.md — Asignación por Defecto del Tenant de PsyLink en Registro de Usuarios (`409 Conflict`)

## Contexto del Problema

En `PsyLink`, al ejecutar `CreateUserCommand` (`POST /users` o el endpoint de registro público/creación de usuario), la aplicación está lanzando `ConflictException` (`409`):

> `"No está configurado el tenant predeterminado para el registro público."`

Cuando un usuario se registra o es creado **sin pertenecer / sin estar registrado en una empresa (tenant) específica**, el flujo actual falla por no encontrar un tenant predeterminado configurado en lugar de asignarle por defecto el `tenant_id` correspondiente a **PsyLink**.

## Objetivo Principal

Resolver el `409 Conflict` haciendo que **todo usuario que no esté registrado en una empresa específica reciba por defecto el `tenant_id` de PsyLink** al crearse/registrarse, manteniendo intacta la arquitectura por *features* en .NET 10 (`Domain`, `Application`, `Infrastructure`, `API`), `MediatR`, `FluentValidation`, `AuthorizationBehavior` y `TransactionBehavior`.

---

## Reglas de Negocio a Implementar

1. **Tenant por defecto de PsyLink:**
   - Si el comando/request de creación o registro de usuario **no especifica** un `TenantId` de empresa (o viene `null` / `Guid.Empty`), el sistema debe asignar **por defecto el `tenant_id` de PsyLink** (`DefaultTenantId` / tenant raíz o institucional de PsyLink).
   - Solo lanzar `ConflictException` (`409`) si el `TenantId` explícitamente solicitado **no existe** o está inactivo, o si la configuración del tenant por defecto de PsyLink no existe en la base de datos / configuración del sistema.

2. **Validación de existencia del Tenant:**
   - Si se proporciona un `TenantId` de empresa, verificar que exista en `tenants` (y que esté activo si aplica la regla de negocio del proyecto).
   - Si no se proporciona `TenantId`, resolver el `tenant_id` de PsyLink (desde configuración `appsettings` / constante de dominio/infraestructura o consulta del tenant de PsyLink en BD) y asignarlo a `user.TenantId`.

3. **Consistencia con Global Query Filters y `IsOwner`:**
   - Revisar cómo `ApplicationDbContext` aplica los *Global Query Filters* sobre `users` y `tenants` durante `CreateUserCommand` (por ejemplo, cuando `tenant_id` era `null` o venía de un contexto distinto).
   - Mantener `is_owner` en `false` por defecto al crear un usuario normal, a menos que el flujo explícitamente indique lo contrario.

---

## Tareas para Copilot

1. **Inspeccionar el flujo actual de creación de usuario:**
   - Revisa `CreateUserCommand`, `CreateUserHandler`, `CreateUserValidator` (si existe), `UsersController`, `ICurrentUserService` y `ApplicationDbContext`.
   - Localiza exactamente dónde se lanza `"No está configurado el tenant predeterminado para el registro público."` y por qué ocurre.

2. **Definir y resolver el `tenant_id` de PsyLink por defecto:**
   - Revisa si ya existe un `Tenant` de PsyLink sembrado/creado en la base de datos o migraciones (`SeedData`, `Configurations`, `appsettings.json`, `appsettings.Development.json`).
   - Si se configura vía `appsettings` (ej. `PsyLink:DefaultTenantId` o `TenantSettings:DefaultTenantId`), agrégala en `appsettings.json` / `appsettings.Development.json` y en la clase de opciones tipadas (`IOptions<...>`), y/o resuélvela de forma segura desde la base de datos sin romper entornos de prueba.
   - Asegúrate de que `user.TenantId` quede asignado con ese GUID antes de guardar en `users` (y de que coincida con el filtro de `ApplicationDbContext`).

3. **Verificar y corregir validaciones y excepciones:**
   - Revisa si `FluentValidation` o el handler bloquean `TenantId` nulo/vacío o exigen un `LinkToken` cuando no corresponde; ajusta solo lo necesario para que el registro/creación sin empresa asigne el `tenant_id` de PsyLink.
   - Verifica que `ConflictException` (`409`) siga funcionando en casos reales de conflicto (por ejemplo, email duplicado o tenant explícito inexistente).

4. **Compilación y verificación:**
   - Ejecuta `dotnet build` y confirma que compila con `0` errores.
   - Resume qué archivos modificaste y cómo queda resuelto el `409` al crear un usuario sin empresa.

---

## Restricciones

- No romper `TransactionBehavior`, `ValidationBehavior`, `AuthorizationBehavior` ni `LoggingBehavior`.
- Respetar nombres de columnas y convenciones de EF Core / PostgreSQL del proyecto (`user_id`, `tenant_id`, `is_owner`, etc.).
- No exponer secretos ni claves en código o configuración.
