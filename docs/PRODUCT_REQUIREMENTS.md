# PRODUCT REQUIREMENTS DOCUMENT (PRD)
## HARDWARE INDEX // Production AI-Powered Hardware Intelligence Platform

### 1. MISSION & IDENTITY
- **Platform Name:** HARDWARE INDEX
- **Tagline:** "Understand the hardware. Compare the performance. Analyse the price. Make the right purchase."
- **Positioning:** An editorial engineering laboratory, hardware intelligence terminal, and technology research publication.
- **Core Market Focus:** India (Default Currency: INR `₹`), architected with multi-currency / regional configurability (`USD`, `EUR`, `GBP`).
- **Primary Audience:**
  - Students & Academics (value-to-performance, longevity, battery life)
  - Programmers & Systems Engineers (compilation, containerization, memory capacity)
  - AI/ML & Data Science Developers (CUDA cores, Tensor cores, FP16/BF16/FP8 compute, VRAM capacity/bandwidth)
  - Robotics Engineers (ROS 2 compatibility, I/O ports, real-time telemetry, thermal endurance)
  - Video Editors & 3D Creators (color space sRGB/DCI-P3, NVENC/AV1 encoders, scratch disk PCIe gen)
  - Gamers & PC Enthusiasts (1% low FPS, rasterization, ray tracing, DLSS/FSR, TGP limits)

---

### 2. CORE VALUE PILLARS

1. **Precision & Ground Truth over Marketing Claims:**
   - Differentiate desktop GPUs from mobile laptop GPUs.
   - Collect and display exact OEM configured TGP (Total Graphics Power) for laptops (e.g. RTX 4060 45W vs 140W).
   - Distinguish base frequency, sustained all-core boost, and single-core peak turbo.
   - Isolate advertised specs from independently verified laboratory / Geekbench test results.

2. **Grounded AI Advisory via Deterministic Tool Calling:**
   - The AI assistant never hallucinates specs, benchmarks, or retailer prices.
   - Built on strict server-side tool calling (`searchHardwareProducts`, `getProductSpecifications`, `compareCPUs`, `compareGPUs`, `compareLaptops`, `getBenchmarkResults`, `getPriceHistory`).
   - Responses cite exact SKUs, provide direct comparison links, and disclose verification timestamps.

3. **High-Fidelity Price Intelligence & Market Analytics:**
   - Time windows: 7 Days, 30 Days, 3 Months, 6 Months, 1 Year, All Time.
   - Daily price observations with retailer-specific breakdown (Amazon India, Flipkart, MDComputers, Vedant Computers, PrimeABGB).
   - Transparent price statistics: Current, 30-Day Low, All-Time Low, Median, Volatility Index.
   - Sound category index methodology (never averaging dissimilar product categories).

4. **Editorial Engineering Aesthetic:**
   - Inspired by the stark, refined craftsmanship of `billcreates.tech`.
   - Deep obsidian/charcoal surfaces, razor-thin borders, monospace technical telemetry, coordinate markers, and hardware-inspired visual diagrams.

---

### 3. FUNCTIONAL REQUIREMENTS MATRIX

| Module | Core Capabilities | Critical Constraints |
| :--- | :--- | :--- |
| **01. Global Navigation** | Floating editorial status bar, universal search (`Cmd+K`), currency toggle, system telemetry indicator, motion pause control. | Zero clutter; accessible keyboard navigation; responsive overlay on mobile. |
| **02. Home / Command Center** | Hero editorial thesis, interactive animated hardware signal flow, trending chips, market price ticker, universal spec search, quick compare shortcuts. | Immediate visual distinction; no generic SaaS cards; high data density. |
| **03. AI Hardware Advisor** | Conversational hardware engineer powered by Gemini 2.5 with function calling. Workload analysis, budget constraint solver, spec verification. | Zero hallucinated benchmarks; verified retailer links; structured recommendation cards. |
| **04. CPU Comparison** | 2 to 4 CPU side-by-side analysis. IPC, P/E-core split, cache hierarchies (L1/L2/L3), TDP/PBP/MTP limits, benchmark charts, tooltips with glossary links. | Differentiate mobile (H/HX/U) vs desktop (AM5/LGA1700/LGA1851); explain clocks. |
| **05. GPU Comparison** | 2 to 4 GPU side-by-side comparison. VRAM bus width, memory bandwidth, CUDA/Compute units, Ray Tracing & Tensor Cores, laptop TGP range, compute per Rupee. | Explicitly separate mobile laptop configurations from desktop cards. |
| **06. Laptop Comparison** | Exact SKU/model matching. Display color gamut (sRGB/DCI-P3), brightness nits, thermal architecture (pipes/fans), RAM upgradeability (soldered vs SO-DIMM), battery Wh. | Never merge disparate laptop SKUs into a generic model name. |
| **07. Hardware Explorer** | Filterable index across 10 categories (CPUs, GPUs, Laptops, RAM, SSDs, Motherboards, PSUs, Coolers, Monitors, Handhelds). Autocomplete & facet filters. | Variant-aware indexing; deep specification cards. |
| **08. Price Statistics** | Interactive historical line charts, retailer price spreads, price drop velocity, volatility alerts. | Show gaps for missing data; never interpolate imaginary prices. |
| **09. Technology News** | Curated daily hardware announcements, launches, architecture deep dives. Rumor vs Confirmed badge, source attribution. | Deduplication; short synthesis preserving source integrity. |
| **10. Brand Intelligence** | Deep profiles for NVIDIA, AMD, Intel, Apple, ASUS, Lenovo, HP, Dell, Crucial, Corsair, etc. Product catalog, roadmap, brand price trends. | Dynamic data-driven brand hub. |
| **11. PC Compatibility Builder**| Socket, chipset, memory DDR type, cooler TDP clearance, PSU wattage headroom calculation, form factor verification. | Provide actionable warnings before user purchases incompatible components. |
| **12. Technical Glossary** | Interactive encyclopedic guide to hardware terms (TGP, IPC, sRGB, CAS Latency, NVMe, etc.) with contextual tooltips across platform. | Educational, beginner-accessible yet engineering-rigorous. |
| **13. Watchlists & Alerts** | User target price monitoring, price drop notifications, saved comparisons. | Non-authenticated users can browse and compare freely without forced logins. |
| **14. Admin & Sync Console** | Manual/batch product specification entry, CSV/JSON import, price snapshot runner, data freshness monitor. | Role-protected admin endpoints; sanitized inputs. |

