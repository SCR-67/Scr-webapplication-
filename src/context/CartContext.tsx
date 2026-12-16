import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { CartSummary } from '../types';
import { apiFetch } from '../utils/api';
import { useAuth } from './AuthContext';
import { useNotification } from './NotificationContext';
import { soundFX } from '../utils/sound';

const emptyCart: CartSummary = {
  items: [],
  appliedCoupon: null,
  couponDetails: null,
  couponError: null,
  subtotalInr: 0,
  productDiscountInr: 0,
  discountedSubtotalInr: 0,
  couponDiscountInr: 0,
  deliveryChargeInr: 0,
  totalInr: 0,
  totalSavingsInr: 0,
  itemCount: 0,
};

interface CartContextValue {
  cart: CartSummary;
  isDrawerOpen: boolean;
  setDrawerOpen: (open: boolean) => void;
  refreshCart: () => Promise<void>;
  addToCart: (productId: string, quantity?: number, openDrawer?: boolean) => Promise<void>;
  updateQuantity: (productId: string, quantity: number) => Promise<void>;
  removeItem: (productId: string) => Promise<void>;
  clearCart: () => Promise<void>;
  applyCoupon: (code: string | null) => Promise<void>;
}

const CartContext = createContext<CartContextValue | null>(null);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartSummary>(emptyCart);
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  const { user } = useAuth();
  const { notify } = useNotification();

  const refreshCart = useCallback(async () => {
    try {
      const data = await apiFetch<CartSummary>('/api/cart');
      setCart(data);
    } catch {
      // Keep current cart state
    }
  }, []);

  useEffect(() => {
    refreshCart();
  }, [refreshCart, user?.id]);

  const addToCart = async (productId: string, quantity = 1, openDrawer = true) => {
    try {
      const data = await apiFetch<CartSummary>('/api/cart/items', {
        method: 'POST',
        body: JSON.stringify({ productId, quantity }),
      });
      setCart(data);
      soundFX.click();
      notify('Added to Cart', 'Item added to your SCR shopping bag.', 'success');
      if (openDrawer) setDrawerOpen(true);
    } catch (err) {
      notify('Cart Error', (err as Error).message, 'error');
    }
  };

  const updateQuantity = async (productId: string, quantity: number) => {
    try {
      const data = await apiFetch<CartSummary>(`/api/cart/items/${productId}`, {
        method: 'PATCH',
        body: JSON.stringify({ quantity }),
      });
      setCart(data);
    } catch (err) {
      notify('Cart Update Failed', (err as Error).message, 'error');
    }
  };

  const removeItem = async (productId: string) => {
    try {
      const data = await apiFetch<CartSummary>(`/api/cart/items/${productId}`, {
        method: 'DELETE',
      });
      setCart(data);
      notify('Removed', 'Product removed from cart.', 'info');
    } catch (err) {
      notify('Error', (err as Error).message, 'error');
    }
  };

  const clearCart = async () => {
    const data = await apiFetch<CartSummary>('/api/cart', { method: 'DELETE' });
    setCart(data);
  };

  const applyCoupon = async (code: string | null) => {
    const data = await apiFetch<CartSummary>('/api/cart/coupon', {
      method: 'POST',
      body: JSON.stringify({ code }),
    });
    setCart(data);
    if (code) {
      soundFX.win();
      notify('Coupon Applied', `Demo coupon ${code.toUpperCase()} applied!`, 'success');
    } else {
      notify('Coupon Removed', 'Promo code cleared from cart.', 'info');
    }
  };

  return (
    <CartContext.Provider
      value={{
        cart,
        isDrawerOpen,
        setDrawerOpen,
        refreshCart,
        addToCart,
        updateQuantity,
        removeItem,
        clearCart,
        applyCoupon,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart must be used inside CartProvider');
  return ctx;
}
