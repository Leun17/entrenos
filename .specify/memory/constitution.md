# Constitución de Repzo

Reglas que toda función nueva debe cumplir. Todo lo que ve el usuario va en español sencillo.

## Principios

### I. Nada se publica sin permiso
Los cambios van primero a una rama `pendiente-*`, que genera una versión de prueba. Subir `main` (crea la versión en GitHub) o actualizar la web requiere un sí explícito del dueño.

### II. Los datos del usuario no se pierden
No se borran ni se cambian historial, puntos o rachas sin aprobación. Todo campo nuevo de `db` debe pasar por `limpiarDB()`, funcionar con respaldos viejos y con la sincronización. Los cambios de datos se explican antes de aplicarse.

### III. Nada inventado
No se inventan datos nutricionales, estudios, cifras ni testimonios. Si un dato no se sabe, se dice. Las calorías son estimaciones y la app no da consejo médico.

### IV. Secretos fuera del código
Ninguna clave, token, contraseña ni correo personal va en el código, el repositorio o los registros. Solo pueden ir los identificadores hechos para ser públicos.

### V. Probado antes de entregarse
Cada función nueva lleva su prueba. Antes de generar una versión de prueba deben pasar todas, incluidas pantallas de 340 px y el tema Claro. Se dice con claridad qué no se probó en un celular real.

### VI. Diseño propio
- Morado como color principal; la barra inferior conserva sus cinco botones, iconos y tamaño.
- Sin difuminados, resplandores ni adornos. Iconos de línea en lugar de emojis.
- Dibujos propios o con licencia; no se copia la interfaz de otra app.
- Texto legible (contraste de 4.5 a 1) y zonas para tocar de al menos 42 px.
- Las animaciones son cortas y respetan "reducir movimiento".

### VII. Simple primero
Se reutiliza lo que existe y no se quitan funciones que nadie pidió quitar. Si algo se puede hacer con menos pantallas, pasos o palabras, se hace así.

## Límites técnicos

- App Capacitor para Android 7 o superior y versión web, con la mayor parte en `www/index.html` y datos en el celular (`localStorage`).
- Debe servir sin internet, salvo el Coach, lo social y el respaldo en la nube.
- La inteligencia artificial es Google Gemini.
- Requieren aprobación previa: cambiar de proveedor de inteligencia artificial, tocar pagos o suscripciones, migrar datos y cambiar la paleta.

## Forma de trabajo

1. **Especificar** qué se quiere y para quién, sin hablar de código.
2. **Aclarar** solo lo que de verdad cambia el resultado.
3. **Planear** y dividir en tareas pequeñas. El dueño aprueba antes de programar.
4. **Construir** por fases, con un commit por fase y pruebas en cada una.
5. **Entregar** una versión de prueba con capturas.

Los arreglos pequeños y los errores no necesitan todo el proceso: se corrigen y se prueban directamente.

## Gobierno

Esta constitución manda sobre las plantillas y los planes. Las decisiones nuevas del dueño tienen prioridad y se agregan aquí.

**Versión**: 1.0.0 | **Ratificada**: 2026-12-27 | **Última modificación**: 2026-12-27
