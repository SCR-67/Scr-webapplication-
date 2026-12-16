import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Product } from '../types';
import { apiFetch } from '../utils/api';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { soundFX } from '../utils/sound';

const RECENT_KEY = 'scr_recently_viewed';

interface WishlistContextValue {
  productIds: string[];
  products: Product[];
  recentlyViewed: Product[];
  toggleWishlist: (productId: string) => Promise<void>;
  isWishlisted: (productId: string) => boolean;
  trackRecentlyViewed: (product: Product) => void;
}

const WishlistContext = createContext<WishlistContextValue | null>(null);

export const WishlistProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [productIds, setProductIds] = useState<string[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<Product[]>(() => {
    try {
      const saved = localStorage.getItem(RECENT_KEY);
      return saved ? (JSON.parse(saved) as Product[]) : [];
    } catch {
      return [];
    }
  });

  const { user } = useAuth();
  const { notify } = useNotification();

  const refreshWishlist = useCallback(async () => {
    try {
      const data = await apiFetch<{ productIds: string[]; products: Product[] }>('/api/wishlist');
      setProductIds(data.productIds);
      setProducts(data.products);
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    refreshWishlist();
  }, [refreshWishlist, user?.id]);

  const toggleWishlist = async (productId: string) => {
    try {
      const data = await apiFetch<{ added: boolean; productIds: string[]; products: Product[] }>('/api/wishlist/toggle', {
        method: 'POST',
        body: JSON.stringify({ productId }),
      });
      setProductIds(data.productIds);
      setProducts(data.products);
      soundFX.click();
      notify(
        data.added ? 'Saved to Wishlist' : 'Removed from Wishlist',
        data.added ? 'Item bookmarked in your SCR wishlist.' : 'Item removed from wishlist.',
        'info'
      );
    } catch (err) {
      notify('Wishlist Error', (err as Error).message, 'error');
    }
  };

  const isWishlisted = (productId: string) => productIds.includes(productId);

  const trackRecentlyViewed = useCallback((product: Product) => {
    setRecentlyViewed((prev) => {
      const filtered = prev.filter((p) => p.id !== product.id);
      const next = [product, ...filtered].slice(0, 8);
      try {
        localStorage.setItem(RECENT_KEY, JSON.stringify(next));
      } catch {
        // ignore quota errors
      }
      return next;
    });
  }, []);

  return (
    <WishlistContext.Provider
      value={{
        productIds,
        products,
        recentlyViewed,
        toggleWishlist,
        isWishlisted,
        trackRecentlyViewed,
      }}
    >
      {children}
    </WishlistContext.Provider>
  );
};

export function useWishlist() {
  const ctx = useContext(WishlistContext);
  if (!ctx) throw new Error('useWishlist must be used inside WishlistProvider');
  return ctx;
}
