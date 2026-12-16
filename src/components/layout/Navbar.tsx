import React, { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Bell,
  Gamepad2,
  Heart,
  History,
  LogOut,
  Menu,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { SCRLogo } from '../brand/SCRLogo';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { useSound } from '../../context/SoundContext';
import { useNotification } from '../../context/NotificationContext';
import { apiFetch } from '../../utils/api';
import { formatINR } from '../../utils/format';

interface Suggestion {
  id: string;
  name: string;
  brand: string;
  categorySlug: string;
  subcategory: string;
  finalPriceInr: number;
  image: string;
}

const SEARCH_HISTORY_KEY = 'scr_search_history';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Electronics', to: '/category/electronics' },
  { label: 'Fashion', to: '/category/fashion' },
  { label: 'Groceries', to: '/category/groceries' },
  { label: 'Home & Living', to: '/category/home-living' },
  { label: 'Beauty', to: '/category/beauty' },
  { label: 'Sports', to: '/category/sports' },
  { label: 'Gaming', to: '/gaming', highlight: true },
  { label: 'Offers', to: '/offers' },
];

export const Navbar: React.FC = () => {
  const { user, logout } = useAuth();
  const { cart, setDrawerOpen } = useCart();
  const { productIds: wishlistIds } = useWishlist();
  const { muted, toggleMute } = useSound();
  const { history, clearHistory } = useNotification();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState<Suggestion[]>([]);
  const [searchFocused, setSearchFocused] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [searchHistory, setSearchHistory] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(SEARCH_HISTORY_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  const searchBoxRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchBoxRef.current && !searchBoxRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const trimmed = query.trim();
    if (!trimmed) {
      setSuggestions([]);
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await apiFetch<{ suggestions: Suggestion[] }>(
          `/api/products/suggestions?q=${encodeURIComponent(trimmed)}`
        );
        setSuggestions(res.suggestions);
      } catch {
        setSuggestions([]);
      }
    }, 180);
    return () => clearTimeout(timer);
  }, [query]);

  const saveSearchTerm = (term: string) => {
    const clean = term.trim();
    if (!clean) return;
    const next = [clean, ...searchHistory.filter((x) => x.toLowerCase() !== clean.toLowerCase())].slice(0, 6);
    setSearchHistory(next);
    try {
      localStorage.setItem(SEARCH_HISTORY_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) {
      navigate('/shop');
      return;
    }
    saveSearchTerm(query);
    setSearchFocused(false);
    setMobileMenuOpen(false);
    navigate(`/shop?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <header className="sticky top-0 z-50 border-b border-silver-400/15 bg-obsidian-950/88 backdrop-blur-xl">
      {/* Top Demo Banner */}
      <div className="bg-gradient-to-r from-obsidian-900 via-obsidian-850 to-obsidian-900 border-b border-silver-400/10 py-1 px-4 text-center text-[11px] font-mono text-silver-300 flex items-center justify-center gap-3 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-electric-400">
          <Sparkles className="w-3 h-3" />
          <span>DEMO PLATFORM — NO REAL MONEY CHARGED</span>
        </span>
        <span className="hidden sm:inline text-silver-500">|</span>
        <Link to="/gaming" className="text-gold-400 hover:underline inline-flex items-center gap-1">
          <Gamepad2 className="w-3 h-3" /> Play Games &amp; Win Up To 25% Demo Coupons
        </Link>
      </div>

      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
        {/* Left: Mobile menu + SCR Logo */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setMobileMenuOpen((o) => !o)}
            className="lg:hidden p-2 rounded-lg border border-silver-400/15 text-silver-200 hover:border-electric-400/40"
            aria-label="Toggle navigation menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
          <Link to="/" className="shrink-0">
            <SCRLogo size="sm" />
          </Link>
        </div>

        {/* Center: Search Bar (desktop) */}
        <div ref={searchBoxRef} className="hidden md:block flex-1 max-w-md relative">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-silver-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search phones, sneakers, groceries, brands..."
              className="w-full rounded-xl border border-silver-400/15 bg-obsidian-900/90 pl-10 pr-4 py-2 text-sm text-silver-100 placeholder-silver-500 focus:border-electric-400/60 focus:outline-none"
            />
          </form>

          {/* Suggestions & Search History Dropdown */}
          {searchFocused && (suggestions.length > 0 || (query.trim() === '' && searchHistory.length > 0)) && (
            <div className="absolute left-0 right-0 mt-2 glass-panel rounded-2xl p-2 z-50 max-h-96 overflow-y-auto">
              {query.trim() === '' && searchHistory.length > 0 && (
                <div className="p-2">
                  <div className="flex items-center justify-between text-[11px] font-mono uppercase text-silver-400 mb-2">
                    <span className="inline-flex items-center gap-1">
                      <History className="w-3.5 h-3.5" /> Recent Searches
                    </span>
                    <button
                      onClick={() => {
                        setSearchHistory([]);
                        localStorage.removeItem(SEARCH_HISTORY_KEY);
                      }}
                      className="text-silver-500 hover:text-silver-200"
                    >
                      Clear
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {searchHistory.map((term) => (
                      <button
                        key={term}
                        onClick={() => {
                          setQuery(term);
                          setSearchFocused(false);
                          navigate(`/shop?q=${encodeURIComponent(term)}`);
                        }}
                        className="rounded-lg bg-obsidian-800/90 border border-silver-400/15 px-2.5 py-1 text-xs text-silver-200 hover:border-electric-400/40"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {suggestions.map((s) => (
                <button
                  key={s.id}
                  onClick={() => {
                    saveSearchTerm(s.name);
                    setSearchFocused(false);
                    navigate(`/product/${s.id}`);
                  }}
                  className="w-full flex items-center gap-3 p-2 rounded-xl hover:bg-obsidian-800/80 text-left transition-colors"
                >
                  <img
                    src={s.image}
                    alt={s.name}
                    className="w-10 h-10 rounded-lg object-contain bg-obsidian-900 p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-silver-100 truncate">{s.name}</p>
                    <p className="text-[11px] text-silver-400">
                      {s.brand} • {s.subcategory}
                    </p>
                  </div>
                  <span className="font-mono text-xs font-semibold text-electric-400 shrink-0">
                    {formatINR(s.finalPriceInr)}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2.5">
          {/* Sound Toggle */}
          <button
            onClick={toggleMute}
            className="p-2 rounded-xl border border-silver-400/15 bg-obsidian-900/70 text-silver-300 hover:text-electric-400 hover:border-electric-400/40 transition-colors"
            title={muted ? 'Unmute UI & Game Audio' : 'Mute UI & Game Audio'}
            aria-label="Toggle sound effects"
          >
            {muted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
          </button>

          {/* Notifications */}
          <div className="relative">
            <button
              onClick={() => setNotifOpen((o) => !o)}
              className="p-2 rounded-xl border border-silver-400/15 bg-obsidian-900/70 text-silver-300 hover:text-electric-400 hover:border-electric-400/40 transition-colors relative"
              aria-label="Notifications"
            >
              <Bell className="w-4 h-4" />
              {history.length > 0 && (
                <span className="absolute -top-1 -right-1 w-2 h-2 rounded-full bg-electric-500" />
              )}
            </button>
            {notifOpen && (
              <div className="absolute right-0 mt-2 w-80 glass-panel rounded-2xl p-3 z-50">
                <div className="flex items-center justify-between pb-2 mb-2 border-b border-silver-400/10">
                  <span className="text-xs font-mono uppercase tracking-wider text-silver-300">
                    Notifications
                  </span>
                  <button onClick={clearHistory} className="text-[11px] text-silver-400 hover:text-electric-400">
                    Clear all
                  </button>
                </div>
                {history.length === 0 ? (
                  <p className="text-xs text-silver-500 py-4 text-center">No recent notifications.</p>
                ) : (
                  <div className="space-y-2 max-h-64 overflow-y-auto">
                    {history.slice(0, 6).map((n) => (
                      <div key={n.id} className="rounded-xl bg-obsidian-900/70 p-2.5 border border-silver-400/10">
                        <p className="text-xs font-semibold text-silver-100">{n.title}</p>
                        <p className="text-[11px] text-silver-400 mt-0.5">{n.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Wishlist */}
          <Link
            to="/wishlist"
            className="p-2 rounded-xl border border-silver-400/15 bg-obsidian-900/70 text-silver-300 hover:text-pink-400 hover:border-pink-400/40 transition-colors relative"
            aria-label="Wishlist"
          >
            <Heart className="w-4 h-4" />
            {wishlistIds.length > 0 && (
              <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-pink-500 text-[10px] font-bold text-white flex items-center justify-center">
                {wishlistIds.length}
              </span>
            )}
          </Link>

          {/* Cart */}
          <button
            onClick={() => setDrawerOpen(true)}
            className="inline-flex items-center gap-2 rounded-xl border border-electric-400/30 bg-obsidian-900/80 px-3 py-2 text-sm font-medium text-silver-100 hover:border-electric-400 transition-colors relative"
            aria-label="Open shopping cart"
          >
            <ShoppingBag className="w-4 h-4 text-electric-400" />
            <span className="hidden sm:inline">Cart</span>
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-electric-500 text-[11px] font-bold text-obsidian-950 flex items-center justify-center">
              {cart.itemCount}
            </span>
          </button>

          {/* Auth / User */}
          {user ? (
            <div className="flex items-center gap-1.5">
              {user.role === 'admin' && (
                <Link
                  to="/admin"
                  className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-gold-400/40 bg-gold-500/10 px-3 py-2 text-xs font-semibold text-gold-300 hover:bg-gold-500/20"
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Admin
                </Link>
              )}
              <Link
                to="/account"
                className="inline-flex items-center gap-2 rounded-xl border border-silver-400/20 bg-obsidian-850 px-3 py-2 text-xs sm:text-sm font-medium text-silver-100 hover:border-electric-400/50"
              >
                <UserIcon className="w-4 h-4 text-gold-400" />
                <span className="hidden sm:inline max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
              </Link>
              <button
                onClick={logout}
                className="p-2 rounded-xl border border-silver-400/15 text-silver-400 hover:text-red-400 hover:border-red-400/40"
                title="Logout"
                aria-label="Logout"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <Link
              to="/auth"
              className="btn-gold py-2 px-3.5 text-xs sm:text-sm whitespace-nowrap"
            >
              Login / Register
            </Link>
          )}
        </div>
      </div>

      {/* Category Navigation Bar (Desktop) */}
      <nav className="hidden lg:block border-t border-silver-400/10 bg-obsidian-950/60">
        <div className="max-w-[1440px] mx-auto px-6 flex items-center justify-between h-11 text-xs font-medium">
          <div className="flex items-center gap-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `px-3 py-1.5 rounded-lg transition-colors inline-flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-electric-500/15 text-electric-400 border border-electric-400/30'
                      : item.highlight
                      ? 'text-gold-400 hover:bg-gold-400/10'
                      : 'text-silver-300 hover:text-silver-100 hover:bg-obsidian-850'
                  }`
                }
              >
                {item.highlight && <Gamepad2 className="w-3.5 h-3.5" />}
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-4 text-[11px] font-mono text-silver-400">
            <Link to="/track-order" className="hover:text-electric-400 transition-colors">
              Track Order
            </Link>
            <Link to="/admin" className="hover:text-gold-400 transition-colors">
              Admin Portal
            </Link>
          </div>
        </div>
      </nav>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-silver-400/15 bg-obsidian-950/95 px-4 py-4 space-y-4">
          <form onSubmit={handleSearchSubmit} className="relative">
            <Search className="w-4 h-4 text-silver-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search products..."
              className="input-dark pl-10"
            />
          </form>
          <div className="grid grid-cols-2 gap-2">
            {NAV_LINKS.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-silver-400/15 bg-obsidian-900/80 px-3 py-2.5 text-sm font-medium text-silver-200 hover:border-electric-400/40"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to="/track-order"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-silver-400/15 bg-obsidian-900/80 px-3 py-2.5 text-sm font-medium text-silver-200"
            >
              Track Order
            </Link>
            <Link
              to="/admin"
              onClick={() => setMobileMenuOpen(false)}
              className="rounded-xl border border-gold-400/30 bg-gold-500/10 px-3 py-2.5 text-sm font-medium text-gold-300"
            >
              Admin Portal
            </Link>
          </div>
        </div>
      )}
    </header>
  );
};
