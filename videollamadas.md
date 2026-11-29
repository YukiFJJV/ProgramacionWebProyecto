# Especificación Técnica Frontend: Videollamadas WebRTC P2P con Sala de Espera y SignalR

## 1. Rol, Objetivo y Principios de Arquitectura

Actúa como un **Ingeniero Senior de Frontend** especializado en React, TypeScript, WebRTC y aplicaciones en tiempo real. Tu objetivo es implementar el flujo completo de videollamadas 1 a 1 integrado con el módulo existente de **Citas (`Appointments`)** y el backend en .NET (`VideoCallHub` + endpoints REST).

### Reglas Arquitectónicas Estrictas (Anti-patrones prohibidos)
1. **CERO God Components:** Queda prohibido concentrar lógica de SignalR, `RTCPeerConnection`, `getUserMedia`, temporizadores y UI en un solo archivo o componente gigante. Cada responsabilidad debe vivir en su propio hook, servicio o componente pequeño y cohesivo.
2. **Separación estricta de capas en el feature (`features/video-call/`):**
   * `types/` y `schemas/`: Contratos TypeScript y validación con Zod (si el proyecto usa Zod) alineados exactamente con el backend.
   * `services/`: Clientes puros (sin React) para REST (`videoCallApi.ts`) y SignalR (`videoCallHubClient.ts`).
   * `hooks/`: Hooks atómicos y composables (`useAppointmentCallWindow`, `useLocalMedia`, `useVideoCallHub`, `useWebRtcPeer`, `useVideoCallSession`).
   * `components/`: Componentes UI presentacionales puros, pequeños, accesibles y reutilizables.
   * `pages/`: Orquestador ligero de ruta (`/appointments/:appointmentId/video-call`) que compone los hooks y renderiza la vista correspondiente según el estado.
3. **Respeto absoluto al Sistema de Diseño existente:**
   * Antes de escribir estilos, **inspecciona los tokens de color, variables CSS, configuración de Tailwind y componentes UI existentes** en el proyecto (botones, tarjetas, badges, avatares, modales, toasts).
   * Reutiliza la paleta de colores cálida/profesional ya definida en la plataforma (incluyendo el tono verde principal de acción y su variante pálida/deshabilitada). No introduzcas colores arbitrarios fuera del tema actual.
4. **Limpieza determinista de recursos (Memory & Hardware Leaks):**
   * Al salir de la vista, desmontar componentes o finalizar la llamada, se deben detener todos los `MediaStreamTrack` (`track.stop()`), cerrar `RTCPeerConnection` y desconectar `HubConnection` de SignalR sin dejar la cámara o el micrófono encendidos en el navegador.

---

## 2. Paso 0: Inspección Previa del Repositorio Frontend

Antes de crear archivos, analiza el código base actual para alinearte al 100%:
1. **Vistas de citas existentes:** Localiza dónde se listan las citas registradas tanto para **Pacientes** como para **Psicólogos** (ej. tarjetas o filas de citas en sus respectivos dashboards o vistas de agenda).
2. **Enrutamiento y autenticación:** Identifica cómo se definen las rutas protegidas (`react-router-dom` u otro) y cómo se obtiene el **JWT (`access_token`)** y los datos del usuario autenticado para enviarlo tanto a Axios/Fetch como a SignalR.
3. **Capa HTTP existente:** Reutiliza la instancia HTTP configurada del proyecto (interceptores de auth, `baseURL`, manejo de errores).
4. **Librerías y estilos:** Verifica si están instalados `@microsoft/signalr`, iconos (`lucide-react`, etc.) y el sistema de estilos (Tailwind CSS, CSS Modules, etc.). Instala `@microsoft/signalr` si aún no está en `package.json`.

---

## 3. Flujo Funcional y Requisitos de UI/UX

### A. Botón "Unirse a la llamada" en la Lista de Citas (Pacientes y Psicólogos)
En el **mismo lugar donde aparecen las citas registradas** tanto en la vista del **Paciente** como en la vista del **Psicólogo**:

1. **Presencia del botón:**
   * Toda cita activa/agendada (no cancelada ni finalizada) debe mostrar el botón **"Unirse a la llamada"**.
