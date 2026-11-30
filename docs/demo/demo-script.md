# DataLens AI — Guion Oficial de Demostración (Portafolio & GitHub)

- **Resolución:** `1920 × 1080` (16:9 Full HD) · `30 fps` · `H.264 (yuv420p)` · Sin audio
- **Duración objetivo:** `~80–85 segundos` (MP4 completo) + `~18–22 segundos` (GIF optimizado para `README.md`)
- **Entorno real:** `http://localhost:5173` → Backend Node.js (`:8787`) → **Groq (`openai/gpt-oss-20b`)** + Dataset sintético 2026 (`720` operaciones)

---

## Secuencia Visual Cronometrada

| Tramo | Escena | Acción en pantalla | Propósito demostrativo |
|---|---|---|---|
| **00:00 – 00:06** | **01. Presentación de DataLens AI** | Apertura en Dark Mode SaaS premium, barra lateral visible, `Topbar` con proveedor `GROQ` y `RuntimeConsole` colapsada. | Mostrar limpieza arquitectónica y jerarquía ejecutiva. |
| **00:06 – 00:16** | **02. Consulta en Lenguaje Natural** | Escritura progresiva de la consulta de correlación ingresos-utilidad 2026 en `Consulta empresarial` y clic en **Analizar**. | Demostrar interacción natural orientada a preguntas de negocio complejas. |
| **00:16 – 00:27** | **03. Ejecución Multiagente** | Respuesta real de Groq; expansión breve de `RuntimeConsole` mostrando `Agent Trace` (7/7 agentes) y `Telemetry` (modelo, tokens, herramientas) antes de colapsar. | Evidenciar que detrás hay un sistema jerárquico multiagente real, no datos predefinidos. |
| **00:27 – 00:42** | **04. Generative BI & KPIs** | Foco en `AnalysisHeader`, `ExecutiveSummary` e indicadores dinámicos: Utilidad total, Margen neto, Líder y **Correlación Pearson ($r$ y $R^2$)**. | Destacar exactitud estadística y síntesis ejecutiva. |
| **00:42 – 01:08** | **05. Exploración Estadística e Insights** | Scroll suave hacia gráficos, inspección interactiva de puntos en el **gráfico de dispersión**, ordenamiento de la tabla conciliada y lectura de insights, recomendación y limitaciones. | Demostrar interactividad real sobre visualizaciones y tablas auditadas. |
| **01:08 – 01:19** | **06. Auditoría y Observabilidad** | Clic en *Ver en consola* para abrir la pestaña `Audit` (conciliación en centavos y rango Pearson `[-1, 1]`), repaso de `Agent Trace` y `Telemetry`. | Probar trazabilidad contable y metodológica de extremo a extremo. |
| **01:19 – 01:25** | **07. Cierre** | Colapso de `RuntimeConsole`, retorno suave a la cabecera del reporte y pausa final sobre el dashboard completo. | Cierre limpio de nivel comercial para portafolio y GitHub. |
