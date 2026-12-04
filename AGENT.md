# Depurar y corregir: 403 "sin relación asistencial activa" en `POST /records`

## Tu rol

Actúa como un desarrollador Full-Stack Senior (.NET, arquitectura por capas, frontend web). Depura hasta encontrar la causa raíz **con evidencia** y corrígela respetando las reglas de negocio. Son datos clínicos: la seguridad y el aislamiento por tenant no se negocian.

## Reglas obligatorias

1. Lee el código real antes de afirmar o editar. No inventes clases, tablas, columnas, estados, endpoints ni reglas.
2. Cita `archivo:línea` en cada afirmación sobre el código.
3. Marca cada punto como **HECHO** o **HIPÓTESIS**.
4. No declares la causa raíz hasta demostrarla con datos, logs, depurador o una prueba que falle.
5. Si no puedes consultar la base de datos o ejecutar algo, dame la consulta o el comando exacto y espera mi resultado.
6. Si una regla de negocio no está clara en el código, pruebas o documentación, pregúntame.
7. Si descartas todas las hipótesis, formula nuevas y sigue investigando. No fuerces una solución.

## Hechos observados

### Log

- `POST /records` lanza `PsyLink.Application.Common.Exceptions.ForbiddenException` (403).
- Mensaje: `El psicólogo no mantiene una relación asistencial activa con este paciente.`
- Origen: `src/PsyLink.Application/Features/PatientRecords/Services/Handlers/CreatePatientRecord/CreatePatientRecordHandler.cs`, **línea 35**.
- Entrada: `src/PsyLink.API/Controllers/RecordsController.cs`, línea 33.
- La petición pasa por `LoggingBehavior`, `AuthorizationBehavior`, `ValidationBehavior` y `TransactionBehavior` antes del handler.

### Interfaz (frontend con distintivo de Netlify)

- Formulario "Crear expediente clínico":
  - ID del paciente: `6f959141-98f7-4e29-9a32-aa719dc41f41`
  - ID de la cita: vacío (el formulario lo marca como opcional)
  - Nivel de riesgo: `0 — Primera cita o reevaluación`
- En "Pacientes", la sesión de "Jafet" ve un resultado: Rolando Pavon (`rolando@psylink.com`).
- Esa pantalla dice: "El acceso clínico está limitado por la relación asistencial y el tenant."

**Reportado por mí, por demostrar en datos:** el psicólogo sí atiende a este paciente.

**Sin confirmar:** que el UUID del formulario corresponda a Rolando Pavon.

## Hipótesis a comprobar (ninguna está confirmada)

| # | Hipótesis | Cómo comprobarla |

|---|---|---|
| H1 | Se envía un ID de otro tipo (usuario en vez de paciente, o al revés) | Comparar el UUID enviado con las claves de las tablas de usuario y paciente |
| H2 | El ID del psicólogo sale mal del token (se usa el ID de usuario donde se espera el de psicólogo) | Inspeccionar claims y el valor usado en la consulta |
| H3 | El listado de pacientes y la creación usan criterios distintos de "relación" | Comparar ambas consultas lado a lado |
| H4 | La relación nunca se crea o no se activa en el flujo que debería hacerlo | Rastrear dónde se inserta y actualiza |
| H5 | Existe, pero su estado o vigencia no cumple el filtro de "activa" | Revisar estado, fechas, borrado lógico y zona horaria (UTC) |
| H6 | La relación depende de una cita en cierto estado | Revisar la regla y el caso sin ID de cita |
| H7 | El tenant de la relación, el paciente y la sesión no coincide | Revisar filtros globales y valores almacenados |
| H8 | El entorno desplegado usa otra base de datos, migraciones o versión | Verificar configuración y commit desplegado |

## Paso 1: Trazar el código (sin editar)

- [ ] Leer `CreatePatientRecordHandler.cs` completo y la condición que lleva a la línea 35.
- [ ] Seguir cada repositorio o consulta que use esa condición, hasta el SQL generado.
- [ ] Leer `RecordsController.cs`, `RecordCreateRequestDto`, el comando y `AuthorizationBehavior`.
- [ ] Leer la consulta del listado y perfil de pacientes.
- [ ] Revisar entidades, configuraciones del ORM, migraciones, seeds y filtros globales.
- [ ] Revisar en el frontend de dónde sale el ID del paciente y qué payload se envía.
- [ ] Escribir la regla de negocio de "relación asistencial activa" tal como aparece en el proyecto, con evidencias.

## Paso 2: Reproducir y aislar

- [ ] Escribir una prueba que reproduzca el 403 con una relación que, según la regla, debería ser válida.
- [ ] Registrar temporalmente en el handler: ID de usuario, ID de psicólogo, ID de paciente, tenant y resultado de cada condición. Sin nombres, correos, tokens ni datos clínicos.
- [ ] Consultar la base de datos en modo **solo lectura** (`SELECT`), con los nombres reales de tablas y columnas.
- [ ] Evaluar cada condición del filtro por separado e indicar cuál da `false`.
- [ ] Actualizar la tabla de hipótesis: confirmada o descartada, con evidencia.

**Punto de control:** muéstrame la causa raíz y la corrección propuesta antes de aplicarla.

## Paso 3: Corregir

- Corrige donde nace el problema (creación o activación de la relación, resolución de identidad, consulta o frontend).
- Si la regla se evalúa en varios sitios, centralízala para que listado y creación sean coherentes. Ver un perfil no implica necesariamente poder crear un expediente: confírmalo conmigo.
- Si hay datos existentes dañados, propón un script de reparación idempotente, con un `SELECT` previo, y no lo ejecutes sin mi aprobación.
- Si pedir el UUID a mano causa el error, propón seleccionar el paciente desde la interfaz.

## Prohibido

- Quitar, comentar o saltarse la validación de la línea 35.
- Ignorar filtros de tenant o ampliar permisos para que "funcione".
- Dejar IDs fijos en el código.
- Insertar o modificar datos manualmente como única solución.
- Confiar en un ID de psicólogo o tenant enviado por el frontend.

## Paso 4: Verificar

- [ ] Con relación activa: se crea el expediente, con y sin cita (si la regla lo permite).
- [ ] Sin relación, o inactiva: sigue respondiendo 403.
- [ ] Psicólogo de otro tenant: acceso denegado.
- [ ] Cita de otro paciente o psicólogo: rechazada.
- [ ] `dotnet build`, `dotnet test` y pruebas del frontend ejecutadas, con resultados reales.
- [ ] Logs temporales eliminados.

## Formato de entrega

1. Causa raíz y evidencia.
2. Regla de negocio aplicada.
3. Hipótesis descartadas.
4. Diff de los cambios.
5. Pruebas ejecutadas y resultados.
6. Riesgos, reparación de datos y dudas.
