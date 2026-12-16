import React, { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  CheckCircle2,
  ExternalLink,
  Heart,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Star,
  Truck,
  Zap,
  ZoomIn,
} from 'lucide-react';
import type { Product, Review } from '../types';
import { apiFetch } from '../utils/api';
import { formatDate, formatINR } from '../utils/format';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { useNotification } from '../context/NotificationContext';
import { ProductImage } from '../components/common/ProductImage';
import { ProductCard } from '../components/common/ProductCard';
import { LoadingScreen } from '../components/common/LoadingScreen';

export const ProductDetailPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist, trackRecentlyViewed } = useWishlist();
  const { user } = useAuth();
  const { notify } = useNotification();

  const [product, setProduct] = useState<Product | null>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [similar, setSimilar] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [zoomed, setZoomed] = useState(false);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [qty, setQty] = useState(1);

  const [reviewName, setReviewName] = useState('');
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (user?.name) setReviewName(user.name);
  }, [user?.name]);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setLoading(true);
    setActiveImage(0);
    setQty(1);
    apiFetch<{ product: Product; reviews: Review[]; similar: Product[] }>(`/api/products/${id}`)
      .then((res) => {
        if (!active) return;
        setProduct(res.product);
        setReviews(res.reviews);
        setSimilar(res.similar);
        trackRecentlyViewed(res.product);
      })
      .catch(() => {
        if (active) setProduct(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, trackRecentlyViewed]);

  const handleBuyNow = async () => {
    if (!product) return;
    await addToCart(product.id, qty, false);
    navigate('/checkout');
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!product || !reviewComment.trim()) return;
    setSubmittingReview(true);
    try {
      const res = await apiFetch<{ review: Review; product: Product }>(`/api/products/${product.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({
          userName: reviewName.trim() || 'SCR Shopper',
          rating: reviewRating,
          comment: reviewComment.trim(),
        }),
      });
      setReviews((prev) => [res.review, ...prev]);
      setProduct(res.product);
      setReviewComment('');
      notify('Review Submitted', 'Thank you for sharing your feedback!', 'success');
    } catch (err) {
      notify('Review Error', (err as Error).message, 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) return <LoadingScreen label="Loading Product Details..." />;

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-4">
        <h1 className="font-display text-3xl font-bold text-silver-100">Product Not Found</h1>
        <Link to="/shop" className="btn-primary">Return to Catalog</Link>
      </div>
    );
  }

  const wishlisted = isWishlisted(product.id);

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-14">
      {/* Breadcrumb */}
      <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-silver-400">
        <Link to="/" className="hover:text-electric-400">Home</Link>
        <span>/</span>
        <Link to={`/category/${product.categorySlug}`} className="hover:text-electric-400 capitalize">
          {product.categorySlug.replace('-', ' & ')}
        </Link>
        <span>/</span>
        <span className="text-silver-200">{product.subcategory}</span>
      </div>

      {/* Main Product Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Left: Gallery + Interactive Zoom */}
        <div className="lg:col-span-6 space-y-4">
          <div
            className="glass-panel rounded-3xl p-6 aspect-square relative overflow-hidden cursor-crosshair"
            onMouseEnter={() => setZoomed(true)}
            onMouseLeave={() => setZoomed(false)}
            onMouseMove={(e) => {
              const rect = e.currentTarget.getBoundingClientRect();
              const x = ((e.clientX - rect.left) / rect.width) * 100;
              const y = ((e.clientY - rect.top) / rect.height) * 100;
              setZoomOrigin({ x, y });
            }}
          >
            <div
              className="w-full h-full transition-transform duration-200 ease-out"
              style={{
                transform: zoomed ? 'scale(1.65)' : 'scale(1)',
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
            >
              <ProductImage
                src={product.images[activeImage]}
                alt={product.name}
                className="w-full h-full bg-transparent"
              />
            </div>

            <div className="absolute bottom-4 right-4 rounded-full bg-obsidian-900/80 border border-silver-400/20 px-3 py-1 text-[11px] font-mono text-silver-300 inline-flex items-center gap-1.5 pointer-events-none">
              <ZoomIn className="w-3.5 h-3.5 text-electric-400" />
              <span>Hover to Zoom</span>
            </div>
          </div>

          {product.images.length > 1 && (
            <div className="flex items-center gap-3 overflow-x-auto pb-1">
              {product.images.map((img, i) => (
                <button
                  key={`${img}-${i}`}
                  onClick={() => setActiveImage(i)}
                  className={`w-20 h-20 rounded-xl p-1.5 border transition-all shrink-0 bg-obsidian-900 ${
                    activeImage === i
                      ? 'border-electric-400 ring-2 ring-electric-400/30'
                      : 'border-silver-400/15 hover:border-silver-300/40'
                  }`}
                >
                  <ProductImage src={img} alt={`${product.name} view ${i + 1}`} className="w-full h-full bg-transparent" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Info & Purchase */}
        <div className="lg:col-span-6 space-y-6">
          <div>
            <div className="flex flex-wrap items-center gap-2.5 text-xs font-mono">
              <span className="rounded-md bg-obsidian-800 border border-silver-400/15 px-2.5 py-1 text-electric-400">
                {product.brand}
              </span>
              <span className="text-silver-400">SKU: {product.sku}</span>
              <span className="rounded-md bg-gold-400/10 border border-gold-400/25 px-2.5 py-0.5 text-gold-300">
                Sample Demo Catalog
              </span>
            </div>

            <h1 className="font-display text-2xl sm:text-4xl font-extrabold text-silver-100 mt-3 leading-tight">
              {product.name}
            </h1>

            <div className="mt-3 flex flex-wrap items-center gap-4 text-sm">
              <div className="inline-flex items-center gap-1.5 rounded-lg bg-obsidian-900 px-2.5 py-1 border border-silver-400/15">
                <Star className="w-4 h-4 fill-gold-400 text-gold-400" />
                <span className="font-mono font-bold text-silver-100">{product.rating.toFixed(1)}</span>
                <span className="text-silver-400 text-xs">({product.reviewCount} reviews)</span>
              </div>
              <span
                className={`inline-flex items-center gap-1.5 text-xs font-semibold ${
                  product.stock > 0 ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                <CheckCircle2 className="w-4 h-4" />
                {product.stock > 0 ? `In Stock (${product.stock} units available)` : 'Out of Stock'}
              </span>
            </div>
          </div>

          {/* Pricing Block */}
          <div className="glass-panel rounded-2xl p-5 space-y-2">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="font-mono text-3xl sm:text-4xl font-extrabold text-silver-100">
                {formatINR(product.finalPriceInr)}
              </span>
              {product.discountPercent > 0 && (
                <>
                  <span className="font-mono text-lg text-silver-500 line-through">
                    {formatINR(product.priceInr)}
                  </span>
                  <span className="rounded-full bg-electric-500/20 border border-electric-400/40 px-3 py-0.5 text-xs font-bold text-electric-400">
                    Save {product.discountPercent}% ({formatINR(product.priceInr - product.finalPriceInr)})
                  </span>
                </>
              )}
            </div>
            <p className="text-xs text-silver-400">
              Inclusive of demo taxes • Free standard delivery on orders ₹999+
            </p>
          </div>

          <p className="text-sm sm:text-base text-silver-300 leading-relaxed">{product.description}</p>

          {/* Quantity + Actions */}
          <div className="space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-xs font-mono uppercase tracking-wider text-silver-400">Quantity</span>
              <div className="inline-flex items-center rounded-xl border border-silver-400/20 bg-obsidian-900">
                <button
                  onClick={() => setQty((q) => Math.max(1, q - 1))}
                  className="p-2.5 text-silver-300 hover:text-electric-400"
                  aria-label="Decrease quantity"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="px-4 font-mono text-sm font-bold">{qty}</span>
                <button
                  onClick={() => setQty((q) => Math.min(product.stock || 1, q + 1))}
                  className="p-2.5 text-silver-300 hover:text-electric-400"
                  aria-label="Increase quantity"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                onClick={() => addToCart(product.id, qty, true)}
                disabled={product.stock <= 0}
                className="btn-primary flex-1 min-w-[160px] py-3.5"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>
              <button
                onClick={handleBuyNow}
                disabled={product.stock <= 0}
                className="btn-gold flex-1 min-w-[160px] py-3.5"
              >
                <Zap className="w-4 h-4" />
                <span>Buy Now (Demo)</span>
              </button>
              <button
                onClick={() => toggleWishlist(product.id)}
                className={`btn-secondary px-4 ${
                  wishlisted ? 'border-pink-400/60 text-pink-400' : ''
                }`}
                aria-label="Toggle wishlist"
              >
                <Heart className={`w-5 h-5 ${wishlisted ? 'fill-pink-400' : ''}`} />
              </button>
            </div>
          </div>

          {/* External Reference Link (clearly distinguished from SCR checkout) */}
          {product.externalReferenceUrl && (
            <div className="rounded-xl border border-silver-400/15 bg-obsidian-900/70 p-3.5 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-silver-200">External Informational Reference</p>
                <p className="text-[11px] text-silver-400">
                  Opens external encyclopedia/specification page (not an external checkout).
                </p>
              </div>
              <a
                href={product.externalReferenceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary py-2 px-3 text-xs shrink-0"
              >
                <span>{product.externalReferenceLabel || 'Reference'}</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}

          {/* Guarantees */}
          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="rounded-xl border border-silver-400/10 bg-obsidian-900/60 p-3 flex items-center gap-2.5">
              <Truck className="w-4 h-4 text-electric-400 shrink-0" />
              <span className="text-silver-300">Fast Demo Dispatch &amp; Live Tracking</span>
            </div>
            <div className="rounded-xl border border-silver-400/10 bg-obsidian-900/60 p-3 flex items-center gap-2.5">
              <ShieldCheck className="w-4 h-4 text-gold-400 shrink-0" />
              <span className="text-silver-300">No Real Money Charged in Demo Checkout</span>
            </div>
          </div>

          {/* Specifications */}
          <div className="glass-panel rounded-2xl p-5">
            <h2 className="font-display text-base font-bold text-silver-100 mb-3">
              Technical Specifications
            </h2>
            <dl className="divide-y divide-silver-400/10 text-sm">
              {Object.entries(product.specifications).map(([key, val]) => (
                <div key={key} className="py-2.5 flex justify-between gap-4">
                  <dt className="text-silver-400 font-mono text-xs uppercase">{key}</dt>
                  <dd className="text-silver-100 font-medium text-right">{val}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>

      {/* Customer Reviews */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 border-t border-silver-400/10">
        <div className="lg:col-span-5 glass-panel rounded-2xl p-6 h-fit">
          <h2 className="font-display text-xl font-bold text-silver-100">Write a Review</h2>
          <p className="text-xs text-silver-400 mt-1">Share your demo experience with this product.</p>
          <form onSubmit={handleReviewSubmit} className="mt-4 space-y-4">
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1">Your Name</label>
              <input
                type="text"
                value={reviewName}
                onChange={(e) => setReviewName(e.target.value)}
                placeholder="e.g. Priya Kapoor"
                className="input-dark"
              />
            </div>
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1">Rating</label>
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setReviewRating(star)}
                    className="p-1"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= reviewRating ? 'fill-gold-400 text-gold-400' : 'text-silver-600'
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-mono text-silver-400 mb-1">Comment</label>
              <textarea
                rows={3}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Write your thoughts..."
                required
                className="input-dark"
              />
            </div>
            <button type="submit" disabled={submittingReview} className="btn-primary w-full text-sm">
              {submittingReview ? 'Submitting...' : 'Submit Review'}
            </button>
          </form>
        </div>

        <div className="lg:col-span-7 space-y-4">
          <h2 className="font-display text-xl font-bold text-silver-100">
            Customer Reviews ({reviews.length})
          </h2>
          {reviews.length === 0 ? (
            <div className="glass-panel rounded-2xl p-8 text-center text-sm text-silver-400">
              No reviews yet. Be the first to review this product!
            </div>
          ) : (
            reviews.map((rev) => (
              <div key={rev.id} className="glass-panel rounded-2xl p-5 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-silver-100">{rev.userName}</span>
                  <span className="text-xs font-mono text-silver-500">{formatDate(rev.createdAt)}</span>
                </div>
                <div className="flex items-center gap-1">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-gold-400 text-gold-400" />
                  ))}
                </div>
                <p className="text-sm text-silver-300 leading-relaxed">{rev.comment}</p>
              </div>
            ))
          )}
        </div>
      </section>

      {/* Similar Products */}
      {similar.length > 0 && (
        <section className="pt-6 border-t border-silver-400/10 space-y-6">
          <h2 className="font-display text-2xl font-bold text-silver-100">Similar Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {similar.map((p, idx) => (
              <ProductCard key={p.id} product={p} index={idx} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
