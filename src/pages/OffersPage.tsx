import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Flame, Sparkles, Tag, Zap } from 'lucide-react';
import type { Coupon, Product } from '../types';
import { apiFetch } from '../utils/api';
import { ProductCard } from '../components/common/ProductCard';
import { CountdownTimer } from '../components/common/CountdownTimer';
import { LoadingScreen } from '../components/common/LoadingScreen';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';

export const OffersPage: React.FC = () => {
  const [flashProducts, setFlashProducts] = useState<Product[]>([]);
  const [highDiscount, setHighDiscount] = useState<Product[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [loading, setLoading] = useState(true);

  const { applyCoupon } = useCart();
  const { notify } = useNotification();

  useEffect(() => {
    Promise.all([
      apiFetch<{ products: Product[] }>('/api/products?flashSale=true'),
      apiFetch<{ products: Product[] }>('/api/products?minDiscount=18&sort=discount'),
      apiFetch<{ coupons: Coupon[] }>('/api/games/status'),
    ])
      .then(([flashRes, discRes, gameRes]) => {
        setFlashProducts(flashRes.products);
        setHighDiscount(discRes.products.slice(0, 8));
        setCoupons(gameRes.coupons);
      })
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <LoadingScreen label="Loading Flash Sales & Offers..." />;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-gold-400/30 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-gold-400/15 border border-gold-400/35 px-3 py-1 text-xs font-mono uppercase tracking-wider text-gold-300">
            <Zap className="w-3.5 h-3.5" /> SCR Deals Hub
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-silver-100">
            Special Offers &amp; Flash Sales
          </h1>
          <p className="text-sm text-silver-400 max-w-xl">
            Combine flash-sale markdowns with Demo Promotional Coupons won in the SCR Gaming Zone.
          </p>
        </div>
        <div className="flex flex-col items-start md:items-end gap-3">
          <CountdownTimer hoursFromNow={4} label="Next Drop Refresh" />
          <Link to="/gaming" className="text-xs font-mono text-electric-400 hover:underline">
            Need more coupons? Play SCR Gaming Zone →
          </Link>
        </div>
      </div>

      {/* Claimable Promo Codes */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-bold text-silver-100 flex items-center gap-2">
          <Tag className="w-5 h-5 text-electric-400" />
          <span>Active Demo Promotional Coupons</span>
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coupons.map((c) => (
            <div key={c.code} className="glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 border border-silver-400/15">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-base font-extrabold text-gold-400 tracking-wider">
                    {c.code}
                  </span>
                  <span className="rounded-full bg-electric-500/15 border border-electric-400/30 px-2.5 py-0.5 text-xs font-bold text-electric-400">
                    {c.discountPercent}% OFF
                  </span>
                </div>
                <p className="text-sm text-silver-200 font-medium mt-1.5">{c.title}</p>
                <p className="text-xs text-silver-400 mt-1">
                  Min order ₹{c.minOrderInr.toLocaleString('en-IN')} • Demo promotional coupon
                </p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard?.writeText(c.code);
                    notify('Copied', `${c.code} copied to clipboard.`, 'info');
                  }}
                  className="btn-secondary py-2 px-3 text-xs flex-1 justify-center"
                >
                  <Copy className="w-3.5 h-3.5" /> Copy
                </button>
                <button
                  onClick={() => applyCoupon(c.code).catch((err) => notify('Coupon Info', err.message, 'info'))}
                  className="btn-primary py-2 px-3 text-xs flex-1 justify-center"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Apply to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Flash Sale Grid */}
      <section className="space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold text-silver-100 flex items-center gap-2">
            <Flame className="w-5 h-5 text-gold-400" />
            <span>Lightning Flash Deals</span>
          </h2>
          <CountdownTimer hoursFromNow={2} label="Ends In" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {flashProducts.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      </section>

      {/* Top Discount Deals */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl font-bold text-silver-100">
          Daily Mega Markdowns (18%+ Off)
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {highDiscount.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      </section>
    </div>
  );
};
