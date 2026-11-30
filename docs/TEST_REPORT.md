# Reporte de Validación — DataLens AI (2026-11-30)

| Prueba | Comando / Acción | Resultado real observado | Estado |
|---|---|---|---|
| **TypeScript (`tsc`)** | `npx tsc --noEmit` | **0 errores** en todo el repositorio (`TSC_EXIT=0`) | **PASS** |
| **Linter (`oxlint`)** | `npm run lint` | **0 errores** (`86` archivos, `243 ms`) | **PASS** |
| **Build de producción (`vite build`)** | `npm run build` | Compilado en `1.76s` (`dist/assets/index-*.js` 355.32 kB, CSS 36.31 kB) | **PASS** |
| **Pruebas unitarias Node.js** | `npm test` (`server/*.test.mjs`) | **16 pass, 0 fail** (`1245 ms`) | **PASS** |
| **Pruebas Python** | `python -m unittest discover -s statistical_engine -p "test_*.py"` | **2 pass, 0 fail** | **PASS** |
| **Autenticación directa Groq** | `GET https://api.groq.com/openai/v1/models` | **HTTP 200** (`openai/gpt-oss-20b` disponible) | **PASS** |
| **E2E Real Groq (Comparativa, Correlación y CSV Temporal)** | `POST http://localhost:5173/api/analyze` | **HTTP 200**, `7/7` etapas completadas, conciliación exacta en centavos y `auditPassed: true` | **PASS** |
| **Grabación Automatizada MP4 + GIF + Capturas** | `python -u scripts/record-demo.py` (Chrome instalado + FFmpeg) | **MP4:** `1920×1080`, `H.264 (yuv420p)`, `30 fps`, `85.33 s`, `6.35 MB` (`ffmpeg -v error` decode exit `0`). **GIF:** `960×540`, `10 fps`, `21.30 s`, `5.10 MB`. **Capturas:** `dashboard-correlation.png` (`r = 0.9743`, `R² = 94.9%`, `S/ 478,243.00`) y `runtime-console.png` (`2,252` tokens, `2.43 s`, `7/7` agentes) | **PASS** |
