# Repzo · Informe de auditoría y mejoras (rama pendiente-v16)

Arquitectura revisada: app Capacitor 7 de un solo archivo (`www/index.html`, JavaScript sin framework).
- Los datos del usuario viven en el celular (`localStorage`, clave `entrenos-v2`, limpiados por `limpiarDB()`).
- Firebase (Auth + Firestore por REST) se usa solo para la comunidad: posts, perfiles públicos, `stats` del ranking y retos.
- Catálogos locales: `ejercicios.js` (248 ejercicios), `alimentos.js` (2,317 alimentos) y `recetario.js` (118 recetas).
- No hay tests unitarios, linter ni verificación de tipos en el proyecto. Las pruebas se hicieron con scripts de Playwright sobre la app real (ver "Pruebas").

---

## 001 · Kilos / libras en la serie ✅

**Lo que ya existía:**
- Un sistema de unidades (`LB()`, `UN()`, `aU()`, `dU()`). Todo se guarda en **kg** y solo se convierte para mostrar y escribir.
- Un selector kg/lb, pero **solo en Ajustes**.

**Cambios:**
- **Selector en la caja de peso de cada serie** (botón `kg ⇄` / `lb ⇄`). La unidad elegida se recuerda (misma preferencia `unidad`).
- **Factor exacto** `1 kg = 2.2046226218 lb`. Antes era 2.20462.
- **Sin redondeo acumulado:** al cambiar de unidad se conserva un valor base exacto en kg. Ir y venir 10 veces deja el mismo número.
- **Precisión interna:** se guarda con 0.001 kg (antes 0.01). En pantalla, kg se redondea a 0.25 y lb a 0.1.

**Datos:** sin migración. Los registros viejos ya estaban en kg.

---

## 002 · Descanso automático según el objetivo ✅

**Lo que había:**
- Un solo descanso global (`db.descanso`: 1, 1.5, 2 o 3 min, o apagado).
- No arrancaba solo: había que tocar "Iniciar descanso".
- No existía un objetivo de entrenamiento. Los objetivos de la app (déficit, volumen…) son de **nutrición**.

**Cambios:**
- Objetivo de gym nuevo e independiente (`db.metaEntreno`), con estos valores iniciales configurables:

  | Objetivo | Inicial | Rango |
  |---|---|---|
  | Hipertrofia | 2:30 | 2:00–3:00 |
  | Fuerza | 1:30 | 1:00–1:30, ampliable hasta 5:00 para fuerza máxima |
  | Resistencia muscular | 1:00 | 0:30–1:30 |

  Los valores son los que pediste; no son reglas científicas.
- **Descanso propio por ejercicio** (`db.descansoEj`) con el botón ⚙️ junto a "Iniciar descanso" (📌 cuando ya tiene uno). Cambiar de objetivo **no** los toca.
- **Arranque automático** al guardar cada serie. Se puede apagar en Ajustes. Usa el mismo temporizador de siempre (`iniciarTimer`), así que no se duplica.
- La notificación de pantalla de bloqueo usa el descanso del objetivo.

**Migración segura:** quien tenía un descanso distinto al de fábrica (p. ej. 2:00) lo conserva como su valor de Hipertrofia.

---

## 003 · ⚙️ accesible durante un entrenamiento ✅

**Causa:** la barra morada del entrenamiento (`#barraSes`, fija arriba) tapaba el ⚙️ de Perfil, que también es fijo arriba a la derecha.

**Cambios:**
- **En Hoy y Entrenos:** con un entrenamiento activo aparece ⚙️ junto a la llama 🔥, con una animación suave.
- **En Perfil:** el ⚙️ baja por debajo de la barra (transición de `top`) y regresa al terminar.

**Se comprobó a 320 y 412 px:**
- No se encima con nada.
- Abrir Ajustes no detiene el cronómetro ni cambia las series.
- Al terminar el entrenamiento, el ⚙️ vuelve a su lugar.

Se reutiliza el estado existente (`db.sesion`). No hay un segundo cronómetro.

---

## 004 · Recetas ⚠️ (parcial, por licencias)

