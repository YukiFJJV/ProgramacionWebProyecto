# Especificación para Copilot: Comportamiento de `Update` (`PUT`) con Fallback a Estado Actual (`GetById`)

## Objetivo

Asegurar que los flujos de actualización (`Update` / `PUT`) en `PsyLink` consulten la información existente del recurso (equivalente a `GetById` / consulta por ID) y, cuando los campos entrantes sean `null`, conserven el valor previo almacenado sin que **FluentValidation** rechace la petición por considerarlos campos requeridos.

## Restricciones Estrictas de Modificación

1. **Alcance mínimo estricto:** Modifica **únicamente** lo estrictamente necesario en:
   - **Handlers** de `Update` (y la consulta/método de lectura por ID que ya exista en su repositorio/handler).
   - **Commands** de `Update` (solo si hace falta ajustar nulabilidad o propiedades para soportar `null`).
   - **Validators de FluentValidation** correspondientes a los `Update` (solo lo necesario para no bloquear valores `null` que caerán al fallback del registro existente).
2. **Prohibido tocar el resto del proyecto:**
   - **No** modifiques entidades de dominio, migraciones, controladores, DTOs de respuesta/request (salvo que sea estrictamente indispensable y lo justifiques), middlewares ni lógica no relacionada con `Update`.
   - **No** cambies reglas de autorización (`AuthorizationBehavior`, roles, `tenant_id`, etc.).
3. **Verificación obligatoria:** Al finalizar, ejecuta `dotnet build` y confirma que compila sin errores.

## Reglas de Negocio para Todos los `Update`

1. **Obtener información previa (`GetById`):**
   - Todo `Update` debe obtener primero el registro existente por su identificador (reutilizando el método de obtención por ID del repositorio o la lógica/query existente de `GetById`, manteniendo el manejo de `NotFoundException` si el registro no existe).
2. **Conservar información previa cuando llegue `null` (y permitir `null` en FluentValidation):**
   - Si en el request/command un campo viene como `null`, el **Handler** debe conservar el valor actual de la entidad existente (`incomingValue ?? existingEntity.Property`).
   - Ajusta las reglas de **FluentValidation** de los comandos/peticiones de `Update` para que no fallen por requeridos cuando un dato viene `null` y deba tomar el valor anterior del registro (validando formato/longitud/rango **solo cuando el valor no sea `null`**, por ejemplo usando `.When(x => x.Campo != null)`).
   - Si un campo obligatorio en base de datos es `null` en el request **y tampoco** existía valor previo en la entidad (o si el campo es `null` en el request y no se envía), asegúrate de no romper la integridad ni los validadores que apliquen cuando no hay valor previo.

## Tareas que Debe Realizar Copilot

1. **Inventario de `Update` y `GetById`:**
   - Localiza todos los comandos, handlers y validadores de `Update` en el proyecto, junto con sus respectivos `GetById` / métodos de consulta por ID en repositorios.
2. **Ajuste de FluentValidation:**
   - Revisa cada validador de `Update` y asegúrate de que los campos que pueden conservar el valor previo no disparen errores de campo requerido al venir en `null` (condicionando reglas de formato/tamaño/rango con `.When(...)` cuando aplique).
3. **Ajuste de Commands y Handlers:**
   - Verifica que los `Command` de `Update` admitan `null` donde corresponda y que cada `UpdateHandler` obtenga el registro existente por ID y aplique el fallback `request/command.Campo ?? existing.Campo` antes de persistir.
4. **Compilación y reporte:**
   - Ejecuta `dotnet build` y verifica `0` errores.
   - Resume qué archivos de **Handlers**, **Commands** y **FluentValidation** modificaste y confirma el estado de `dotnet build`.
