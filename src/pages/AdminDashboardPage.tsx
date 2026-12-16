import React, { useCallback, useEffect, useState } from 'react';
import {
  BarChart3,
  Box,
  Edit3,
  FolderTree,
  Lock,
  PackageCheck,
  Plus,
  ShieldCheck,
  Tag,
  Trash2,
  Users,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import type { Category, Coupon, Order, Product, User } from '../types';
import { apiFetch } from '../utils/api';
import { formatDate, formatINR } from '../utils/format';

interface AnalyticsData {
  metrics: {
    totalRevenue: number;
    totalOrders: number;
    totalProducts: number;
    totalUsers: number;
    lowStockCount: number;
    activeCoupons: number;
  };
  categoryBreakdown: {
    slug: string;
    name: string;
    productCount: number;
    revenueInr: number;
    accentColor: string;
  }[];
  recentOrders: Order[];
}

export const AdminDashboardPage: React.FC = () => {
  const { user, login } = useAuth();
  const { notify } = useNotification();

  // Admin login state
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [loggingIn, setLoggingIn] = useState(false);

  const [tab, setTab] = useState<'analytics' | 'products' | 'categories' | 'orders' | 'coupons' | 'users'>('analytics');
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [productSearch, setProductSearch] = useState('');

  // Add/Edit product form
  const [editingId, setEditingId] = useState<string | null>(null);
  const [prodForm, setProdForm] = useState({
    name: '',
    brand: '',
    categorySlug: 'electronics',
    subcategory: 'Smartphones',
    priceInr: '19999',
    discountPercent: '10',
    stock: '25',
    imageUrl: '',
    description: '',
    isTrending: false,
    isFlashSale: false,
  });

  // Coupon form
  const [couponForm, setCouponForm] = useState({
    code: '',
    title: '',
    discountPercent: '15',
    minOrderInr: '499',
  });

  // New Subcategory
  const [newSubcat, setNewSubcat] = useState({ slug: 'electronics', name: '' });

  const isAdmin = user?.role === 'admin';

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    try {
      const [ana, prd, cat, ord, cpn, usr] = await Promise.all([
        apiFetch<AnalyticsData>('/api/admin/analytics'),
        apiFetch<{ products: Product[] }>('/api/products'),
        apiFetch<{ categories: Category[] }>('/api/categories'),
        apiFetch<{ orders: Order[] }>('/api/admin/orders'),
        apiFetch<{ coupons: Coupon[] }>('/api/admin/coupons'),
        apiFetch<{ users: User[] }>('/api/admin/users'),
      ]);
      setAnalytics(ana);
      setProducts(prd.products);
      setCategories(cat.categories);
      setOrders(ord.orders);
      setCoupons(cpn.coupons);
      setUsers(usr.users);
    } catch (err) {
      notify('Admin Fetch Error', (err as Error).message, 'error');
    }
  }, [isAdmin, notify]);

  useEffect(() => {
    loadAllAdminData();
  }, [loadAllAdminData]);

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    try {
      const u = await login(adminEmail, adminPassword);
      if (u.role !== 'admin') {
        notify('Access Denied', 'This account does not have Administrator privileges.', 'error');
      } else {
        notify('Admin Authenticated', 'Welcome to SCR Executive Console.', 'success');
      }
    } catch (err) {
      notify('Login Failed', (err as Error).message, 'error');
    } finally {
      setLoggingIn(false);
    }
  };

  if (!isAdmin) {
    return (
      <div className="max-w-md mx-auto px-4 py-16">
        <div className="glass-panel rounded-3xl p-7 space-y-5 border border-gold-400/30">
          <div className="text-center space-y-2">
            <div className="w-14 h-14 rounded-2xl bg-gold-500/15 border border-gold-400/35 mx-auto flex items-center justify-center">
              <Lock className="w-7 h-7 text-gold-400" />
            </div>
            <h1 className="font-display text-2xl font-bold text-silver-100">SCR Admin Console</h1>
            <p className="text-xs text-silver-400">
              Role-Based Access Control enforced. Normal customer accounts cannot access admin operations.
            </p>
            {user && user.role !== 'admin' && (
              <p className="text-xs text-red-400 bg-red-500/10 border border-red-400/25 rounded-lg p-2">
                Currently signed in as Customer ({user.email}). Sign in with an Admin account below.
              </p>
            )}
          </div>

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1">Admin Email</label>
              <input
                type="email"
                required
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                placeholder="admin@scr.shop"
                className="input-dark"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1">Admin Password</label>
              <input
                type="password"
                required
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                placeholder="••••••••"
                className="input-dark"
              />
            </div>
            <button type="submit" disabled={loggingIn} className="btn-gold w-full py-3 text-sm">
              <ShieldCheck className="w-4 h-4" />
              <span>{loggingIn ? 'Verifying...' : 'Authenticate Admin'}</span>
            </button>
          </form>

          <div className="rounded-xl bg-obsidian-900/90 border border-silver-400/15 p-3 text-[11px] font-mono text-silver-400 space-y-1">
            <p className="text-gold-400">Evaluator Demo Admin Credentials:</p>
            <p>Email: admin@scr.shop</p>
            <p>Pass: Admin@1234</p>
          </div>
        </div>
      </div>
    );
  }

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      name: prodForm.name,
      brand: prodForm.brand,
      categorySlug: prodForm.categorySlug,
      subcategory: prodForm.subcategory,
      priceInr: Number(prodForm.priceInr),
      discountPercent: Number(prodForm.discountPercent),
      stock: Number(prodForm.stock),
      images: prodForm.imageUrl.trim() ? [prodForm.imageUrl.trim()] : undefined,
      description: prodForm.description,
      isTrending: prodForm.isTrending,
      isFlashSale: prodForm.isFlashSale,
    };

    try {
      if (editingId) {
        await apiFetch(`/api/admin/products/${editingId}`, {
          method: 'PATCH',
          body: JSON.stringify(payload),
        });
        notify('Product Updated', `${prodForm.name} updated.`, 'success');
      } else {
        await apiFetch('/api/admin/products', {
          method: 'POST',
          body: JSON.stringify(payload),
        });
        notify('Product Created', `${prodForm.name} added to catalog.`, 'success');
      }
      setEditingId(null);
      setProdForm({
        name: '',
        brand: '',
        categorySlug: 'electronics',
        subcategory: 'Smartphones',
        priceInr: '19999',
        discountPercent: '10',
        stock: '25',
        imageUrl: '',
        description: '',
        isTrending: false,
        isFlashSale: false,
      });
      await loadAllAdminData();
    } catch (err) {
      notify('Save Failed', (err as Error).message, 'error');
    }
  };

  const handleDeleteProduct = async (id: string) => {
    await apiFetch(`/api/admin/products/${id}`, { method: 'DELETE' });
    notify('Deleted', 'Product removed from catalog.', 'info');
    await loadAllAdminData();
  };

  const handleOrderStatus = async (orderId: string, status: Order['orderStatus']) => {
    await apiFetch(`/api/admin/orders/${orderId}/status`, {
      method: 'PATCH',
      body: JSON.stringify({ status }),
    });
    notify('Order Updated', `${orderId} set to ${status}.`, 'success');
    await loadAllAdminData();
  };

  const handleCreateCoupon = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/admin/coupons', {
        method: 'POST',
        body: JSON.stringify({
          code: couponForm.code,
          title: couponForm.title,
          discountPercent: Number(couponForm.discountPercent),
          minOrderInr: Number(couponForm.minOrderInr),
        }),
      });
      setCouponForm({ code: '', title: '', discountPercent: '15', minOrderInr: '499' });
      notify('Coupon Created', 'New promo coupon active.', 'success');
      await loadAllAdminData();
    } catch (err) {
      notify('Error', (err as Error).message, 'error');
    }
  };

  const handleAddSubcategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSubcat.name.trim()) return;
    await apiFetch(`/api/admin/categories/${newSubcat.slug}/subcategories`, {
      method: 'POST',
      body: JSON.stringify({ subcategory: newSubcat.name.trim() }),
    });
    setNewSubcat({ ...newSubcat, name: '' });
    notify('Subcategory Added', 'Category taxonomy updated.', 'success');
    await loadAllAdminData();
  };

  const filteredProducts = products.filter(
    (p) =>
      p.name.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.brand.toLowerCase().includes(productSearch.toLowerCase()) ||
      p.categorySlug.toLowerCase().includes(productSearch.toLowerCase())
  );

  const tabs = [
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'products', label: `Products (${products.length})`, icon: Box },
    { id: 'categories', label: 'Categories', icon: FolderTree },
    { id: 'orders', label: `Demo Orders (${orders.length})`, icon: PackageCheck },
    { id: 'coupons', label: `Coupons (${coupons.length})`, icon: Tag },
    { id: 'users', label: `Users (${users.length})`, icon: Users },
  ] as const;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="glass-panel rounded-3xl p-6 flex flex-wrap items-center justify-between gap-4 border border-gold-400/25">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono uppercase tracking-widest text-gold-400">
            <ShieldCheck className="w-4 h-4" /> Executive Admin Dashboard
          </span>
          <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-silver-100 mt-1">
            SCR Store &amp; Demo Operations
          </h1>
        </div>
        <span className="text-xs font-mono text-silver-400">Signed in: {user.email}</span>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all ${
              tab === t.id
                ? 'bg-gold-400 text-obsidian-950'
                : 'border border-silver-400/15 bg-obsidian-900/75 text-silver-300 hover:border-gold-400/40'
            }`}
          >
            <t.icon className="w-4 h-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* ANALYTICS */}
      {tab === 'analytics' && analytics && (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
            {[
              { label: 'Demo Revenue', val: formatINR(analytics.metrics.totalRevenue), color: 'text-gold-400' },
              { label: 'Demo Orders', val: analytics.metrics.totalOrders, color: 'text-electric-400' },
              { label: 'Catalog Products', val: analytics.metrics.totalProducts, color: 'text-silver-100' },
              { label: 'Registered Users', val: analytics.metrics.totalUsers, color: 'text-emerald-400' },
              { label: 'Low Stock (≤10)', val: analytics.metrics.lowStockCount, color: 'text-red-400' },
              { label: 'Active Coupons', val: analytics.metrics.activeCoupons, color: 'text-pink-400' },
            ].map((m) => (
              <div key={m.label} className="glass-panel rounded-2xl p-4">
                <p className="text-[11px] font-mono uppercase text-silver-400">{m.label}</p>
                <p className={`font-mono text-xl sm:text-2xl font-extrabold mt-1 ${m.color}`}>{m.val}</p>
              </div>
            ))}
          </div>

          <div className="glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-silver-100">Category Catalog &amp; Revenue Breakdown</h2>
            <div className="space-y-3">
              {analytics.categoryBreakdown.map((c) => {
                const maxRev = Math.max(1, ...analytics.categoryBreakdown.map((x) => x.revenueInr));
                const widthPct = Math.max(8, Math.round((c.revenueInr / maxRev) * 100));
                return (
                  <div key={c.slug} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-semibold text-silver-200">
                        {c.name} ({c.productCount} products)
                      </span>
                      <span className="font-mono text-silver-300">{formatINR(c.revenueInr)}</span>
                    </div>
                    <div className="h-2.5 rounded-full bg-obsidian-900 overflow-hidden">
                      <div
                        className="h-full rounded-full transition-all duration-500"
                        style={{ width: `${widthPct}%`, backgroundColor: c.accentColor }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* PRODUCTS */}
      {tab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 glass-panel rounded-2xl p-5 h-fit space-y-4">
            <h2 className="font-display text-lg font-bold text-silver-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-electric-400" />
              {editingId ? 'Edit Product' : 'Add New Product'}
            </h2>
            <form onSubmit={handleSaveProduct} className="space-y-3 text-sm">
              <input required value={prodForm.name} onChange={(e) => setProdForm({ ...prodForm, name: e.target.value })} placeholder="Product Name" className="input-dark" />
              <input required value={prodForm.brand} onChange={(e) => setProdForm({ ...prodForm, brand: e.target.value })} placeholder="Brand" className="input-dark" />
              <div className="grid grid-cols-2 gap-2.5">
                <select value={prodForm.categorySlug} onChange={(e) => setProdForm({ ...prodForm, categorySlug: e.target.value })} className="input-dark">
                  {categories.map((c) => (
                    <option key={c.slug} value={c.slug}>{c.name}</option>
                  ))}
                </select>
                <input required value={prodForm.subcategory} onChange={(e) => setProdForm({ ...prodForm, subcategory: e.target.value })} placeholder="Subcategory" className="input-dark" />
              </div>
              <div className="grid grid-cols-3 gap-2.5">
                <input required type="number" value={prodForm.priceInr} onChange={(e) => setProdForm({ ...prodForm, priceInr: e.target.value })} placeholder="MRP ₹" className="input-dark" />
                <input required type="number" value={prodForm.discountPercent} onChange={(e) => setProdForm({ ...prodForm, discountPercent: e.target.value })} placeholder="Disc %" className="input-dark" />
                <input required type="number" value={prodForm.stock} onChange={(e) => setProdForm({ ...prodForm, stock: e.target.value })} placeholder="Stock" className="input-dark" />
              </div>
              <input value={prodForm.imageUrl} onChange={(e) => setProdForm({ ...prodForm, imageUrl: e.target.value })} placeholder="Image URL (optional)" className="input-dark" />
              <textarea rows={2} value={prodForm.description} onChange={(e) => setProdForm({ ...prodForm, description: e.target.value })} placeholder="Description" className="input-dark" />
              <div className="flex gap-4 text-xs text-silver-300">
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={prodForm.isTrending} onChange={(e) => setProdForm({ ...prodForm, isTrending: e.target.checked })} />
                  Trending
                </label>
                <label className="inline-flex items-center gap-1.5">
                  <input type="checkbox" checked={prodForm.isFlashSale} onChange={(e) => setProdForm({ ...prodForm, isFlashSale: e.target.checked })} />
                  Flash Sale
                </label>
              </div>
              <div className="flex gap-2">
                <button type="submit" className="btn-primary flex-1 text-xs">
                  {editingId ? 'Save Changes' : 'Add Product'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => setEditingId(null)}
                    className="btn-secondary text-xs"
                  >
                    Cancel
                  </button>
                )}
              </div>
            </form>
          </div>

          <div className="lg:col-span-8 glass-panel rounded-2xl p-5 space-y-4">
            <input
              value={productSearch}
              onChange={(e) => setProductSearch(e.target.value)}
              placeholder="Filter products by name, brand, or category..."
              className="input-dark"
            />
            <div className="overflow-x-auto max-h-[540px] overflow-y-auto">
              <table className="w-full text-left text-xs">
                <thead className="border-b border-silver-400/15 font-mono text-silver-400 uppercase">
                  <tr>
                    <th className="py-2.5 pr-3">Product</th>
                    <th className="py-2.5 pr-3">Category</th>
                    <th className="py-2.5 pr-3">Final ₹</th>
                    <th className="py-2.5 pr-3">Stock</th>
                    <th className="py-2.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-silver-400/10">
                  {filteredProducts.map((p) => (
                    <tr key={p.id} className="hover:bg-obsidian-900/50">
                      <td className="py-2.5 pr-3">
                        <p className="font-semibold text-silver-100">{p.name}</p>
                        <p className="text-[11px] text-silver-400">{p.brand} • {p.subcategory}</p>
                      </td>
                      <td className="py-2.5 pr-3 capitalize text-silver-300">{p.categorySlug}</td>
                      <td className="py-2.5 pr-3 font-mono text-electric-400">{formatINR(p.finalPriceInr)}</td>
                      <td className="py-2.5 pr-3 font-mono">{p.stock}</td>
                      <td className="py-2.5 text-right space-x-2">
                        <button
                          onClick={() => {
                            setEditingId(p.id);
                            setProdForm({
                              name: p.name,
                              brand: p.brand,
                              categorySlug: p.categorySlug,
                              subcategory: p.subcategory,
                              priceInr: String(p.priceInr),
                              discountPercent: String(p.discountPercent),
                              stock: String(p.stock),
                              imageUrl: p.images[0] || '',
                              description: p.description,
                              isTrending: p.isTrending,
                              isFlashSale: p.isFlashSale,
                            });
                          }}
                          className="p-1.5 text-silver-300 hover:text-electric-400"
                          title="Edit"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDeleteProduct(p.id)}
                          className="p-1.5 text-silver-500 hover:text-red-400"
                          title="Delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* CATEGORIES */}
      {tab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 glass-panel rounded-2xl p-5 h-fit space-y-4">
            <h2 className="font-display text-lg font-bold text-silver-100">Add Subcategory</h2>
            <form onSubmit={handleAddSubcategory} className="space-y-3">
              <select
                value={newSubcat.slug}
                onChange={(e) => setNewSubcat({ ...newSubcat, slug: e.target.value })}
                className="input-dark"
              >
                {categories.map((c) => (
                  <option key={c.slug} value={c.slug}>{c.name}</option>
                ))}
              </select>
              <input
                required
                value={newSubcat.name}
                onChange={(e) => setNewSubcat({ ...newSubcat, name: e.target.value })}
                placeholder="New Subcategory Name"
                className="input-dark"
              />
              <button type="submit" className="btn-primary w-full text-xs">Add Subcategory</button>
            </form>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {categories.map((c) => (
              <div key={c.id} className="glass-panel rounded-2xl p-5 space-y-2">
                <h3 className="font-display font-bold text-silver-100">{c.name}</h3>
                <p className="text-xs text-silver-400">{c.subcategories.length} subcategories</p>
                <div className="flex flex-wrap gap-1 pt-1">
                  {c.subcategories.slice(0, 12).map((s) => (
                    <span key={s} className="rounded bg-obsidian-900 border border-silver-400/15 px-2 py-0.5 text-[10px] text-silver-300">
                      {s}
                    </span>
                  ))}
                  {c.subcategories.length > 12 && (
                    <span className="text-[10px] text-silver-500">+{c.subcategories.length - 12} more</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="glass-panel rounded-2xl p-5 space-y-4 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-silver-400/15 font-mono text-silver-400 uppercase">
              <tr>
                <th className="py-2.5 pr-4">Order ID</th>
                <th className="py-2.5 pr-4">Customer</th>
                <th className="py-2.5 pr-4">Total</th>
                <th className="py-2.5 pr-4">Payment</th>
                <th className="py-2.5 pr-4">Date</th>
                <th className="py-2.5">Update Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver-400/10">
              {orders.map((o) => (
                <tr key={o.id}>
                  <td className="py-3 pr-4 font-mono text-electric-400 font-bold">{o.id}</td>
                  <td className="py-3 pr-4">
                    <p className="font-semibold text-silver-100">{o.customerName}</p>
                    <p className="text-[11px] text-silver-400">{o.email}</p>
                  </td>
                  <td className="py-3 pr-4 font-mono">{formatINR(o.totalInr)}</td>
                  <td className="py-3 pr-4 font-mono text-[11px]">{o.paymentMethod}</td>
                  <td className="py-3 pr-4 text-silver-400">{formatDate(o.createdAt)}</td>
                  <td className="py-3">
                    <select
                      value={o.orderStatus}
                      onChange={(e) => handleOrderStatus(o.id, e.target.value as Order['orderStatus'])}
                      className="rounded-lg border border-silver-400/20 bg-obsidian-900 px-2.5 py-1.5 text-xs text-silver-100"
                    >
                      {['Processing', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered', 'Cancelled'].map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COUPONS */}
      {tab === 'coupons' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-4 glass-panel rounded-2xl p-5 h-fit space-y-4">
            <h2 className="font-display text-lg font-bold text-silver-100">Create Demo Coupon</h2>
            <form onSubmit={handleCreateCoupon} className="space-y-3">
              <input required value={couponForm.code} onChange={(e) => setCouponForm({ ...couponForm, code: e.target.value })} placeholder="Code (e.g. SCRMEGA25)" className="input-dark uppercase font-mono" />
              <input required value={couponForm.title} onChange={(e) => setCouponForm({ ...couponForm, title: e.target.value })} placeholder="Description" className="input-dark" />
              <div className="grid grid-cols-2 gap-2.5">
                <input required type="number" value={couponForm.discountPercent} onChange={(e) => setCouponForm({ ...couponForm, discountPercent: e.target.value })} placeholder="Discount %" className="input-dark" />
                <input required type="number" value={couponForm.minOrderInr} onChange={(e) => setCouponForm({ ...couponForm, minOrderInr: e.target.value })} placeholder="Min Order ₹" className="input-dark" />
              </div>
              <button type="submit" className="btn-gold w-full text-xs">Create Coupon</button>
            </form>
          </div>
          <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 gap-4">
            {coupons.map((c) => (
              <div key={c.code} className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3">
                <div>
                  <p className="font-mono font-bold text-gold-400">{c.code} ({c.discountPercent}%)</p>
                  <p className="text-xs text-silver-300">{c.title}</p>
                  <p className="text-[11px] font-mono text-silver-500">Source: {c.source} • Min ₹{c.minOrderInr}</p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/admin/coupons/${c.code}/toggle`, { method: 'PATCH' });
                      loadAllAdminData();
                    }}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-mono ${
                      c.isActive ? 'bg-emerald-500/20 text-emerald-300' : 'bg-obsidian-800 text-silver-400'
                    }`}
                  >
                    {c.isActive ? 'Active' : 'Paused'}
                  </button>
                  <button
                    onClick={async () => {
                      await apiFetch(`/api/admin/coupons/${c.code}`, { method: 'DELETE' });
                      loadAllAdminData();
                    }}
                    className="p-1.5 text-silver-500 hover:text-red-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* USERS */}
      {tab === 'users' && (
        <div className="glass-panel rounded-2xl p-5 overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-silver-400/15 font-mono text-silver-400 uppercase">
              <tr>
                <th className="py-2.5 pr-4">Name</th>
                <th className="py-2.5 pr-4">Email</th>
                <th className="py-2.5 pr-4">Role</th>
                <th className="py-2.5 pr-4">Reward Points</th>
                <th className="py-2.5">Demo Wallet</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-silver-400/10">
              {users.map((u) => (
                <tr key={u.id}>
                  <td className="py-3 pr-4 font-semibold text-silver-100">{u.name}</td>
                  <td className="py-3 pr-4 font-mono text-silver-300">{u.email}</td>
                  <td className="py-3 pr-4">
                    <span className={`rounded px-2 py-0.5 text-[10px] font-mono uppercase ${u.role === 'admin' ? 'bg-gold-500/20 text-gold-300' : 'bg-electric-500/15 text-electric-400'}`}>
                      {u.role}
                    </span>
                  </td>
                  <td className="py-3 pr-4 font-mono text-gold-400">{u.rewardPoints} pts</td>
                  <td className="py-3 font-mono text-silver-200">{formatINR(u.demoWalletBalance)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};
