# Tarea 03: confirmar actualización del riesgo del paciente
**Hoy:** al actualizar el risk score no hay aviso de éxito.

**Buscar primero:** `risk` en `Frontend/src/features`; el hook/API que envía la actualización y sus mensajes de error actuales.

**Hacer**
- Mensaje debajo de esa misma ventana: "El nivel de riesgo se actualizó correctamente."
- Solo tras respuesta exitosa del backend.
- Reutiliza el componente o patrón de avisos existente. No toques backend salvo defecto demostrado.

**Aceptación**
- [ ] Éxito: aparece el mensaje y el valor mostrado queda actualizado.
- [ ] Error: se muestra el error y no el éxito.
- [ ] Se limpia al cambiar el valor, reenviar o cambiar de paciente.
- [ ] Botón deshabilitado mientras envía; mensaje accesible (`role="status"`).