**Investigación de fuentes** (por búsqueda web; las páginas legales originales no se pudieron abrir desde el entorno):

| Fuente | ¿Se puede meter al recetario offline? |
|---|---|
| TheMealDB | La llave de prueba "1" es para desarrollo. Una app pública necesita llave de *supporter* (pago). |
| Spoonacular | Solo permite caché de 1 hora y exige borrar todo al dejar de usarla. **No sirve** para un catálogo offline. |
| Edamam | Prohíbe guardar o recopilar recetas salvo planes que lo permitan explícitamente. |
| USDA FoodData Central | Dominio público, pero **solo datos nutricionales**, no recetas. |

**Por qué no se importó nada:**
1. El entorno de trabajo no tiene acceso a esos sitios: la red solo permite registros de paquetes y GitHub.
2. Sin un permiso claro no se deben copiar recetas.

**Recetas:** 0 recopiladas, 0 importadas, 0 descartadas. No se inventó ninguna.

**Lo que sí quedó hecho:**
- **Validación nutricional de las 118 recetas actuales:**
  - Ya se calculaban por ingrediente con la base de alimentos.
  - Revisé que **los 118 × ingredientes existen en la base** (0 faltantes) y que no hay duplicados.
  - Arreglé un riesgo: si un ingrediente faltaba, se descartaba en silencio y las calorías salían más bajas. Ahora la receta muestra "⚠️ Valores estimados".
- **Filtros nuevos en el recetario:** ≤400 kcal, ≥30 g proteína, baja en grasa (≤30 % de kcal) y ≤15 min. Se suman a la búsqueda por nombre/ingrediente, tipo de comida, dieta (tus preferencias), favoritas y los órdenes existentes.
- **Fuente y licencia visibles** en la receta cuando las trae (campo opcional 8 de `recetario.js`).
- **Importador por lotes `tools/importar-recetas.js`:**
  - Revisa nombre, tipos, porciones, tiempo, pasos y que tenga **fuente y licencia** (obligatorias).
  - Exige que cada ingrediente exista en `alimentos.js`; si no, sugiere el más parecido.
  - **Recalcula** kcal y macros por porción y compara con Atwater (4/4/9); marca desviaciones mayores al 15 %.
  - Detecta duplicados.
  - Solo agrega al final, así que los IDs `c0…c117` no cambian.
  - Modo revisión por defecto; `--aplicar` para escribir. Probado sobre una copia: 1 válida, 1 duplicada, 2 descartadas.

**Siguiente paso sugerido:** conseguir la llave de *supporter* de TheMealDB (o recetas propias o con licencia CC) y pasarlas por el importador.

---

## 005 · Auditoría del sistema de puntos 📋 (sin cambios: espera tu aprobación)

### Cómo funciona hoy
- No hay niveles. Hay **ranking mensual** (temporada = mes calendario) y **reto mensual** con insignia 🏅.
- Social (likes 🔥, comentarios, publicaciones) **no da puntos**. Por eso no se puede farmear con interacción social.
- La fórmula está en `puntosMes()` (`index.html`):

  **Puntos del mes = 100·díasEntrenados + 5·series + 15·récords + 20·min(semanasRacha, 52) + 10·min(díasRachaNutrición, 31)**

  | Acción | Puntos | Límite |
  |---|---|---|
  | Día entrenado en el mes | 100 | 1 por fecha |
  | Serie registrada | 5 | **ninguno** |
  | Récord personal | 15 | **ninguno** |
  | Semana de racha de gym (racha total, no solo del mes) | 20 | 52 semanas |
  | Día de racha de nutrición | 10 | 31 |

- **Dónde se calcula:** en el **celular**. `misStats()` sube un JSON de texto a `stats/{uid}`.
- **Qué valida Firestore:** solo que el campo sea texto menor a 4 KB y que sea tu propio documento.
- **Duplicados:** no hay; es un documento por usuario.
- **Protección existente:** las series hechas en menos de 15 s o con saltos de peso grandes quedan "sin verificar" y no cuentan.

