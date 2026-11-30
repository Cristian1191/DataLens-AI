# DataLens AI — Agent Guidelines

Generative Business Intelligence · Hierarchical Multi-Agent Systems.

## Session Start Protocol (Mandatory)
Before starting any development session:
1. Read `AGENTS.md`.
2. Read `TASKS.md` (operational memory and source of truth for progress, priorities, dependencies, and blockers).
3. Consult `PROJECT_CONTEXT.md`, `docs/FRONTEND_REDESIGN_SPEC.md`, `docs/UI_ARCHITECTURE.md`, and `docs/DESIGN_SYSTEM.md` for architecture and UI standards.
4. Check `git status` and continue from the highest-priority unblocked task in `TASKS.md`.
5. Update `TASKS.md` statuses (`TODO` → `IN_PROGRESS` → `IMPLEMENTED` → `VERIFIED` / `BLOCKED`) only after real validation.

## Architectural Contract
- **Execution model:** Local-first on Windows via `npm run dev` (Node.js backend on `127.0.0.1:8787` + React/Vite frontend on `http://localhost:5173` with `/api` proxy `changeOrigin: false`). Docker (`Dockerfile`, `compose.yaml`) is preserved as a future option only.
- **AI Providers:** Centralized in `DataLens AI/.env`. Default provider: **Groq** (`DATALENS_API_KEY`, `openai/gpt-oss-20b`). Optional providers: **Gemini** (`GEMINI_API_KEY`), **DeepSeek** (`DEEPSEEK_API_KEY`), and explicit deterministic **`local`** mode for offline testing.
- **HMAS Pipeline:** Browser sends queries to `POST /api/analyze`; backend streams `application/x-ndjson` events with `executionId`. The **Orchestrator** coordinates 6 specialized agents (`Intérprete`, `Ejecución`, `Estadística`, `Auditoría`, `Evaluación`, `Reporte`) and halts on mandatory gate failures.
- **Deterministic Analytics:** LLMs interpret intent, select authorized tools from `server/tools.mjs`, and narrate verified results. Monetary operations use exact integer cents.
- **Two-Layer SaaS UI Architecture:**
  - **Layer A (Primary Analytical Workspace):** `Sidebar` + `Topbar` + `QueryComposer` + `CsvUploadPanel` + `AnalysisHeader` + `ExecutiveSummary` + `KPIGrid` + `ChartSection` + `DataTableSection` + `InsightsPanel` + `RecommendationPanel` + `MethodologyPanel`. Supports full **Dark Mode** and **Light Mode** via semantic CSS tokens (`src/index.css`).
  - **Layer B (Sticky Bottom `RuntimeConsole`):** Collapsible terminal drawer housing internal HMAS execution (`Activity`, `Agent Trace`, `Telemetry`, and `Audit` tabs) so engineering telemetry never overwhelms business results.

## Security & Quality Rules
- Keep all API keys strictly server-side in `DataLens AI/.env`; never print, log, commit, or expose credentials to the browser.
- Treat user queries and uploaded CSVs as untrusted data; validate schemas, sizes, and parameter bounds strictly.
- Never touch independent projects in the parent directory (`../servidor_deepseek/`, `../.env`).
- Never mark a task `VERIFIED` or a test `PASS` without actually running it.

## Validation Commands
```powershell
npx tsc --noEmit
npm test
python -m unittest discover -s statistical_engine -p "test_*.py"
npm run lint
npm run build
```
