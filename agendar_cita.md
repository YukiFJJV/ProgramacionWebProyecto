# Habilitar el reagendamiento de citas para Psicólogo y Admin

Actúa como ingeniero senior full-stack (React/TypeScript, .NET, control de acceso por
roles). Verifica el stack en el repositorio. Determina por qué el Psicólogo y el Admin
no pueden reagendar citas, y corrige o completa la funcionalidad.

## Reglas de negocio

- El Psicólogo puede reagendar únicamente sus propias citas.
- El Admin puede reagendar las citas que ya puede gestionar en su panel.
- La cita conserva su psicólogo y paciente; solo cambian fecha y horario.
- Los permisos del Paciente no cambian.
- Los estados que permiten reagendar salen de las reglas existentes en el código. Si no
  están definidos o se contradicen entre frontend y backend, pregúntame.
- El servidor valida rol, propiedad, estado y disponibilidad. Ocultar un botón no es
  seguridad.

## Reglas contra suposiciones

1. Lee el código antes de afirmar algo sobre él o editarlo.
2. No inventes archivos, líneas, endpoints, roles, estados, campos, tablas, logs ni
   resultados.
3. Antes de usar una API de una librería, comprueba la versión instalada y sus tipos o
   usos en el proyecto.
4. Respalda cada hallazgo con archivo, línea y fragmento real.
5. Clasifícalo como CONFIRMADO (demostrado con código, prueba o log), PROBABLE (falta
   comprobarlo) o DESCARTADO.
6. Si algo no aparece, escribe "NO ENCONTRADO" e indica qué buscaste. No asumas que
   existe.
7. No digas que una prueba o el build pasó si no lo ejecutaste y viste el resultado.

## Procedimiento

### 1. Inventario

Busca reschedule, reagendar, reprogramar y actualizaciones de citas. Sigue el flujo:
vista → acción → formulario → servicio → endpoint → autorización → regla de dominio →
base de datos. Entrega una matriz breve por rol (Paciente, Psicólogo, Admin) indicando
en cada paso: existe, falla o falta.

### 2. Reproducción

Antes de corregir, escribe pruebas que fallen para Psicólogo y Admin. Si no es posible,
explica por qué.

### 3. Backend

- Reutiliza el endpoint y la lógica existentes cuando sirvan; no dupliques reglas por rol.
- Obtén identidad y rol del usuario autenticado, no de datos enviados por el cliente.
- Impide que un psicólogo modifique citas ajenas cambiando el ID.
- Rechaza fechas pasadas, estados no permitidos, horarios fuera de disponibilidad y
  solapamientos. Excluye la propia cita al buscar conflictos.
- Libera el horario anterior y ocupa el nuevo en una sola transacción.
- Protege contra dos solicitudes simultáneas por el mismo horario.
- Maneja fechas y zonas horarias como el resto del sistema; reporta inconsistencias.
- Revisa lo que depende de la fecha: sesión de videollamada y su hora límite,
  recordatorios, notificaciones, calendario externo y pagos. Actualiza solo lo que
  ya exista.

### 4. Frontend

- La acción "Reagendar" aparece en ambas vistas solo para citas elegibles.
- Los horarios corresponden al psicólogo de la cita, incluidos los válidos de hoy.
- Reutiliza los componentes existentes.
- Muestra carga, confirmación y errores claros; evita envíos dobles.
- Refresca listas, calendario y caché después del cambio.

## Límites

- Cambios completos pero enfocados; sin refactorizaciones ajenas ni dependencias nuevas.
- No elimines validaciones de seguridad para que el flujo funcione.
- Pide mi aprobación antes de crear o ejecutar migraciones o modificar datos.

## Pruebas obligatorias

- Psicólogo reagenda su cita: éxito.
- Psicólogo intenta reagendar una cita ajena: rechazado.
- Admin reagenda una cita gestionable: éxito.
- Usuario sin autenticar o sin permiso: rechazado.
- Estado no permitido, fecha pasada u horario ocupado: rechazado sin cambiar datos.
- Dos solicitudes simultáneas por el mismo horario: solo una tiene éxito.
- Fallo durante el guardado: se conserva la cita y el horario originales.
- El flujo del Paciente sigue igual.

Ejecuta las pruebas relacionadas y el build. Corrige los fallos causados por tus cambios
y reporta aparte los que ya existían.

## Criterio de finalización

Ambos roles tienen el flujo revisado de la interfaz a la base de datos, y cada prueba
está ejecutada o marcada como PENDIENTE DE PRUEBA con su motivo.

## Entrega (breve)

1. Causa o funcionalidad faltante por rol, con archivo y línea.
2. Cambios por archivo.
3. Comandos ejecutados y su resultado real.
4. Preguntas, pendientes y pasos de prueba manual.
