import React from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Minus, Plus, ShoppingBag, Trash2, X, ArrowRight } from 'lucide-react';
import { useCart } from '../../context/CartContext';
import { formatINR } from '../../utils/format';
import { ProductImage } from '../common/ProductImage';

export const CartDrawer: React.FC = () => {
  const { cart, isDrawerOpen, setDrawerOpen, updateQuantity, removeItem } = useCart();

  return (
    <AnimatePresence>
      {isDrawerOpen && (
        <>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDrawerOpen(false)}
            className="fixed inset-0 z-[70] bg-black/70 backdrop-blur-sm"
          />
          <motion.aside
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', damping: 28, stiffness: 260 }}
            className="fixed top-0 right-0 bottom-0 z-[80] w-full max-w-md glass-panel border-l border-silver-400/20 flex flex-col"
            aria-label="Shopping Cart Drawer"
          >
            <div className="flex items-center justify-between p-5 border-b border-silver-400/15">
              <div className="flex items-center gap-2.5">
                <ShoppingBag className="w-5 h-5 text-electric-400" />
                <h2 className="font-display text-lg font-bold text-silver-100">
                  Your Cart ({cart.itemCount})
                </h2>
              </div>
              <button
                onClick={() => setDrawerOpen(false)}
                className="p-2 rounded-lg text-silver-400 hover:text-silver-100 hover:bg-obsidian-800"
                aria-label="Close cart drawer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {cart.items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center py-12">
                  <div className="w-16 h-16 rounded-2xl bg-obsidian-850 border border-silver-400/15 flex items-center justify-center mb-4">
                    <ShoppingBag className="w-8 h-8 text-silver-500" />
                  </div>
                  <p className="font-semibold text-silver-200">Your SCR bag is empty</p>
                  <p className="text-xs text-silver-400 mt-1 max-w-xs">
                    Explore Electronics, Fashion, Groceries, Home, Beauty &amp; Sports to start adding items.
                  </p>
                  <Link
                    to="/shop"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-primary mt-5 text-sm"
                  >
                    Browse Catalog
                  </Link>
                </div>
              ) : (
                cart.items.map((item) => (
                  <div
                    key={item.productId}
                    className="rounded-xl border border-silver-400/15 bg-obsidian-900/75 p-3 flex gap-3"
                  >
                    <ProductImage
                      src={item.product.images[0]}
                      alt={item.product.name}
                      className="w-20 h-20 rounded-lg shrink-0 p-1"
                    />
                    <div className="flex-1 min-w-0">
                      <Link
                        to={`/product/${item.productId}`}
                        onClick={() => setDrawerOpen(false)}
                        className="text-sm font-semibold text-silver-100 hover:text-electric-400 line-clamp-1"
                      >
                        {item.product.name}
                      </Link>
                      <p className="text-xs text-silver-400 mt-0.5">{item.product.brand}</p>
                      <div className="mt-1.5 flex items-baseline gap-2">
                        <span className="font-mono text-sm font-bold text-silver-100">
                          {formatINR(item.product.finalPriceInr)}
                        </span>
                        {item.product.discountPercent > 0 && (
                          <span className="font-mono text-[11px] text-silver-500 line-through">
                            {formatINR(item.product.priceInr)}
                          </span>
                        )}
                      </div>
                      <div className="mt-2.5 flex items-center justify-between">
                        <div className="inline-flex items-center rounded-lg border border-silver-400/20 bg-obsidian-950">
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity - 1)}
                            className="p-1.5 text-silver-300 hover:text-electric-400"
                            aria-label="Decrease quantity"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-2.5 font-mono text-xs font-semibold">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.productId, item.quantity + 1)}
                            className="p-1.5 text-silver-300 hover:text-electric-400"
                            aria-label="Increase quantity"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                        <button
                          onClick={() => removeItem(item.productId)}
                          className="p-1.5 text-silver-500 hover:text-red-400"
                          aria-label="Remove item"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>

            {cart.items.length > 0 && (
              <div className="border-t border-silver-400/15 p-5 space-y-3 bg-obsidian-950/90">
                <div className="flex justify-between text-xs text-silver-400">
                  <span>Total Savings</span>
                  <span className="font-mono text-emerald-400 font-semibold">
                    -{formatINR(cart.totalSavingsInr)}
                  </span>
                </div>
                <div className="flex justify-between text-base font-bold text-silver-100">
                  <span>Estimated Total</span>
                  <span className="font-mono text-electric-400">{formatINR(cart.totalInr)}</span>
                </div>
                <div className="grid grid-cols-2 gap-2.5 pt-1">
                  <Link
                    to="/cart"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-secondary text-sm py-2.5 justify-center"
                  >
                    View Cart
                  </Link>
                  <Link
                    to="/checkout"
                    onClick={() => setDrawerOpen(false)}
                    className="btn-primary text-sm py-2.5 justify-center"
                  >
                    Checkout <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
};
