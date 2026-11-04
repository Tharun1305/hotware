# IMPLEMENTATION PLAN & ROADMAP
## HARDWARE INDEX // Engineering Execution Strategy

### OVERVIEW
This plan organizes the construction of Hardware Index into 6 sequential, verifiable stages. Every stage concludes with strict type checking, functional verification, unit tests, responsive testing, and progress reporting.

---

### STAGE 1: FOUNDATION, DESIGN SYSTEM & CORE COMPARISON ENGINES
**Objective:** Establish the Next.js 15+ App Router workspace, full design tokens inspired by `billcreates.tech`, responsive navigation, Home page command center, Hardware Explorer, and deep comparison matrices (CPU, GPU, Laptop) with comprehensive seeded engineering datasets.

**Deliverables:**
1. Next.js 15+ App Router setup with TypeScript, Tailwind CSS, custom design tokens, Lucide icons, Framer Motion, and Recharts.
2. Design System Components:
   - Header with editorial status (`[● LIVE TELEMETRY]`), brand lockup, universal search button (`Cmd+K`), currency toggle (`INR ₹`), and motion toggle.
   - Coordinate stamps (`INDEX // 01`, `[SPEC-REF: 0x8F]`).
   - Hardware signal diagram interactive component on Hero.
   - Editorial typography, hairline graticule borders, and accessible dark themes.
3. Universal Hardware Search modal with autocomplete, category chips, and keyboard navigation.
4. Editorial Home Page:
   - Hero statement: "Hardware decisions, without the guesswork."
   - Animated hardware dataflow diagram.
   - Universal search entry point.
   - Quick compare launcher.
   - Trending chips (CPUs, GPUs, Laptops).
   - Price movement highlights.
   - Latest hardware news ticker.
5. CPU Comparison Module (`/compare/cpu`):
   - 2 to 4 CPU selector.
   - Architectural metrics: IPC, P/E-Cores, Base/Boost, TDP/PBP/MTP limits, Cache hierarchies, PCIe lanes, memory support.
   - Benchmark comparison visualizer (Geekbench 6 Single/Multi-core, Cinebench R23, Blender, Power Efficiency).
   - Specification tooltips with glossary explanations.
6. GPU Comparison Module (`/compare/gpu`):
   - Desktop vs Mobile Laptop GPU distinction.
   - Exact TGP ranges, VRAM capacity, memory bus width, memory bandwidth, CUDA / Stream processor count, Tensor cores, Ray Tracing, NVENC/AV1 encoders.
   - Compute benchmarks, Gaming 1080p/1440p/4K rasterization and Ray Tracing FPS.
7. Laptop Comparison Module (`/compare/laptop`):
   - Exact SKU/model matching (e.g. Lenovo Legion Pro 5 vs ASUS ROG Zephyrus G16 vs Acer Predator Helios Neo 16 vs HP Victus).
   - Processor & exact GPU with configured TGP (45W vs 140W).
   - Display matrix: Resolution, refresh rate, panel type, brightness (nits), % sRGB, % DCI-P3.
   - RAM upgradeability (soldered vs removable SO-DIMM slots), NVMe slots, battery capacity (Wh), weight, charger wattage.
8. Hardware Explorer (`/explorer`):
   - Filterable product database with category tabs (CPUs, GPUs, Laptops, RAM, SSDs, etc.).
   - Brand filters, price sliders, spec filters, sorting, and comparison shortcuts.
9. Verified Seed Dataset: Comprehensive verified database of modern hardware (Intel 13th/14th Gen, Core Ultra, AMD Ryzen 7000/8000/9000, NVIDIA RTX 40/50 series, modern laptops).

---

### STAGE 2: DATABASE MIGRATIONS, PRODUCT SEARCH & PRODUCT DETAIL PAGES
**Objective:** Implement the relational database repository with dual-mode storage (PostgreSQL/Supabase adapter with standalone in-memory/JSON store fallback for local instant startup), product detail pages (`/product/[slug]`), and benchmark architecture.

**Deliverables:**
1. Database schema migrations (SQL definitions for Supabase/Postgres).
2. Data Access Layer / Repository Pattern with typed schemas (Zod).
3. Product Detail Page (`/product/[slug]`):
   - Architectural overview, deep specification tables with source references.
   - Benchmark charts with test configurations.
   - Current retailer offers in INR (`₹`) with verified vendor links.
   - Alternative products and direct comparison shortcuts.
4. Specification tooltips with Glossary hyperlinks.

---

### STAGE 3: PRICE STATISTICS & HISTORICAL INTELLIGENCE
**Objective:** Deliver historical price tracking, interactive line charts, retailer price spreads, market category indices, and price drop highlights.

**Deliverables:**
1. Hardware Price Statistics Page (`/prices`):
   - Multi-period filters (7D, 30D, 3M, 6M, 1Y, All Time).
   - Daily price observations with retailer breakdowns.
   - Lowest, Highest, Average, Median prices, and percentage changes.
   - Multi-product price comparison overlay.
2. Market Category Statistics (`/prices/market/[category]`):
   - Category price index based on representative SKU baskets.
   - Methodology disclosure panel.
3. Scheduled Snapshot Ingestion Service & Outlier Filter.

---

### STAGE 4: TECHNOLOGY NEWS CENTRE & BRAND INTELLIGENCE
**Objective:** Build daily hardware news curation with rumor vs official badges, and deep brand intelligence company hubs.

**Deliverables:**
1. Technology News Centre (`/news`):
   - Categorized feed (NVIDIA, AMD, Intel, AI hardware, etc.).
   - Status tags: `CONFIRMED`, `OFFICIAL_ANNOUNCEMENT`, `LEAK_RUMOR`.
   - Source attribution with external links.
2. Brand Intelligence Directory & Profile Hubs (`/brands`, `/brands/[slug]`):
   - Comprehensive profiles for NVIDIA, AMD, Intel, HP, Lenovo, Dell, ASUS, Acer, Apple, Crucial, Samsung, Corsair, etc.
   - Roadmap, product catalog, brand news, and brand price index.

---

### STAGE 5: AI HARDWARE ADVISOR TERMINAL
**Objective:** Build the conversational AI terminal with Gemini 2.5 and server-side deterministic tool calling.

**Deliverables:**
1. AI Advisor Interface (`/advisor`):
   - Editorial terminal styling, chat history, conversation memory.
   - Streaming responses with interactive UI product citation cards.
2. Server-side Tool Execution Engine:
   - `searchHardwareProducts()`, `getProductSpecifications()`, `compareCPUs()`, `compareGPUs()`, `compareLaptops()`, `getBenchmarkResults()`, `getPriceHistory()`.
3. Grounding & Anti-Hallucination Guardrails:
   - Distinguishes verified specs from estimates.

---

### STAGE 6: PC BUILDER, COMPATIBILITY ENGINE, USER WATCHLISTS & ADMIN CONSOLE
**Objective:** Finalize PC Compatibility Engine, Watchlist/Alerts, and Admin Data Management Console.

**Deliverables:**
1. PC Compatibility Builder (`/builder`):
   - Socket matching, chipset validation, DDR generation verification, cooler TDP matching, PSU wattage calculator, form factor clearance.
2. Watchlist & Price Alerts (`/watchlist`):
   - Target price tracking, saved comparisons, local storage + user account syncing.
3. Hardware Glossary (`/glossary`):
   - Complete technical dictionary with cross-links.
4. Admin Data Management Console (`/admin`):
   - Product/variant editor, CSV/JSON bulk import, data freshness monitor, sync triggers.
5. Production Readiness: Local setup README, environment config, type check, unit tests, and production build verification.

