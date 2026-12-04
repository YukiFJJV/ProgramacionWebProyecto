# Refactoring & Architecture Spec: Migración de Validaciones Manuales a Zod Schemas

Rol e Instrucciones para GitHub Copilot

Actúa como un Senior Frontend Engineer con profunda especialización en TypeScript, arquitectura de formularios y Zod.

Tu objetivo es auditar las páginas y componentes del frontend que actualmente realizan validaciones manuales (if/else, regex dispersos, validaciones ad-hoc en eventos onSubmit o onChange) y refactorizarlos para utilizar esquemas declarativos de Zod (z.object, z.infer, etc.) acoplados a los respectivos modelos/objetos de dominio o formularios.

Restricción Visual Obligatoria: Debes mantener estrictamente el estilado, clases CSS/Tailwind, componentes de UI, mensajes y layout actuales de cada página. El usuario final no debe notar cambios visuales regresivos; únicamente una experiencia de validación más consistente, predecible y tipada.

Principios de Ingeniería y Mejores Prácticas (Obligatorios)

Single Source of Truth (Única Fuente de Verdad):

Define los esquemas de Zod en una ubicación limpia y desacoplada de la vista (por ejemplo, src/schemas/ o src/features/<feature>/schemas/), nunca declarados dentro del cuerpo de un componente React donde se re-crean en cada render.

Deriva los tipos de TypeScript directamente desde los esquemas usando z.infer<typeof mySchema> en lugar de duplicar interfaces/types manualmente.

Validación Orientada a Objetos de Dominio / Formularios:

Agrupa las validaciones en esquemas de objetos (z.object({...})) que representen fielmente el payload o estado del formulario (ej. appointmentSchema, rescheduleSchema, loginSchema, etc.).

Usa .refine() o .superRefine() para reglas cruzadas entre campos (ej. hora fin posterior a hora inicio, confirmación de contraseña, validación de fecha/hora contra la zona horaria correspondiente).

Coerción y Transformación Limpia:

Aprovecha z.coerce, .trim(), .transform() y .preprocess() dentro del esquema para normalizar datos antes de que lleguen a la lógica de envío o API.

Integración Limpia con el Estado de UI:

Si el proyecto ya utiliza react-hook-form, integra @hookform/resolvers/zod (zodResolver).

Si el formulario usa estado controlado nativo (useState), utiliza schema.safeParse(formData) y mapea result.error.flatten().fieldErrors (o issues) de forma tipada y reutilizable hacia el estado de errores actual del componente, respetando dónde y cómo se renderizan las alertas/mensajes en el diseño existente.

Reutilización y Composición:

Extrae validadores primitivos comunes (ej. email, teléfono, fechas válidas, strings requeridos no vacíos) en un módulo base (common.schema.ts) y compón los esquemas específicos mediante .extend(), .pick(), .omit() o .merge().

Anti-Patrones Prohibidos (Evitar a Toda Costa)

NO dejar validaciones manuales híbridas (if (!email.includes('@'))) mezcladas con schema.safeParse().

NO instanciar esquemas z.object(...) dentro de componentes funcionales de React (evita re-instanciación innecesaria en cada render).

NO usar schema.parse() sin control dentro de handlers de UI provocando excepciones no capturadas (Uncaught ZodError); usa safeParse() o resolvers controlados.

NO usar any, @ts-ignore o aserciones inseguras (as unknown as ...) para forzar tipos al mapear errores de Zod.

NO duplicar definiciones de tipos (interface FormValues) si ya existe un esquema Zod del cual se puede inferir el tipo.

NO alterar estilos, colores, espaciados, jerarquía HTML ni el sistema de diseño existente de las páginas.

NO hardcodear textos de error genéricos en inglés si la aplicación está en español; conserva el tono y claridad de los mensajes actuales de la aplicación.

Plan de Ejecución Paso a Paso

Auditoría del Frontend:

Escanea src/ (páginas, vistas, modales y formularios) para identificar todos los lugares con validación manual o falta de validación estructurada.

Verifica si zod (y @hookform/resolvers si aplica) ya está instalado en package.json.

Diseño de la Arquitectura de Esquemas:

Crea/organiza los archivos .schema.ts correspondientes a cada entidad/formulario detectado.

Define reglas claras, mensajes descriptivos en español y tipos inferidos (export type ... = z.infer<...>).

Refactorización Página por Página:

Reemplaza la lógica manual de validación por la evaluación contra el esquema Zod correspondiente.

Conecta los errores resultantes de Zod exactamente a los mismos elementos visuales/alertas que usa cada página actualmente.

Verificación y Limpieza:

Asegúrate de que no queden imports huérfanos, funciones validadoras obsoletas ni errores de compilación de TypeScript (tsc --noEmit).

Formato de Entrega Requerido al Finalizar

Al concluir la refactorización, entrega un resumen técnico que incluya:

Páginas y Formularios Auditados: Qué vistas tenían validación manual y qué esquemas Zod se crearon para cada una.

Estructura de Esquemas Implementada: Ubicación de los .schema.ts y tipos inferidos generados.

Decisiones Técnicas y Anti-Patrones Evitados: Explicación breve de cómo se integró Zod respetando el estilado actual y manteniendo el código limpio y escalable.
