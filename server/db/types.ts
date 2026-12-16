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

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: 'customer' | 'admin';
  phone: string;
  rewardPoints: number;
  demoWalletBalance: number;
  streakCount: number;
  lastDailyCheckin: string | null; // YYYY-MM-DD
  lastSpinAt: string | null;
  lastCatchAt: string | null;
  lastMemoryAt: string | null;
  addresses: UserAddress[];
  createdAt: string;
}

export interface CategoryRecord {
  id: string;
  slug: string;
  name: string;
  description: string;
  image: string;
  accentColor: string;
  subcategories: string[];
  segments?: string[];
}

export interface ReviewRecord {
  id: string;
  productId: string;
  userId: string | null;
  userName: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface ProductRecord {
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

export interface CouponRecord {
  code: string;
  title: string;
  discountPercent: number;
  minOrderInr: number;
  maxDiscountInr: number | null;
  source: 'store' | 'spin' | 'catch' | 'memory' | 'daily' | 'admin';
  ownerUserId: string | null; // null = global promo
  isActive: boolean;
  usedBy: string[];
  createdAt: string;
}

export interface CartItemRecord {
  productId: string;
  quantity: number;
}

export interface CartRecord {
  actorKey: string;
  items: CartItemRecord[];
  appliedCoupon: string | null;
  updatedAt: string;
}

export interface WishlistRecord {
  actorKey: string;
  productIds: string[];
  updatedAt: string;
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

export interface OrderTimelineStep {
  status: string;
  timestamp: string;
  note: string;
}

export interface OrderRecord {
  id: string;
  userId: string | null;
  actorKey: string;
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
  timeline: OrderTimelineStep[];
  createdAt: string;
}

export interface RewardEventRecord {
  id: string;
  userId: string;
  game: 'spin' | 'catch' | 'memory' | 'daily' | 'redeem';
  points: number;
  couponCode: string | null;
  description: string;
  createdAt: string;
}

export interface SupportTicketRecord {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

export interface DatabaseSchema {
  users: UserRecord[];
  categories: CategoryRecord[];
  products: ProductRecord[];
  reviews: ReviewRecord[];
  coupons: CouponRecord[];
  carts: Record<string, CartRecord>;
  wishlists: Record<string, WishlistRecord>;
  orders: OrderRecord[];
  rewardEvents: RewardEventRecord[];
  supportTickets: SupportTicketRecord[];
}
