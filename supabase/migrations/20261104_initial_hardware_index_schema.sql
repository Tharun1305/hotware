-- ===================================================================
-- HARDWARE INDEX // Production PostgreSQL / Supabase Schema
-- Migration: 20261104_initial_hardware_index_schema.sql
-- ===================================================================

-- Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 1. Product Categories
CREATE TABLE IF NOT EXISTS product_categories (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  slug VARCHAR(128) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Brands
CREATE TABLE IF NOT EXISTS brands (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  slug VARCHAR(128) UNIQUE NOT NULL,
  origin_country VARCHAR(64),
  founded_year INT,
  website_url TEXT,
  logo_url TEXT,
  overview TEXT,
  ticker VARCHAR(32),
  is_active BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Core Products
CREATE TABLE IF NOT EXISTS products (
  id VARCHAR(64) PRIMARY KEY,
  category_id VARCHAR(64) NOT NULL REFERENCES product_categories(id) ON DELETE RESTRICT,
  brand_id VARCHAR(64) NOT NULL REFERENCES brands(id) ON DELETE RESTRICT,
  name VARCHAR(256) NOT NULL,
  slug VARCHAR(256) UNIQUE NOT NULL,
  model_number VARCHAR(128),
  release_date DATE,
  short_summary TEXT,
  status VARCHAR(32) DEFAULT 'active' CHECK (status IN ('active', 'unannounced', 'discontinued')),
  msrp_inr DECIMAL(12, 2) NOT NULL,
  thumbnail_url TEXT,
  is_verified BOOLEAN DEFAULT TRUE,
  verification_source VARCHAR(256),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Product Variants (Exact SKUs, e.g. 140W vs 45W TGP or 16GB vs 32GB)
CREATE TABLE IF NOT EXISTS product_variants (
  id VARCHAR(64) PRIMARY KEY,
  product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  sku_code VARCHAR(128) UNIQUE NOT NULL,
  variant_name VARCHAR(256) NOT NULL,
  base_msrp DECIMAL(12, 2) NOT NULL,
  msrp_currency VARCHAR(8) DEFAULT 'INR',
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Detailed Specifications (EAV with explicit units and verification flags)
CREATE TABLE IF NOT EXISTS product_specifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE CASCADE,
  spec_group VARCHAR(64) NOT NULL, -- 'processor', 'graphics', 'memory', 'display', 'thermal', 'battery'
  spec_key VARCHAR(64) NOT NULL,   -- 'tgp_watts', 'base_clock_ghz', 'srgb_coverage_pct', 'wh'
  spec_value TEXT NOT NULL,
  unit VARCHAR(32),
  is_verified BOOLEAN DEFAULT TRUE,
  verification_source VARCHAR(256),
  verified_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Benchmarks & Results
CREATE TABLE IF NOT EXISTS benchmarks (
  id VARCHAR(64) PRIMARY KEY,
  benchmark_name VARCHAR(128) NOT NULL,
  suite VARCHAR(64) NOT NULL,
  version VARCHAR(32) NOT NULL,
  higher_is_better BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS benchmark_results (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  benchmark_id VARCHAR(64) NOT NULL REFERENCES benchmarks(id) ON DELETE RESTRICT,
  score NUMERIC(12, 2) NOT NULL,
  test_configuration TEXT,
  test_date DATE DEFAULT CURRENT_DATE,
  sample_count INT DEFAULT 1,
  source_url TEXT
);

-- 7. Retailers & Daily Historical Price Snapshots
CREATE TABLE IF NOT EXISTS retailers (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(128) NOT NULL,
  domain VARCHAR(128) NOT NULL,
  affiliate_tag VARCHAR(128),
  is_trusted BOOLEAN DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS product_offers (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE CASCADE,
  retailer_id VARCHAR(64) NOT NULL REFERENCES retailers(id) ON DELETE RESTRICT,
  current_price DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(8) DEFAULT 'INR',
  in_stock BOOLEAN DEFAULT TRUE,
  product_url TEXT NOT NULL,
  last_checked_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS price_snapshots (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  variant_id VARCHAR(64) REFERENCES product_variants(id) ON DELETE CASCADE,
  retailer_id VARCHAR(64) NOT NULL REFERENCES retailers(id) ON DELETE RESTRICT,
  price DECIMAL(12, 2) NOT NULL,
  currency VARCHAR(8) DEFAULT 'INR',
  captured_at DATE NOT NULL,
  CONSTRAINT unique_price_snapshot_day UNIQUE (product_id, retailer_id, captured_at)
);

-- 8. News Articles
CREATE TABLE IF NOT EXISTS news_articles (
  id VARCHAR(64) PRIMARY KEY,
  headline VARCHAR(512) NOT NULL,
  slug VARCHAR(512) UNIQUE NOT NULL,
  summary TEXT NOT NULL,
  content_snippet TEXT,
  publisher VARCHAR(128) NOT NULL,
  source_url TEXT NOT NULL,
  published_at TIMESTAMPTZ NOT NULL,
  category VARCHAR(64) NOT NULL,
  classification VARCHAR(32) DEFAULT 'CONFIRMED' CHECK (classification IN ('CONFIRMED', 'OFFICIAL_ANNOUNCEMENT', 'LEAK_RUMOR')),
  related_brand_id VARCHAR(64) REFERENCES brands(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 9. User Watchlists & Price Alerts
CREATE TABLE IF NOT EXISTS watchlists (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_email VARCHAR(256) NOT NULL,
  product_id VARCHAR(64) NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  target_price_inr DECIMAL(12, 2),
  alert_triggered BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Indexes for lightning-fast queries
CREATE INDEX IF NOT EXISTS idx_products_category ON products(category_id);
CREATE INDEX IF NOT EXISTS idx_products_brand ON products(brand_id);
CREATE INDEX IF NOT EXISTS idx_price_snapshots_date ON price_snapshots(product_id, captured_at);
CREATE INDEX IF NOT EXISTS idx_benchmark_results_product ON benchmark_results(product_id);

