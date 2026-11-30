# DataLens AI — Frontend Redesign Specification

## 1. Current Frontend Diagnosis

### Active Views & Components Inspected
- **`src/App.tsx` → `src/components/report/SalesWorkspace.tsx`:** Single monolithic workspace (~455 lines) combining sidebar, header, query form, step tracker, telemetry pills, KPI cards, charts, table, insights, audit checks, and limitations in one vertical stack.
- **`src/components/layout/AppShell.tsx`:** Basic 3-column flex container hardcoded to `#191919` dark colors, without topbar, mobile drawer, or light-mode support.
- **`src/components/report/AgentStepTracker.tsx`:** Inline collapsible card placed **above** the analytical results, pushing executive summary and KPIs below the fold.
- **`src/components/report/DynamicCharts.tsx`:** Basic SVG line, bar, scatter, and distribution cards with hardcoded dark hex colors (`#282828`, `#222222`, `#14B8A6`) and minimal axis/gridline context.
- **Legacy components inspected (`QueryBox.tsx`, `LeftSidebar.tsx`, `RightAgentPanel.tsx`, `ReportBlocks.tsx`, `ReportCanvas.tsx`):** Useful UX ideas (collapsible sidebar width transition, keyboard submit, table search, Markdown/TSV export), but coupled to legacy mock schemas or chat-style layouts.

### Current UX & Visual Hierarchy Problems
1. **Internal telemetry dominates the primary canvas:** The 7-step HMAS tracker, token badges, tool IDs, and audit checks sit directly inside the main reading flow instead of an engineering/runtime console.
2. **Hardcoded dark-only hex palette (`#191919` / `#282828` / `#14B8A6`):** No semantic design tokens, no light mode, and poor contrast adaptability in charts.
3. **Lack of SaaS shell chrome:** No topbar, no breadcrumbs, no collapsible module navigation, no global command/search (`Ctrl+K`), and hidden sidebar on `< lg` viewports without a mobile drawer.
4. **Basic data exploration:** The breakdown table only supports ascending/descending toggle—no search filter, column sorting, column visibility control, or CSV export.
5. **Minimal CSV uploader:** Simple hidden `<input type="file">` with filename chip—no client-side row/column preview, period summary, or schema validation feedback before running an analysis.
6. **Abrupt loading transition:** No structured skeleton state for KPIs, charts, and tables while the NDJSON stream is in flight.

---

## 2. Backend Data Contracts Consumed (Unchanged)

The redesign consumes the exact existing Node.js API contracts without backend modifications:

1. **`GET /api/config`**
   - Returns `{ provider, defaultModel, availableProviders, configured, source, tools: [{ id, name, description, minRows, limitations }] }`.
2. **`POST /api/analyze`** (`Content-Type: application/json`, body `{ query: string, csvText?: string }`)
   - Streams `application/x-ndjson` events tagged with `executionId`:
     - `step`: `{ type: 'step', id, label, status: 'in_progress'|'completed'|'failed', detail, durationMs?, provider?, model?, tokens?, retries?, executionId }`
     - `result`: `{ type: 'result', source, groups, monthly, total, count, recommendation, plan, report: { title, objective, executiveSummary, kpiCards, charts, table, insights, recommendation, limitations, auditSummary, telemetry }, toolResults, telemetry, executionId }`
     - `error`: `{ type: 'error', message, executionId }`

---

## 3. Feature Mapping: Old vs. Redesigned Architecture

| Capability | Previous Location | New Location & Enhancement |
|---|---|---|
| Navigation & context | Static `<aside>` only on `lg+` | Collapsible `Sidebar` (desktop + mobile sheet) + compact `Topbar` with breadcrumbs & `Ctrl+K` command search |
| Natural-language query | Basic `<textarea>` + button | `QueryComposer`: wide SaaS prompt surface, `Ctrl+Enter` shortcut, curated analytical templates, dataset badge, loading state |
| Temporary CSV upload | Small sidebar button | `CsvUploadPanel`: drag/click uploader, client-side header/row parser, record count, detected columns, period span, replace/clear |
| Agent steps, logs, tokens, tools, audit | Inline above KPIs | Sticky bottom `RuntimeConsole` drawer (collapsible compact status bar + 4 tabs: `Activity`, `Agent Trace`, `Telemetry`, `Audit`) |
| Executive summary & KPIs | Basic 4-card grid | `AnalysisHeader` + `ExecutiveSummary` + `KPIGrid` with honest computed comparisons/sub-metrics, tooltips, and tabular numerals |
| Visualizations | Simple SVG without axes/legend | `ChartSection`: responsive theme-aware SVG line, bar, scatter, and distribution charts with gridlines, hover tooltips, legends, and highlighted anomalies |
| Breakdown table | Basic 5-column table | `DataTableSection`: search, multi-column sort, configurable columns, PEN formatting, contribution bars, footer totals, CSV export |
| Insights, recommendation, limitations | 3 stacked dark boxes | `InsightsPanel` + `RecommendationPanel` (linked to Audit console tab) + `MethodologyPanel` |
| Theme | Dark hardcoded only | Full semantic Light + Dark mode (`class` strategy + CSS variables, persisted in `localStorage`) |

---

## 4. Incremental Implementation Plan

1. **Step 1 — Design Tokens & Theme Foundation:** Semantic CSS variables in `src/index.css`, Tailwind token mapping in `tailwind.config.js`, `cn()` helper, and `useTheme` hook (light/dark).
2. **Step 2 — Bottom Internal Process Console:** Build `RuntimeConsole`, `AgentTracePanel`, and `TelemetryChips` as a sticky, collapsible terminal drawer at the bottom of the workspace.
3. **Step 3 — SaaS App Shell:** Refactor `AppShell` with collapsible `Sidebar`, compact `Topbar`, breadcrumbs, global search modal (`Ctrl+K`), and dataset/tools drawers.
4. **Step 4 — Core Analytical Workspace Components:** Build `AnalysisHeader`, `QueryComposer`, `ExecutiveSummary`, `KPIGrid`, `ChartSection`, `DataTableSection`, `InsightsPanel`, `RecommendationPanel`, and `MethodologyPanel`.
5. **Step 5 — CSV Experience & UI States:** Implement `CsvUploadPanel` (with instant in-memory summary) and `EmptyState`, `LoadingState` (skeletons), and `ErrorState` (with retry).
6. **Step 6 — End-to-End Validation & Visual Polish:** Verify `npm test`, `npm run build`, `npm run lint`, live Groq execution, light/dark contrast, responsive layouts, and capture visual evidence.

---

## 5. Acceptance Criteria

- [ ] Internal HMAS process, telemetry, tokens, tools, and audit checks live inside the collapsible sticky bottom `RuntimeConsole` and no longer clutter the primary BI canvas.
- [ ] Primary workspace follows the analytical hierarchy: Context Header → Query Composer → Executive Summary → Dynamic KPIs → Charts → Data Table → Insights & Recommendation → Methodological Limitations.
- [ ] Both **Dark Mode** and **Light Mode** render with high contrast, crisp 1px borders, tabular numbers, and legible charts.
- [ ] Zero fake/mock numbers; all trends, KPIs, anomalies, and insights come strictly from real backend execution.
- [ ] Temporary CSV upload validates schema in-memory and displays row count, columns, and replace/remove controls.
- [ ] All backend unit tests, frontend production build, linter, and live Groq API execution pass without regressions.
