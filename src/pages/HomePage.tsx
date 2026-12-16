import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Clock,
  Flame,
  Gamepad2,
  Gift,
  Layers,
  ShieldCheck,
  Sparkles,
  Trophy,
  Zap,
} from 'lucide-react';
import type { Category, Product } from '../types';
import { apiFetch } from '../utils/api';
import { HeroScene3D } from '../components/3d/HeroScene3D';
import { ProductCard } from '../components/common/ProductCard';
import { CountdownTimer } from '../components/common/CountdownTimer';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { ProductImage } from '../components/common/ProductImage';
import { useWishlist } from '../context/WishlistContext';

interface HomePageProps {
  onReplayIntro?: () => void;
}

export const HomePage: React.FC<HomePageProps> = ({ onReplayIntro }) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [trending, setTrending] = useState<Product[]>([]);
  const [flashSales, setFlashSales] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const { recentlyViewed } = useWishlist();

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ categories: Category[] }>('/api/categories'),
      apiFetch<{ products: Product[] }>('/api/products?trending=true'),
      apiFetch<{ products: Product[] }>('/api/products?flashSale=true'),
    ])
      .then(([catRes, trendRes, flashRes]) => {
        if (!active) return;
        setCategories(catRes.categories);
        setTrending(trendRes.products.slice(0, 8));
        setFlashSales(flashRes.products.slice(0, 4));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) return <LoadingScreen label="Initializing SCR 3D Storefront..." />;

  return (
    <div className="space-y-20 pb-10">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-silver-400/10 bg-[radial-gradient(ellipse_at_top_right,rgba(0,212,255,0.12),transparent_55%),radial-gradient(ellipse_at_bottom_left,rgba(212,175,55,0.09),transparent_55%)]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left Copy */}
          <motion.div
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6 space-y-6 z-10"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-electric-400/30 bg-electric-500/10 px-3.5 py-1.5 text-xs font-mono uppercase tracking-widest text-electric-400">
              <Sparkles className="w-3.5 h-3.5" />
              <span>SCR Next-Gen 3D Commerce</span>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl xl:text-[54px] font-extrabold tracking-tight leading-[1.08] metallic-text">
              WELCOME TO THE FUTURE OF SHOPPING.
            </h1>

            <p className="text-base sm:text-xl text-silver-300 font-medium max-w-xl">
              Everything You Love. All in One Place.
            </p>

            <p className="text-sm text-silver-400 max-w-lg leading-relaxed">
              Explore 6 full departments—Electronics, Fashion, Groceries, Home &amp; Living, Beauty, and Sports—paired with an interactive 3D showcase and a play-to-earn Gaming Zone.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link to="/shop" className="btn-primary text-sm sm:text-base px-6 py-3.5">
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <a href="#featured-categories" className="btn-secondary text-sm sm:text-base px-6 py-3.5">
                <Layers className="w-4 h-4 text-gold-400" />
                <span>Explore Categories</span>
              </a>
              {onReplayIntro && (
                <button
                  onClick={onReplayIntro}
                  className="text-xs font-mono uppercase tracking-wider text-silver-400 hover:text-electric-400 px-3 py-2 underline underline-offset-4"
                >
                  Replay 3D Intro
                </button>
              )}
            </div>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-silver-400/10 max-w-lg">
              <div>
                <p className="font-mono text-lg sm:text-xl font-bold text-electric-400">6</p>
                <p className="text-xs text-silver-400">Departments</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-xl font-bold text-gold-400">4 Games</p>
                <p className="text-xs text-silver-400">Win Demo Coupons</p>
              </div>
              <div>
                <p className="font-mono text-lg sm:text-xl font-bold text-silver-100">₹0 Real</p>
                <p className="text-xs text-silver-400">Safe Demo Checkout</p>
              </div>
            </div>
          </motion.div>

          {/* Right 3D Interactive Scene */}
          <div className="lg:col-span-6 relative">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(0,212,255,0.14),transparent_65%)] pointer-events-none" />
            <HeroScene3D />
            <div className="text-center text-[11px] font-mono text-silver-500 -mt-3">
              Move cursor across scene for real-time 3D parallax
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED CATEGORIES (3D Animated Cards) */}
      <section id="featured-categories" className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-electric-400">Departments</p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-silver-100 mt-1">
              Featured 3D Shopping Categories
            </h2>
          </div>
          <Link to="/shop" className="text-sm text-electric-400 hover:underline inline-flex items-center gap-1">
            View Complete Catalog <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {categories.map((cat, idx) => (
            <motion.div
              key={cat.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.15 }}
              transition={{ duration: 0.4, delay: idx * 0.05 }}
              whileHover={{ y: -6, rotateX: 2, rotateY: -2 }}
              className="perspective-1000"
            >
              <Link
                to={`/category/${cat.slug}`}
                className="glass-card rounded-2xl p-5 flex items-center gap-4 h-full group relative overflow-hidden"
              >
                <div
                  className="absolute -right-10 -top-10 w-36 h-36 rounded-full blur-2xl opacity-15 group-hover:opacity-30 transition-opacity"
                  style={{ backgroundColor: cat.accentColor }}
                />
                <div className="w-24 h-24 rounded-xl bg-obsidian-900/90 border border-silver-400/15 p-2 shrink-0 overflow-hidden">
                  <ProductImage
                    src={cat.image}
                    alt={cat.name}
                    className="w-full h-full bg-transparent group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <div className="flex-1 min-w-0 relative z-10">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-display text-lg font-bold text-silver-100 group-hover:text-electric-400 transition-colors">
                      {cat.name}
                    </h3>
                    <span className="font-mono text-[11px] rounded-full border border-silver-400/20 px-2 py-0.5 text-silver-300">
                      {cat.productCount ?? cat.subcategories.length}
                    </span>
                  </div>
                  <p className="text-xs text-silver-400 mt-1.5 line-clamp-2 leading-relaxed">
                    {cat.description}
                  </p>
                  <div className="mt-3 inline-flex items-center gap-1.5 text-xs font-semibold text-electric-400">
                    <span>Explore {cat.subcategories.length} Subcategories</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </Link>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TRENDING PRODUCTS */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-gold-400 inline-flex items-center gap-1.5">
              <Flame className="w-3.5 h-3.5" /> Curated Hot Picks
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-silver-100 mt-1">
              Trending Products
            </h2>
          </div>
          <Link to="/shop?sort=popular" className="text-sm text-electric-400 hover:underline inline-flex items-center gap-1">
            See All Trending <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {trending.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      </section>

      {/* SPECIAL OFFERS & FLASH SALES */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="glass-panel rounded-3xl p-6 sm:p-8 border border-gold-400/25 relative overflow-hidden">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 border border-gold-400/35 px-3 py-1 text-xs font-mono text-gold-300 uppercase tracking-wider">
                <Zap className="w-3.5 h-3.5" /> Limited-Time Flash Sales
              </span>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-silver-100 mt-2">
                Daily Deals &amp; Lightning Drops
              </h2>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <CountdownTimer hoursFromNow={6} label="Flash Sale Ends" />
              <Link to="/offers" className="btn-gold text-sm py-2.5">
                All Offers <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {flashSales.map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </div>
      </section>

      {/* GAMING PROMOTION SECTION */}
      <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
        <div className="rounded-3xl border border-electric-400/30 bg-[linear-gradient(135deg,rgba(10,16,30,0.95)_0%,rgba(12,24,44,0.92)_50%,rgba(22,18,12,0.95)_100%)] p-7 sm:p-12 relative overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-6 space-y-5">
              <span className="inline-flex items-center gap-2 rounded-full border border-gold-400/35 bg-gold-400/10 px-3.5 py-1 text-xs font-mono uppercase tracking-widest text-gold-300">
                <Trophy className="w-3.5 h-3.5" /> SCR Gaming Zone
              </span>
              <h2 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight metallic-text">
                PLAY GAMES. WIN REWARDS.
              </h2>
              <p className="text-sm sm:text-base text-silver-300 leading-relaxed max-w-xl">
                Turn shopping into an arcade experience. Spin the 3D Metallic Wheel, Catch Falling SCR Coins, master the Memory Challenge, and build your 7-Day Daily Streak to unlock real-time demo promotional coupons up to 25% OFF!
              </p>
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link to="/gaming" className="btn-gold px-7 py-3.5 text-sm sm:text-base">
                  <Gamepad2 className="w-5 h-5" />
                  <span>Play Now</span>
                </Link>
                <Link to="/offers" className="btn-secondary px-5 py-3.5 text-sm">
                  View Active Coupons
                </Link>
              </div>
              <p className="text-[11px] font-mono text-silver-400">
                * Demo Promotional Coupons &amp; Reward Points — directly applicable in SCR Demo Cart.
              </p>
            </div>

            <div className="lg:col-span-6 grid grid-cols-2 gap-3.5">
              {[
                { title: 'Spin The Wheel', desc: '3D Metallic Wheel • Up to 25% Off', icon: Sparkles, accent: 'text-electric-400' },
                { title: 'Catch The Coins', desc: '30s Reflex Arcade • Score Bonuses', icon: Zap, accent: 'text-gold-400' },
                { title: 'Memory Challenge', desc: '3D Card Flip • Instant Promo Code', icon: ShieldCheck, accent: 'text-emerald-400' },
                { title: 'Daily Rewards', desc: '7-Day Streak Ladder • Up to 500 Pts', icon: Gift, accent: 'text-pink-400' },
              ].map((g) => (
                <Link
                  key={g.title}
                  to="/gaming"
                  className="glass-card rounded-2xl p-4 hover:border-gold-400/40 transition-all"
                >
                  <g.icon className={`w-6 h-6 ${g.accent} mb-2.5`} />
                  <h3 className="font-display text-sm sm:text-base font-bold text-silver-100">{g.title}</h3>
                  <p className="text-xs text-silver-400 mt-1">{g.desc}</p>
                </Link>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* RECENTLY VIEWED */}
      {recentlyViewed.length > 0 && (
        <section className="max-w-[1440px] mx-auto px-4 sm:px-6">
          <div className="flex items-center gap-2 mb-6">
            <Clock className="w-4 h-4 text-silver-400" />
            <h2 className="font-display text-xl sm:text-2xl font-bold text-silver-100">
              Recently Viewed
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recentlyViewed.slice(0, 4).map((product, idx) => (
              <ProductCard key={product.id} product={product} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
