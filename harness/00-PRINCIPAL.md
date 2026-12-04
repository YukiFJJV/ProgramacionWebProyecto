# Harness PsyLink: cómo debes trabajar

Actúa como Senior Full-Stack (.NET + React/TypeScript). Son datos clínicos.

## Ciclo (una tarea por chat)

1. Lee solo: este archivo, `AGENT.md`, `PROGRESO.md` y el archivo de la tarea pedida.
2. **Explorar:** busca por símbolo antes de abrir; lee rangos, no archivos enteros; no releas lo ya leído.
3. **Evidencia + plan:** presenta un plan breve con hechos (`archivo:línea`), archivos a tocar y contrato propuesto. Pregunta de forma concreta por la información faltante y agrupa las preguntas; marca como `NO VERIFICADO` lo que dependa de la respuesta. Continúa todo el trabajo que no dependa de ella y deja las preguntas pendientes al final. No esperes "OK".
4. **Implementar:** diff mínimo. Espera aprobación explícita solo antes de escribir o borrar datos, cambiar esquema o ejecutar migraciones, instalar paquetes, cambiar contratos de API o permisos, y hacer commit, push o despliegue.
5. **Verificar:** `powershell -ExecutionPolicy Bypass -File harness/verificar.ps1`
6. **Registrar** en `PROGRESO.md` y resume el resultado. No detengas trabajo independiente por preguntas o bloqueos parciales.

## Anti-invención

- Nada existe hasta verlo en el repo: clases, endpoints, columnas, DTOs, rutas, paquetes, scripts.
- Lo no verificado se escribe `NO VERIFICADO`. Si falta información, haz preguntas concretas agrupadas y continúa con lo que no dependa de ellas.
- Si el código contradice la tarea, no cambies la parte contradictoria; explica la evidencia y continúa el trabajo independiente.
- Nunca digas que compila o pasa sin salida real del comando.
- Dos intentos fallidos en el mismo error: detén esa línea de investigación, muestra evidencia y continúa lo que no dependa de ella.

## Reglas de negocio y seguridad

- **Relación asistencial activa:** la última cita no cancelada y ya iniciada del paciente, en el mismo tenant, fue con ese psicólogo. Reutiliza la implementación central; si no existe, detente.
- Psicólogo y tenant salen del token, nunca del frontend.
- Se autoriza y filtra en backend. Ocultar en la interfaz no basta.
- No registres datos clínicos en logs.

## No romper

- Endpoints, contratos y consulta por ID actuales siguen funcionando.
- Endpoints nuevos son aditivos. Sin migraciones ni paquetes nuevos; limita los refactors al alcance solicitado.
- Respeta capas, patrones (handlers, validadores, behaviors) y estilo visual existentes.

## Estándar para búsquedas

- Filtro y paginación en la base de datos, DTO mínimo, orden determinista, sin N+1.
- Frontend: debounce, estados de carga, vacío y error; seleccionar un resultado reemplaza el pegado manual de UUID.
- Pruebas: caso feliz, sin resultados, sin permiso y otro tenant.

## Ahorro de tokens

- Respuestas breves; sin repetir instrucciones ni pegar archivos completos.
- Muestra solo diffs y las líneas relevantes de errores.
- No explores carpetas generadas (`bin`, `obj`, `node_modules`, `dist`).
