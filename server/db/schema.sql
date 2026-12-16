-- SCR Premium 3D E-Commerce Platform
-- PostgreSQL / Supabase Reference Schema

CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'customer' CHECK (role IN ('customer', 'admin')),
  phone TEXT DEFAULT '',
  reward_points INTEGER NOT NULL DEFAULT 0,
  demo_wallet_balance NUMERIC(12, 2) NOT NULL DEFAULT 2500.00,
  streak_count INTEGER NOT NULL DEFAULT 0,
  last_daily_checkin DATE,
  last_spin_at TIMESTAMPTZ,
  last_catch_at TIMESTAMPTZ,
  last_memory_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_addresses (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  street TEXT NOT NULL,
  city TEXT NOT NULL,
  state TEXT NOT NULL,
  pin_code TEXT NOT NULL,
  is_default BOOLEAN NOT NULL DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS categories (
  id TEXT PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL,
  accent_color TEXT NOT NULL,
  subcategories JSONB NOT NULL DEFAULT '[]'
);

CREATE TABLE IF NOT EXISTS products (
  id TEXT PRIMARY KEY,
  sku TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  brand TEXT NOT NULL,
  category_slug TEXT NOT NULL REFERENCES categories(slug),
  subcategory TEXT NOT NULL,
  segment TEXT, -- 'Men' | 'Women' | 'Kids' for Fashion
  description TEXT NOT NULL,
  price_inr NUMERIC(12, 2) NOT NULL,
  discount_percent INTEGER NOT NULL DEFAULT 0,
  final_price_inr NUMERIC(12, 2) NOT NULL,
  images JSONB NOT NULL DEFAULT '[]',
  rating NUMERIC(3, 2) NOT NULL DEFAULT 4.5,
  review_count INTEGER NOT NULL DEFAULT 0,
  stock INTEGER NOT NULL DEFAULT 25,
  is_trending BOOLEAN NOT NULL DEFAULT FALSE,
  is_flash_sale BOOLEAN NOT NULL DEFAULT FALSE,
  specifications JSONB NOT NULL DEFAULT '{}',
  external_reference_url TEXT,
  external_reference_label TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reviews (
  id TEXT PRIMARY KEY,
  product_id TEXT NOT NULL REFERENCES products(id) ON DELETE CASCADE,
  user_id TEXT,
  user_name TEXT NOT NULL,
  rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS coupons (
  code TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  discount_percent INTEGER NOT NULL,
  min_order_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  max_discount_inr NUMERIC(12, 2),
  source TEXT NOT NULL DEFAULT 'store', -- 'store' | 'spin' | 'catch' | 'memory' | 'daily' | 'admin'
  owner_user_id TEXT, -- NULL means global public promo
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  used_by JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS carts (
  session_or_user_id TEXT PRIMARY KEY,
  items JSONB NOT NULL DEFAULT '[]',
  applied_coupon TEXT,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS wishlists (
  session_or_user_id TEXT PRIMARY KEY,
  product_ids JSONB NOT NULL DEFAULT '[]',
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS orders (
  id TEXT PRIMARY KEY,
  user_id TEXT,
  guest_session_id TEXT,
  customer_name TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT NOT NULL,
  shipping_address JSONB NOT NULL,
  delivery_option TEXT NOT NULL,
  payment_method TEXT NOT NULL,
  payment_status TEXT NOT NULL DEFAULT 'DEMO_PAID',
  order_status TEXT NOT NULL DEFAULT 'Processing',
  items JSONB NOT NULL DEFAULT '[]',
  subtotal_inr NUMERIC(12, 2) NOT NULL,
  product_discount_inr NUMERIC(12, 2) NOT NULL,
  coupon_code TEXT,
  coupon_discount_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  delivery_charge_inr NUMERIC(12, 2) NOT NULL DEFAULT 0,
  total_inr NUMERIC(12, 2) NOT NULL,
  total_savings_inr NUMERIC(12, 2) NOT NULL,
  timeline JSONB NOT NULL DEFAULT '[]',
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS reward_events (
  id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game TEXT NOT NULL,
  points INTEGER NOT NULL,
  coupon_code TEXT,
  description TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