### Problemas encontrados
1. **Se puede manipular por completo:** cualquiera con su token puede escribir números arbitrarios en su documento `stats` (y también `pro` y `rt`, la 💎 y la 🏅). Las reglas no pueden validar dentro de un texto JSON.
2. **Series sin tope:** quien registre 150 series al día (con más de 15 s entre una y otra) gana 750 puntos diarios, más que un día real de entreno.
3. **Récords "en escalera":** subir 0.5 kg cada día da récord diario en cada ejercicio, sin límite.
4. **Ventaja del veterano:** la racha de gym cuenta toda la historia (hasta 52 semanas = 1,040 puntos al mes). Un usuario nuevo con el mismo esfuerzo arranca un 20 % abajo.
5. **El ranking lee máximo 1,000 documentos** (`limit:1000`, sin paginar). Con más usuarios, algunos quedarían fuera.

**Ejemplos con la fórmula actual (mes de 30 días):**
- Casual (3 días/sem, 15 series, 4 récords, racha 8 sem, nutrición 10): **2,595**
- Dedicado (5 días/sem, 20 series, 8 récords, racha 52 sem, nutrición 31): **5,870**
- Farmer (30 días, 150 series/día, 30 récords): **≈26,660**, es decir 4.5 veces el dedicado.

### Propuesta de balance
**Puntos por día, con topes:**

**Pd = 100·(entrenó) + 5·min(series del día, 25) + 15·min(récords verificados del día, 3)**

**Mes = Σ Pd + 20·min(semanas de racha, 8) + 10·min(días de racha de nutrición, 31)**

**Resultados con la propuesta:**
- Casual: ≈2,595 (igual que hoy).
- Dedicado: ≈4,990.
- Farmer: ≈8,570, es decir 1.7 veces el dedicado (antes 4.5).
- La ventaja del veterano baja de 1,040 a 160 puntos.

**Niveles (opcional, de por vida), con los mismos puntos diarios como XP:**

**XP para nivel L = 250·L^1.8** (exponencial moderado)

| Nivel | XP | Casual (~2.6k/mes) | Dedicado (~5k/mes) |
|---|---|---|---|
| 5 | 4,530 | 1.8 meses | 0.9 meses |
| 10 | 15,770 | 6 meses | 3 meses |
| 20 | 55,000 | 21 meses | 11 meses |
| 30 | 114,000 | 44 meses | 23 meses |

**Comparación de modelos** (calibrados al mismo nivel 10):
- **Lineal** (1,500·L): el nivel 50 se alcanza en ~15 meses. Pierde valor rápido.
- **Cuadrático** (150·L²): el nivel 50 tarda ~75 meses. Demasiado lento arriba.
- **Exponencial puro** (×1.15 por nivel): se vuelve imposible después del nivel 30.
- **Recomendado:** potencia 1.8 para los niveles, más el ranking mensual (temporadas) que ya existe.

### Seguridad (plan por etapas)
1. **Sin servidor extra:**
   - Guardar los números de `stats` como campos de Firestore en lugar de texto.
   - Validarlos en las reglas: `dm ≤ 31`, `sm ≤ dm·25`, `pr ≤ dm·3`, mes = `request.time`.
   - `pro` y `rt` dejarían de aceptarse desde el cliente.
2. **Con Cloud Functions (plan Blaze):**
   - Calcular los puntos en el servidor desde un registro de transacciones por día con clave idempotente (`uid_fecha`).
   - Historial auditable.
3. **Límite real:** los entrenos solo existen en el celular, así que el servidor no puede comprobar que alguien entrenó de verdad. Las reglas solo pueden poner topes razonables.

### Migración
- No se reinicia ni se borra nada. Al ser mensual, la fórmula nueva aplicaría desde el mes siguiente a la aprobación.
- Los puntos de meses anteriores no se guardan aparte (se recalculan), así que no hay historial que alterar.

**Riesgo:** quienes registran muchas series por día verán menos puntos.

---

## 006 · Búsqueda de ejercicios ✅

