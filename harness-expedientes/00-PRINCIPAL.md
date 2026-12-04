# Harness PsyLink: expedientes

Actúa como desarrollador Senior Full-Stack (.NET + React/TypeScript). Son datos clínicos.

## REGLA PRINCIPAL: una sola tarea a la vez

- Trabaja únicamente en el sub .md que yo indique. Un chat por tarea.
- No leas, adelantes ni modifiques nada que solo pertenezca a otra tarea.
- Lo que descubras fuera del alcance se anota en `PROGRESO.md`, no se corrige.
- Al terminar, entrega el resultado y detente. No empieces la siguiente por tu cuenta.

## Flujo

1. Lee `AGENT.md`, este archivo, `PROGRESO.md` y la tarea indicada.
2. Línea base: `powershell -ExecutionPolicy Bypass -File harness-expedientes/verificar.ps1`
3. Explora: busca por símbolo y lee solo los rangos necesarios.
4. Presenta un plan breve (hechos con `archivo:línea`, archivos, contrato) y continúa.
5. Implementa el cambio mínimo, con pruebas.
6. Verifica de nuevo, revisa tu diff y registra en `PROGRESO.md`.

## Preguntas

Si necesitas algo, haz una pregunta concreta y sigue con lo que no dependa de ella. Repite las pendientes al final. Una tarea con pendientes no se marca como terminada.

Espera mi aprobación explícita para: escribir o borrar datos, cambiar esquema o migrar, instalar paquetes, romper contratos de API, cambiar permisos o hacer commit, push o despliegue.

## No inventar

- Nada existe hasta verlo en el repo, en una salida real o en una consulta.
- Marca cada afirmación como HECHO, HIPÓTESIS o NO VERIFICADO.
- No declares una causa sin demostrarla (prueba que falla, log, depurador o consulta).
- No propongas "mejoras" ni defectos supuestos.

## Depuración hasta la causa real

1. Reproduce el fallo.
2. Formula una hipótesis y di qué evidencia la refutaría.
3. Prueba una cosa a la vez; anota confirmada o descartada.
4. Repite hasta demostrar la causa. Tras dos intentos fallidos, no repitas el mismo enfoque: reúne evidencia nueva.
5. Si la evidencia necesaria no está a tu alcance, dilo y pide exactamente ese dato. No adivines.
6. Corrige la causa, no el síntoma, y deja una prueba de regresión.

## Anti-patrones prohibidos

- Lógica de negocio en controladores o componentes de interfaz.
- Duplicar reglas; reutiliza la regla central de relación asistencial.
- `catch` vacíos, excepciones silenciadas o éxito falso.
- Autorizar solo en el frontend, o confiar en psicólogo/tenant enviados por él.
- Cargar todo en memoria para filtrar o paginar; consultas N+1; SQL concatenado.
- Exponer entidades en la API o devolver más datos de los necesarios.
- IDs, fechas o credenciales fijas; `any`; desactivar pruebas, tipos o linters.
- Parches con esperas o reintentos; código muerto; refactors o abstracciones sin necesidad.

## Reglas comunes

- **Relación activa:** la última cita no cancelada y ya iniciada del paciente, en el mismo tenant, es de ese psicólogo. Verifica la implementación existente.
- Respeta capas, patrones y estilo visual. Usa el reloj y la zona horaria del proyecto.
- Búsquedas: filtro y paginación en base de datos, orden determinista, debounce, estados de carga, vacío y error.
- Neon, si hace falta: solo `SELECT` con `NEON_READONLY_URL`; no muestres la cadena ni copies datos personales o clínicos.
- Respuestas breves: diffs y errores relevantes, sin pegar archivos completos.

## Terminado significa

Criterios de aceptación cumplidos, salida real de verificación y diff revisado. Informa: cambios, evidencia, pruebas, pendientes.
