import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  Banknote,
  CheckCircle2,
  CreditCard,
  PackageCheck,
  ShieldCheck,
  Smartphone,
  Truck,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import type { Order } from '../types';
import { apiFetch } from '../utils/api';
import { formatINR } from '../utils/format';
import { soundFX } from '../utils/sound';

export const CheckoutPage: React.FC = () => {
  const { user, coupons, refreshUser } = useAuth();
  const { cart, refreshCart, applyCoupon } = useCart();
  const { notify } = useNotification();

  const [customerName, setCustomerName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [pinCode, setPinCode] = useState('');
  const [deliveryOption, setDeliveryOption] = useState<'standard' | 'express'>('standard');
  const [paymentMethod, setPaymentMethod] = useState<'demo_upi' | 'demo_card' | 'cod_sim' | 'demo_wallet'>('demo_upi');
  const [demoUpiId, setDemoUpiId] = useState('demo@scrupi');
  const [couponInput, setCouponInput] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [completedOrder, setCompletedOrder] = useState<Order | null>(null);

  useEffect(() => {
    if (user) {
      setCustomerName((prev) => prev || user.name);
      setEmail((prev) => prev || user.email);
      setPhone((prev) => prev || user.phone || '+91 98765 43210');
      const defAddr = user.addresses.find((a) => a.isDefault) || user.addresses[0];
      if (defAddr) {
        setStreet((prev) => prev || defAddr.street);
        setCity((prev) => prev || defAddr.city);
        setState((prev) => prev || defAddr.state);
        setPinCode((prev) => prev || defAddr.pinCode);
      }
    }
  }, [user]);

  const deliveryFee =
    cart.items.length === 0
      ? 0
      : deliveryOption === 'express'
      ? 99
      : cart.discountedSubtotalInr >= 999
      ? 0
      : 79;

  const finalTotal = Math.max(0, cart.discountedSubtotalInr - cart.couponDiscountInr + deliveryFee);

  const handleCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await apiFetch<{ order: Order; message: string }>('/api/orders/checkout', {
        method: 'POST',
        body: JSON.stringify({
          customerName,
          email,
          phone,
          street,
          city,
          state,
          pinCode,
          deliveryOption,
          paymentMethod,
        }),
      });
      soundFX.win();
      setCompletedOrder(res.order);
      await refreshCart();
      await refreshUser();
      notify('DEMO PAYMENT SUCCESSFUL', `Order ${res.order.id} generated.`, 'success');
    } catch (err) {
      notify('Checkout Error', (err as Error).message, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (completedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-12">
        <motion.div
          initial={{ opacity: 0, scale: 0.94, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 0.5 }}
          className="glass-panel rounded-3xl p-7 sm:p-10 text-center space-y-6 border border-emerald-400/35"
        >
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: 'spring', stiffness: 220, delay: 0.15 }}
            className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-400 mx-auto flex items-center justify-center"
          >
            <CheckCircle2 className="w-11 h-11 text-emerald-400" />
          </motion.div>

          <div className="space-y-2">
            <span className="inline-block rounded-full bg-emerald-500/15 border border-emerald-400/30 px-4 py-1 text-xs font-mono uppercase tracking-widest text-emerald-300">
              No Real Money Charged — Simulation Complete
            </span>
            <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-silver-100">
              DEMO PAYMENT SUCCESSFUL
            </h1>
            <p className="text-sm text-silver-300">
              Thank you, <span className="font-semibold text-silver-100">{completedOrder.customerName}</span>! Your simulated SCR order is confirmed.
            </p>
          </div>

          <div className="rounded-2xl bg-obsidian-900/90 border border-silver-400/15 p-5 text-left space-y-3">
            <div className="flex flex-wrap justify-between gap-2 pb-3 border-b border-silver-400/10">
              <div>
                <p className="text-[11px] font-mono uppercase text-silver-400">Demo Order ID</p>
                <p className="font-mono text-lg font-bold text-electric-400">{completedOrder.id}</p>
              </div>
              <div className="text-right">
                <p className="text-[11px] font-mono uppercase text-silver-400">Demo Total</p>
                <p className="font-mono text-lg font-bold text-gold-400">{formatINR(completedOrder.totalInr)}</p>
              </div>
            </div>
            <div className="text-xs text-silver-300 space-y-1">
              <p><span className="text-silver-400">Payment Mode:</span> {completedOrder.paymentMethod.replace('_', ' ').toUpperCase()}</p>
              <p><span className="text-silver-400">Delivery To:</span> {completedOrder.shippingAddress.street}, {completedOrder.shippingAddress.city}, {completedOrder.shippingAddress.state} - {completedOrder.shippingAddress.pinCode}</p>
              <p><span className="text-silver-400">Items:</span> {completedOrder.items.length} product(s) • Total Demo Savings {formatINR(completedOrder.totalSavingsInr)}</p>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link to={`/track-order?id=${completedOrder.id}`} className="btn-primary">
              <PackageCheck className="w-4 h-4" />
              <span>Track Demo Order</span>
            </Link>
            <Link to="/account" className="btn-secondary">
              View Order History
            </Link>
            <Link to="/shop" className="btn-gold">
              Continue Shopping
            </Link>
          </div>
        </motion.div>
      </div>
    );
  }

  if (cart.items.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-silver-100">Nothing to Checkout</h1>
        <p className="text-sm text-silver-400">Add items to your SCR cart before proceeding to demo checkout.</p>
        <Link to="/shop" className="btn-primary">Explore Catalog</Link>
      </div>
    );
  }

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Safety Banner */}
      <div className="rounded-2xl border border-gold-400/35 bg-gold-500/10 p-4 flex items-center gap-3 text-xs sm:text-sm text-gold-200">
        <AlertTriangle className="w-5 h-5 text-gold-400 shrink-0" />
        <div>
          <strong className="font-semibold">COLLEGE / DEMO PROJECT — NO REAL MONEY CHARGED:</strong> This checkout simulates order placement. Never enter real bank card numbers, CVVs, or UPI PINs.
        </div>
      </div>

      <h1 className="font-display text-3xl font-extrabold text-silver-100">Demo Checkout</h1>

      <form onSubmit={handleCheckout} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Shipping + Delivery + Payment */}
        <div className="lg:col-span-7 space-y-6">
          {/* Shipping Details */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-silver-100">1. Shipping Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">Full Name *</label>
                <input required value={customerName} onChange={(e) => setCustomerName(e.target.value)} className="input-dark" placeholder="Aarav Sharma" />
              </div>
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">Email *</label>
                <input required type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="input-dark" placeholder="aarav@example.com" />
              </div>
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">Phone Number *</label>
                <input required value={phone} onChange={(e) => setPhone(e.target.value)} className="input-dark" placeholder="+91 98765 43210" />
              </div>
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">PIN Code *</label>
                <input required value={pinCode} onChange={(e) => setPinCode(e.target.value)} className="input-dark" placeholder="500081" />
              </div>
              <div className="sm:col-span-2">
                <label className="block text-xs font-mono text-silver-400 mb-1">Delivery Address *</label>
                <input required value={street} onChange={(e) => setStreet(e.target.value)} className="input-dark" placeholder="House/Flat No., Street, Landmark" />
              </div>
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">City *</label>
                <input required value={city} onChange={(e) => setCity(e.target.value)} className="input-dark" placeholder="Hyderabad" />
              </div>
              <div>
                <label className="block text-xs font-mono text-silver-400 mb-1">State *</label>
                <input required value={state} onChange={(e) => setState(e.target.value)} className="input-dark" placeholder="Telangana" />
              </div>
            </div>
          </div>

          {/* Delivery Option */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-silver-100">2. Delivery Options</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setDeliveryOption('standard')}
                className={`rounded-xl p-4 border text-left transition-all ${
                  deliveryOption === 'standard'
                    ? 'border-electric-400 bg-electric-500/10'
                    : 'border-silver-400/15 bg-obsidian-900/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-silver-100 inline-flex items-center gap-1.5">
                    <Truck className="w-4 h-4 text-electric-400" /> Standard Demo
                  </span>
                  <span className="font-mono text-xs font-bold text-emerald-400">
                    {cart.discountedSubtotalInr >= 999 ? 'FREE' : '₹79'}
                  </span>
                </div>
                <p className="text-xs text-silver-400 mt-1">3-5 Business Days (Free above ₹999)</p>
              </button>

              <button
                type="button"
                onClick={() => setDeliveryOption('express')}
                className={`rounded-xl p-4 border text-left transition-all ${
                  deliveryOption === 'express'
                    ? 'border-gold-400 bg-gold-500/10'
                    : 'border-silver-400/15 bg-obsidian-900/70'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm text-silver-100">Express Priority</span>
                  <span className="font-mono text-xs font-bold text-gold-400">₹99</span>
                </div>
                <p className="text-xs text-silver-400 mt-1">Next-Day Simulated Air Dispatch</p>
              </button>
            </div>
          </div>

          {/* Demo Payment Method */}
          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-silver-100">3. Simulated Payment Method</h2>
              <span className="text-[11px] font-mono text-emerald-400 inline-flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Demo Mode Only
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[
                { id: 'demo_upi', label: 'Demo UPI', desc: 'Instant simulated UPI confirmation', icon: Smartphone },
                { id: 'demo_card', label: 'Demo Credit / Debit Card', desc: 'Pre-filled test card (no real input)', icon: CreditCard },
                { id: 'cod_sim', label: 'Cash on Delivery Simulation', desc: 'Simulated pay-at-doorstep', icon: Banknote },
                { id: 'demo_wallet', label: 'SCR Demo Wallet', desc: `Demo Balance: ${formatINR(user?.demoWalletBalance ?? 2500)}`, icon: Wallet },
              ].map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setPaymentMethod(m.id as typeof paymentMethod)}
                  className={`rounded-xl p-4 border text-left transition-all flex items-start gap-3 ${
                    paymentMethod === m.id
                      ? 'border-electric-400 bg-electric-500/10'
                      : 'border-silver-400/15 bg-obsidian-900/70 hover:border-silver-400/35'
                  }`}
                >
                  <m.icon className="w-5 h-5 text-electric-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-semibold text-silver-100">{m.label}</p>
                    <p className="text-xs text-silver-400 mt-0.5">{m.desc}</p>
                  </div>
                </button>
              ))}
            </div>

            {paymentMethod === 'demo_upi' && (
              <div className="rounded-xl bg-obsidian-900/80 border border-silver-400/15 p-4 space-y-2">
                <label className="block text-xs font-mono text-silver-400">Simulated Demo UPI Handle (No PIN required)</label>
                <input value={demoUpiId} onChange={(e) => setDemoUpiId(e.target.value)} className="input-dark font-mono text-sm" />
              </div>
            )}

            {paymentMethod === 'demo_card' && (
              <div className="rounded-xl bg-obsidian-900/80 border border-silver-400/15 p-4 text-xs text-silver-300 space-y-1">
                <p className="font-mono text-electric-400">TEST CARD PRESET: •••• •••• •••• 4242 (SCR DEMO VISA)</p>
                <p className="text-silver-400">For security, real credit/debit card numbers and CVVs are never collected.</p>
              </div>
            )}
          </div>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="glass-panel rounded-2xl p-6 space-y-5 sticky top-28">
            <h2 className="font-display text-xl font-bold text-silver-100">Order Summary</h2>

            <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
              {cart.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between gap-3 text-sm">
                  <div className="flex items-center gap-3 min-w-0">
                    <img src={item.product.images[0]} alt={item.product.name} className="w-11 h-11 rounded-lg object-contain bg-obsidian-900 p-1 shrink-0" />
                    <div className="min-w-0">
                      <p className="text-silver-100 font-medium truncate">{item.product.name}</p>
                      <p className="text-xs text-silver-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-mono font-semibold text-silver-200 shrink-0">
                    {formatINR(item.product.finalPriceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon Apply */}
            <div className="pt-3 border-t border-silver-400/15 space-y-2">
              <div className="flex gap-2">
                <input
                  type="text"
                  value={couponInput}
                  onChange={(e) => setCouponInput(e.target.value)}
                  placeholder="Promo coupon code"
                  className="input-dark font-mono text-xs uppercase"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!couponInput.trim()) return;
                    applyCoupon(couponInput.trim()).catch((err) => notify('Coupon Error', err.message, 'error'));
                  }}
                  className="btn-secondary px-4 py-2 text-xs shrink-0"
                >
                  Apply
                </button>
              </div>
              {coupons.length > 0 && !cart.appliedCoupon && (
                <div className="flex flex-wrap gap-1.5">
                  {coupons.slice(0, 3).map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => applyCoupon(c.code).catch((err) => notify('Coupon Info', err.message, 'info'))}
                      className="rounded-md border border-gold-400/30 bg-gold-500/10 px-2 py-1 text-[10px] font-mono text-gold-300"
                    >
                      Use {c.code}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="space-y-2 pt-3 border-t border-silver-400/15 text-sm">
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
                <span>Delivery</span>
                <span className="font-mono">{deliveryFee === 0 ? 'FREE' : formatINR(deliveryFee)}</span>
              </div>
              <div className="pt-3 border-t border-silver-400/15 flex justify-between items-baseline">
                <span className="font-display text-lg font-bold text-silver-100">Demo Total</span>
                <span className="font-mono text-2xl font-extrabold text-electric-400">
                  {formatINR(finalTotal)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn-gold w-full py-4 text-sm sm:text-base justify-center"
            >
              {submitting ? 'Simulating Confirmation...' : 'Complete Demo Order (₹0 Real Charge)'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
