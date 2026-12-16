import React, { useEffect, useMemo, useState } from 'react';
import { useParams, useSearchParams } from 'react-router-dom';
import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import type { Category, Product } from '../types';
import { apiFetch } from '../utils/api';
import { ProductCard } from '../components/common/ProductCard';
import { LoadingScreen } from '../components/common/LoadingScreen';

const FASHION_SEGMENT_SUBCATS: Record<string, string[]> = {
  Men: ['T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Hoodies', 'Traditional wear', 'Shoes', 'Sneakers', 'Watches', 'Belts', 'Wallets'],
  Women: ['Dresses', 'Kurtis', 'Sarees', 'Tops', 'Jeans', 'Ethnic wear', 'Handbags', 'Heels', 'Flats', 'Jewellery', 'Accessories'],
  Kids: ['Boys clothing', 'Girls clothing', 'Baby clothing', 'Kids footwear', 'Toys'],
};

export const CategoryPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const [searchParams, setSearchParams] = useSearchParams();

  const [category, setCategory] = useState<Category | null>(null);
  const [products, setProducts] = useState<Product[]>([]);
  const [brands, setBrands] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [subcategory, setSubcategory] = useState(searchParams.get('sub') || 'all');
  const [segment, setSegment] = useState(searchParams.get('segment') || 'all');
  const [brand, setBrand] = useState('all');
  const [maxPrice, setMaxPrice] = useState<string>('');
  const [minRating, setMinRating] = useState<string>('');
  const [minDiscount, setMinDiscount] = useState<string>('');
  const [sort, setSort] = useState('popular');
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Reset subfilters when switching category
  useEffect(() => {
    setSubcategory(searchParams.get('sub') || 'all');
    setSegment(searchParams.get('segment') || 'all');
    setBrand('all');
    setMaxPrice('');
    setMinRating('');
    setMinDiscount('');
  }, [slug]);

  useEffect(() => {
    let active = true;
    apiFetch<{ categories: Category[] }>('/api/categories').then((res) => {
      if (!active) return;
      const found = res.categories.find((c) => c.slug === slug) || null;
      setCategory(found);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    const params = new URLSearchParams();
    if (slug) params.set('category', slug);
    if (q.trim()) params.set('q', q.trim());
    if (subcategory !== 'all') params.set('subcategory', subcategory);
    if (segment !== 'all') params.set('segment', segment);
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
  }, [slug, q, subcategory, segment, brand, maxPrice, minRating, minDiscount, sort]);

  const visibleSubcategories = useMemo(() => {
    if (!category) return [];
    if (category.slug === 'fashion' && segment !== 'all' && FASHION_SEGMENT_SUBCATS[segment]) {
      return FASHION_SEGMENT_SUBCATS[segment];
    }
    return category.subcategories;
  }, [category, segment]);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header Banner */}
      <div className="glass-panel rounded-3xl p-6 sm:p-8 relative overflow-hidden">
        <div
          className="absolute -right-12 -top-12 w-60 h-60 rounded-full blur-3xl opacity-15"
          style={{ backgroundColor: category?.accentColor || '#00D4FF' }}
        />
        <p className="text-xs font-mono uppercase tracking-[0.22em] text-electric-400">
          SCR Department
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-extrabold text-silver-100 mt-1">
          {category?.name || slug?.toUpperCase()}
        </h1>
        <p className="text-sm text-silver-300 mt-2 max-w-2xl">
          {category?.description}
        </p>

        {/* Fashion Men / Women / Kids Tabs */}
        {category?.segments && category.segments.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            {['all', ...category.segments].map((seg) => (
              <button
                key={seg}
                onClick={() => {
                  setSegment(seg);
                  setSubcategory('all');
                }}
                className={`rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                  segment === seg
                    ? 'bg-gold-400 text-obsidian-950 shadow'
                    : 'border border-silver-400/20 bg-obsidian-900/70 text-silver-200 hover:border-gold-400/50'
                }`}
              >
                {seg === 'all' ? 'All Collections' : seg}
              </button>
            ))}
          </div>
        )}

        {/* Subcategory Pills */}
        {visibleSubcategories.length > 0 && (
          <div className="mt-5 flex flex-wrap gap-2">
            <button
              onClick={() => setSubcategory('all')}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                subcategory === 'all'
                  ? 'bg-electric-500 text-obsidian-950 font-semibold'
                  : 'border border-silver-400/15 bg-obsidian-900/75 text-silver-300 hover:border-electric-400/40'
              }`}
            >
              All ({visibleSubcategories.length})
            </button>
            {visibleSubcategories.map((sub) => (
              <button
                key={sub}
                onClick={() => {
                  setSubcategory(sub);
                  setSearchParams(sub === 'all' ? {} : { sub });
                }}
                className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                  subcategory.toLowerCase() === sub.toLowerCase()
                    ? 'bg-electric-500 text-obsidian-950 font-semibold'
                    : 'border border-silver-400/15 bg-obsidian-900/75 text-silver-300 hover:border-electric-400/40'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Controls Bar */}
      <div className="flex flex-col md:flex-row gap-3 items-stretch md:items-center justify-between">
        <div className="flex flex-1 gap-2.5">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-silver-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder={`Search in ${category?.name || 'category'}...`}
              className="input-dark pl-10"
            />
          </div>
          <button
            onClick={() => setFiltersOpen((o) => !o)}
            className="btn-secondary py-2 px-4 text-xs sm:text-sm"
          >
            <SlidersHorizontal className="w-4 h-4 text-electric-400" />
            <span>Filters</span>
          </button>
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-mono text-silver-400">
            {products.length} item{products.length === 1 ? '' : 's'}
          </span>
          <select
            value={sort}
            onChange={(e) => setSort(e.target.value)}
            aria-label="Sort products"
            className="input-dark w-auto text-xs sm:text-sm"
          >
            <option value="popular">Sort: Popularity</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="newest">Sort: Newest</option>
            <option value="discount">Highest Discount</option>
          </select>
        </div>
      </div>

      {/* Expandable Filter Panel */}
      {filtersOpen && (
        <div className="glass-panel rounded-2xl p-5 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div>
            <label className="block text-xs font-mono text-silver-400 mb-1.5">Brand</label>
            <select value={brand} onChange={(e) => setBrand(e.target.value)} className="input-dark text-sm">
              <option value="all">All Brands</option>
              {brands.map((b) => (
                <option key={b} value={b}>{b}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-mono text-silver-400 mb-1.5">Max Price (₹)</label>
            <select value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="input-dark text-sm">
              <option value="">Any Price</option>
              <option value="500">Under ₹500</option>
              <option value="2000">Under ₹2,000</option>
              <option value="5000">Under ₹5,000</option>
              <option value="15000">Under ₹15,000</option>
              <option value="50000">Under ₹50,000</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-mono text-silver-400 mb-1.5">Minimum Rating</label>
            <select value={minRating} onChange={(e) => setMinRating(e.target.value)} className="input-dark text-sm">
              <option value="">All Ratings</option>
              <option value="4.8">4.8 ★ &amp; above</option>
              <option value="4.5">4.5 ★ &amp; above</option>
              <option value="4.0">4.0 ★ &amp; above</option>
            </select>
          </div>
          <div className="flex flex-col justify-between">
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1.5">Minimum Discount</label>
              <select value={minDiscount} onChange={(e) => setMinDiscount(e.target.value)} className="input-dark text-sm">
                <option value="">Any Discount</option>
                <option value="10">10% &amp; above</option>
                <option value="15">15% &amp; above</option>
                <option value="20">20% &amp; above</option>
              </select>
            </div>
            <button
              onClick={() => {
                setBrand('all');
                setMaxPrice('');
                setMinRating('');
                setMinDiscount('');
                setSubcategory('all');
                setSegment('all');
                setQ('');
              }}
              className="mt-3 text-xs text-electric-400 hover:underline inline-flex items-center gap-1 self-end"
            >
              <X className="w-3.5 h-3.5" /> Reset All Filters
            </button>
          </div>
        </div>
      )}

      {/* Results */}
      {loading ? (
        <LoadingScreen label="Loading Department Catalog..." />
      ) : products.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center space-y-3">
          <Filter className="w-10 h-10 text-silver-500 mx-auto" />
          <h3 className="font-display text-xl font-bold text-silver-100">No matching products found</h3>
          <p className="text-sm text-silver-400">Try clearing some filters or switching subcategory.</p>
          <button
            onClick={() => {
              setSubcategory('all');
              setSegment('all');
              setBrand('all');
              setMaxPrice('');
              setMinRating('');
              setMinDiscount('');
              setQ('');
            }}
            className="btn-primary text-sm mt-2"
          >
            Reset Filters
          </button>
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