**Causas reales** de que "a veces no aparezcan". La búsqueda es local sobre `ejercicios.js`; no hay servidor ni permisos involucrados.
1. **Ocultaba los ejercicios que ya estaban en la rutina** (`!ya.includes`). Por eso a ti no te salía y a tu compañero sí: depende de la rutina de cada quien.
2. **Mostraba solo 8 resultados.** Con "press" los demás nunca aparecían.
3. **Exigía cada palabra exacta.** "sentadillas" no encontraba "Sentadilla"; tampoco funcionaban errores de dedo ni inglés.
4. **Los grupos son anatómicos** ("Pectoral", "Deltoide"…), así que "pecho", "hombro" o "pierna" no encontraban nada.
5. **Versiones distintas de la app** pueden traer catálogos distintos.

**Cambios** (función `buscarEjercicios()`):
- Ignora acentos y mayúsculas.
- Entiende plurales y prefijos.
- Tolera errores de dedo (distancia de edición 1–2).
- Sinónimos de músculos (pecho, espalda, pierna, abs, pantorrilla…) y nombres en inglés (bench, squat, deadlift, pull up, row…).
- Busca también por equipo y músculo.
- Orden por relevancia: el nombre exacto va primero; luego coincidencias en el nombre, luego en el grupo y al final en músculos secundarios.
- Hasta 25 resultados, con aviso si hay más.
- Los que ya están en tu rutina se muestran como **"✓ Ya en tu rutina"** en lugar de ocultarse.
- Sin duplicados.
- Mensaje claro si no hay coincidencias o si el catálogo no cargó. No hay "error de conexión" porque no usa internet.

**Rendimiento:** ~2.5 ms por búsqueda.

**Contenido del catálogo** (no es un error del buscador): solo existe "Dominada asistida en máquina"; no hay dominada libre.

---

## Archivos modificados
- `www/index.html`: todos los cambios de la app.
- `tools/importar-recetas.js` (nuevo): importador de recetas.
- `INFORME-MEJORAS.md` (nuevo): este informe.

## Pruebas ejecutadas (Playwright sobre la app real, todas sin errores de JavaScript)
- **Kg/lb:**
  - 100 kg → 220.5 lb → 100 kg.
  - 100 lb → 45.25 kg → 100 lb.
  - 10 cambios seguidos sin desviarse.
  - Una serie de 135 lb se guarda como 61.235 kg y se muestra como 135 lb.
  - El récord se actualiza solo con el aumento real.
- **Descanso:**
  - Inicial de 2:30.
  - Un descanso por ejercicio se conserva al cambiar a Fuerza.
  - Los límites de rango funcionan.
  - Arranca solo al guardar una serie.
  - Tres arranques seguidos dejan un solo temporizador.
  - Se conserva al pasar por `limpiarDB`.
  - La migración respeta 2:00.
- **⚙️ en entrenamiento:** a 320 y 412 px; abre Ajustes sin alterar la sesión.
- **Búsqueda:** 26 consultas (exactas, parciales, plurales, errores de dedo, sinónimos, inglés, grupos), agregar desde la lista y marca de "ya en tu rutina".
- **Recetas:** filtros por kcal, proteína y tiempo; importador en modo revisión y aplicar sobre una copia.
- **Regresión:**
  - Pruebas de siempre: onboarding, nutrición, ataque (21 casos), bloqueo de modales, overflow visual a 360/412, unión de cuentas Google y Perfil/Hoy/Progreso.
  - Tareas anteriores: rueda, botones del ejercicio a 320 px y botón Editar.
  - Resultado: todo sin errores.
- **No se ejecutó:** build de Android ni pruebas en celular real.

## Pendientes y riesgos
- **Recetas reales:** requieren una fuente con permiso (o pagar la llave de TheMealDB) y acceso de red.
- **Puntos:** no se tocaron. Esperan tu aprobación.
- **Unidades:** la conversión kg/lb afecta lo que se escribe y lo que se ve. El ranking y los retos siguen en kg internamente, como antes.

---

## Actualización · Puntos, niveles, compas y mensajes ✅ (aprobado por el dueño)

