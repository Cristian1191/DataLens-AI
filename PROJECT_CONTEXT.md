# DataLens AI — Project Context & Technical Dossier

> **Purpose of this document:** Self-contained technical context for DataLens AI derived strictly from the active `v1.0.0` repository codebase. Contains zero secrets, API keys, local paths, or fabricated benchmarks.

---

### 01. Executive Summary

**DataLens AI** is a **Generative Business Intelligence (GenBI)** platform built around a **Hierarchical Multi-Agent System (HMAS)**. Instead of acting as a conversational chatbot, it coordinates specialized agents under a central supervisor (`Orquestador`) to:

1. Translate a natural-language business question into a strictly validated JSON analytical plan (`metric`, `group`, `period`, `filters`, `tools[]`, `objective`).
2. Retrieve records from a deterministic source (seeded 2026 commercial dataset of 720 operations, temporary in-memory CSV upload, or optional Python CSV/Excel/SQL Server bridge).
3. Execute authorized deterministic statistical procedures (`financial_breakdown`, `descriptive_stats`, `group_comparison`, `time_series_trend`, `correlation_analysis`, `anomaly_detection`) and exact integer-cent aggregations.
4. Enforce mandatory financial reconciliation against raw revenue/cost records and statistical bound/sample-size checks before publication.
5. Render an adaptive executive dashboard (Layer A) alongside a collapsible bottom **Runtime Console** (Layer B) streaming real-time NDJSON multi-agent telemetry.

---

### 02. Current Project Status (`v1.0.0`)

- **MVP Completion:** **100% (`29 / 29` tasks verified in `TASKS.md`)**.
- **Legacy Cleanup Completed:** Unused Firebase Web SDK/Functions, Ollama frontend adapters, legacy DeepSeek gateway folders, and unused prototype components were removed so the repository reflects only active, verified architecture.
- **Verified Automated Checks:**
  - `npx tsc --noEmit`: **0 errors**
  - `npm run lint` (`oxlint`): **0 errors, 0 warnings**
  - `npm test` (`node --test server/*.test.mjs`): **16 / 16 passing**
  - `python -m unittest discover -s statistical_engine -p "test_*.py"`: **2 / 2 passing**
  - `npm run build` (`vite build`): **PASS (`< 2s`)**

---

### 03. Repository Structure

