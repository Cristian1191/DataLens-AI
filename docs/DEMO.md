# DataLens AI — Guía de Demostración Automatizada

## Material Generado y Verificado

| Archivo | Formato / Especificación | Duración | Tamaño | Uso |
|---|---|---|---|---|
| `docs/demo/datalens-demo.mp4` | `1920 × 1080` (16:9), `H.264 (High, yuv420p)`, `30 fps`, `+faststart` | `01:25.33` (`85.3 s`) | `6.35 MB` | Portafolio, LinkedIn y presentación completa |
| `docs/demo/datalens-demo.gif` | `960 × 540` (16:9), `10 fps`, paleta adaptativa (`palettegen`/`paletteuse`) | `00:21.30` (`21.3 s`) | `5.10 MB` | Vista previa embebida en `README.md` de GitHub |
| `docs/screenshots/dashboard-correlation.png` | PNG `1920 × 1080` | — | `125.4 KB` | Captura ejecutiva: KPIs ($r = 0.9743$, $R^2 = 94.9\%$), barras, dispersión y distribución |
| `docs/screenshots/runtime-console.png` | PNG `1920 × 1080` | — | `137.8 KB` | Captura técnica: tabla conciliada + `RuntimeConsole` (`Agent Trace 7/7`, tokens y latencias reales) |

Guion cronometrado por escenas disponible en [docs/demo/demo-script.md](demo/demo-script.md).

---

## Cómo reproducir la grabación desde cero

1. Asegúrate de tener `npm run dev` en ejecución (`http://localhost:5173` + backend `:8787`) con una clave activa de Groq en `.env`.
2. Instala las dependencias ligeras de grabación (reutiliza Google Chrome o Microsoft Edge instalado sin descargar navegadores extra):
   ```powershell
   python -m pip install --no-cache-dir playwright imageio-ffmpeg
   python -m playwright install ffmpeg
   ```
3. Ejecuta el grabador automatizado desde la raíz de `DataLens AI/`:
   ```powershell
   python -u scripts/record-demo.py
   ```
4. El script verifica que el backend activo sea `groq`, ejecuta en tiempo real las 7 escenas con desplazamiento suave y cursor visual, captura los dos PNG y transcodifica automáticamente el MP4 Full HD y el GIF optimizado.
