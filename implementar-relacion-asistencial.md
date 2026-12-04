# Implementar: regla única de relación asistencial (403 en `POST /records`)

## Tu rol

Actúa como un desarrollador Full-Stack Senior. Lee primero `AGENT.md` y respétalo. Implementa con cambios mínimos, con pruebas y sin romper el comportamiento actual que no se menciona aquí.

## Reglas contra invenciones

- Lee el código antes de editar y cita `archivo:línea`.
- No inventes métodos, estados, columnas ni endpoints.
- Si el código contradice este documento, detente y pregunta.
- No declares pruebas o compilación exitosas sin ejecutarlas.

## Regla de negocio (definida por mí)

Un psicólogo tiene relación asistencial activa con un paciente **solo si la última cita del paciente fue con ese psicólogo**, dentro del mismo tenant.

Interpretación a aplicar:

- "Última cita" = la más reciente por fecha y hora **que ya ocurrió o ya inició** (`inicio <= ahora`). Una cita futura todavía no "fue".
- Se mantiene la exclusión actual de citas canceladas.
- No cambies qué otros estados cuentan. Si una cita pasada pendiente o no asistida te genera duda, pregúntame.

## Hallazgos previos (de tu análisis anterior; revalídalos)

- `CreatePatientRecordHandler.cs` usa `currentUser.UserId` y rechaza con 403.
- `AppointmentRepository.cs` (alrededor de las líneas 188-210): toma la cita no cancelada más reciente, del mismo tenant, y compara su psicólogo con el usuario autenticado.
- `PatientRepository.cs`: el listado usa "cualquier cita" (`Any`) con el psicólogo.
- El 403 ocurre antes de la rama del ID de cita, que es opcional.

## Datos reales del paciente `6f959141-98f7-4e29-9a32-aa719dc41f41`

Mismo tenant en paciente y citas (`5b4f23eb-1512-4178-85cc-9f72b3dff35c`).

| Fecha y hora | Status | psychologist_id | user_id del psicólogo |

|---|---|---|---|
| 2026-12-06 00:00:00 | 0 | `71acd89a-a33c-4e52-987f-56a77c29b886` | `9b61808a-5c40-40ca-93d0-3e2e49c8bb83` |
| 2026-12-04 01:40:00 | 1 | `6974d510-1c65-4662-bbcf-cd72556aea2c` | `1437755b-ce15-422c-8586-cf9d52b4fd95` |
| 2026-11-30 13:49:40 | 1 | `6500b70a-9dfb-420d-b017-544f86e328cf` | `85a6e785-5db3-484a-8292-16c182fd34bc` |
| 2026-11-30 00:16:00 | 1 | `6974d510-1c65-4662-bbcf-cd72556aea2c` | `1437755b-ce15-422c-8586-cf9d52b4fd95` |
| 2026-11-29 23:30:00 | 1 | `6974d510-1c65-4662-bbcf-cd72556aea2c` | `1437755b-ce15-422c-8586-cf9d52b4fd95` |

**HIPÓTESIS principal:** si el status `0` no es "cancelada", la consulta actual toma la cita **futura** del 6 de diciembre como la última y rechaza al psicólogo de la última cita realmente ocurrida.

## Paso 0: Confirmar antes de editar

- [ ] Leer el enum de estados de cita e indicar qué significan `0` y `1`.
- [ ] Obtener el `user_id` de la sesión de Jafet (claim del token o `SELECT` de solo lectura en `users`). Pídemelo si no puedes.
- [ ] Verificar en qué zona horaria se guardan `date_at` y `starts_at` y cómo obtiene "ahora" el proyecto.

Interpreta el resultado así:

| `user_id` de Jafet | Conclusión |

|---|---|
| `1437755b-…` | Coherente con la hipótesis: con la regla corregida debe poder crear el expediente |
| `9b61808a-…` | La hipótesis no explica el 403: detente e investiga |
| Cualquier otro | Según la regla, el 403 es correcto: el defecto es que el listado muestra al paciente. Avísame |

Si el status `0` resulta ser "cancelada", la hipótesis queda descartada: detente y repórtalo.

## Paso 1: Una sola regla centralizada

- Define la regla en un único lugar de la consulta y reutilízala en **creación de expediente, listado de pacientes y perfil de paciente**.
- Busca todos los usos de `HasActiveCareRelationshipAsync`, `PatientAccess` y `PatientRecordAccess`. Lista cada llamador y cómo le afecta el cambio antes de editar.
- Respeta la separación de capas existente.
- La consulta debe traducirse a SQL. En el listado, filtra en la base de datos **antes** de paginar y contar, sin N+1 ni cargar todo en memoria.
- "Ahora" debe salir del reloj o proveedor de tiempo del proyecto, comparado en la misma zona horaria que los datos, y debe poder fijarse en pruebas.
- Si dos citas empatan en fecha y hora, muéstrame el caso y propón un desempate determinista.

## Paso 2: Coherencia de acceso

- Para el rol psicólogo, listado, perfil y creación deben dar el mismo resultado.
- No cambies el comportamiento de otros roles (administrador, paciente u otros).
- El listado será más restrictivo para psicólogos: dejarán de ver pacientes cuya última cita fue con otro. Es lo esperado.
- No amplíes permisos ni quites el filtro de tenant.

## Paso 3: Frontend, selector de pacientes

- En `RecordCreateForm.tsx`, reemplaza el campo para pegar el UUID por un selector con búsqueda (nombre o correo).
- Reutiliza `patientsApi.ts` y `usePatients.ts` y el endpoint de listado existente, ya filtrado por la regla. Considera la paginación.
- El payload enviado debe conservar el mismo contrato: `patient_id` del paciente, no su `user_id` (usa los nombres reales del DTO).
- Maneja carga, error y lista vacía. Mantén el estilo visual actual.
- La cita sigue siendo opcional y el 403 del backend se sigue mostrando.

## No romper

- Sin cambios de contrato en la API, esquema, migraciones ni datos, salvo que me expliques por qué y yo apruebe.
- No elimines validaciones, no uses IDs fijos y no modifiques citas para que el caso pase.
- Sin refactors ajenos.

## Paso 4: Pruebas

Ejecuta las pruebas **antes** de editar para tener una línea base.

- [ ] Última cita ocurrida con el psicólogo A: A puede listar, ver perfil y crear.
- [ ] Mismo caso más una cita futura con B: A conserva el acceso y B todavía no lo tiene.
- [ ] Cuando la cita de B ya inició: B tiene acceso y A lo pierde.
- [ ] Una cita cancelada más reciente no altera la relación.
- [ ] Paciente sin citas ocurridas: ningún psicólogo tiene relación.
- [ ] Psicólogo con citas antiguas, pero no la última: no lista, no ve y recibe 403.
- [ ] Otro tenant: acceso denegado.
- [ ] Paginación y total del listado correctos.
- [ ] Creación con y sin cita; una cita ajena se sigue rechazando.
- [ ] Frontend: seleccionar un paciente envía el ID correcto.
- [ ] `dotnet build`, `dotnet test`, y build, lint y pruebas del frontend según los scripts existentes.

## Entrega

1. Resultado del Paso 0 y causa confirmada.
2. Llamadores afectados.
3. Diff por archivo.
4. Pruebas antes y después, con salida real.
5. Riesgos y dudas.
