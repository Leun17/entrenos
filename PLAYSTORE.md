# Repzo: qué poner en Google Play Console

Versión 3.2. Copia cada parte en su pantalla.

## 1. Ficha principal
**Nombre (30):** Repzo: Gym, Calorías y Rutinas

**Descripción breve (80):** Registra tu entreno y tu comida, sigue tu progreso y compite con tus amigos.

**Descripción completa:**

Repzo junta tu gimnasio y tu comida en una sola app, en español y con comida mexicana.

ENTRENAMIENTO
- Rutinas listas o hechas por ti, con más de 270 ejercicios
- Registra series, peso y repeticiones, y ve lo que hiciste la última vez
- Descanso con alarma y aviso en la pantalla de bloqueo
- Mapa muscular: qué músculo ya descansó y qué te conviene entrenar
- Si tienes poco tiempo o te falta equipo, la rutina se ajusta
- Récords, gráficas y comparación con hace un mes

COMIDA
- Más de 4,600 alimentos y platillos para buscar
- Más de 110 recetas con calorías y macros, y búsqueda por lo que tienes en casa
- Escanea el código de barras o la tabla nutrimental
- Toma una foto del plato para estimarlo con inteligencia artificial
- Metas de calorías, proteína y agua según tu objetivo

COACH CON INTELIGENCIA ARTIFICIAL
- Pregúntale qué comer, cómo vas o pídele una rutina
- Puede equivocarse. Si una respuesta está mal, puedes reportarla

COMUNIDAD
- Comparte avances, compite en retos y duelos, y crea grupos
- Puedes reportar y bloquear

TUS DATOS
- Puedes usar Repzo sin cuenta: tus registros se quedan en tu celular
- Con cuenta, se respaldan en la nube y puedes borrarlos cuando quieras

Repzo no es un dispositivo médico. No diagnostica, trata ni previene enfermedades. Las calorías y recomendaciones son estimaciones: consulta a un profesional de la salud antes de empezar un plan de ejercicio o alimentación.

**Categoría:** Salud y bienestar
**Correo de contacto:** el que quieras que sea público. Ahí llegarán las peticiones de borrar cuentas.

**Imágenes** (carpeta `playstore/`): `icono-512.png`, `destacada-1024x500.png`, `captura1.png` a `captura8.png` en ese orden.

## 2. Enlaces
- Política de privacidad: https://leun17.github.io/entrenos/privacidad.html
- Eliminar cuenta: https://leun17.github.io/entrenos/eliminar-cuenta.html

Funcionan cuando actives GitHub Pages: repositorio `entrenos` › Settings › Pages › Branch `gh-pages` › `/ (root)` › Save.

## 3. Contenido de la app
**Anuncios:** No contiene anuncios. (Cambiar a Sí el día que se activen.)

**Acceso a la app:** Todas las funciones están disponibles sin acceso especial, excepto Comunidad. Crea una cuenta de prueba con correo y contraseña y escríbela ahí, en Play Console. No la pongas en el repositorio.

**Público objetivo:** 18 años o más.

**Clasificación de contenido:** categoría "Todas las demás"; violencia, sexo, lenguaje, drogas y apuestas: No; los usuarios interactúan y comparten contenido: Sí; se puede reportar y bloquear: Sí; comparte ubicación: No; compras digitales: No por ahora.

**Funciones financieras:** ninguna. **App gubernamental:** No. **Noticias:** No. **ID de publicidad:** No lo usa.

## 4. Apps de salud
Marca:
- Actividad y ejercicio
- Nutrición y control de peso

No marques nada de la parte médica. No usa Health Connect.

**Permiso de actividad física (ACTIVITY_RECOGNITION), si pide explicarlo:**
La app cuenta los pasos del usuario para mostrarlos en su registro de cardio. Es opcional: el permiso solo se pide cuando el usuario toca "Activar pasos". Los pasos no se usan para publicidad.

**Alarmas exactas (SCHEDULE_EXACT_ALARM), si pide explicarlo:**
El usuario programa el temporizador de descanso entre series y sus recordatorios. La alarma debe sonar en el segundo elegido aunque la pantalla esté bloqueada.

## 5. Seguridad de los datos
- ¿Recopila o comparte datos? **Sí**
- ¿Cifrados en tránsito? **Sí**
- ¿Permite crear cuenta? **Sí:** usuario y contraseña, y OAuth (Google)
- Enlace para borrar la cuenta: el de arriba
- ¿Se pueden borrar algunos datos sin borrar la cuenta? **Sí** (el respaldo, las publicaciones y los mensajes)

| Categoría en Play | Dato | Recopilado | Compartido | Opcional | Para qué |
|---|---|---|---|---|---|
| Información personal | Nombre | Sí | No | Sí | Funciones de la app, administrar cuenta |
| Información personal | Correo electrónico | Sí | No | Sí | Administrar cuenta |
| Información personal | IDs de usuario | Sí | No | Sí | Administrar cuenta, funciones |
| Información personal | Otra información (edad, sexo) | Sí | Sí* | Sí | Personalización |
| Salud y bienestar | Información de salud (peso, medidas, comidas, alergias, condiciones) | Sí | Sí* | Sí | Funciones, personalización |
| Salud y bienestar | Información de actividad física (entrenos, pasos) | Sí | Sí* | Sí | Funciones, personalización |
| Mensajes | Otros mensajes en la app | Sí | No | Sí | Funciones |
| Fotos y videos | Fotos | Sí | Sí* | Sí | Funciones |
| Actividad en la app | Historial de búsqueda en la app (alimentos no encontrados) | Sí | No | Sí | Funciones |
| Actividad en la app | Otro contenido generado por usuarios | Sí | Sí* | Sí | Funciones |
| Información y rendimiento | Diagnósticos (ML Kit) | Sí | No | No | Estadísticas |
| IDs de dispositivo u otros | ID de instalación (Firebase, ML Kit) | Sí | No | No | Estadísticas, prevención de fraude |

\* Compartido: el Coach y la foto del plato pueden ir a Pollinations.ai cuando Gemini no responde. Google actúa como proveedor nuestro y no cuenta como compartir. Los pasos no se mandan al Coach.

## 6. Prueba cerrada
1. Sube `Repzo-PlayStore.aab` a Prueba cerrada.
2. Junta al menos 12 probadores (mejor 15) que acepten el enlace e instalen la app.
3. Deben seguir inscritos 14 días seguidos.
4. Solicita acceso a producción.

La versión de Play no se actualiza por GitHub: solo llega por la tienda. El APK de GitHub sí avisa cuando hay versión nueva.