2. **Validación horaria en tiempo real (`useAppointmentCallWindow`):**
   * Evalúa la hora actual frente a la hora programada de la cita (`scheduledStartUtc` / `scheduledEndUtc`, considerando si el backend define ventana de entrada como `EarlyJoinMinutes` o la hora exacta indicada por el `appointment`).
   * **Mientras NO sea la hora indicada:**
     * El botón debe mostrarse en un **color verde más pálido** derivado del verde principal de la aplicación (usando tokens/opacidad/variante del tema existente).
     * Debe estar **deshabilitado (`disabled`, `aria-disabled="true"`, `cursor-not-allowed`) y no ser clickeable**, sin disparar navegación ni peticiones al hacer clic.
     * Opcionalmente, mostrar un texto/tooltip breve y claro indicando cuándo se habilitará (ej. *"Disponible a la hora de tu cita"* o cuenta regresiva sutil).
   * **Cuando llegue la hora indicada (en tiempo real, sin necesidad de recargar la página):**
     * Un temporizador ligero (evaluando cada pocos segundos / al cambio de minuto) actualiza automáticamente el estado del botón a **activo (verde principal)** y **clickeable**.
     * Al hacer clic, navega a la pantalla de sala de espera/llamada de esa cita: `/appointments/{appointmentId}/video-call`.

---

### B. Pantalla de Sala de Espera (Pre-llamada agradable y amigable)
Al ingresar a `/appointments/{appointmentId}/video-call`:

1. **Validación inicial de contexto y seguridad (`GET /api/appointments/{appointmentId}/video-call/context`):**
   * Obtiene la información de la cita, datos del paciente y del psicólogo, rol del usuario actual (`Client` o `Psychologist`) y los `iceServers` (STUN + `coturn`).
   * Si el backend responde `403 Forbidden` o `404 Not Found` (usuario no autorizado para esa cita o cita inexistente), muestra una pantalla amigable de acceso no permitido con botón para volver a sus citas.
2. **Vista previa de cámara y micrófono (`MediaPreviewCard`):**
   * El usuario puede ver **en tiempo real cómo se ve su cámara encendida** en un contenedor con bordes redondeados suaves, proporción adecuada y efecto espejo (`scaleX(-1)`) en el video local (siempre con atributo `muted` para evitar eco).
   * Si la cámara está apagada o sin permiso, muestra un estado visual cálido con el avatar o iniciales del usuario y un mensaje claro (nunca una pantalla negra rota).
3. **Controles previos antes de entrar (`PreJoinControls`):**
   * El usuario puede **activar o desactivar su micrófono** (entrar silenciado o con audio activo) y **activar o desactivar su cámara** (entrar con video o sin cámara) antes y durante la espera.
   * Si hay múltiples dispositivos disponibles, permitir seleccionar cámara y micrófono de forma limpia.
4. **Conexión a la Lista de Espera en SignalR (`JoinWaitingRoom`):**
   * Al confirmar su ingreso desde la vista previa (o al entrar listo a la sala de espera), el frontend conecta a `/hubs/video-call` con el JWT y ejecuta `JoinWaitingRoom(appointmentId)`.
   * Mientras solo está uno de los dos participantes (`WaitingRoomStatus` -> `WaitingForPeer`):
     * Muestra un ambiente cálido, tranquilo y acogedor con los datos de la cita, el nombre/rol de la otra persona (ej. *"Esperando a que [Nombre del Psicólogo/Paciente] se una a la sesión..."*) y un indicador sutil de espera activa.
   * **Inicio automático al estar ambos presentes (`CallReadyToStart`):**
     * En cuanto el backend detecta que **ambos (paciente y psicólogo)** están en la lista de espera y emite `CallReadyToStart`, la interfaz transiciona automáticamente a la **Pantalla de Llamada Activa** e inicia la negociación WebRTC (`shouldCreateOffer`).

---

### C. Pantalla de Videollamada Activa (Ambiente profesional y cálido)
1. **Estética y paleta:**
   * Mantiene la identidad visual cálida y profesional de la plataforma (fondos suaves/neutros del tema, tarjetas con sombras sutiles, tipografía limpia y acentos verdes/cálidos existentes). Evitar interfaces frías tipo terminal oscura agresiva si el tema de la app es claro/cálido.
2. **Distribución del video (`VideoStage`):**
   * **Video remoto principal:** Ocupa el área protagonista de la sesión (`autoPlay`, `playsInline`), mostrando el nombre y rol del participante remoto en una etiqueta discreta. Si el participante remoto apaga su cámara, mostrar una tarjeta elegante con su avatar/iniciales y estado de audio.
   * **Video local flotante (Picture-in-Picture):** Ubicado en una esquina con bordes redondeados y efecto espejo, mostrando el estado de cámara/micrófono local.
