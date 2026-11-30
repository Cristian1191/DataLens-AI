# DataLens AI — Design System

Inspired by **Shadcn UI** and **Shadcn UI Kit** analytical dashboards: neutral Zinc/Slate foundations, high-precision typography, crisp `1px` borders, restrained indigo/violet accents, and full **Light + Dark** parity.

---

## 1. Color Tokens (CSS Custom Properties)

Defined in `src/index.css` using RGB triplets (`--bg-canvas`, `--bg-surface`, etc.) and mapped into `tailwind.config.js`:

| Token | Light Mode | Dark Mode | Usage |
|---|---|---|---|
| `background` | `#F8FAFC` (Slate 50) | `#09090B` (Zinc 950) | Primary workspace canvas |
| `surface` | `#FFFFFF` | `#111114` | Cards, panels, table container |
| `surface-muted` | `#F1F5F9` (Slate 100) | `#18181B` (Zinc 900) | Sidebar, table headers, subtle pills, skeletons |
| `console` | `#0F172A` / `#FAFAFA` | `#0C0C0F` | Sticky bottom Runtime Console |
| `foreground` | `#09090B` | `#FAFAFA` | Primary headings, KPI values |
| `muted` | `#64748B` | `#A1A1AA` | Labels, axis ticks, secondary metadata |
| `border` | `#E2E8F0` | `#27272A` | Crisp `1px` structural dividers and card borders |
| `primary` | `#4F46E5` (Indigo 600) | `#6366F1` (Indigo 500) | Primary CTA, active indicators, primary chart series |
| `accent-violet` | `#7C3AED` (Violet 600) | `#8B5CF6` (Violet 500) | Secondary analytical series & AI badges |

### Semantic & Chart Palette
- **Success / Verified:** Emerald (`#059669` light / `#10B981` dark) — passed audit gates, positive growth.
- **Warning / Caution:** Amber (`#D97706` light / `#F59E0B` dark) — methodological warnings, skipped tools.
- **Error / Anomaly:** Rose (`#E11D48` light / `#F43F5E` dark) — failed stages, statistical outliers (`|z| >= 2` or IQR).
- **Info:** Sky (`#0284C7` light / `#38BDF8` dark) — informational badges, secondary chart series.

---

## 2. Typography & Numeric Precision

- **Sans:** `'Geist', 'Inter', system-ui, -apple-system, sans-serif` — clean geometric legibility.
- **Mono:** `'Geist Mono', 'JetBrains Mono', ui-monospace, SFMono-Regular, monospace` — used in `RuntimeConsole`, execution IDs, token counters, and code/schema tags.
- **Tabular Numerals:** All KPI values, currency cells, percentages, durations, and coordinates apply `font-variant-numeric: tabular-nums` (`tabular-nums`) for vertical alignment in tables and cards.

---

## 3. Elevation, Borders & Spacing

- **Borders over heavy shadows:** Cards use `border border-border bg-surface rounded-xl shadow-xs`.
- **No decorative bloat:** Zero glassmorphism blur (`backdrop-blur` avoided except subtle modal backdrop), zero neon glow, zero multi-stop decorative gradients.
- **Spacing scale:** Compact SaaS density — `p-4` / `p-5` inside cards, `gap-4` in KPI and chart grids, `h-14` topbar, `h-9` / `h-10` controls, `h-10` collapsed bottom console bar expanding to `h-72`.
- **Focus & Accessibility:** Visible `focus-visible:ring-2 focus-visible:ring-primary/50` on all interactive controls, semantic `<table />`, `role="alert"` on errors, and keyboard shortcuts (`Ctrl+Enter` to run, `Ctrl+K` for search, `Ctrl+\`` to toggle console).
