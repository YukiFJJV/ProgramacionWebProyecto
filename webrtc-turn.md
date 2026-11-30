# Diagnosticar y corregir el fallo de conexión WebRTC entre psicólogo y paciente

Actúa como ingeniero senior en WebRTC, Coturn, Docker, .NET y React/TypeScript.
Verifica el stack en el repositorio. Objetivo: que ambos usuarios se vean y escuchen,
en la misma red y en redes distintas.

Fuentes: logs-rtc-paciente.md y logs-rtc-psicologo.md. Léelos completos.

## Hechos observados en los logs (compruébalos antes de usarlos)
Ambos usan el bundle VideoCallPage-zpXOX1Vt.js. No tienen marcas de tiempo.

Paciente:
- No muestra la negociación inicial: tras local-media-tracks aparecen errores 701 y
  estado failed. No hay peer-created, track-received ni stats-sample.
- Recibe dos ofertas (sdpLength 5873) y llega a signalingState stable, pero
  connectionState se mantiene en failed.
- Errores 701 contra stun.l.google.com y stun1.l.google.com, con errorText vacío.
- Registra candidatos locales host (UDP y TCP), srflx (UDP) y uno con type null.
- Algunos candidatos remotos se registran después de signal-offer-received y antes del
  estado have-remote-offer.

Psicólogo:
- Las entradas iniciales aparecen como "Object", sin contenido legible. Entre ellas hay
  dos track-received.
- Se ven tres ice-restart-started seguidos. Cada uno muestra iceConnectionState
  disconnected; antes, connectionState pasó a failed.
- Recibe answers (sdpLength 3988) y candidatos remotos.
- Errores 701 visibles contra stun.l.google.com: "STUN binding request timed out."
- El log termina a mitad de un ciclo, en checking / connecting.

Ambos:
- Ningún candidato legible es relay ni hay errores contra URLs turn:.
- Hay candidatos srflx en ciclos que también tienen errores 701.
- En los ciclos completos visibles, el psicólogo genera 15 candidatos y el paciente
  registra 15; el paciente genera 7 (sin contar el null) y el psicólogo registra 7.
- Ninguna entrada legible muestra connected.

## Lo que los logs NO demuestran
No lo des por cierto sin otra evidencia:
- Que falte TURN en la configuración, o que exista y falle.
- NAT simétrico, CGNAT, bloqueo UDP o que las redes sean distintas (confírmamelo).
- Que los 701 sean la causa: solo indican que desde alguna interfaz no se alcanzó
  ese servidor.
- Que llegue audio o video: track-received no mide paquetes.
- Que el reintento sea infinito o no tenga espera.
- Que el candidato null se envíe por señalización.
- El contenido de las entradas "Object".

## Reglas contra suposiciones
1. Lee el código y la configuración antes de afirmar algo o editarlos.
2. No inventes archivos, líneas, variables, servicios, endpoints, IPs, dominios, logs
   ni resultados.
3. Respalda cada hallazgo con archivo y línea, o con la entrada exacta del log.
4. Clasifícalo como CONFIRMADO, PROBABLE o DESCARTADO. Indica qué prueba falta.
5. Si algo no existe, escribe "NO ENCONTRADO" y qué buscaste.
6. Verifica opciones de Coturn y APIs según la versión usada.
7. No digas que algo compila, pasa o conecta si no lo ejecutaste y viste el resultado.

## Permisos y límites
Puedes modificar o crear código, pruebas, Dockerfiles, docker-compose, configuración de
Coturn, .env.docker y archivos de ejemplo.
- Antes de editar .env.docker, comprueba que git lo ignore. Si está versionado, avísame.
- No muestres secretos, credenciales ni tokens. Evita comandos que los impriman, como
  cat del .env o docker compose config sin filtrar.
- Pide aprobación antes de borrar volúmenes o datos, desplegar, o cambiar firewall,
  router o DNS.
- No debilites autenticación ni validaciones. Sin refactorizaciones ajenas al fallo.

## Fase 1: auditoría (revisa todo aunque encuentres una causa pronto)
1. **Origen de iceServers:** variables → backend → respuesta HTTP → frontend →
   new RTCPeerConnection. ¿Llegan URLs turn:? ¿Se obtienen antes de crear la conexión?
   ¿Qué iceTransportPolicy se aplica? ¿Existe VITE_RTC_FORCE_RELAY? Recuerda que las
   variables VITE_ se fijan al compilar.
