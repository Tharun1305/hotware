# HOTWARE // Silicon Intelligence & Hardware Discovery Platform

> **"Understand the hardware. Compare the performance. Analyse the price. Make the right purchase."**

A production-grade, full-stack hardware intelligence platform and silicon research terminal designed specifically for computer enthusiasts, engineers, gamers, ML developers, and PC builders in India (with global multi-currency architecture).

---

## 🚀 Key Modules & Capabilities

- **AI Hardware Advisor (`/advisor`)**: Conversational recommendation engine powered by Google Gemini with server-side function calling tools. Zero hallucinations — queries live database telemetry and historical price curves.
- **Universal Hardware Explorer (`/explorer`)**: Multi-faceted filter system across CPUs, GPUs, laptops, RAM, SSDs, and motherboards.
- **Side-by-Side Matrix Comparators**:
  - **CPU Comparator (`/compare/cpu`)**: Up to 4-way architectural and multi-benchmark comparison.
  - **GPU Comparator (`/compare/gpu`)**: Desktop vs Mobile GPU analysis, memory bandwidth, CUDA/tensor cores, and real-world TGP warnings.
  - **Laptop SKU Comparator (`/compare/laptop`)**: Exact manufacturer SKU comparison, configured GPU TGP wattage, soldered vs expandable SO-DIMM RAM, and display color gamut.
- **Interactive Price Discovery & Analytics (`/prices`)**: 180-day price trends across Indian authorized retailers (Amazon India, MDComputers, Vedant Computers) with statistical quartiles (median, average, lowest ever, volatility).
- **PC Builder & Compatibility Engine (`/builder`)**: Real-time compatibility verification (motherboard sockets, DDR4 vs DDR5 RAM, PCIe generation, and PSU wattage headroom).
- **Brand Intelligence Hub (`/brands` & `/brands/[slug]`)**: Semiconductor corporate roadmaps, foundry nodes, financials, and catalog products.
- **News Wire (`/news`)**: Curated silicon announcements, architecture deep dives, and verified industry leaks.
- **Watchlist & Price Alerts (`/watchlist`)**: Client-side persisted tracking with custom target price triggers.
- **Hardware Glossary (`/glossary`)**: Explanations of critical specifications (TGP, 3D V-Cache, IPC, EXPO, sRGB vs DCI-P3).
- **Data Ingestion Console (`/admin`)**: Administrator console for scraper pipelines and JSON manifests (Demo passkey: `hw-admin-2026`).

---

## 🎨 Visual Design Philosophy

- **Editorial Engineering Aesthetic**: Inspired by independent technology research publications and engineering terminals.
- **Restrained Signal Palette**: Deep charcoal (`#08080a`), card slate (`#0c0c10`), crisp off-white typography, signal green accents (`#00ff88`), and telemetry cyan (`#38bdf8`).
- **Typography**: Geist Sans for editorial readability, paired with Geist Mono for technical coordinates, timestamps, and benchmark numbers.
- **Reduced Motion Support**: Telemetry bar motion toggle honoring `prefers-reduced-motion` and user preferences stored in `localStorage`.

---

## 🛠️ Technology Stack

- **Framework**: Next.js 15 (App Router, React 19)
- **Styling**: Tailwind CSS + Custom Design Tokens
- **Icons**: Lucide React
- **Data Visualization**: Recharts
- **Markdown & Code**: `react-markdown` + `remark-gfm`
- **AI Engine**: Google Gemini API (`gemini-3.5-flash` with fallback chain and deterministic repository fallback)
- **Database Schema**: PostgreSQL / Supabase migration ready (`supabase/migrations/`)

---

## ⚙️ Configuration & Environment Variables

Copy the example environment file:

```bash
cp .env.example .env.local
```

Fill in your Gemini API key in `.env.local`:

```env
GEMINI_API_KEY=your_gemini_api_key_here
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

> **Note:** If `GEMINI_API_KEY` is omitted, the AI Advisor will automatically utilize a deterministic fallback engine backed by the in-memory hardware repository.

---

## 🏃 Getting Started

```bash
# 1. Install dependencies
npm install

# 2. Build for production
npm run build

# 3. Start production server
npm run start -- -p 3000

# Or start development server
npm run dev
```

Visit [http://localhost:3000](http://localhost:3000) in your browser.

---

## 🧪 Testing & Verification

Run the route verification script:

```bash
node -e "
const eps = ['/', '/compare/cpu', '/compare/gpu', '/compare/laptop', '/explorer', '/prices', '/news', '/brands', '/builder', '/glossary', '/watchlist', '/admin', '/advisor', '/product/amd-ryzen-7-7800x3d', '/product/hp-victus-15-fa2303tx'];
(async()=>{ for(const ep of eps){ const r = await fetch('http://localhost:3000'+ep); console.log(ep, r.status); } })();
"
```