```text
DataLens-AI/
├── package.json                     # Scripts (dev, start, build, lint, test) & frontend dependencies
├── vite.config.js                   # Vite 8 config; proxies /api -> http://127.0.0.1:8787 (changeOrigin: false)
├── tsconfig.json                    # Strict TypeScript config
├── tailwind.config.js               # Semantic CSS variable theme mapping (Light & Dark)
├── Dockerfile & compose.yaml        # Optional local multi-stage Node 24 Alpine containerization
├── .env.example                     # Safe template for Groq / Gemini / DeepSeek / local variables
├── AGENTS.md                        # Architectural contract & engineering rules
├── TASKS.md                         # Master task tracker (29/29 MVP tasks verified)
├── README.md                        # Portfolio documentation
│
├── server/                          # Zero-dependency Node.js 24 ESM backend & HMAS
│   ├── main.mjs                     # HTTP server (:8787), /api/health, /api/tools, /api/analyze (NDJSON)
│   ├── pipeline.mjs                 # 7-stage Hierarchical Multi-Agent Orchestrator
│   ├── provider.mjs                 # Multi-provider LLM router (groq | gemini | deepseek | local)
│   ├── local.mjs                    # Deterministic offline grammar & fallback mode
│   ├── tools.mjs                    # 6 authorized deterministic statistical tools
│   ├── report.mjs                   # Adaptive executive report, KPI, chart & insight synthesizer
│   ├── analytics.mjs                # Reproducible 2026 commercial dataset (720 rows) + cent math
│   ├── source.mjs                   # Source router (demo | inline CSV | Python file/DB bridge)
│   └── *.test.mjs                   # 16 unit, contract, statistical, and HTTP API tests
│
├── src/                             # React 19 + TypeScript SaaS Frontend
│   ├── index.css                    # Light & Dark semantic design tokens
│   ├── types/                       # Shared analytical & agent telemetry contracts
│   ├── lib/                         # Theme hook (useTheme) & formatting helpers
│   └── components/
│       ├── layout/                  # AppShell, Sidebar, Topbar, CommandSearchModal (Ctrl+K)
│       ├── workspace/               # Layer A: QueryComposer, CsvUploadPanel, KPIGrid, ChartSection,
│       │                            # DataTableSection, InsightsPanel, RecommendationPanel, MethodologyPanel
│       ├── console/                 # Layer B: RuntimeConsole, AgentTracePanel, TelemetryChips
│       └── report/                  # SalesWorkspace coordinator & custom responsive SVG DynamicCharts
│
├── statistical_engine/              # Python external ingestion & scientific library
│   ├── sales_source.py              # Validated reader for CSV, Excel (.xlsx), and read-only SQL Server
│   ├── test_sales_source.py         # Python unittest suite (2/2 passing)
│   └── methods/                     # Reference SciPy/NumPy statistical modules
│
├── scripts/
│   ├── dev.mjs                      # Unified single-command launcher (.env isolation + Vite + Node API)
│   └── record-demo.py               # Automated Playwright + FFmpeg 1080p demo & screenshot recorder
│
└── docs/                            # Specifications, test report, screenshots & 1080p demo video
    ├── FRONTEND_REDESIGN_SPEC.md, UI_ARCHITECTURE.md, DESIGN_SYSTEM.md
    ├── AI_PROVIDERS.md, DEMO.md, DEPLOYMENT.md, PROJECT_STATUS.md, TEST_REPORT.md
    ├── assets/datalens-logo.svg
    ├── demo/ (datalens-demo.mp4, datalens-demo.gif, demo-script.md)
    └── screenshots/ (dashboard-correlation.png, runtime-console.png, workspace-light-csv.png)
```

---

### 04. Hierarchical Multi-Agent Pipeline (`server/pipeline.mjs`)

1. **0. Orquestador (Supervisor):** Manages shared execution context, streams NDJSON step telemetry (`durationMs`, `model`, `tokens`, `retries`), and aborts publication on any downstream validation or reconciliation error.
2. **1. Intérprete (`LLM — JSON Contract`):** Maps natural language to a closed schema (`metric`, `group`, `period`, `filters`, `tools[]`, `objective`) or requests clarification when out of scope.
3. **2. Ejecución (`Deterministic`):** Loads and slices records from `demo`, in-memory CSV, or `sales_source.py`, and computes a data-quality profile.
4. **3. Estadística (`Deterministic`):** Runs whitelisted tools from `AUTHORIZED_TOOL_IDS` (`server/tools.mjs`), enforcing minimum sample sizes (`minRows`).
5. **4. Auditoría (`Deterministic`):** Verifies cent-exact equality between grouped breakdowns, monthly series, and raw transaction revenue/cost sums, plus statistical bounds ($r \in [-1, 1]$).
6. **5. Evaluación (`Deterministic`):** Verifies full category coverage, `Number.isSafeInteger` monetary precision, and monotonic ranking order.
7. **6. Reporte (`LLM + Deterministic Builder`):** Selects a verified analytical focus from anonymized `{ rank, cents, sharePct }` tuples (with 1 automatic contract retry) and constructs dynamic KPIs, chart configurations, findings, recommendations, and methodological notes (`server/report.mjs`).

---

### 05. Environment & Execution Summary

- **Primary Local Workflow:** Copy `.env.example` to `.env`, set `DATALENS_API_KEY` (Groq), and run `npm run dev` (`http://localhost:5173` frontend + `http://127.0.0.1:8787` API).
- **Offline Deterministic Mode:** Set `DATALENS_AI_PROVIDER=local` to run end-to-end without external API calls.
- **Optional Container Execution:** `docker compose up --build -d` runs the production build locally on `http://127.0.0.1:8787`.
