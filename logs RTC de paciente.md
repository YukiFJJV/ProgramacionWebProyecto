# Registro de Depuración WebRTC (`VideoCallPage`)

## Resumen del Problema
El registro muestra múltiples fallos en la negociación de candidatos ICE (`errorCode: 701`) al intentar conectar con los servidores STUN de Google, lo que deriva en que tanto `iceConnectionState` como `connectionState` pasen repetidamente al estado **`failed`**. 

*(Nota: El código de error 701 en WebRTC suele indicar un fallo en la consulta al servidor STUN/TURN, generalmente causado por bloqueos de red/firewall en puertos UDP, falta de conectividad o ausencia de un servidor TURN de respaldo para redes con NAT simétrico).*

---

## Registro Completo de Eventos

```text
[RTC] local-media-tracks 
Object { tracks: (2) […] }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: null, protocol: null, sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "complete", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-offer-received 
Object { sdpLength: 5873 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "have-remote-offer", iceConnectionState: "failed", iceGatheringState: "complete", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "complete", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "gathering", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "checking", iceGatheringState: "gathering", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "tcp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "tcp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "tcp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "srflx", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "gathering", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: null, protocol: null, sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "complete", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-offer-received 
Object { sdpLength: 5873 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "have-remote-offer", iceConnectionState: "failed", iceGatheringState: "complete", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "complete", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "gathering", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "checking", iceGatheringState: "gathering", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "tcp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "tcp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "host", protocol: "tcp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] signal-ice-candidate-received 
Object { sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: "srflx", protocol: "udp", sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "gathering", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] ice-candidate-error 
Object { url: "stun:stun1.l.google.com:19302", errorCode: 701, errorText: "" }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] local-ice-candidate 
Object { type: null, protocol: null, sdpMid: "0", sdpMLineIndex: 0 }
VideoCallPage-zpXOX1Vt.js:1:1763

[RTC] peer-state 
Object { signalingState: "stable", iceConnectionState: "failed", iceGatheringState: "complete", connectionState: "failed" }
VideoCallPage-zpXOX1Vt.js:1:1763
```