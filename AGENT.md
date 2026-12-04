# Bugfix Spec: Error Genérico del Backend ("An error occurred while processing your request.") al Actualizar Horario del Psicólogo

Rol e Instrucciones para GitHub Copilot

Actúa como un Senior Full-Stack Developer (experto en Frontend React/TypeScript, Backend ASP.NET Core / C#, Entity Framework Core / PostgreSQL o SQL, manejo de excepciones globales y observabilidad en producción como Render).

Tu objetivo es debuggear de extremo a extremo hasta encontrar la causa raíz exacta del error que ocurre al actualizar el horario de un psicólogo (SchedulesController), implementar la solución definitiva y entregar un reporte técnico detallado explicando:

Qué estaba fallando exactamente y por qué ocurría.

Por qué los logs de Render no mostraban ni un error de base de datos ni el registro del UPDATE.

Qué archivos se modificaron (Backend y/o Frontend).

Por qué se realizó cada cambio específico.

Regla principal: No hagas suposiciones superficiales. El mensaje "An error occurred while processing your request." es el mensaje estándar del middleware global de excepciones de ASP.NET Core (UseExceptionHandler / ProblemDetails en entorno Production), lo que indica que ocurrió una excepción no controlada antes de llegar a ejecutar el UPDATE en la base de datos (o durante el binding/mapeo/validación previa), o que el nivel de logging en producción está ocultando el detalle de la excepción.

Contexto del Problema

En la vista de Administración Clínica → Actualizar horario, al intentar modificar un bloque de horario existente enviando:

ID del bloque de horario (UUID, ej. e8a17a2e-eafa-48ca-9dfa-877a25de39ad)

Día de la semana (ej. Domingo / DayOfWeek)

Hora de inicio (ej. 02:45 a. m.)

Hora de finalización (ej. 05:00 p. m.)

La API responde con un error genérico:

"An error occurred while processing your request."

Síntomas clave en los logs (Render)

En los logs de Render no aparece un error explícito de base de datos (ni SQL UPDATE fallido).

Tampoco aparece ninguna traza de que la operación de UPDATE haya llegado a ejecutarse en la base de datos.

Esto sugiere fuertemente que la excepción ocurre antes de SaveChangesAsync() (o que el logger en producción está filtrando/ocultando excepciones de nivel Error o detalles de model binding / serialización / lógica de negocio).

Hipótesis Iniciales a Investigar (Rastrear Todas en Orden)

Error de Model Binding / Deserialización JSON (HTTP 400 o 500):

Revisa el DTO de entrada en SchedulesController (método PUT o PATCH) vs. el payload exacto que envía el frontend:

Formato de horas: ¿El backend espera TimeOnly, TimeSpan, DateTime o string ("HH:mm" vs "HH:mm:ss")? En .NET, deserializar un formato inesperado en TimeOnly o TimeSpan puede lanzar una JsonException o fallo de binding.

Día de la semana (DayOfWeek): ¿El frontend envía un string ("Domingo", "Sunday") o un entero (0..6), y cómo está configurado JsonStringEnumConverter?

ID del bloque: ¿Se envía en la ruta (/api/schedules/{id}), en el body, o en ambos, y coinciden los nombres/tipos (Guid)?

Excepción No Controlada en el Servicio / Handler / Dominio:

Revisa la lógica de actualización de horario y la validación de traslapes (overlap):

Posible NullReferenceException (ej. entidad no encontrada, User/TenantId/CompanyId claim faltante en el JWT, navegación nula sin .Include()).

Error al comparar TimeOnly / TimeSpan o días de la semana en memoria vs. LINQ to Entities (traducción de EF Core que falla en tiempo de ejecución).

Error en AutoMapper / mapeo manual o constructor de entidad.

Problema de Tracking o Concurrencia en Entity Framework Core:

Intentar actualizar una entidad desconectada, modificar una clave primaria, o conflicto de DbContext tracking al consultar horarios existentes para validar traslapes y luego actualizar el mismo registro.

Configuración de Logging y Middleware de Excepciones en Producción (Render):

Revisa Program.cs, appsettings.json y appsettings.Production.json:

¿Cómo está configurado UseExceptionHandler / IExceptionHandler / middleware de errores?

¿Por qué la excepción no se está escribiendo con su StackTrace e InnerException en Console / stdout para que Render la capture?

Plan de Debuggeo y Ejecución

Inspeccionar el Endpoint y Flujo Completo:

Localiza SchedulesController y el endpoint de actualización de horario (Update / Put / Patch).

Localiza el servicio, repositorio o handler (MediatR / Application Service) encargado de actualizar el bloque de horario.

Localiza el componente y servicio HTTP en el frontend que llama a este endpoint.

Comparar Contrato Frontend ↔ Backend:

Verifica URL, método HTTP (PUT vs PATCH), headers (Authorization, Content-Type) y estructura exacta del JSON enviado vs. el DTO/Command esperado en C#.

Auditar la Lógica de Actualización y Validación de Traslapes:

Revisa línea por línea qué ocurre desde que entra la petición hasta SaveChangesAsync():

Extracción de claims del usuario/empresa (CompanyId / TenantId).

Búsqueda del bloque por Id.

Validación de traslapes (excluyendo el propio Id que se está editando).

Asignación de propiedades y persistencia.

Mejorar Observabilidad / Manejo de Errores (sin exponer datos sensibles):

Asegúrate de que el middleware global de excepciones registre en logs (ILogger.LogError(ex, ...)) el mensaje completo, InnerException y StackTrace en producción para que Render siempre muestre la causa exacta de cualquier fallo.

Asegura que los errores de validación de negocio (ej. horario inválido, bloque no encontrado, traslape) devuelvan respuestas HTTP semánticas claras (400 Bad Request, 404 Not Found, 409 Conflict) con mensajes descriptivos en lugar de un 500 Internal Server Error genérico.

Implementar la Solución y Verificar:

Corrige la causa raíz encontrada tanto en backend como en frontend (si hay desajuste de payload/tipos).

Verifica con pruebas unitarias o de integración el flujo completo de actualización de horario (caso exitoso, traslape, horas inválidas y UUID inexistente).

Formato de Respuesta Requerido al Terminar

Cuando termines el debuggeo y los cambios, entrégame un informe estructurado con estas secciones:

Causa Raíz del Error: Explicación exacta de qué excepción/fallo estaba ocurriendo y por qué no aparecía en los logs de Render.

Cambios Realizados por Archivo: Lista de archivos modificados en Backend y/o Frontend.

Justificación de Cada Cambio ("Por qué se cambió qué cosa"): Explicación técnica clara del motivo de cada modificación.

Verificación: Confirmación de cómo se probó el flujo de actualización de horario y cómo se comportan ahora tanto el caso exitoso como los casos de error.
