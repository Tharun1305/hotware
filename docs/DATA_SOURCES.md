# DATA SOURCES & INTEGRATIONS SPECIFICATION
## HARDWARE INDEX // Data Provider Adapters & Ingestion Architecture

### 1. INTEGRATION PHILOSOPHY
- **Loose Coupling:** The UI never queries third-party retailer or benchmark APIs directly. All data passes through typed adapter contracts.
- **Verification & Provenance:** Every technical specification, benchmark result, and price point contains explicit metadata denoting its source URL, capture timestamp, and verification status (`verified_laboratory`, `manufacturer_specsheet`, `retailer_observed`, or `demonstration_mode`).
- **No Scraping Violations:** All integrations follow strict API terms of service. Demonstration seed fixtures provide complete coverage when live enterprise credentials (e.g. Amazon PA-API, Keepa) are absent.

---

### 2. DATA ADAPTER CONTRACTS

```
                       +-----------------------------+
                       |    Hardware Data Bus        |
                       +--------------+--------------+
                                      |
         +----------------------------+----------------------------+
         |                            |                            |
+--------v--------+          +--------v--------+          +--------v--------+
| Specification   |          | Benchmark Data  |          | Price & Market  |
| Adapter Hub     |          | Adapter Hub     |          | Adapter Hub     |
+--------+--------+          +--------+--------+          +--------+--------+
         |                            |                            |
  - Intel ARK API              - Geekbench API             - Amazon PA-API
  - AMD Product Specs          - 3DMark / UL Benchmarks    - Keepa History API
  - NVIDIA Developer Specs     - Curated Lab Fixtures      - Flipkart Affiliate
  - OEM Laptop Sheet Parser                                - Indian Tech Retailers
```

#### A. Hardware Specification Adapters
- **Intel ARK Adapter (`IntelArkProvider`):** Fetches official processor base power (PBP), maximum turbo power (MTP), P-Core/E-Core topologies, L3 cache, PCIe lane topologies.
- **AMD Spec Provider (`AmdSpecProvider`):** Ingests AM4/AM5, Ryzen mobile H/HX/HS/U series, TDP, boost profiles, and 3D V-Cache dimensions.
- **NVIDIA Developer Provider (`NvidiaSpecProvider`):** Ingests Ada Lovelace, Blackwell, Ampere specifications, CUDA core counts, FP32/FP16 TFLOPS, Tensor Core generations, RT Core counts.
- **OEM Laptop Configuration Parser (`LaptopSpecAdapter`):** Essential for capturing exact vendor laptop TGP configurations (e.g., Lenovo Legion RTX 4060 140W vs Dell XPS RTX 4060 50W), RAM slot configurations (soldered LPDDR5X vs SO-DIMM expandable), display gamut (% sRGB, % DCI-P3), and battery capacity (Wh).

#### B. Benchmark Data Adapters
- **Geekbench 6 REST Adapter:** Single-core, multi-core, and Vulkan/OpenCL compute scores.
- **Blender Open Data Adapter:** Cycles rendering benchmark scores across CPUs and GPUs.
- **Gaming & Workload Telemetry Hub:** 1080p / 1440p / 4K rasterization FPS, 1% low FPS, ray tracing performance, stable diffusion inference speed (it/s).

#### C. Retailer & Price Intelligence Adapters
- **Amazon India (PA-API v5 / Keepa API Adapter):** Daily price snapshots for hardware SKUs in INR (`₹`), stock status, Prime availability.
- **Flipkart & Specialized Indian Hardware Merchants:**
  - Specialized stores: MDComputers, Vedant Computers, PrimeABGB, EliteHubs.
  - Snapshot frequency: Daily at `00:00 UTC` with exponential backoff on rate limits.
  - Outlier detection: Ignores rogue 3rd-party seller spikes (>50% variance from median).

#### D. Technology News Adapter
- **GNews & Manufacturer Press Feed Adapter:**
  - Ingests official press releases from newsrooms: NVIDIA Newsroom, AMD Press, Intel Newsroom, ASUS ROG Press, Lenovo Press.
  - Categorized into: `GPU Launches`, `CPU Architecture`, `Memory & Storage`, `AI Hardware`, `Market & Pricing`.
  - Articles tagged with `CONFIRMED`, `OFFICIAL_ANNOUNCEMENT`, or `LEAK_RUMOR`.

#### E. AI Advisor Adapter
- **Gemini API Adapter (`GeminiAdvisorProvider`):**
  - Uses Google Generative AI (Gemini 2.5 Flash / Pro).
  - Server-side tool execution ensuring grounded responses.
  - Fallback logic to graceful deterministic query solver if AI quota is exhausted.

