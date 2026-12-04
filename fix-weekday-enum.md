# Corregir de raíz: `ArgumentException` de enum `WeekDay` en `PUT /schedules/{scheduleId}`

## Tu rol

Actúa como un desarrollador Full-Stack Senior con experiencia en .NET, FluentValidation y arquitectura por capas. Tu objetivo es encontrar y corregir la causa raíz, no ocultar el síntoma.

## Reglas obligatorias (contra invenciones)

1. Lee los archivos reales antes de proponer o editar código.
2. No inventes clases, propiedades, métodos, rutas, paquetes ni valores de enum. Si no lo viste en el repositorio, no existe para ti.
3. Respalda cada afirmación sobre el código con `archivo:línea`.
4. Distingue siempre entre **HECHO** (visto en el log o en el código) e **HIPÓTESIS** (por verificar).
5. Si falta un archivo, o el código contradice este documento, detente, explica la diferencia y pregunta.
6. No afirmes que compila o que las pruebas pasan sin haber ejecutado los comandos. Si no puedes ejecutarlos, dilo y pídeme la salida.
7. No hagas refactors ajenos a este error.

## Hechos extraídos del log

- Petición: `PUT /schedules/e8a17a2e-eafa-48ca-9dfa-877a25da39ad`
- Excepción: `System.ArgumentException`, sin `InnerException`
- Mensaje:

```text
Object must be the same type as the enum. The type passed in was
'PsyLink.Application.Features.Schedules.DTOs.WeekDay'; the enum type was
'PsyLink.Domain.Clinical.WeekDay'.
```

- Origen en código propio: `src/PsyLink.Application/Features/Schedules/Validators/UpdateWorkScheduleValidator.cs`, **línea 16**, dentro de un predicado `Must` de FluentValidation.
- Método que lanza: `System.RuntimeType.IsEnumDefined(Object value)`
- Camino de la petición:
  1. `SchedulesController.Update` (`src/PsyLink.API/Controllers/SchedulesController.cs:34`)
  2. `LoggingBehavior` (línea 17)
  3. `AuthorizationBehavior` (línea 45)
  4. `ValidationBehavior` (línea 21)
  5. `UpdateWorkScheduleValidator` (línea 16)
- La excepción ocurre durante la validación.
- El bloque del stack trace aparece dos veces en el log para la misma ruta y excepción. No lo trates como dos errores distintos.

## Diagnóstico

Existen dos tipos enum distintos llamados `WeekDay`:

- `PsyLink.Application.Features.Schedules.DTOs.WeekDay`
- `PsyLink.Domain.Clinical.WeekDay`

**HIPÓTESIS principal:** la línea 16 hace algo equivalente a esto:

```csharp
.Must(day => Enum.IsDefined(typeof(PsyLink.Domain.Clinical.WeekDay), day))
// 'day' es de tipo Application...DTOs.WeekDay
```

`Enum.IsDefined(Type, object)` exige que el valor sea del mismo enum (o de su tipo numérico subyacente, o un nombre en `string`). Compartir el nombre `WeekDay` no hace compatibles los dos tipos. Confirma esta hipótesis leyendo el archivo.

## Paso 1: Investigar (sin editar todavía)

- [ ] Leer `UpdateWorkScheduleValidator.cs` completo, incluidos los `using` y alias.
- [ ] Leer la definición de **ambos** enums y comparar nombres, valores numéricos, tipo subyacente y atributos (`[Flags]`, convertidores JSON).
- [ ] Buscar todos los usos de `WeekDay`, `Enum.IsDefined` e `IsInEnum` en la solución.
- [ ] Revisar el validador de creación y otros validadores de horarios, si existen.
- [ ] Revisar `ScheduleRequestDto`, el comando, el handler y cómo se convierte el DTO al dominio.
- [ ] Revisar la persistencia del día (configuración del ORM y datos guardados).
- [ ] Si el frontend está en el repositorio, revisar qué envía para el día (número o texto).

Entrega un resumen con evidencias `archivo:línea` antes de editar.

## Paso 2: Corregir la causa raíz

El validador debe validar el tipo que realmente recibe. Si la hipótesis se confirma, valida contra el enum del DTO:

```csharp
// Ajusta el nombre de la propiedad al que exista en el código
RuleFor(x => x./* propiedad real */).IsInEnum();
```

Conserva la estructura existente (`RuleFor`, `RuleForEach`, reglas hijas) y el mensaje de error, si lo hay.

Después revisa la frontera DTO → Dominio:

- Si los enums difieren en nombres o valores, usa un mapeo explícito (por ejemplo, un `switch` que cubra todos los miembros y falle ante un valor desconocido).
- No asumas que un cast `(Domain.Clinical.WeekDay)dtoDay` es correcto: solo conserva el número, no el significado.
- Si propones eliminar uno de los enums duplicados, explica el impacto en el contrato de la API, el frontend, la base de datos y las dependencias entre capas, y **pide aprobación** antes de hacerlo.

## Prohibido

- Envolver la validación en `try/catch` para silenciar la excepción.
- Eliminar la validación del día.
- Convertir a `int` o `string` solo para que la excepción desaparezca.
- Cambiar valores numéricos de los enums sin analizar los datos existentes.
- Cambiar el contrato JSON sin avisar.

## Paso 3: Verificar

Usa el framework de pruebas que ya tenga el proyecto. Si no hay ninguno, pregunta antes de agregarlo.

- [ ] Prueba que reproduzca el error antes de la corrección.
- [ ] Todos los valores válidos del enum del DTO pasan la validación.
- [ ] Un valor fuera de rango, como `(WeekDay)999`, produce un error de validación y no una excepción.
- [ ] Cada valor del DTO se mapea al día correcto del dominio.
- [ ] `dotnet build` y `dotnet test` ejecutados, con su resultado real.
- [ ] `PUT /schedules/{scheduleId}` probado con un payload válido y otro inválido.

## Formato de tu respuesta

1. **Causa raíz** confirmada, con `archivo:línea`.
2. **Otros lugares afectados** (o "ninguno encontrado", indicando qué buscaste).
3. **Cambios** realizados, como diff.
4. **Verificación**: comandos ejecutados y resultados.
5. **Pendientes o dudas**.
