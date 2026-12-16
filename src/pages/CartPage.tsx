import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import { formatINR } from '../utils/format';
import { apiFetch } from '../utils/api';
import type { Coupon } from '../types';
import { ProductImage } from '../components/common/ProductImage';

export const CartPage: React.FC = () => {
  const { cart, updateQuantity, removeItem, applyCoupon, clearCart } = useCart();
  const { notify } = useNotification();
  const [couponInput, setCouponInput] = useState('');
  const [availableCoupons, setAvailableCoupons] = useState<Coupon[]>([]);

  useEffect(() => {
    apiFetch<{ coupons: Coupon[] }>('/api/games/status')
      .then((res) => setAvailableCoupons(res.coupons))
      .catch(() => {});
  }, []);

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!couponInput.trim()) return;
    try {
      await applyCoupon(couponInput.trim());
      setCouponInput('');
    } catch (err) {
      notify('Coupon Error', (err as Error).message, 'error');
    }
  };

  if (cart.items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-20 h-20 rounded-3xl glass-panel mx-auto flex items-center justify-center">
          <ShoppingBag className="w-10 h-10 text-silver-400" />
        </div>
        <h1 className="font-display text-3xl font-bold text-silver-100">Your Shopping Cart is Empty</h1>
        <p className="text-sm text-silver-400">
          Discover flagship electronics, fashion, groceries &amp; sports gear across SCR.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link to="/shop" className="btn-primary">Continue Shopping</Link>
          <Link to="/gaming" className="btn-gold">Win Coupons in Gaming Zone</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-electric-400">SCR Shopping Bag</p>
          <h1 className="font-display text-3xl font-extrabold text-silver-100 mt-1">
            Your Cart ({cart.itemCount} item{cart.itemCount === 1 ? '' : 's'})
          </h1>
        </div>
        <div className="flex items-center gap-3">
          <Link to="/shop" className="btn-secondary text-xs sm:text-sm py-2">
            Continue Shopping
          </Link>
          <button
            onClick={clearCart}
            className="text-xs text-red-400 hover:underline px-2 py-1"
          >
            Clear Cart
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Items */}
        <div className="lg:col-span-8 space-y-4">
          {cart.items.map((item) => (
            <div
              key={item.productId}
              className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            >
              <Link to={`/product/${item.productId}`} className="shrink-0">
                <ProductImage
                  src={item.product.images[0]}
                  alt={item.product.name}
                  className="w-24 h-24 rounded-xl p-1.5"
                />
              </Link>

              <div className="flex-1 min-w-0">
                <p className="text-xs font-mono text-silver-400">{item.product.brand}</p>
                <Link
                  to={`/product/${item.productId}`}
                  className="font-display text-base sm:text-lg font-bold text-silver-100 hover:text-electric-400 transition-colors"
                >
                  {item.product.name}
                </Link>
                <div className="mt-1.5 flex flex-wrap items-baseline gap-2.5">
                  <span className="font-mono text-base font-bold text-silver-100">
                    {formatINR(item.product.finalPriceInr)}
                  </span>
                  {item.product.discountPercent > 0 && (
                    <>
                      <span className="font-mono text-xs text-silver-500 line-through">
                        {formatINR(item.product.priceInr)}
                      </span>
                      <span className="text-xs font-semibold text-electric-400">
                        {item.product.discountPercent}% off
                      </span>
                    </>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-4 w-full sm:w-auto justify-between sm:justify-end">
                <div className="inline-flex items-center rounded-xl border border-silver-400/20 bg-obsidian-950">
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                    className="p-2 text-silver-300 hover:text-electric-400"
                    aria-label="Decrease quantity"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <span className="px-3 font-mono text-sm font-bold">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                    className="p-2 text-silver-300 hover:text-electric-400"
                    aria-label="Increase quantity"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>

                <div className="text-right min-w-[90px]">
                  <p className="font-mono text-base font-bold text-silver-100">
                    {formatINR(item.product.finalPriceInr * item.quantity)}
                  </p>
                </div>

                <button
                  onClick={() => removeItem(item.productId)}
                  className="p-2 rounded-lg text-silver-500 hover:text-red-400 hover:bg-red-500/10"
                  aria-label="Remove item"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Summary & Coupons */}
        <div className="lg:col-span-4 space-y-5">
          <div className="glass-panel rounded-2xl p-6 space-y-5 sticky top-28">
            <h2 className="font-display text-xl font-bold text-silver-100">Order Summary</h2>

            {/* Coupon Form */}
            <form onSubmit={handleApplyCoupon} className="space-y-2.5">
              <label className="text-xs font-mono uppercase tracking-wider text-silver-400 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-gold-400" /> Apply Demo Coupon
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Enter code (e.g. SCRWELCOME10)"
                  className="input-dark uppercase font-mono text-xs"
                />
                <button type="submit" className="btn-secondary px-4 py-2 text-xs shrink-0">
                  Apply
                </button>
              </div>
              {cart.appliedCoupon && (
                <div className="flex items-center justify-between rounded-xl bg-emerald-500/10 border border-emerald-400/30 px-3 py-2 text-xs">
                  <span className="font-mono font-semibold text-emerald-400">
                    {cart.appliedCoupon} applied
                  </span>
                  <button
                    type="button"
                    onClick={() => applyCoupon(null)}
                    className="text-silver-400 hover:text-silver-100"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                </div>
              )}
              {availableCoupons.length > 0 && !cart.appliedCoupon && (
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {availableCoupons.slice(0, 4).map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() =>
                        applyCoupon(c.code).catch((err) => notify('Coupon Info', err.message, 'info'))
                      }
                      className="rounded-lg border border-gold-400/25 bg-gold-500/10 px-2 py-1 text-[10px] font-mono text-gold-300 hover:border-gold-400"
                    >
                      {c.code} ({c.discountPercent}%)
                    </button>
                  ))}
                </div>
              )}
            </form>

            {/* Price Breakdown */}
            <div className="space-y-2.5 pt-3 border-t border-silver-400/15 text-sm">
              <div className="flex justify-between text-silver-300">
                <span>MRP Subtotal</span>
                <span className="font-mono">{formatINR(cart.subtotalInr)}</span>
              </div>
              <div className="flex justify-between text-emerald-400">
                <span>Product Discount</span>
                <span className="font-mono">-{formatINR(cart.productDiscountInr)}</span>
              </div>
              {cart.couponDiscountInr > 0 && (
                <div className="flex justify-between text-gold-400">
                  <span>Coupon ({cart.appliedCoupon})</span>
                  <span className="font-mono">-{formatINR(cart.couponDiscountInr)}</span>
                </div>
              )}
              <div className="flex justify-between text-silver-300">
                <span>Delivery Charges</span>
                <span className="font-mono">
                  {cart.deliveryChargeInr === 0 ? (
                    <span className="text-emerald-400">FREE</span>
                  ) : (
                    formatINR(cart.deliveryChargeInr)
                  )}
                </span>
              </div>
              <div className="pt-3 border-t border-silver-400/15 flex justify-between items-baseline">
                <span className="font-display text-lg font-bold text-silver-100">Final Total</span>
                <span className="font-mono text-2xl font-extrabold text-electric-400">
                  {formatINR(cart.totalInr)}
                </span>
              </div>
              <div className="rounded-xl bg-emerald-500/10 border border-emerald-400/25 px-3 py-2 text-xs text-emerald-300 text-center font-medium">
                You are saving {formatINR(cart.totalSavingsInr)} on this demo order!
              </div>
            </div>

            <Link to="/checkout" className="btn-primary w-full py-3.5 text-sm justify-center">
              <span>Proceed to Demo Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
