# DataLens AI — Project Status (v1.0.0)

DataLens AI is a verified local-first **Generative Business Intelligence** platform powered by a **7-stage Hierarchical Multi-Agent System (HMAS)**.

### Verified Capabilities
- Unified local execution via `npm run dev` (Node.js 24 backend on `127.0.0.1:8787` + React 19 / Vite 8 frontend on `http://localhost:5173`).
- Centralized `.env` configuration with **Groq** (`openai/gpt-oss-20b`) as primary provider, optional **Gemini** and **DeepSeek** adapters, and an explicit deterministic **`local`** mode for offline testing.
- Authorized Statistical Tool Registry (`server/tools.mjs`) with 6 deterministic tools (`financial_breakdown`, `descriptive_stats`, `group_comparison`, `time_series_trend`, `correlation_analysis`, `anomaly_detection`), exact integer-cent arithmetic, and zero arbitrary code execution.
- Two-layer SaaS UI (`Layer A` executive workspace + `Layer B` sticky collapsible `RuntimeConsole` with `Activity`, `Agent Trace`, `Telemetry`, and `Audit` tabs) in full **Light + Dark** modes.
- In-memory temporary CSV upload with instant client- and server-side schema validation (`month,product,region,revenue,cost`).
- Automated 1080p H.264 MP4 demo video (`docs/demo/datalens-demo.mp4`), optimized GIF preview (`docs/demo/datalens-demo.gif`), and verified PNG screenshots (`docs/screenshots/`).
- Legacy Firebase/Ollama prototype files pruned from the active codebase (`0` TypeScript errors, `0` Oxlint errors, `16/16` Node tests passing, `2/2` Python tests passing).
