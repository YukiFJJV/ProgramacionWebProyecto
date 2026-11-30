# Corregir: no se puede seleccionar la fecha actual en Disponibilidad (vista Psicólogo)

Actúa como ingeniero senior full-stack (React/TypeScript, .NET). Verifica el stack en
el repositorio. Encuentra por qué el calendario de "consultar disponibilidad" del
psicólogo no permite seleccionar hoy, y corrígelo.

## Regla de negocio
- Hoy y las fechas futuras no se bloquean por considerarse pasadas.
- Los días anteriores a hoy siguen bloqueados.
- "Hoy" es el día calendario local del psicólogo. Si el proyecto define otra zona
  horaria de negocio, indícalo y pregúntame antes de cambiarla.
- Hoy debe poder seleccionarse y consultarse aunque no tenga horarios disponibles.
- No cambies las reglas de otras vistas (por ejemplo, reservas del paciente). Si existe
  otra regla que bloquee hoy a propósito (anticipación mínima, días no laborables),
  muéstramela y pregúntame.

## Reglas contra suposiciones
1. Lee el código antes de afirmar algo sobre él o editarlo.
2. No inventes archivos, líneas, funciones, props, endpoints, logs ni resultados.
3. Antes de usar una API del calendario o de la librería de fechas, comprueba la versión
   instalada y sus tipos o código en el proyecto.
4. Respalda cada hallazgo con archivo, línea y fragmento real.
5. Clasifícalo como CONFIRMADO (demostrado con código, prueba o log), PROBABLE (falta
   comprobarlo) o DESCARTADO.
6. Si algo no aparece, escribe "NO ENCONTRADO" e indica qué buscaste.
7. No digas que una prueba o el build pasó si no lo ejecutaste y viste el resultado.

## Procedimiento
1. **Localizar:** parte de la ruta del psicólogo y sigue: vista → componente de
   calendario → helpers y hooks → servicio → endpoint → consulta de datos.
2. **Reproducir:** antes de corregir, escribe una prueba que falle por este problema,
   con reloj y zona horaria controlados. Si no es posible, explica por qué.
3. **Diagnosticar:** comprueba cuáles de estas causas aplican; no asumas ninguna.
   - min, minDate o disabled comparan un día a las 00:00 con la hora actual.
   - Se usa <= donde corresponde <.
   - toISOString() obtiene la fecha en UTC. En UTC-6, desde las 18:00 ya es "mañana".
   - new Date("YYYY-MM-DD") se interpreta en UTC y se muestra como el día anterior.
   - Solo se habilitan fechas que ya tienen horarios devueltos por la API.
   - El backend rechaza o filtra hoy al mezclar DateTime.Now, UtcNow, DateOnly o
     fechas con hora.
   - El clic no actualiza el estado, no lanza la consulta o está tapado por CSS.
4. **Corregir:** cambia el origen del fallo con la menor modificación completa. Antes de
   tocar un helper compartido, revisa todos sus usos. No refactorices código ajeno al
   problema, no agregues dependencias y no elimines validaciones de seguridad.
5. **Revisar el flujo completo:** aunque halles una causa pronto, confirma selección,
   solicitud enviada (fecha exacta), respuesta del backend y horarios mostrados.

## Pruebas obligatorias (zona America/Tegucigalpa)
- Ayer: bloqueado. Hoy y mañana: seleccionables.
- Hora actual 00:00, 12:00, 18:00 y 23:59: hoy sigue siendo el mismo día local.
- Cambio de mes y de año.
- Hoy sin horarios: se puede seleccionar y muestra el estado vacío.
- La fecha enviada a la API y la interpretada por el backend coinciden con la elegida.

Ejecuta las pruebas relacionadas y el build. Corrige los fallos causados por tus cambios
y reporta aparte los que ya existían.

## Criterio de finalización
Todas las pruebas obligatorias están ejecutadas o marcadas como PENDIENTE DE PRUEBA con
su motivo, y el flujo completo quedó revisado.

## Entrega (breve)
1. Causa raíz: archivo, línea y explicación.
2. Cambios por archivo.
3. Comandos ejecutados y su resultado real.
4. Pendientes y pasos de prueba manual.