3. **Barra de controles limpia (`CallControlBar`):**
   * Botón **Silenciar / Activar micrófono** (con estado visual claro).
   * Botón **Apagar / Encender cámara** (que habilita/deshabilita el `videoTrack.enabled` o reactiva la cámara sin cortar la llamada).
   * Indicador de estado de conexión (ej. *"Conectado"*, *"Reconectando..."*) y duración transcurrida de la sesión.
   * Botón **Finalizar / Salir de la llamada** (con confirmación si aplica, ejecuta `LeaveWaitingRoom` / `POST /api/appointments/{appointmentId}/video-call/end`, limpia hardware y regresa a la vista de citas).
4. **Manejo de desconexión del par (`PeerLeft`):**
   * Si el otro participante pierde conexión o sale temporalmente mientras la cita sigue vigente, cerrar limpiamente el `RTCPeerConnection` actual y regresar de forma amigable al estado de sala de espera (*"El participante se ha desconectado. Esperando reconexión..."*) para que, si vuelve a entrar, la llamada se reanude automáticamente.

---

## 4. Estructura Modular de Archivos (Evitando God Components)

Crear la estructura bajo `src/features/video-call/`:

```text
src/features/video-call/
├── types/
│   └── videoCall.types.ts              # DTOs REST, eventos SignalR, estados de UI y WebRTC
├── services/
│   ├── videoCallApi.ts                 # Llamadas HTTP: getContext, getIceServers, endCall
│   └── videoCallHubClient.ts           # Wrapper tipado de HubConnection (@microsoft/signalr)
├── hooks/
│   ├── useAppointmentCallWindow.ts     # Calcula si la hora actual habilita el botón de unirse
│   ├── useLocalMedia.ts                # Gestión de getUserMedia, mute audio/video, dispositivos y cleanup
│   ├── useVideoCallHub.ts              # Ciclo de vida de SignalR, suscripción a eventos y envío de señales
│   ├── useWebRtcPeer.ts                # Gestión pura de RTCPeerConnection (Offer, Answer, ICE, remoteStream)
│   └── useVideoCallSession.ts          # Hook orquestador ligero que une contexto + media + hub + webrtc
├── components/
│   ├── JoinCallButton.tsx              # Botón reutilizable para tarjetas de citas (verde activo vs verde pálido disabled)
│   ├── WaitingRoomView.tsx             # Pantalla amigable de espera con preview de cámara y toggles previos
│   ├── LocalVideoPreview.tsx           # Componente aislado para renderizar MediaStream local (espejo + fallback)
│   ├── RemoteVideoStage.tsx            # Componente aislado para renderizar MediaStream remoto + fallback sin cámara
│   ├── CallControlBar.tsx              # Barra inferior de controles (mic, cámara, estado, colgar)
│   └── ActiveCallView.tsx              # Composición limpia de la sala de llamada activa
└── pages/
    └── VideoCallPage.tsx               # Contenedor de ruta: carga contexto, maneja errores y alterna WaitingRoomView / ActiveCallView
```

---

## 5. Contratos e Integración con Endpoints del Backend

### 5.1 Endpoints HTTP (`videoCallApi.ts`)
Conectar exactamente con los endpoints definidos en el backend:

1. **`GET /api/appointments/{appointmentId}/video-call/context`**
   * Devuelve:
     * `appointmentId`: `string`
     * `scheduledStartUtc`: `string` (ISO 8601)
     * `scheduledEndUtc`: `string` (ISO 8601)
     * `currentUserRole`: `"Client" | "Psychologist"`
     * `clientInfo`: `{ userId: string; fullName: string; avatarUrl?: string }`
     * `psychologistInfo`: `{ userId: string; fullName: string; specialty?: string; avatarUrl?: string }`
     * `iceServers`: `RTCIceServer[]`
2. **`GET /api/appointments/{appointmentId}/video-call/ice-servers`**
   * Renueva credenciales temporales de `coturn` si la sesión lo requiere.
3. **`POST /api/appointments/{appointmentId}/video-call/end`**
   * Marca la sesión como finalizada en el backend al colgar definitivamente.

