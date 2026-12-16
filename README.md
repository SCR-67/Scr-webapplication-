# SCR — Premium 3D E-Commerce Shopping & Gaming Platform

**Tagline:** `SHOP. PLAY. EARN.`

A full-stack 3D e-commerce web application built with React, TypeScript, Vite, Tailwind CSS, Three.js / React Three Fiber, GSAP, Framer Motion, Node.js, and Express.js.

> **College / Demo Project Notice:** All products, INR prices, promo coupons, and payment gateways are simulated for demonstration. **No real money is ever charged.**

## Key Features

- **Cinematic 3D Brand Intro**: Plays on every fresh entry/reload with Three.js volumetric light rays, particles, sculpted 3D metallic `SCR` lettermark, GSAP camera sweep, **Skip Intro** button, and `prefers-reduced-motion` support.
- **Interactive 3D Hero Showcase**: Floating 3D smartphone, sneaker, luxury watch, and prism gem with cursor parallax.
- **6 Complete Shopping Departments (103+ Seeded Products)**:
  - **Electronics** (19 subcategories: Smartphones, Laptops, Tablets, Smartwatches, Headphones, Earbuds, Speakers, TVs, Cameras, Keyboards, Computer & Gaming accessories, Chargers, Power banks, Home appliances, Refrigerators, Washing machines, ACs, Smart home devices)
  - **Fashion & Clothing** (Men, Women, Kids segments & 27 subcategories)
  - **Groceries** (27 subcategories including Rice, Wheat, Atta, Pulses, Dal, Spices, Dairy, Fruits, Vegetables, Dry fruits, Snacks, Cleaning & Hygiene)
  - **Home & Living** (12 subcategories: Furniture, Beds, Sofas, Tables, Chairs, Kitchen, Cookware, Lighting, Decor, Bedsheets, Curtains, Storage)
  - **Beauty & Personal Care** (Skincare, Haircare, Perfumes, Makeup, Grooming, Accessories)
  - **Sports & Fitness** (Gym equipment, Dumbbells, Sportswear, Cricket, Football, Badminton, Yoga, Fitness accessories)
- **SCR Gaming Zone (4 Playable Games)**:
  - **Spin The Wheel** (3D Three.js metallic wheel with 5%–25% demo coupons)
  - **Catch The Coins** (HTML5 Canvas arcade supporting mouse, keyboard, and touch)
  - **Memory Challenge** (3D card-flip product matching puzzle)
  - **Daily Rewards** (7-day streak ladder + points-to-coupon redemption)
  - Server-side cooldowns prevent refresh farming, with muteable Web Audio SFX.
- **Full Cart, Coupons, Simulated Checkout & Order Tracking**: Live INR totals, savings calculation, 4 simulated payment options (`Demo UPI`, `Demo Card`, `COD Simulation`, `SCR Demo Wallet`), `"DEMO PAYMENT SUCCESSFUL"` animation, and live order tracking timeline.
- **RBAC Admin Dashboard (`/admin`)**: Protected admin console for Analytics, Product CRUD, Stock, Categories, Demo Order status updates, Coupons, and Users.

## Running Locally

```bash
npm install
npm run dev
```

- Frontend Dev Server: `http://localhost:5173`
- Backend Express API: `http://localhost:4000`
- Production Build & Start:
  ```bash
  npm run build
  npm start
  ```

### Database Modes
- **Automatic Local Persistent Mode (Default)**: Automatically seeds and persists data to `server/data/db.json` with zero external credentials required.
- **PostgreSQL / Supabase Mode (Optional)**: Set `DATABASE_URL` in `.env` (see `.env.example` and `server/db/schema.sql`).

### Demo Credentials (Evaluators)
- **Demo Customer**: `demo@scr.shop` / `Demo@1234` (or use 1-click Demo Customer sign-in / Guest browsing)
- **Demo Admin**: `admin@scr.shop` / `Admin@1234` (via `/admin`)
