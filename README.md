<div align="center">

<img src="docs/assets/datalens-logo.svg" alt="DataLens AI Logo" width="64" height="64" />

# DataLens AI

### Generative Business Intelligence · Hierarchical Multi-Agent Systems

**From Enterprise Data to Intelligent Decisions.**

An AI-powered Business Intelligence platform that transforms natural-language business questions into **audited statistical analyses**, **exact financial KPIs**, **adaptive visualizations**, and **evidence-backed recommendations** through a coordinated hierarchy of specialized agents.

[![React 19](https://img.shields.io/badge/React_19-09090B?style=flat-square&logo=react&logoColor=61DAFB)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-09090B?style=flat-square&logo=typescript&logoColor=3178C6)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-09090B?style=flat-square&logo=tailwindcss&logoColor=06B6D4)](https://tailwindcss.com/)
[![Node.js 24](https://img.shields.io/badge/Node.js_24-09090B?style=flat-square&logo=nodedotjs&logoColor=5FA04E)](https://nodejs.org/)
[![Python](https://img.shields.io/badge/Python-09090B?style=flat-square&logo=python&logoColor=3776AB)](https://www.python.org/)
[![Groq](https://img.shields.io/badge/Groq_Inference-4F46E5?style=flat-square)](https://groq.com/)
[![Multi-Agent HMAS](https://img.shields.io/badge/Architecture-Hierarchical_Multi--Agent-7C3AED?style=flat-square)](#hierarchical-multi-agent-architecture)

<p>
  <a href="docs/demo/datalens-demo.mp4"><strong>▶ Watch Full HD Demo (1080p MP4)</strong></a> ·
  <a href="#from-question-to-intelligence">Architecture</a> ·
  <a href="#statistical-intelligence">Statistical Engine</a> ·
  <a href="#quick-start">Quick Start</a>
</p>

<img src="docs/screenshots/dashboard-correlation.png" alt="DataLens AI Executive Correlation Dashboard" width="100%" />

</div>

---

## Live Product Demo

Click the animated preview below to open the **Full HD (`1920 × 1080`, `30 fps`, `85s`) demonstration video**:

<div align="center">
  <a href="docs/demo/datalens-demo.mp4">
    <img src="docs/demo/datalens-demo.gif" alt="DataLens AI Live Multi-Agent Demo Preview" width="100%" />
  </a>
</div>

**What this live recording demonstrates (zero mock data, real Groq inference):**
1. Submitting a natural-language statistical inquiry on 2026 commercial operations (*revenue-to-profit correlation, distribution shape, and segment performance*).
2. Real-time orchestration across **7 specialized stages** powered by **Groq (`openai/gpt-oss-20b`)**, surfaced through a collapsible bottom **Runtime Console**.
3. Deterministic computation of **Pearson correlation ($r = 0.9743$, $R^2 = 94.9\%$, $n = 720$)**, quartile distribution metrics, and **cent-exact financial totals (`S/ 478,243.00` net profit)**.
4. Interactive scatter-plot inspection, multi-column table sorting, and mandatory financial/methodological audit verification before publishing the report.

---

## What is DataLens AI?

Traditional BI dashboards are **rigid**: answering a new business question requires manual filter configuration, custom formulas, or a new chart view. Conversely, conventional LLM chatbots are **unreliable for finance**: asking a generative model to sum rows or compute correlations directly leads to arithmetic hallucinations and unverifiable claims.

**DataLens AI** bridges both worlds through **Generative Business Intelligence** and **Hierarchical Multi-Agent Orchestration**:

- **LLMs handle bounded semantic reasoning:** understanding business intent, planning which authorized statistical procedures apply, and synthesizing executive narratives from verified outputs.
- **Deterministic engines handle all math:** data filtering, integer-cent financial aggregations, hypothesis/distribution metrics, correlation coefficients, and outlier detection run in deterministic code.
- **Automated audit gates enforce trust:** no dashboard is ever rendered unless group breakdowns and time series reconcile to the exact cent against raw transaction records.

---

## Key Features

| Capability | Description |
|---|---|
| **Natural Language Analytics** | Ask commercial and statistical questions in plain language (`Ctrl+Enter`) or launch curated analytical scenarios. |
| **Hierarchical Multi-Agent Orchestration** | Central supervisor coordinates 6 specialized agents sequentially with fail-fast error handling and bounded self-correction. |
| **Intelligent Statistical Tool Selection** | Query Interpreter dynamically selects from 6 registered deterministic tools—never generating or executing arbitrary code. |
| **Dynamic Dashboard Generation** | KPIs, chart types (line, bar, scatter, boxplot/distribution), and breakdowns adapt automatically to the analytical plan. |
| **Financial Reconciliation & Audit** | Every monetary calculation runs in exact integer cents and must pass dual-series reconciliation before publication. |
| **Evidence-Based Insights** | Automated findings, actionable segment recommendations, and explicit methodological limitations grounded in real outputs. |
| **Real-Time Agent Observability** | Sticky bottom `RuntimeConsole` (`Ctrl+\``) streams NDJSON events across `Activity`, `Agent Trace`, `Telemetry`, and `Audit` tabs. |
| **Multi-Provider AI Architecture** | **Groq** as high-speed default provider, with optional **Gemini** and **DeepSeek** adapters plus an offline deterministic `local` mode. |
| **Temporary In-Memory CSV Analysis** | Drag-and-drop custom `.csv` datasets with instant client/server schema validation and zero disk persistence. |
| **Interactive Data Exploration** | Theme-aware SVG charts with hover inspection, searchable multi-column sortable tables, and one-click Markdown/CSV export. |
| **SaaS Workspace + Light & Dark Mode** | Collapsible module sidebar, breadcrumb topbar, `Ctrl+K` command palette, and high-contrast semantic Light/Dark themes. |

---

## From Question to Intelligence

```mermaid
flowchart LR
    Q(["Natural Language\nBusiness Query"])
    P["Intelligent Planning\nStructured JSON Contract"]
    O["Multi-Agent\nOrchestration"]
    S["Statistical Execution\nDeterministic Tool Registry"]
    A["Audit & Evaluation\nCent Reconciliation & Bounds"]
    B(["Generative BI\nAdaptive Dashboard"])

    Q --> P --> O --> S --> A --> B
```

---

## Hierarchical Multi-Agent Architecture

DataLens AI separates **executive analytical outcomes (Layer A)** from **internal multi-agent execution telemetry (Layer B)**, coordinated by seven specialized components in `server/pipeline.mjs`:

```mermaid
flowchart TD
    UI["React 19 SaaS Workspace\nLayer A: Executive BI Canvas · Layer B: RuntimeConsole"]
    API["Node.js 24 Streaming API\nPOST /api/analyze (application/x-ndjson)"]
    ORCH["0. Hierarchical Orchestrator\nLifecycle Supervisor · Shared Context · Fail-Fast Gate"]

    subgraph PIPELINE["Specialized Agent Pipeline"]
        A1["1. Query Interpreter (LLM)\nNL → Validated Analytical Plan"]
        A2["2. Execution Agent (Deterministic)\nSource Retrieval · Slicing · Data Quality Profile"]
        A3["3. Statistical Analyst (Deterministic)\nAuthorized Statistical Tool Registry"]
        A4["4. Audit Agent (Deterministic)\nExact Cent Reconciliation · Statistical Bounds"]
        A5["5. Evaluation Agent (Deterministic)\nSegment Coverage · Safe Integers · Rank Order"]
        A6["6. Generative Report Agent (LLM + Schema)\nBounded Focus & Grounded Executive Narrative"]
    end

    UI -- "Query / In-Memory CSV" --> API --> ORCH
    ORCH --> A1 --> A2 --> A3 --> A4 --> A5 --> A6 --> ORCH
    ORCH -- "Real-Time NDJSON Stream" --> UI
```

| Component | Engine Type | Core Responsibility |
|---|---|---|
| **0. Hierarchical Orchestrator** | Deterministic Supervisor | Manages execution state, emits real-time NDJSON telemetry, tracks token/latency budgets, and aborts publication on gate failures. |
| **1. Query Interpreter** | LLM (`JSON Contract`) | Translates natural language into a validated analytical plan (`objective`, `metric`, `group`, `period`, `filters`, and authorized `tools[]`). |
| **2. Execution Agent** | Deterministic | Loads the reproducible 2026 dataset, temporary CSV, or Python data bridge; applies temporal/dimension filters and profiles missing values. |
| **3. Statistical Analyst** | Deterministic | Executes only the authorized statistical tools selected in the plan, enforcing minimum sample-size prerequisites (`minRows`). |
| **4. Audit Agent** | Deterministic | Reconciles grouped and monthly cent totals against raw revenue/cost records and verifies mathematical bounds (e.g., $r \in [-1, 1]$). |
| **5. Evaluation Agent** | Deterministic | Verifies complete category coverage, `Number.isSafeInteger` precision, monotonic ranking order, and conclusion traceability. |
| **6. Generative Report Agent** | LLM + Deterministic Builder | Selects a verified segment focus from anonymized rank/amount pairs (with bounded contract retry) and assembles the adaptive report. |

---

## Statistical Intelligence

All numerical procedures in `server/tools.mjs` (complemented by `statistical_engine/` in Python) execute deterministically with explicit methodological guardrails:

- **Financial KPI & Profitability Analysis (`financial_breakdown`):** Exact integer-cent aggregation of gross revenue, cost, net profit, global net margin (%), per-segment margin (%), average ticket per operation, and share of total.
- **Descriptive Statistics & Distribution Shape (`descriptive_stats`):** Sample size ($n$), arithmetic mean, median ($P_{50}$), sample standard deviation ($s$), variance, quartiles ($Q_1, Q_3$), interquartile range ($\text{IQR}$), and Fisher–Pearson skewness to classify symmetry vs. tail skew.
- **Segment & Group Comparison (`group_comparison`):** Identifies leading and lagging segments, exact cent spread, relative percentage gap, and concentration ratios.
- **Time Series & Momentum Analysis (`time_series_trend`):** Chronological monthly aggregation, Month-over-Month ($\text{MoM}\%$) growth rates, mean period velocity, peak/trough detection, and trend classification.
- **Linear Association (`correlation_analysis`):** Pearson correlation coefficient ($r$) and coefficient of determination ($R^2$) with $n \ge 10$ enforcement and representative scatter sampling.
- **Statistical Outlier Detection (`anomaly_detection`):** Dual-criteria anomaly flagging combining Tukey fences ($1.5 \times \text{IQR}$) and standardized Z-scores ($|z| \ge 2.0$).

---

## Generative Business Intelligence

Rather than rendering a fixed template, DataLens AI composes the workspace around the analytical intent while keeping engineering telemetry accessible on demand:

### Internal Multi-Agent Observability (`RuntimeConsole`)
<img src="docs/screenshots/runtime-console.png" alt="DataLens AI Runtime Console and Reconciled Table" width="100%" />

### Light Mode & In-Memory CSV Validation
<img src="docs/screenshots/workspace-light-csv.png" alt="DataLens AI Light Mode and Temporary CSV Uploader" width="100%" />

---

## AI Infrastructure & Technology Stack

| Domain | Technologies Implemented |
|---|---|
| **Artificial Intelligence** | **Groq** (`openai/gpt-oss-20b` default), optional **Google Gemini** (`gemini-2.0-flash`) and **DeepSeek** (`deepseek-chat`) adapters, deterministic `local` mode, per-role model overrides, strict JSON mode (`temperature: 0`). |
| **Frontend** | **React 19**, **TypeScript** (`strict`), **Vite 8**, **Tailwind CSS**, custom Shadcn-inspired semantic CSS variable design system (Light & Dark), **Lucide Icons**, custom responsive theme-aware **SVG Charts**. |
| **Backend** | **Node.js 24** zero-dependency ESM HTTP server (`node:http`), **NDJSON streaming** (`application/x-ndjson`), sliding-window rate limiting, same-origin & payload-size guards. |
| **Data Science & Analytics** | JavaScript deterministic **Statistical Tool Registry** (`server/tools.mjs`), integer-cent financial engine (`server/analytics.mjs`), **Python 3** external ingestion & validation bridge (`statistical_engine/sales_source.py`). |
| **Software Engineering** | **Spec-Driven Development** (`docs/`), **Node.js native test runner** (`16` unit/API/contract tests), **Python `unittest`**, **Oxlint**, **Playwright + FFmpeg** automated demo pipeline, optional `Dockerfile` & `compose.yaml`. |

---

## Engineering Highlights

- **Generative / Deterministic Boundary:** LLMs never receive raw transaction tables and never perform arithmetic; `Report` receives only anonymized `{ rank, cents, sharePct }` tuples.
- **Zero-Arbitrary-Code Tool Registry:** Models can only reference whitelisted tool identifiers in `AUTHORIZED_TOOL_IDS`; unknown tool names are ignored and under-sampled tools are safely skipped with audit warnings.
- **Integer-Cent Financial Precision:** Every monetary value is stored, summed, and reconciled as safe integers in cents, eliminating IEEE-754 floating-point drift.
- **Mandatory Pre-Publication Audit Gate:** Any cent discrepancy between grouped totals, monthly series, and raw records immediately halts the orchestrator before a report can reach the UI.
- **Two-Layer UX Separation:** Relocating the 7-stage trace, token counters, and audit logs into a sticky bottom `RuntimeConsole` gives executives an uncluttered BI canvas while preserving full engineering observability.
- **Strict Security & Credential Isolation:** API keys live exclusively in server-side `.env` (stripped of inherited shell overrides in `scripts/dev.mjs`), upstream error bodies are sanitized, and temporary CSV uploads stay strictly in memory.

---

## Performance & Validation

All automated checks and live end-to-end runs were verified on the current codebase (see [docs/TEST_REPORT.md](docs/TEST_REPORT.md)):

| Verification Area | Result |
|---|---|
| **Backend, Contract & Statistical Tests** (`npm test`) | **16 / 16 passing** (REST guardrails, rate limits, cent reconciliation, all 6 statistical tools, retry logic, multi-provider adapters) |
| **Python Ingestion Validation** (`unittest`) | **2 / 2 passing** (schema, bounds, and malformed-row rejection) |
| **Static Analysis & Build** (`tsc`, `oxlint`, `vite build`) | **0 TypeScript errors · 0 lint errors** · production bundle built in `< 2s` |
| **Observed Live Groq Benchmark** *(single recorded run)* | **7 / 7 stages completed** in **`2.43s`** · **`2,252` total tokens** (`876` Interpreter + `1,376` Report on `openai/gpt-oss-20b`) · **`100%` cent reconciliation** across `720` operations |

*(Note: Live LLM latency and token counts vary depending on query complexity and provider load.)*

---

## Quick Start

### Prerequisites
- **Node.js 24+** (Python 3.11+ optional, required only for external CSV/Excel/SQL Server file bridge).
- A free **Groq API Key** from [console.groq.com](https://console.groq.com) *(or run offline with `DATALENS_AI_PROVIDER=local`)*.

### Run Locally in 3 Steps

```bash
# 1. Clone the repository and install dependencies
git clone https://github.com/Cristian1191/DataLens-AI.git
cd DataLens-AI
npm install

# 2. Configure your environment file
cp .env.example .env
# Set DATALENS_API_KEY=<your_groq_api_key> inside .env

# 3. Launch both backend (:8787) and frontend (:5173) with a single command
npm run dev
```

Open **`http://localhost:5173`** in your browser.  
For advanced provider settings, offline deterministic mode, and optional Docker usage, see [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) and [docs/AI_PROVIDERS.md](docs/AI_PROVIDERS.md).

---

## Roadmap

Planned evolutions beyond the current `v1.0.0` release (documented as deferred in [TASKS.md](TASKS.md)):

- **Automatic Schema Discovery:** Dynamic column type inference for arbitrary multi-domain tabular uploads.
- **Expanded Statistical Tool Registry:** Ordinary Least Squares (OLS) regression, ANOVA, Mann–Whitney U, and Chi-Square independence tests wired end-to-end.
- **Additional AI Providers:** Native adapters for OpenRouter and Hugging Face Inference endpoints.
- **Enterprise Data Connectors:** Live read-only connectors for PostgreSQL, Supabase, and Microsoft SQL Server.
- **Optional Persistence & Scheduled Runs:** Opt-in workspace history, authentication, and recurring anomaly digests.

---

## About the Project

**DataLens AI** was engineered end-to-end using **Spec-Driven Development** to demonstrate how modern **AI Engineering**, **Hierarchical Multi-Agent Systems**, **Statistical Data Science**, and **Full-Stack Product Design** converge into trustworthy enterprise automation.

Technical specifications and architectural records are available in [`docs/`](docs/):
- [Frontend Redesign Specification](docs/FRONTEND_REDESIGN_SPEC.md) · [UI Architecture](docs/UI_ARCHITECTURE.md) · [Design System](docs/DESIGN_SYSTEM.md)
- [AI Providers](docs/AI_PROVIDERS.md) · [Demo Recording Guide](docs/DEMO.md) · [Validation Report](docs/TEST_REPORT.md) · [Project Context](PROJECT_CONTEXT.md)

<div align="center">
  <br />
  <strong>DataLens AI — From Enterprise Data to Intelligent Decisions.</strong>
</div>
