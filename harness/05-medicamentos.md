# Tarea 05: buscar medicamento por nombre
**Hoy:** "ID de medicamento" exige el identificador; no hay endpoint de listado.

**Buscar primero:** `Medication` en `Backend/PsyLink` y `Frontend/src` (término por confirmar).

**Antes del plan, determina con evidencia**
- ¿Es un catálogo o un registro ligado a un paciente?
- Si está ligado a un paciente: aplica relación activa. Si es catálogo: respeta tenant y roles actuales.

**Hacer**
- Endpoint de listado/búsqueda por nombre de medicamento, paginado.
- En la vista de psicólogos: escribir el nombre, ver el listado y seleccionar un resultado para consultar el detalle.
- Muestra datos suficientes para distinguir nombres repetidos.
- Si ya se completó otra búsqueda (ver `PROGRESO.md`), reutiliza su patrón.

**Aceptación**
- [ ] Coincidencia parcial, sin distinguir mayúsculas; indica cómo se tratan las tildes.
- [ ] Sin resultados: mensaje claro.
- [ ] Sin permiso u otro tenant: no hay fuga de datos.
