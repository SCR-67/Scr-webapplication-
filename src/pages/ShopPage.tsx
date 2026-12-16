import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../types';
import { apiFetch } from '../utils/api';
import { ProductCard } from '../components/common/ProductCard';
import { LoadingScreen } from '../components/common/LoadingScreen';

export const ShopPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [brand, setBrand] = useState('all');
  const [maxPrice, setMaxPrice] = useState('');
  const [minRating, setMinRating] = useState('');
  const [minDiscount, setMinDiscount] = useState('');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');

  useEffect(() => {
    const paramQ = searchParams.get('q');
    if (paramQ !== null) setQ(paramQ);
  }, [searchParams]);

  useEffect(() => {
    apiFetch<{ categories: Category[] }>('/api/categories').then((r) => setCategories(r.categories));
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category !== 'all') params.set('category', category);
    if (brand !== 'all') params.set('brand', brand);
    if (maxPrice) params.set('maxPrice', maxPrice);
    if (minRating) params.set('minRating', minRating);
    if (minDiscount) params.set('minDiscount', minDiscount);
    params.set('sort', sort);

    apiFetch<{ products: Product[]; brands: string[] }>(`/api/products?${params.toString()}`)
      .then((res) => {
        if (!active) return;
        setProducts(res.products);
        setBrands(res.brands);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [q, category, brand, maxPrice, minRating, minDiscount, sort]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-electric-400">Complete Demo Catalog</p>
          <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-silver-100 mt-1">
            Explore All SCR Products
          </h1>
        </div>
        <p className="text-xs font-mono text-silver-400">
          Showing {products.length} verified sample items (Demo Data)
        </p>
      </div>

      {/* Filter Toolbar */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 space-y-4">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <div className="md:col-span-4 relative">
            <Search className="w-4 h-4 text-silver-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                if (!e.target.value) setSearchParams({});
              }}
              placeholder="Search by product, brand, category..."
              className="input-dark pl-10"
            />
          </div>

          <select value={category} onChange={(e) => setCategory(e.target.value)} className="md:col-span-2 input-dark text-sm">
            <option value="all">All Categories</option>
            {categories.map((c) => (
              <option key={c.slug} value={c.slug}>{c.name}</option>
            ))}
          </select>

          <select value={brand} onChange={(e) => setBrand(e.target.value)} className="md:col-span-2 input-dark text-sm">
            <option value="all">All Brands</option>
            {brands.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>

          <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="md:col-span-2 input-dark text-sm">
            <option value="">Max Price: Any</option>
            <option value="500">Under ₹500</option>
            <option value="2500">Under ₹2,500</option>
            <option value="10000">Under ₹10,000</option>
            <option value="50000">Under ₹50,000</option>
          </select>

          <select value={sort} onChange={(e) => setSort(e.target.value)} className="md:col-span-2 input-dark text-sm">
            <option value="popular">Sort: Popular</option>
            <option value="price_asc">Price: Low → High</option>
            <option value="price_desc">Price: High → Low</option>
            <option value="newest">Newest First</option>
            <option value="discount">Biggest Discount</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-1 border-t border-silver-400/10 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1 text-silver-400 font-mono">
              <SlidersHorizontal className="w-3.5 h-3.5" /> Quick Filters:
            </span>
            <select value={minRating} onChange={(e) => setMinRating(e.target.value)} className="rounded-lg bg-obsidian-900 border border-silver-400/15 px-2.5 py-1 text-silver-200">
              <option value="">Rating: Any</option>
              <option value="4.8">4.8★+</option>
              <option value="4.5">4.5★+</option>
            </select>
            <select value={minDiscount} onChange={(e) => setMinDiscount(e.target.value)} className="rounded-lg bg-obsidian-900 border border-silver-400/15 px-2.5 py-1 text-silver-200">
              <option value="">Discount: Any</option>
              <option value="15">15%+ Off</option>
              <option value="20">20%+ Off</option>
            </select>
          </div>
          <button
            onClick={() => {
              setQ('');
              setCategory('all');
              setBrand('all');
              setMaxPrice('');
              setMinRating('');
              setMinDiscount('');
              setSort('popular');
              setSearchParams({});
            }}
            className="text-electric-400 hover:underline inline-flex items-center gap-1"
          >
            <X className="w-3.5 h-3.5" /> Clear Filters
          </button>
        </div>
      </div>

      {loading ? (
        <LoadingScreen label="Searching Catalog..." />
      ) : products.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center">
          <p className="text-lg font-bold text-silver-100">No products matched your query</p>
          <p className="text-sm text-silver-400 mt-1">Try broadening your search keywords or clearing filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((product, idx) => (
            <ProductCard key={product.id} product={product} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};
