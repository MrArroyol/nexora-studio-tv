# Cómo instalar Nexora Studio TV en tu Xiaomi Mi Box 3 (Android TV 9)

Esta aplicación funciona **100 % independiente en tu Xiaomi Mi Box 3**, sin necesidad de dejar una computadora encendida. Todos tus videos promocionales MP4, flyers, logo, canales y configuración se guardan directamente en la memoria interna del dispositivo (**IndexedDB + LocalStorage**).

---

## Opción 1 (La más rápida · 2 minutos, sin compilar nada)

Publica la app web gratis una sola vez y ábrela en modo pantalla completa Kiosk directo en tu Mi Box 3:

1. En esta carpeta (`nexora-signage-tv`), ya tienes la versión lista para producción en la carpeta **`dist/`** (o genera una nueva con `npm run build`).
2. Arrastra la carpeta **`dist/`** a **[Netlify Drop](https://app.netlify.com/drop)** (o súbela a Cloudflare Pages / Vercel / GitHub Pages). Te dará un enlace permanente tipo `https://tu-pantalla.netlify.app`.
3. En tu **Xiaomi Mi Box 3**:
   - Instala **TV Bro** (gratis en Google Play Store) o **Fully Kiosk Browser** (vía Downloader).
   - Abre tu enlace `https://tu-pantalla.netlify.app` y activa pantalla completa (en *Fully Kiosk* puedes marcar **Iniciar automáticamente al encender la Mi Box**).
   - Si usas el launcher **Nexora TV**, agrega *TV Bro* o *Fully Kiosk* a tu barra de favoritos.

---

## Opción 2 (Generar un APK nativo de Android TV sin instalar Android Studio)

Este proyecto ya trae la configuración de **Capacitor** y un flujo automático de **GitHub Actions** (`.github/workflows/build-android-apk.yml`) con el parche **Android TV Leanback** incluido (`android-tv-patch/patch-android-tv.mjs`).

1. Sube la carpeta `nexora-signage-tv` a un repositorio en tu cuenta de **GitHub**.
2. Entra a la pestaña **Actions** → selecciona **Build Android TV APK (Mi Box 3)** → pulsa **Run workflow**.
3. En ~3 minutos aparecerá el archivo descargable **`nexora-studio-tv-android-tv-apk`** (`app-debug.apk`).
4. Pásalo a tu **Mi Box 3** por memoria USB o mediante **Downloader** e instálalo. Aparecerá como una app nativa más en tu Android TV y en tu launcher Nexora TV.

---

## Cómo conectar tus canales y subir tus videos promocionales

1. Pulsa el botón **Ajustes** (arriba a la derecha) o la tecla **`C`** para abrir **`NEXORA · CENTRO DE CONTROL`**.
2. **Fuentes TV / Apps (México y Streaming):**
   - Incluye un **Pack México verificado** (Las Estrellas, Azteca Uno, Imagen TV, Canal Once, ADN 40, Multimedios Canal 6, N+ Foro TV, Milenio, Claro Sports, ITV Deportes, Conecta TV, Lofi Girl) más **Azteca 7** y **Canal 5** (las señales `http://` de Azteca 7 y Canal 5 funcionan directamente en el **APK nativo** y en red local `http://`).
   - Incluye un **Explorador en vivo de TV México (`iptv-org` · 170+ canales)** dentro de *Ajustes → Fuentes TV*.
   - **Netflix y YouTube con tu cuenta Google:** por protección DRM de Netflix y seguridad de Google en iframes, el dock y *Fuentes TV* incluyen accesos directos para abrir las apps oficiales de **Netflix, YouTube TV, TV Azteca En Vivo, ViX y Pluto TV** en tu Mi Box 3. Para ver tus propios videos de YouTube en pantalla dividida, pega el enlace de tu **Playlist de YouTube** (`youtube.com/playlist?list=...`).
3. **Zona Promocional:**
   - Sube tus videos **`.mp4` / `.webm`** o flyers **`.jpg` / `.png`** desde la memoria interna o USB de tu Mi Box 3.
   - O pega enlaces de Google Drive / web.
   - O crea **Tarjetas Comerciales con Código QR** (para tu menú digital o conexión Wi-Fi automática de clientes).
4. **Consejo para Xiaomi Mi Box 3 (2 GB RAM):**
   - Si reproduces un canal HD y un video promocional al mismo tiempo, comprime tus videos promocionales a **MP4 H.264 en 720p** y activa el **Modo Ligero Mi Box 3** dentro de *Centro de Control → Audio y Pantalla*.
