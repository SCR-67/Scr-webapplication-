import React from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Heart, ShoppingBag, Star, Eye } from 'lucide-react';
import type { Product } from '../../types';
import { formatINR } from '../../utils/format';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { ProductImage } from './ProductImage';

interface ProductCardProps {
  product: Product;
  index?: number;
}

export const ProductCard: React.FC<ProductCardProps> = ({ product, index = 0 }) => {
  const { addToCart } = useCart();
  const { isWishlisted, toggleWishlist } = useWishlist();
  const wishlisted = isWishlisted(product.id);

  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.1 }}
      transition={{ duration: 0.35, delay: Math.min(index * 0.04, 0.28) }}
      className="glass-card rounded-2xl overflow-hidden flex flex-col group"
    >
      {/* Image Box */}
      <div className="relative aspect-[4/3] p-4 bg-gradient-to-b from-obsidian-850/90 to-obsidian-950/90 overflow-hidden">
        <Link to={`/product/${product.id}`} className="block w-full h-full">
          <ProductImage
            src={product.images[0]}
            alt={product.name}
            className="w-full h-full rounded-xl group-hover:scale-105 transition-transform duration-500 bg-transparent"
          />
        </Link>

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.discountPercent > 0 && (
            <span className="rounded-full bg-electric-500/95 px-2.5 py-0.5 text-[11px] font-bold text-obsidian-950 shadow">
              {product.discountPercent}% OFF
            </span>
          )}
          {product.isFlashSale && (
            <span className="rounded-full bg-gold-400/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-obsidian-950">
              Flash Deal
            </span>
          )}
        </div>

        {/* Wishlist Toggle */}
        <button
          onClick={() => toggleWishlist(product.id)}
          aria-label={wishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
          className={`absolute top-3 right-3 p-2 rounded-full backdrop-blur-md border transition-all ${
            wishlisted
              ? 'bg-pink-500/20 border-pink-400/60 text-pink-400'
              : 'bg-obsidian-900/70 border-silver-400/20 text-silver-300 hover:border-electric-400/50 hover:text-electric-400'
          }`}
        >
          <Heart className={`w-4 h-4 ${wishlisted ? 'fill-pink-400' : ''}`} />
        </button>
      </div>

      {/* Info Body */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] uppercase tracking-wider text-silver-400 font-mono">
            <span className="truncate">{product.brand}</span>
            <span className="inline-flex items-center gap-1 text-gold-400 shrink-0">
              <Star className="w-3.5 h-3.5 fill-gold-400" />
              {product.rating.toFixed(1)}
            </span>
          </div>

          <Link
            to={`/product/${product.id}`}
            className="mt-1.5 block font-semibold text-silver-100 hover:text-electric-400 transition-colors line-clamp-2 text-sm sm:text-base leading-snug"
          >
            {product.name}
          </Link>

          <p className="mt-1 text-xs text-silver-400 truncate">
            {product.subcategory}
            {product.segment ? ` • ${product.segment}` : ''}
          </p>
        </div>

        <div>
          <div className="flex items-baseline gap-2">
            <span className="font-mono text-lg font-bold text-silver-100">
              {formatINR(product.finalPriceInr)}
            </span>
            {product.discountPercent > 0 && (
              <span className="font-mono text-xs text-silver-500 line-through">
                {formatINR(product.priceInr)}
              </span>
            )}
          </div>

          <div className="mt-3 grid grid-cols-5 gap-2">
            <button
              onClick={() => addToCart(product.id, 1, true)}
              disabled={product.stock <= 0}
              className="col-span-4 btn-primary py-2 px-3 text-xs sm:text-sm disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{product.stock > 0 ? 'Add to Cart' : 'Out of Stock'}</span>
            </button>
            <Link
              to={`/product/${product.id}`}
              className="col-span-1 btn-secondary py-2 px-0 justify-center"
              title="View Product"
              aria-label={`View ${product.name}`}
            >
              <Eye className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </motion.div>
  );
};
