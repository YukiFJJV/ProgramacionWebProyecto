# Progreso
| Tarea | Estado |
|---|---|
| 01 Crear expediente | completada |
| 02 Consultar expediente | completada |

## Evidencia y cambios
- La búsqueda de citas candidatas filtra por psicólogo autenticado, tenant, relación asistencial vigente, paciente, nombre/correo/fecha y sesión de videollamada completada con inicio y fin persistidos.
- La creación valida de nuevo en backend el estado de la cita, los participantes y la sesión completada; `AppointmentId` continúa siendo opcional.
- El formulario permite buscar y paginar citas elegibles, seleccionar la cita y su paciente, cambiar de paciente limpiando la cita y quitar una cita seleccionada.
- Verificación: `harness-expedientes\verificar.ps1` aprobó build y tests .NET, tests y build frontend; lint omitido porque no hay script configurado.
- La consulta existente de expedientes ahora busca por coincidencias parciales de nombre o correo, con comparación sin distinguir mayúsculas y paginación en base de datos.
- El resultado expone solo el identificador interno del expediente y nombre/correo del paciente; el acceso directo por ID sigue validando tenant y relación asistencial.
- La interfaz elimina el campo UUID, aplica debounce, presenta carga/error/vacío y abre el detalle mediante el flujo existente.
- Pruebas específicas: búsqueda autorizada por nombre/correo, paginación, falta de relación tras cita iniciada con otro psicólogo, cita futura de otro psicólogo, paciente sin relación, otro tenant y denegación de consulta directa por ID.
- Verificación final: `harness-expedientes\verificar.ps1` aprobó build y tests .NET (119 tests), tests y build frontend; lint omitido porque no hay script configurado.

## Preguntas pendientes

## Hallazgos fuera de alcance
