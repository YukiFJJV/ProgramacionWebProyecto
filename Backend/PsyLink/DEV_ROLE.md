# Especificación para Copilot: Middleware de Rol en Desarrollo (`PsyLink`)

## Objetivo

Implementar un middleware de desarrollo que lea una cabecera HTTP (por ejemplo `X-Dev-Role`) para simular el rol activo en pruebas locales (como en Scalar), **funcionando exclusivamente en entorno `Development`**, sin alterar la lógica de negocio, contratos, repositorios ni endpoints existentes del proyecto.

## Restricciones Obligatorias

1. **Solo `Development`:** El middleware y su registro en el pipeline HTTP deben estar condicionados estrictamente a `app.Environment.IsDevelopment()` (y/o desactivados por defecto fuera de `Development`). Nunca debe ejecutarse ni tener efecto en `Staging` o `Production`.
2. **No modificar lo que ya funciona del proyecto como tal:**
   - **No** cambies entidades de dominio, migraciones, repositorios, DTOs, validadores, controladores ni reglas de negocio existentes.
   - **No** debilites ni modifiques políticas de seguridad/autorización reales de producción.
   - Limita los cambios a agregar la clase del middleware (por ejemplo en `PsyLink.API/Middlewares/`) y condicionar su uso en `Program.cs` dentro de `if (app.Environment.IsDevelopment())`.
3. **Verificación obligatoria con `dotnet build`:** Al finalizar, ejecuta `dotnet build` sobre la solución/proyecto y confirma que compila con `0` errores.

## Roles Oficiales del Sistema (Tabla `roles`)

Utiliza exactamente estos 5 roles y sus `role_id` correspondientes al construir los *claims* o la identidad de prueba en `Development`:

| `role_id` | `name` |
| :--- | :--- |
| `71d10ee2-e87e-49dd-8d2c-f04d104aacf8` | `SUPER_ADMIN` |
| `8c1aeefe-de23-4f29-bfdb-d07e27860636` | `ADMIN` |
| `0ad2e08d-c145-4949-8720-b4a11f286bb7` | `USER` |
| `7c97e41d-f5e6-454d-865f-2878e0013f4b` | `PSYCHOLOGIST` |
| `15949e08-c62-4529-a2a1-f41bf96b59dd` | `PATIENT` |

## Tareas que Debe Realizar Copilot

1. **Inspeccionar el proyecto completo:**
   - Revisa `Program.cs`, middlewares existentes, `ICurrentUserService`, configuración de autenticación/autorización, políticas y filtros de MediatR/Authorization.
   - Lista **todos los endpoints** de la API (método HTTP, ruta, controlador/handler y atributos/políticas de `[Authorize]` o roles requeridos) para entender cómo se evalúan roles y permisos en cada uno.
2. **Diseñar e implementar el middleware de forma óptima:**
   - Valida que el rol recibido en la cabecera coincida con uno de los 5 roles permitidos (`SUPER_ADMIN`, `ADMIN`, `USER`, `PSYCHOLOGIST`, `PATIENT`, comparando de forma segura sin importar mayúsculas/minúsculas y normalizando al nombre exacto).
   - Si se envía un rol no válido en `Development`, decide explícitamente cómo responder (por ejemplo, `400 Bad Request` o ignorar/rechazar de forma clara y documentada) sin romper peticiones normales sin cabecera.
   - Pobla los *claims* y/o contexto que esperen `[Authorize(Roles = "...")]`, políticas de autorización e `ICurrentUserService` (incluyendo `ClaimTypes.Role`, `role` y `role_id` si aplica).
   - Ubícalo en el orden correcto del pipeline en `Program.cs` dentro de `if (app.Environment.IsDevelopment())` (típicamente tras `UseAuthentication()` y antes de `UseAuthorization()`).
3. **Compilar y reportar:**
   - Ejecuta `dotnet build` y verifica que no haya errores de compilación.
   - Entrega un resumen con:
     - El inventario de endpoints detectados y sus requisitos de rol/autorización.
     - Cómo probar cada uno de los 5 roles desde Scalar enviando la cabecera.
     - La confirmación del resultado de `dotnet build`.

## Preparar PostgreSQL para probar endpoints

La API local se conecta a PostgreSQL en `127.0.0.1:5433`. Docker publica el contenedor en ese puerto para evitar conflictos con una instalación local que ya use `5432`. Desde `Backend`, inicia o actualiza el contenedor con:

```powershell
docker compose -f infra/docker-compose.yml up -d
```

Reinicia la API después de cambiar su configuración. `X-Dev-Role` simula la autorización en `Development`, pero no cambia las credenciales de la base de datos.
