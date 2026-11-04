# TECHNICAL ARCHITECTURE DOCUMENT
## HARDWARE INDEX // Production System Design

### 1. HIGH-LEVEL ARCHITECTURE

```
+-----------------------------------------------------------------------------------+
|                                 CLIENT TIER                                       |
|  Next.js 15+ App Router, React 19, TypeScript, Tailwind CSS, Framer Motion, Recharts |
|  - Editorial Navigation & Universal Search (Cmd+K)                                |
|  - Interactive Comparison Matrix (CPU, GPU, Laptop)                               |
|  - Real-time Price Tracker & Interactive SVG Diagrams                              |
|  - Conversational Hardware Advisor Terminal with streaming & tool output cards    |
+------------------------------------------+----------------------------------------+
                                           | HTTPS / JSON / Server Actions
+------------------------------------------v----------------------------------------+
|                                APPLICATION API LAYER                              |
|  Next.js Route Handlers (`/api/...`) & Server Components                          |
|  - Zod Request Validation & Rate Limiter                                          |
|  - Currency Converter Middleware (INR default, multi-currency support)            |
|  - Hardware Compatibility Analysis Engine                                         |
+---------------------+-------------------------------+-----------------------------+
                      |                               |
+---------------------v-------------+   +-------------v-----------------------------+
|    AI ADVISORY TOOLING AGENT      |   |            DATA INGESTION BUS             |
|  - Gemini 2.5 Engine              |   |  - Automated Retailer Price Snapshots     |
|  - Server-side Tool Dispatcher    |   |  - News Aggregator & Deduplication        |
|  - Spec Grounding & Verifier      |   |  - Benchmark Importer (Geekbench, etc.)   |
+---------------------+-------------+   +-------------+-----------------------------+
                      |                               |
+---------------------v-------------------------------v-----------------------------+
|                               DATA PERSISTENCE LAYER                              |
|  Relational Database (PostgreSQL / Supabase Schema + Memory/SQLite Fallback)      |
|  - Complete relational entities: Products, Variants, Specs, Benchmarks, Prices   |
|  - Fully indexed for sub-millisecond spec comparison & search queries             |
+-----------------------------------------------------------------------------------+
```

---

### 2. RELATIONAL DATABASE ENTITY SPECIFICATION

```sql
-- Category & Brand Hierarchies
CREATE TABLE product_categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  slug VARCHAR(128) UNIQUE NOT NULL,
  description TEXT
);

CREATE TABLE brands (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  slug VARCHAR(128) UNIQUE NOT NULL,
  origin_country VARCHAR(64),
  website_url TEXT,
  logo_url TEXT,
  overview TEXT,
  founded_year INT,
  is_active BOOLEAN DEFAULT TRUE
);

-- Core Products & Variant-Aware Architecture
CREATE TABLE products (
  id VARCHAR(64) PRIMARY KEY,
  category_id VARCHAR(64) REFERENCES product_categories(id),
  brand_id VARCHAR(64) REFERENCES brands(id),
  name VARCHAR(256) NOT NULL,
  slug VARCHAR(256) UNIQUE NOT NULL,
  model_number VARCHAR(128),
  release_date DATE,
  short_summary TEXT,
  status VARCHAR(32) DEFAULT 'active', -- active, discontinued, unannounced
  thumbnail_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Exact SKUs (e.g. Laptop with 16GB vs 32GB, or 45W vs 140W GPU)
CREATE TABLE product_variants (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) REFERENCES products(id) ON DELETE CASCADE,
  sku_code VARCHAR(128) UNIQUE NOT NULL,
  variant_name VARCHAR(256) NOT NULL,
  base_msrp DECIMAL(12, 2),
  msrp_currency VARCHAR(8) DEFAULT 'INR',
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Normalized Specifications with explicit units
CREATE TABLE product_specifications (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) REFERENCES products(id) ON DELETE CASCADE,
  variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE CASCADE,
  spec_group VARCHAR(64) NOT NULL, -- e.g., 'processor', 'graphics', 'display', 'thermal'
  spec_key VARCHAR(64) NOT NULL,   -- e.g., 'tgp_watts', 'base_clock_ghz', 'srgb_coverage_pct'
  spec_value TEXT NOT NULL,
  unit VARCHAR(32),                -- e.g., 'Watts', 'GHz', '%', 'Wh', 'nits'
  is_verified BOOLEAN DEFAULT TRUE,
  verification_source VARCHAR(256),
  verified_at TIMESTAMPTZ
);

-- Laboratory & Public Benchmarks
CREATE TABLE benchmarks (
  id VARCHAR(64) PRIMARY KEY,
  benchmark_name VARCHAR(128) NOT NULL, -- e.g., 'Geekbench 6 Single-Core', 'Time Spy Graphics'
  benchmark_suite VARCHAR(64) NOT NULL,
  version VARCHAR(32) NOT NULL,
  higher_is_better BOOLEAN DEFAULT TRUE
);

CREATE TABLE benchmark_results (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) REFERENCES products(id) ON DELETE CASCADE,
  benchmark_id VARCHAR(64) REFERENCES benchmarks(id),
  score NUMERIC(12, 2) NOT NULL,
  test_configuration TEXT,
  test_date DATE,
  sample_count INT DEFAULT 1,
  source_url TEXT
);

-- Retailers & Daily Historical Price Snapshots
CREATE TABLE retailers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  domain VARCHAR(128) NOT NULL,
  affiliate_tag VARCHAR(128),
  is_trusted BOOLEAN DEFAULT TRUE
);

CREATE TABLE product_offers (
  id VARCHAR(64) PRIMARY KEY,
  variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE CASCADE,
  retailer_id VARCHAR(64) REFERENCES retailers(id),
  current_price DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(8) DEFAULT 'INR',
  in_stock BOOLEAN DEFAULT TRUE,
  product_url TEXT NOT NULL,
  last_checked_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE price_snapshots (
  id VARCHAR(64) PRIMARY KEY,
  variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE CASCADE,
  retailer_id VARCHAR(64) REFERENCES retailers(id),
  price DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(8) DEFAULT 'INR',
  captured_at DATE NOT NULL,
  CONSTRAINT unique_variant_retailer_day UNIQUE (variant_id, retailer_id, captured_at)
);

-- News & Verified Releases
CREATE TABLE news_articles (
  id VARCHAR(64) PRIMARY KEY,
  headline VARCHAR(512) NOT NULL,
  slug VARCHAR(512) UNIQUE NOT NULL,
  summary TEXT NOT NULL,
  publisher VARCHAR(128) NOT NULL,
  source_url TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  category VARCHAR(64) NOT NULL,
  classification VARCHAR(32) DEFAULT 'confirmed', -- confirmed, rumor, official_announcement
  related_brand_id VARCHAR(64) REFERENCES brands(id)
);
```

---

### 3. AI TOOL CALLING CONTRACT

The AI Advisor communicates with Gemini via structured function declarations:
1. `searchHardwareProducts(query, category?, budgetMaxINR?)`
2. `getProductSpecifications(productId, variantId?)`
3. `compareCPUs(cpuIds[])`
4. `compareGPUs(gpuIds[])`
5. `compareLaptops(laptopIds[])`
6. `getBenchmarkResults(productIds[], benchmarkSuite?)`
7. `getPriceHistory(variantId, rangeDays)`
8. `analysePCCompatibility(componentIds)`

Every tool invocation executes against verified database records. If a spec is unverified or unavailable, the tool explicitly tags it as `STATUS: PENDING_VERIFICATION` to prevent hallucination.

