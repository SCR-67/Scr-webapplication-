import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Copy,
  Heart,
  LogOut,
  MapPin,
  Package,
  Plus,
  Settings,
  Tag,
  Trash2,
  Trophy,
  User as UserIcon,
  Wallet,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useWishlist } from '../context/WishlistContext';
import { useCart } from '../context/CartContext';
import { useNotification } from '../context/NotificationContext';
import type { Order } from '../types';
import { apiFetch } from '../utils/api';
import { formatDateTime, formatINR } from '../utils/format';
import { ProductCard } from '../components/common/ProductCard';

export const AccountPage: React.FC = () => {
  const { user, coupons, rewardEvents, logout, refreshUser } = useAuth();
  const { products: wishlistProducts } = useWishlist();
  const { applyCoupon } = useCart();
  const { notify } = useNotification();
  const navigate = useNavigate();

  const [tab, setTab] = useState<'profile' | 'orders' | 'wishlist' | 'addresses' | 'wallet' | 'settings'>('profile');
  const [orders, setOrders] = useState<Order[]>([]);

  // Profile / Settings edit
  const [editName, setEditName] = useState('');
  const [editPhone, setEditPhone] = useState('');

  // New Address form
  const [addrForm, setAddrForm] = useState({
    label: 'Home',
    fullName: '',
    phone: '',
    street: '',
    city: '',
    state: '',
    pinCode: '',
  });

  useEffect(() => {
    if (user) {
      setEditName(user.name);
      setEditPhone(user.phone);
      setAddrForm((prev) => ({ ...prev, fullName: user.name, phone: user.phone }));
    }
  }, [user]);

  useEffect(() => {
    if (!user) return;
    apiFetch<{ orders: Order[] }>('/api/orders')
      .then((res) => setOrders(res.orders))
      .catch(() => {});
  }, [user]);

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center space-y-5">
        <UserIcon className="w-14 h-14 text-electric-400 mx-auto" />
        <h1 className="font-display text-3xl font-bold text-silver-100">Sign In to View Your Account</h1>
        <p className="text-sm text-silver-400">
          Manage your demo orders, saved addresses, reward points, and coupon wallet.
        </p>
        <Link to="/auth" className="btn-primary">Go to Login / Register</Link>
      </div>
    );
  }

  const handleProfileSave = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/profile', {
        method: 'PATCH',
        body: JSON.stringify({ name: editName, phone: editPhone }),
      });
      await refreshUser();
      notify('Profile Updated', 'Your account settings have been saved.', 'success');
    } catch (err) {
      notify('Update Error', (err as Error).message, 'error');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiFetch('/api/auth/addresses', {
        method: 'POST',
        body: JSON.stringify(addrForm),
      });
      setAddrForm({ label: 'Work', fullName: user.name, phone: user.phone, street: '', city: '', state: '', pinCode: '' });
      await refreshUser();
      notify('Address Saved', 'Delivery address added to your account.', 'success');
    } catch (err) {
      notify('Error', (err as Error).message, 'error');
    }
  };

  const handleDeleteAddress = async (id: string) => {
    await apiFetch(`/api/auth/addresses/${id}`, { method: 'DELETE' });
    await refreshUser();
    notify('Removed', 'Address deleted.', 'info');
  };

  const tabs = [
    { id: 'profile', label: 'Profile', icon: UserIcon },
    { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
    { id: 'wishlist', label: `Wishlist (${wishlistProducts.length})`, icon: Heart },
    { id: 'addresses', label: `Addresses (${user.addresses.length})`, icon: MapPin },
    { id: 'wallet', label: 'Rewards & Coupons', icon: Trophy },
    { id: 'settings', label: 'Settings', icon: Settings },
  ] as const;

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-electric-500 to-gold-400 flex items-center justify-center font-display text-2xl font-extrabold text-obsidian-950">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-silver-100">{user.name}</h1>
            <p className="text-xs sm:text-sm font-mono text-silver-400">{user.email} • {user.role.toUpperCase()}</p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="rounded-xl bg-obsidian-900 border border-gold-400/30 px-4 py-2">
            <p className="text-[10px] font-mono text-silver-400 uppercase">Reward Points</p>
            <p className="font-mono text-lg font-bold text-gold-400">{user.rewardPoints} pts</p>
          </div>
          <div className="rounded-xl bg-obsidian-900 border border-electric-400/30 px-4 py-2">
            <p className="text-[10px] font-mono text-silver-400 uppercase">Demo Wallet</p>
            <p className="font-mono text-lg font-bold text-electric-400">{formatINR(user.demoWalletBalance)}</p>
          </div>
          <button
            onClick={() => {
              logout();
              navigate('/');
            }}
            className="btn-secondary py-2.5 px-4 text-xs text-red-300 border-red-400/30"
          >
            <LogOut className="w-4 h-4" /> Logout
          </button>
        </div>
      </div>

      {/* Nav Tabs */}
      <div className="flex flex-wrap gap-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id)}
            className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-semibold inline-flex items-center gap-2 transition-all ${
              tab === t.id
                ? 'bg-electric-500 text-obsidian-950'
                : 'border border-silver-400/15 bg-obsidian-900/75 text-silver-300 hover:border-electric-400/40'
            }`}
          >
            <t.icon className="w-4 h-4" />
            <span>{t.label}</span>
          </button>
        ))}
      </div>

      {/* PROFILE */}
      {tab === 'profile' && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <p className="text-xs font-mono text-silver-400">ACCOUNT OVERVIEW</p>
            <p className="text-lg font-bold text-silver-100">{user.name}</p>
            <p className="text-sm text-silver-300">{user.email}</p>
            <p className="text-sm text-silver-400">{user.phone || 'No phone added'}</p>
          </div>
          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <p className="text-xs font-mono text-silver-400">GAMING &amp; WALLET</p>
            <p className="text-lg font-bold text-gold-400 flex items-center gap-2">
              <Wallet className="w-5 h-5" /> {formatINR(user.demoWalletBalance)} Demo Balance
            </p>
            <p className="text-sm text-silver-300">{user.rewardPoints} Reward Points • {user.streakCount}-day streak</p>
            <Link to="/gaming" className="text-xs text-electric-400 hover:underline inline-block pt-1">
              Earn more in Gaming Zone →
            </Link>
          </div>
          <div className="glass-panel rounded-2xl p-6 space-y-2">
            <p className="text-xs font-mono text-silver-400">ORDERS &amp; SAVED ITEMS</p>
            <p className="text-lg font-bold text-electric-400">{orders.length} Demo Orders</p>
            <p className="text-sm text-silver-300">{wishlistProducts.length} Wishlist Items</p>
            <p className="text-sm text-silver-400">{user.addresses.length} Saved Addresses</p>
          </div>
        </div>
      )}

      {/* ORDERS */}
      {tab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="glass-panel rounded-2xl p-10 text-center text-sm text-silver-400">
              No demo orders yet. <Link to="/shop" className="text-electric-400 underline">Start shopping</Link>
            </div>
          ) : (
            orders.map((o) => (
              <div key={o.id} className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-base font-bold text-electric-400">{o.id}</span>
                    <span className="rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                      {o.orderStatus}
                    </span>
                  </div>
                  <p className="text-xs text-silver-400">
                    {formatDateTime(o.createdAt)} • {o.items.length} item(s) • {o.paymentMethod.replace('_', ' ').toUpperCase()}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <span className="font-mono text-lg font-bold text-silver-100">{formatINR(o.totalInr)}</span>
                  <Link to={`/track-order?id=${o.id}`} className="btn-secondary py-2 px-4 text-xs">
                    Track Order
                  </Link>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* WISHLIST */}
      {tab === 'wishlist' && (
        wishlistProducts.length === 0 ? (
          <div className="glass-panel rounded-2xl p-10 text-center text-sm text-silver-400">
            Your wishlist is empty.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {wishlistProducts.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        )
      )}

      {/* ADDRESSES */}
      {tab === 'addresses' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 glass-panel rounded-2xl p-6 space-y-4">
            <h2 className="font-display text-lg font-bold text-silver-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-electric-400" /> Add Saved Address
            </h2>
            <form onSubmit={handleAddAddress} className="space-y-3">
              <input required value={addrForm.label} onChange={(e) => setAddrForm({ ...addrForm, label: e.target.value })} placeholder="Label (Home / Office)" className="input-dark" />
              <input required value={addrForm.fullName} onChange={(e) => setAddrForm({ ...addrForm, fullName: e.target.value })} placeholder="Full Name" className="input-dark" />
              <input required value={addrForm.phone} onChange={(e) => setAddrForm({ ...addrForm, phone: e.target.value })} placeholder="Phone" className="input-dark" />
              <input required value={addrForm.street} onChange={(e) => setAddrForm({ ...addrForm, street: e.target.value })} placeholder="Street / Apartment" className="input-dark" />
              <div className="grid grid-cols-2 gap-3">
                <input required value={addrForm.city} onChange={(e) => setAddrForm({ ...addrForm, city: e.target.value })} placeholder="City" className="input-dark" />
                <input required value={addrForm.state} onChange={(e) => setAddrForm({ ...addrForm, state: e.target.value })} placeholder="State" className="input-dark" />
              </div>
              <input required value={addrForm.pinCode} onChange={(e) => setAddrForm({ ...addrForm, pinCode: e.target.value })} placeholder="PIN Code" className="input-dark" />
              <button type="submit" className="btn-primary w-full text-sm">Save Address</button>
            </form>
          </div>

          <div className="lg:col-span-7 space-y-3">
            {user.addresses.map((a) => (
              <div key={a.id} className="glass-panel rounded-2xl p-5 flex justify-between items-start gap-4">
                <div className="space-y-1 text-sm">
                  <span className="rounded-md bg-electric-500/15 border border-electric-400/30 px-2 py-0.5 text-[11px] font-mono text-electric-400">
                    {a.label}
                  </span>
                  <p className="font-semibold text-silver-100 pt-1">{a.fullName} • {a.phone}</p>
                  <p className="text-silver-400">{a.street}, {a.city}, {a.state} - {a.pinCode}</p>
                </div>
                <button onClick={() => handleDeleteAddress(a.id)} className="p-2 text-silver-500 hover:text-red-400">
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* REWARDS & COUPON WALLET */}
      {tab === 'wallet' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {coupons.map((c) => (
              <div key={c.code} className="glass-panel rounded-2xl p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-gold-400 flex items-center gap-1.5">
                    <Tag className="w-4 h-4" /> {c.code}
                  </span>
                  <span className="rounded-full bg-electric-500/15 px-2.5 py-0.5 text-xs font-bold text-electric-400">
                    {c.discountPercent}% OFF
                  </span>
                </div>
                <p className="text-xs text-silver-300">{c.title}</p>
                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      navigator.clipboard?.writeText(c.code);
                      notify('Copied', `${c.code} copied.`, 'info');
                    }}
                    className="btn-secondary py-1.5 px-3 text-xs flex-1 justify-center"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                  <button
                    onClick={() => applyCoupon(c.code).catch((err) => notify('Coupon Info', err.message, 'info'))}
                    className="btn-primary py-1.5 px-3 text-xs flex-1 justify-center"
                  >
                    Apply
                  </button>
                </div>
              </div>
            ))}
          </div>

          {rewardEvents.length > 0 && (
            <div className="glass-panel rounded-2xl p-6 space-y-3">
              <h3 className="font-display text-lg font-bold text-silver-100">Recent Points Activity</h3>
              <div className="space-y-2">
                {rewardEvents.map((ev) => (
                  <div key={ev.id} className="flex justify-between text-xs py-2 border-b border-silver-400/10">
                    <span className="text-silver-300">{ev.description}</span>
                    <span className="font-mono font-bold text-gold-400">
                      {ev.points >= 0 ? `+${ev.points}` : ev.points} pts
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* SETTINGS */}
      {tab === 'settings' && (
        <div className="max-w-lg glass-panel rounded-2xl p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-silver-100">Account Settings</h2>
          <form onSubmit={handleProfileSave} className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1">Display Name</label>
              <input value={editName} onChange={(e) => setEditName(e.target.value)} className="input-dark" required />
            </div>
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1">Phone Number</label>
              <input value={editPhone} onChange={(e) => setEditPhone(e.target.value)} className="input-dark" />
            </div>
            <button type="submit" className="btn-primary text-sm">Save Changes</button>
          </form>
        </div>
      )}
    </div>
  );
};
