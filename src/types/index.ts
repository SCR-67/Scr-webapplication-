export interface UserAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  street: string;
  city: string;
  state: string;
  pinCode: string;
  isDefault: boolean;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'customer' | 'admin';
  phone: string;
  rewardPoints: number;
  demoWalletBalance: number;
  streakCount: number;
  lastDailyCheckin: string | null;
  addresses: UserAddress[];
  createdAt: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  accentColor: string;
  subcategories: string[];
  segments?: string[];
  productCount?: number;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  brand: string;
  categorySlug: string;
  subcategory: string;
  segment?: 'Men' | 'Women' | 'Kids';
  description: string;
  priceInr: number;
  discountPercent: number;
  finalPriceInr: number;
  images: string[];
  rating: number;
  reviewCount: number;
  stock: number;
  isTrending: boolean;
  isFlashSale: boolean;
  specifications: Record<string, string>;
  externalReferenceUrl?: string;
  externalReferenceLabel?: string;
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userId: string | null;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Coupon {
  code: string;
  title: string;
  discountPercent: number;
  minOrderInr: number;
  maxDiscountInr: number | null;
  source: 'store' | 'spin' | 'catch' | 'memory' | 'daily' | 'admin';
  ownerUserId: string | null;
  isActive: boolean;
  createdAt: string;
}

export interface CartItemHydrated {
  productId: string;
  quantity: number;
  product: Product;
}

export interface CartSummary {
  items: CartItemHydrated[];
  appliedCoupon: string | null;
  couponDetails: Coupon | null;
  couponError: string | null;
  subtotalInr: number;
  productDiscountInr: number;
  discountedSubtotalInr: number;
  couponDiscountInr: number;
  deliveryChargeInr: number;
  totalInr: number;
  totalSavingsInr: number;
  itemCount: number;
}

export interface OrderItemSnapshot {
  productId: string;
  name: string;
  brand: string;
  image: string;
  priceInr: number;
  discountPercent: number;
  finalPriceInr: number;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string | null;
  customerName: string;
  email: string;
  phone: string;
  shippingAddress: {
    street: string;
    city: string;
    state: string;
    pinCode: string;
  };
  deliveryOption: 'standard' | 'express';
  paymentMethod: 'demo_upi' | 'demo_card' | 'cod_sim' | 'demo_wallet';
  paymentStatus: 'DEMO_PAID' | 'DEMO_COD_CONFIRMED';
  orderStatus: 'Processing' | 'Packed' | 'Shipped' | 'Out for Delivery' | 'Delivered' | 'Cancelled';
  items: OrderItemSnapshot[];
  subtotalInr: number;
  productDiscountInr: number;
  couponCode: string | null;
  couponDiscountInr: number;
  deliveryChargeInr: number;
  totalInr: number;
  totalSavingsInr: number;
  timeline: { status: string; timestamp: string; note: string }[];
  createdAt: string;
}

export interface RewardEvent {
  id: string;
  userId: string;
  game: 'spin' | 'catch' | 'memory' | 'daily' | 'redeem';
  points: number;
  couponCode: string | null;
  description: string;
  createdAt: string;
}
