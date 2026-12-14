# Guía para seguir sin ayuda

## 0. Lo más importante: tus llaves
Guarda el archivo **LLAVES-apps.zip** en tu Google Drive y en una USB. Ahí están las llaves de firma de Repzo, Caja Rápida y Cagómetro.
Sin ellas no podrás actualizar tus apps nunca más. No las compartas ni las subas a GitHub.

## 1. Cómo publicar una versión nueva (las 3 apps funcionan igual)
Cada repositorio tiene dos ramas:
- **pendiente-…** (`pendiente-v16` en Repzo, `pendiente-v1` en las otras): ahí están los cambios listos que todavía no se publican.
- **main**: lo que se sube ahí se compila y se publica solo en "Releases".

Para publicar lo que esté listo, desde el navegador:
1. Abre el repo en GitHub, por ejemplo https://github.com/Leun17/entrenos
2. Toca **Pull requests → New pull request**.
3. En **base** elige `main` y en **compare** elige la rama `pendiente-…`.
4. **Create pull request** → **Merge pull request** → **Confirm merge**.
5. Espera unos 5 minutos. En **Actions** verás la compilación; al terminar aparece la versión nueva en **Releases**.

Antes de la siguiente publicación, edita el archivo `VERSION` (por ejemplo, de 1.6 a 1.7) para que la versión tenga su número nuevo.

## 2. Repzo en Play Store
Nombre del paquete en Play Store: **com.leun.repzo**. Ya está configurado en la compilación.

1. Publica la Beta 1.6 (paso 1). En **Releases** aparecerá **Repzo-PlayStore.aab**: ese es el archivo para la tienda.
2. En Play Console → tu app → **Pruebas → Prueba cerrada**:
   - crea una pista;
   - agrega una lista con **12 correos de Gmail** de probadores;
   - sube **Repzo-PlayStore.aab**;
   - envía a revisión.
3. Los 12 probadores entran al enlace de prueba que te da Play Console, aceptan e instalan la app desde Play Store.
4. Mantenla así **14 días**. Después aparece el botón para pedir acceso a **Producción**.
5. **Ficha de la tienda**: copia los textos de `PLAYSTORE.md` y sube las imágenes de la carpeta `playstore/`.
6. **Contenido de la app**: usa las respuestas de `PLAYSTORE.md`.
   - Política de privacidad: https://github.com/Leun17/entrenos/blob/main/PRIVACIDAD.md (después de publicar la 1.6). Mientras tanto, cambia `main` por `pendiente-v16` en el enlace.
7. **Firma de la app**: acepta "Firma de apps de Google Play". Tu llave sirve como **llave de subida**.

## 3. Firebase: para que funcione "Entrar con Google" con el paquete nuevo
1. Abre https://console.firebase.google.com/project/entrenos-e6ea3/settings/general
2. En **Tus apps** → **Agregar app → Android**.
3. Nombre del paquete: `com.leun.repzo`
4. Agrega estas dos huellas:
   - SHA-1: `23:DC:76:DA:97:28:AB:02:9A:C4:34:28:31:95:F4:5D:7D:0B:5B:A2`
   - SHA-256: `C2:DB:EE:9B:12:3F:D1:DD:32:7A:19:AA:9C:60:0F:C5:E7:AB:86:32:46:6F:2D:D3:4F:2F:FE:4B:B4:63:58:E3`
5. Cuando la app ya esté en Play Store: en Play Console → **Configuración → Integridad de la app → Firma de apps**, copia el **SHA-1 y el SHA-256 de la "llave de firma de apps"** y agrégalos también en Firebase, en la misma app Android. Sin esto, Google no funciona en la versión que se instala desde la tienda.

## 4. Firebase: reglas para los duelos en línea
1. Copia todo el contenido de `firestore.rules`.
2. Firebase → **Firestore Database → Reglas** → pega → **Publicar**.
3. Si ya tienes tu UID de administrador, cambia `ADMIN_UID` por tu UID antes de publicar. Lo encuentras en Authentication → Usuarios.

## 5. Importante al cambiar de paquete
La Repzo de Play Store (`com.leun.repzo`) es una app distinta a la que tienes ahora instalada desde GitHub. Para no perder datos:
1. En la Repzo vieja: Menú → 💾 Respaldo de datos → guarda el archivo.
2. Instala la nueva y carga ese respaldo.
3. Desinstala la vieja.

## 6. Pendientes para cuando vuelvas
- Repzo: respaldo en Google Drive, anuncios cuando esté en Play Store, mejorar el diseño de los monitos de los ejercicios.
- Caja Rápida: existencias, venta a granel, corte de caja.
- Cagómetro: liga en línea, widget, notificaciones de pique.