### 5.2 Hub de SignalR (`/hubs/video-call` en `videoCallHubClient.ts`)
* Configurar `HubConnectionBuilder` con:
  * `.withUrl(`${API_BASE_URL}/hubs/video-call`, { accessTokenFactory: () => getAccessToken() })`
  * `.withAutomaticReconnect()`
* **Métodos invocados por el Frontend -> Backend:**
  * `JoinWaitingRoom(appointmentId)`
  * `LeaveWaitingRoom(appointmentId)`
  * `SendOffer(appointmentId, sdp)`
  * `SendAnswer(appointmentId, sdp)`
  * `SendIceCandidate(appointmentId, candidate, sdpMid, sdpMLineIndex)`
* **Eventos escuchados por el Frontend <- Backend:**
  * `WaitingRoomStatus`: `{ status: "WaitingForPeer", clientPresent: boolean, psychologistPresent: boolean }`
  * `CallReadyToStart`: `{ appointmentId: string, shouldCreateOffer: boolean, peer: ParticipantInfo }`
  * `ReceiveOffer`: `(sdp: string) => void`
  * `ReceiveAnswer`: `(sdp: string) => void`
  * `ReceiveIceCandidate`: `(candidate: string, sdpMid: string | null, sdpMLineIndex: number | null) => void`
  * `PeerLeft`: `(role: string, userId: string) => void`

---

## 6. Detalles Críticos de Implementación WebRTC (Evitar Bugs Comunes)

1. **Buffer de ICE Candidates (`pendingIceCandidatesRef`):**
   * En WebRTC, a veces llegan candidatos ICE remotos (`ReceiveIceCandidate`) milisegundos antes de que `setRemoteDescription` termine de ejecutarse.
   * En `useWebRtcPeer.ts`, guarda los candidatos entrantes en un arreglo en memoria (`ref`) mientras `peerConnection.remoteDescription == null`, y aplícalos todos (`addIceCandidate`) inmediatamente después de resolver `setRemoteDescription`.
2. **Estado inicial de audio/video elegido en la sala de espera:**
   * Si el usuario eligió entrar **silenciado** o **sin cámara** en `WaitingRoomView`, mantener ese mismo estado (`track.enabled = false` o sin track de video según corresponda) al agregar los tracks a `RTCPeerConnection` cuando arranque `CallReadyToStart`.
3. **Asignación de `srcObject` segura:**
   * En `LocalVideoPreview` y `RemoteVideoStage`, asignar `videoElement.srcObject = stream` dentro de un `useEffect` limpio, evitando re-renders innecesarios que hagan parpadear el `<video>`.
4. **Cero duplicación de listeners en SignalR:**
   * Registrar los handlers `.on(...)` en `videoCallHubClient.ts` una sola vez por ciclo de conexión y limpiarlos con `.off(...)` en el cleanup del `useEffect`.

---

## 7. Integración con las Vistas Existentes de Pacientes y Psicólogos

1. Localizar los componentes actuales donde se renderizan las citas del **Paciente** y del **Psicólogo**.
2. Insertar `<JoinCallButton appointmentId={...} scheduledStartUtc={...} scheduledEndUtc={...} status={...} />` en la tarjeta/fila de cada cita en ambas vistas.
3. Verificar que:
   * Fuera de la hora indicada, el botón se visualice en el **verde pálido** del tema y **no sea clickeable**.
   * Al llegar la hora indicada, el botón cambie automáticamente al **verde activo** y permita navegar a la sala de espera.
4. Registrar la ruta `/appointments/:appointmentId/video-call` dentro del router autenticado de la aplicación.

---

## 8. Criterios de Aceptación

1. **Modularidad:** Ningún archivo supera responsabilidades únicas; la lógica de WebRTC, SignalR, dispositivos media y UI está desacoplada en hooks y componentes pequeños.
2. **Validación horaria en listas de citas:** Tanto en la vista del paciente como en la del psicólogo aparece el botón "Unirse a la llamada"; está en verde pálido y deshabilitado antes de la hora de la cita, y se habilita automáticamente al llegar la hora indicada.
3. **Sala de espera completa:** El usuario ve su cámara encendida en vista previa, puede activar/desactivar micrófono y cámara antes de unirse, y la llamada inicia automáticamente solo cuando ambos participantes están en la sala de espera.
4. **Coherencia visual y limpieza:** La pantalla de llamada usa exclusivamente la paleta cálida/profesional del proyecto y libera cámara, micrófono, WebRTC y SignalR al salir.