### Puntos balanceados (Paso 1)
- **Por día:**
  - 100 por entrenar.
  - 5 por serie, máximo 25 series.
  - 15 por récord, máximo 3.
  - Solo cuentan las series verificadas.
- **Bonos del mes:**
  - Racha de gym: 20 por semana, **máximo 8**.
  - Racha de comida: 10 por día, máximo 31.
- **Versiones anteriores de la app:** se les aplican los mismos topes a lo que suben, así que no pueden sacar más que una versión nueva.
- **Ventaja del veterano:** baja de 1,040 a 160 puntos al mes.

### Niveles de por vida (Paso 2)
- **XP:** la misma fórmula diaria aplicada a **todo el historial**, más 10 por cada día que se cumplió la meta de comida. Al actualizar, cada quien arranca con el nivel que le corresponde.
- **Fórmula:** nivel L requiere 250·L^1.8 XP.
- **Divisiones:**

  | Niveles | División |
  |---|---|
  | 1–9 | 🥉 Bronce |
  | 10–19 | 🥈 Plata |
  | 20–29 | 🥇 Oro |
  | 30+ | 💎 Diamante |

- **Dónde se ve:**
  - Perfil (barra de progreso).
  - Ranking (chip "Nv").
  - Perfil de otros.
  - Filtro de ranking "Mi división".

### Protección (Paso 3)
- `stats/{uid}` ahora lleva el campo `p`, que las reglas validan:
  - Enteros entre 0 y 31 días.
  - Series ≤ días×25 y récords ≤ días×3.
  - Nivel entre 1 y 200.
  - Solo el mes actual (con un día de tolerancia).
  - Sin campos extra.
- El 💎 Pro y la 🏅 del reto ya no se pueden falsificar: el 💎 se dejó de mostrar desde datos del cliente, y la 🏅 se toma de `p.rt`, que también se valida.

### Compas, perfiles y mensajes
- **Perfil público:** se abre tocando a alguien en el ranking o el autor de una publicación. Muestra foto, nivel, puntos del mes, días, racha y sus publicaciones, con opciones para agregar, aceptar, mandar mensaje o bloquear.
- **Compas mutuos:** reutiliza el buzón existente `retos/{uid}/de/{otro}`. Para escribirse, **los dos deben haberse agregado**. Si solo uno agregó, el otro ve "✅ Aceptar como compa".
- **Mensajes:**
  - Colección `chats/{uidA_uidB}` con subcolección `m`, de hasta 500 caracteres.
  - Las reglas exigen que seas miembro y compa mutuo, que el autor coincida con la cuenta, que la hora sea la del servidor, y no permiten editar.
  - Nadie más puede leer la conversación.
  - Se actualiza cada 4 s con el chat abierto y cada 60 s en Social.
- **Botón ✈️:** flotante encima de "Escribir nueva publicación", con un globito de no leídos.
- **Bloquear:** oculta a la persona, borra la amistad del lado de quien bloquea y con eso las reglas impiden que le escriba.

### Pruebas
- **Reglas en el emulador oficial de Firestore: 24/24.**
  - Puntos válidos aceptados. Topes, meses viejos, decimales, campos extra y escribir en documentos ajenos, rechazados.
  - Chats: compas mutuos sí; no mutuos, extraños, suplantación, mensajes vacíos o largos y edición, no.
- **De punta a punta, dos usuarios** con la app real contra el emulador:
  1. Ranking con niveles.
  2. Abrir perfil y agregar.
  3. Intento de escribir sin ser mutuos: rechazado con mensaje claro.
  4. Aceptar y escribirse.
  5. Globito de no leídos y respuesta recibida sola.
  6. Tras bloquear, ya no se puede escribir.
- **Regresión completa:** sin errores.

### ⚠️ Pendiente del dueño
Publicar el `firestore.rules` nuevo (Firebase → Firestore → Reglas → pegar todo → Publicar).
- **Sin las reglas nuevas, mensajes:** no funcionan; dicen que no hay permiso.
- **Sin las reglas nuevas, ranking:** sigue funcionando. La app detecta que se rechazó `p` y sube solo el formato viejo, al que igual se le aplican los topes.
