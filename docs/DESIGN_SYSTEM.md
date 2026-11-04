# DESIGN SYSTEM SPECIFICATION
## HARDWARE INDEX // Editorial Engineering Design System (v1.0)

### 1. DESIGN PHILOSOPHY & INSPIRATION
Hardware Index follows an **Editorial Engineering** visual philosophy inspired by `billcreates.tech`.
The aesthetic sits at the intersection of:
1. **An Independent Research Monograph:** High typographic discipline, clear editorial rhythm, deep negative space, and intellectual clarity.
2. **An Advanced Silicon Laboratory:** Hairline graticule lines, signal markers, coordinate telemetry (`INDEX // 01`, `SYS: OK`, `CLK: 4.80GHz`), and silicon block diagrams.
3. **A Precision Financial & Hardware Terminal:** Dense, readable tabular data, monospace figures, interactive charts, and instant keyboard navigability.

---

### 2. COLOR PALETTE & TOKENS

We strictly avoid generic SaaS gradients, purple glows, and noisy glassmorphism.
Every tone is intentional, restrained, and high-contrast (conforming to WCAG AAA for text).

```css
:root {
  /* Surfaces */
  --bg-page: #08080a;        /* Deep obsidian space */
  --bg-subtle: #0f0f12;      /* Secondary surface / table header */
  --bg-surface: #141418;     /* Card / container surface */
  --bg-elevated: #1a1a20;    /* Modal / flyout / tooltip surface */
  
  /* Hairline Borders & Graticule */
  --border-subtle: #202026;  /* 1px boundary lines */
  --border-active: #32323c;  /* Interactive hover border */
  --border-strong: #4a4a58;  /* Focus & active state border */

  /* Typography Colors */
  --text-primary: #ededed;   /* Crisp off-white heading & primary values */
  --text-secondary: #9a9aa2; /* Editorial lead paragraphs & secondary data */
  --text-muted: #5e5e68;     /* Footers, timestamps, unit labels */
  --text-faint: #3a3a44;     /* Section coordinate watermarks */

  /* Technical Accents (Restrained Signal Green & Engineering Amber) */
  --accent-green: #00ff88;   /* Telemetry active, positive price drop, verified benchmark */
  --accent-green-dim: rgba(0, 255, 136, 0.12);
  --accent-amber: #f59e0b;   /* Caution, thermal throttle warning, rumor status */
  --accent-amber-dim: rgba(245, 158, 11, 0.12);
  --accent-cyan: #38bdf8;    /* Telemetry link, architectural bus line */
  --accent-red: #ef4444;     /* Incompatible component, price surge */
  --accent-red-dim: rgba(239, 68, 68, 0.12);
}
```

---

### 3. TYPOGRAPHY SYSTEM

Hardware Index pairs an expressive contemporary sans-serif with a crisp technical monospace:
- **Primary Sans:** `Bricolage Grotesque`, `Geist Sans`, or `Inter` (-0.035em tracking on headings, sharp character cuts).
- **Technical Monospace:** `IBM Plex Mono`, `Geist Mono`, or `JetBrains Mono` for timestamps, specs, prices, telemetry indices, benchmark numbers, and coordinates.

#### Typographic Scale
- **Display 1 (Hero Title):** `clamp(2.5rem, 5vw, 4.25rem)` / Line-height: `1.05` / Tracking: `-0.04em` / Weight: `600`
- **Section Heading (H2):** `clamp(1.5rem, 2.5vw, 2.25rem)` / Line-height: `1.15` / Tracking: `-0.03em` / Weight: `600`
- **Sub-heading (H3):** `1.125rem (18px)` / Line-height: `1.3` / Tracking: `-0.02em` / Weight: `500`
- **Body Editorial:** `0.9375rem (15px)` / Line-height: `1.6` / Tracking: `0em` / Weight: `400`
- **Monospace Metadata / Label:** `0.75rem (12px)` / Line-height: `1.4` / Tracking: `0.05em` / Uppercase
- **Coordinate / Micro Stamp:** `0.6875rem (11px)` / Line-height: `1.2` / Monospace

---

### 4. TECHNICAL ANNOTATION & METADATA MOTIF

Inspired by engineering schematics, sections and data points feature coordinate prefixes and status badges:
- **Section Identifiers:** `01 // ARCHITECTURE`, `02 // TELEMETRY & PRICING`, `03 // WORKLOAD VALIDATION`
- **Specification Coordinates:** `[SPEC-REF: 0x8F]`, `[TGP: 140W]`, `[CHIP: AD106]`, `[FAB: TSMC 4N]`
- **Status Telemetry Pills:**
  - `[● LIVE TICKER]` (pulsing green dot)
  - `[VERIFIED BENCHMARK]` (solid border, monospace)
  - `[ESTIMATED / SPECULATIVE]` (amber border)

---

### 5. LAYOUT, GRIDS & BORDERS

1. **Hairline Grids:**
   Containers use sharp `1px` borders (`border border-white/10`) with zero excessive corner radius (`rounded-sm` or `rounded-none` on architectural panels; `rounded-md` max on interactive buttons).
2. **Intentional Negative Space:**
   Generous gutters (`px-6 md:px-12 max-w-7xl mx-auto`) allowing dense tabular comparison data to breathe without cognitive exhaustion.
3. **Asymmetric Editorial Layouts:**
   Instead of repetitive 3-column card grids, layouts feature lead editorial blocks, data sidebars, interactive timeline drawers, and side-by-side spec comparisons.

---

### 6. INTERACTION & MOTION PRINCIPLES

- **Respects `prefers-reduced-motion`:** Includes a prominent global motion toggle button in the header (`[MOTION: ON/OFF]`).
- **Snappy Micro-interactions:** Transitions are brief and purposeful (`120ms` to `200ms` cubic-bezier), avoiding sluggish hover morphs.
- **Data Visualizations:** Interactive SVG signal flows, benchmark bar diffs with animated fill on viewport entry, and canvas-based or SVG circuit lines.

