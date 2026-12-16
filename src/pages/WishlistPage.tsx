import React from 'react';
import { Link } from 'react-router-dom';
import { Heart } from 'lucide-react';
import { useWishlist } from '../context/WishlistContext';
import { ProductCard } from '../components/common/ProductCard';

export const WishlistPage: React.FC = () => {
  const { products } = useWishlist();

  return (
    <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-pink-400">Saved Items</p>
        <h1 className="font-display text-3xl font-extrabold text-silver-100 mt-1">
          Your SCR Wishlist ({products.length})
        </h1>
      </div>

      {products.length === 0 ? (
        <div className="glass-panel rounded-3xl p-14 text-center space-y-4">
          <Heart className="w-12 h-12 text-silver-500 mx-auto" />
          <h2 className="font-display text-xl font-bold text-silver-100">No items saved yet</h2>
          <p className="text-sm text-silver-400">Tap the heart icon on any product to bookmark it here.</p>
          <Link to="/shop" className="btn-primary">Explore Products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {products.map((p, idx) => (
            <ProductCard key={p.id} product={p} index={idx} />
          ))}
        </div>
      )}
    </div>
  );
};
