# DataLens AI — UI Component Architecture

## 1. Structural Layout (Two-Layer Workspace)

```mermaid
flowchart TD
    App["App.tsx → SalesWorkspace.tsx"]
    Shell["AppShell"]
    Side["Sidebar (Collapsible + Mobile Drawer)"]
    Top["Topbar (Breadcrumbs, Global Search Ctrl+K, Dataset/Provider Badges, Export, Theme)"]
    Main["Scrollable Analytical Canvas (Layer A)"]
    Console["Sticky Bottom RuntimeConsole (Layer B)"]

    App --> Shell
    Shell --> Side
    Shell --> Top
    Shell --> Main
    Shell --> Console

    subgraph LAYER_A["Layer A — Primary BI Canvas"]
        AH["AnalysisHeader"]
        QC["QueryComposer"]
        CSV["CsvUploadPanel (Collapsible)"]
        STATES["EmptyState | LoadingState | ErrorState"]
        ES["ExecutiveSummary"]
        KPI["KPIGrid"]
        CH["ChartSection (Line / Bar / Scatter / Distribution + Anomalies)"]
        DT["DataTableSection (Search, Sort, Columns, CSV Export)"]
        INS["InsightsPanel + RecommendationPanel"]
        METH["MethodologyPanel"]
    end

    subgraph LAYER_B["Layer B — Internal Process Console"]
        TAB1["Tab 1: Activity (Monospace Event Log)"]
        TAB2["Tab 2: Agent Trace (AgentTracePanel — 7 HMAS Stages)"]
        TAB3["Tab 3: Telemetry (TelemetryChips — Provider, Model, Tokens, Tools)"]
        TAB4["Tab 4: Audit (Reconciliation & Validation Gates)"]
    end

    Main --> LAYER_A
    Console --> LAYER_B
```

---

## 2. Component Directory & Responsibilities

```text
src/
├── lib/
│   ├── utils.ts                        # cn(), PEN currency & percentage formatters, CSV parser preview
│   └── useTheme.ts                     # Persisted dark/light theme hook (localStorage + document.documentElement)
├── types/
│   ├── agent.ts                        # AgentStep & shared step telemetry contracts
│   └── analytics.ts                    # Typed contracts for AnalyzeResult, DynamicReport, RuntimeConfig, CsvPreview
└── components/
    ├── layout/
    │   ├── AppShell.tsx                # SaaS shell coordinating Sidebar, Topbar, scrollable Main, sticky Console
    │   ├── Sidebar.tsx                 # Collapsible module nav (Analysis, Reports, Datasets, Runtime, Settings, Docs)
    │   ├── Topbar.tsx                  # Breadcrumbs, Ctrl+K search trigger, dataset/provider pills, Export, Theme toggle
    │   └── CommandSearchModal.tsx      # Functional Ctrl+K search across prompts, tools, session reports, and actions
    ├── workspace/
    │   ├── QueryComposer.tsx           # Natural-language analytical input, Ctrl+Enter, example chips, run CTA
    │   ├── CsvUploadPanel.tsx          # In-memory CSV uploader, schema guide, instant row/column validation summary
    │   ├── AnalysisHeader.tsx          # Report title, period/metric/group pills, quick export actions
    │   ├── ExecutiveSummary.tsx        # Verified synthesis card with key scope metadata
    │   ├── KPIGrid.tsx                 # Dynamic metric cards with honest comparisons, units, and info tooltips
    │   ├── ChartSection.tsx            # Theme-aware SVG Line, Bar, Scatter, and Distribution visualizations + anomaly markers
    │   ├── DataTableSection.tsx        # Searchable, multi-column sortable, column-configurable breakdown table + CSV export
    │   ├── InsightsPanel.tsx           # Evidence-backed analytical findings list
    │   ├── RecommendationPanel.tsx     # Grounded business recommendation + link to Audit console tab
    │   ├── MethodologyPanel.tsx        # Methodological limitations & data provenance footer
    │   └── WorkspaceStates.tsx         # EmptyState, LoadingState (skeletons), and ErrorState (with retry)
    ├── console/
    │   ├── RuntimeConsole.tsx          # Sticky bottom collapsible drawer with status bar & 4 tabs
    │   ├── AgentTracePanel.tsx         # 7-agent HMAS timeline with timing bars, model badges, and statuses
    │   └── TelemetryChips.tsx          # Structured telemetry cards (provider, models, tokens, tools, executionId)
    └── report/
        └── SalesWorkspace.tsx          # State coordinator binding API stream, session history, shell, workspace & console
```

---

## 3. Navigation Modules Behavior (Honest MVP Scope)

Rather than inventing fake empty pages, sidebar modules operate cohesively on the live analytical workspace:
- **Analysis:** Primary active BI workspace.
- **Reports:** Displays session reports executed during the current browser session so the user can switch back to previous analyses instantly (in-memory only, honoring the zero-persistence rule).
- **Datasets:** Opens and focuses the `CsvUploadPanel` + active dataset schema overview (`Demo 2026` vs. loaded temporary CSV).
- **Activity / Runtime:** Expands and focuses the sticky bottom `RuntimeConsole`.
- **Settings:** Inline modal/popover displaying live backend `/api/config` status, theme selector, and compact density toggle.
- **Docs / Help:** Inline reference drawer listing the 6 authorized statistical tools (loaded dynamically from `/api/config`), CSV schema rules, and keyboard shortcuts.