2. **Coturn y Docker:** si existe, revisa servicio, puertos, IP externa, autenticación,
   rango relay y logs del contenedor. Comprueba dónde se ejecuta y si es alcanzable
   desde internet. Un proxy o túnel HTTP no basta para TURN.
3. **Negociación:** orden de offer/answer, colisiones, una sola PeerConnection por
   llamada y listeners duplicados.
4. **Candidatos:** envío completo (candidate, sdpMid, sdpMLineIndex, usernameFragment).
   Durante un ICE restart ya existe una remoteDescription antigua: verifica que no se
   llame a addIceCandidate con candidatos nuevos antes de aplicar la nueva descripción.
5. **ICE restart:** quién lo inicia, desde qué eventos, si hay reinicios simultáneos,
   si interrumpe un intento en curso y qué temporizadores lo controlan.
6. **Medios:** captura, tracks en ambos sentidos, direcciones del SDP, ontrack,
   srcObject, autoplay y elementos de audio y video.

Resume las causas con su evidencia y continúa con la Fase 2.

## Fase 2: corrección
- **TURN:** si falta, agrega Coturn o conecta el servidor existente, con URLs UDP y TCP.
  Propón TURN sobre TLS (turns:) si las redes bloquean UDP o el puerto 3478.
- **Credenciales temporales:** use-auth-secret; usuario "expiracionUnix:userId";
  credencial Base64(HMAC-SHA1(secreto, usuario)). El endpoint exige autenticación y
  permiso sobre la sesión. El secreto nunca llega al frontend. Renueva las credenciales
  caducadas con setConfiguration antes de reiniciar ICE.
- **Coturn:** configura realm, puertos, rango relay e IP externa según el entorno.
  Limita el abuso (destinos internos denegados, cuotas, sin consola de administración).
  En Docker, justifica la red y el mapeo de puertos.
- **ICE restart:** un solo intento activo, máximo 3, espera de 2, 4 y 8 s, tiempo
  suficiente para conectar, cancelación al colgar o desmontar, contador a cero al
  conectar y un botón de reintento al agotarlos.
- **Fin de candidatos:** event.candidate null es normal. No lo registres como candidato
  ni provoques errores; conserva el aviso de fin si el código lo utiliza.
- **iceTransportPolicy:** "relay" solo para la prueba forzada; "all" en uso normal.
- Corrige además cualquier otro fallo demostrado en la Fase 1.

## Diagnóstico adicional
Registra con [RTC], como texto JSON legible: hora ISO, rol, ID de sesión y de intento,
estados, tipo y protocolo de candidatos, relayProtocol, errores con URL, par
seleccionado, tipo de track y dos muestras de getStats (bytes y paquetes enviados y
recibidos, framesDecoded, totalAudioEnergy). Actívalo con una bandera y no registres
IPs completas, SDP, credenciales ni tokens.

## Verificación
Ejecuta build y pruebas. Agrega pruebas para credenciales TURN, límite y cancelación de
reintentos y orden de candidatos. Comprueba que Coturn arranca y revisa sus logs.

La llamada queda verificada solo si, con dos dispositivos en redes distintas:
1. Forzando relay: candidatos relay, par seleccionado relay y connected en ambos.
2. En modo "all": connected en ambos.
3. En ambos lados crecen los bytes recibidos y framesDecoded, y se ve y escucha.
Si no puedes hacer alguna prueba, márcala PENDIENTE DE PRUEBA. Un build correcto no
demuestra la conexión.

## Criterio de finalización
Auditoría completa, correcciones aplicadas y cada verificación ejecutada o pendiente con
su motivo. Si falta una IP pública, dominio, certificado o acceso, completa lo demás y
dime exactamente qué necesitas.

## Entrega
1. Tabla: hallazgo | estado | evidencia | cambio.
2. Archivos modificados, comandos ejecutados y resultado real.
3. Nombres de variables (sin valores), puertos y acciones que me tocan.
4. Pasos de prueba manual y qué logs devolverte.