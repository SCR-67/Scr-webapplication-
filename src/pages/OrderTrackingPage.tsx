import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { CheckCircle2, Clock, Package, Search, Truck } from 'lucide-react';
import type { Order } from '../types';
import { apiFetch } from '../utils/api';
import { formatDateTime, formatINR } from '../utils/format';

const STEPS = ['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

export const OrderTrackingPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [orderIdInput, setOrderIdInput] = useState(searchParams.get('id') || 'SCR-2026-84920');
  const [order, setOrder] = useState<Order | null>(null);
  const [myOrders, setMyOrders] = useState<Order[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (id: string) => {
    if (!id.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await apiFetch<{ order: Order }>(`/api/orders/${encodeURIComponent(id.trim())}`);
      setOrder(res.order);
    } catch (err) {
      setOrder(null);
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    apiFetch<{ orders: Order[] }>('/api/orders')
      .then((res) => setMyOrders(res.orders))
      .catch(() => {});

    const initialId = searchParams.get('id') || 'SCR-2026-84920';
    fetchOrder(initialId);
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams({ id: orderIdInput.trim() });
    fetchOrder(orderIdInput);
  };

  const activeStepIndex = order ? Math.max(0, STEPS.indexOf(order.orderStatus)) : 0;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-10 space-y-8">
      <div className="space-y-2">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-electric-400">SCR Logistics Simulator</p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-silver-100">
          Track Your Demo Order
        </h1>
        <p className="text-sm text-silver-400">
          Enter any generated Demo Order ID (try sample <span className="font-mono text-gold-400">SCR-2026-84920</span>).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="glass-panel rounded-2xl p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-silver-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={orderIdInput}
            onChange={(e) => setOrderIdInput(e.target.value)}
            placeholder="Enter Demo Order ID (e.g. SCR-2026-84920)"
            className="input-dark pl-10 font-mono uppercase"
          />
        </div>
        <button type="submit" className="btn-primary px-6">Track Order</button>
      </form>

      {myOrders.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="text-silver-400 font-mono">Recent Demo Orders:</span>
          {myOrders.slice(0, 5).map((o) => (
            <button
              key={o.id}
              onClick={() => {
                setOrderIdInput(o.id);
                fetchOrder(o.id);
              }}
              className="rounded-lg border border-silver-400/20 bg-obsidian-900 px-3 py-1 font-mono text-electric-400 hover:border-electric-400"
            >
              {o.id}
            </button>
          ))}
        </div>
      )}

      {loading && <p className="text-sm text-silver-400 font-mono">Locating demo order...</p>}
      {error && (
        <div className="glass-panel rounded-2xl p-6 border border-red-400/30 text-sm text-red-300">
          {error}
        </div>
      )}

      {order && (
        <div className="glass-panel rounded-3xl p-6 sm:p-8 space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4 pb-5 border-b border-silver-400/15">
            <div>
              <p className="text-xs font-mono text-silver-400">ORDER ID</p>
              <h2 className="font-mono text-2xl font-bold text-electric-400">{order.id}</h2>
              <p className="text-xs text-silver-400 mt-1">Placed {formatDateTime(order.createdAt)}</p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-3 py-1 text-xs font-semibold text-emerald-300">
                <Truck className="w-3.5 h-3.5" /> {order.orderStatus}
              </span>
              <p className="font-mono text-lg font-bold text-silver-100 mt-2">{formatINR(order.totalInr)}</p>
            </div>
          </div>

          {/* Visual Stepper */}
          {order.orderStatus !== 'Cancelled' ? (
            <div className="grid grid-cols-5 gap-2">
              {STEPS.map((step, i) => {
                const done = i <= activeStepIndex;
                return (
                  <div key={step} className="flex flex-col items-center text-center gap-2">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center border ${
                        done
                          ? 'bg-electric-500/20 border-electric-400 text-electric-400'
                          : 'bg-obsidian-900 border-silver-400/20 text-silver-500'
                      }`}
                    >
                      {done ? <CheckCircle2 className="w-4 h-4" /> : <Clock className="w-4 h-4" />}
                    </div>
                    <span className={`text-[11px] font-medium ${done ? 'text-silver-100' : 'text-silver-500'}`}>
                      {step}
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="rounded-xl bg-red-500/10 border border-red-400/30 p-4 text-sm text-red-300">
              This demo order was cancelled.
            </div>
          )}

          {/* Timeline */}
          <div className="space-y-3">
            <h3 className="font-display text-base font-bold text-silver-100">Tracking Timeline</h3>
            <div className="space-y-3 border-l-2 border-silver-400/20 pl-4 ml-2">
              {order.timeline.map((t, idx) => (
                <div key={idx} className="relative">
                  <span className="w-2.5 h-2.5 rounded-full bg-electric-400 absolute -left-[21px] top-1.5" />
                  <p className="text-sm font-semibold text-silver-100">{t.status}</p>
                  <p className="text-xs text-silver-400">{t.note}</p>
                  <p className="text-[11px] font-mono text-silver-500 mt-0.5">{formatDateTime(t.timestamp)}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Items */}
          <div className="space-y-3 pt-4 border-t border-silver-400/15">
            <h3 className="font-display text-base font-bold text-silver-100 flex items-center gap-2">
              <Package className="w-4 h-4 text-gold-400" /> Items in Package
            </h3>
            <div className="space-y-2.5">
              {order.items.map((item) => (
                <div key={item.productId} className="flex items-center justify-between gap-3 rounded-xl bg-obsidian-900/70 p-3 border border-silver-400/10">
                  <div className="flex items-center gap-3">
                    <img src={item.image} alt={item.name} className="w-12 h-12 rounded-lg object-contain bg-obsidian-950 p-1" />
                    <div>
                      <p className="text-sm font-semibold text-silver-100">{item.name}</p>
                      <p className="text-xs text-silver-400">Qty: {item.quantity}</p>
                    </div>
                  </div>
                  <span className="font-mono text-sm font-bold text-silver-100">
                    {formatINR(item.finalPriceInr * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
