import { hashPassword } from '../middleware/auth.js';
import type {
  CategoryRecord,
  CouponRecord,
  DatabaseSchema,
  OrderRecord,
  ProductRecord,
  ReviewRecord,
  UserRecord,
} from './types.js';

function calcFinal(price: number, discount: number): number {
  return Math.round(price * (1 - discount / 100));
}

interface RawProductInput {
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
  images: string[];
  rating: number;
  stock: number;
  isTrending?: boolean;
  isFlashSale?: boolean;
  specifications: Record<string, string>;
  externalReferenceUrl?: string;
  externalReferenceLabel?: string;
}

function makeProduct(input: RawProductInput): ProductRecord {
  return {
    id: input.id,
    sku: input.sku,
    name: input.name,
    brand: input.brand,
    categorySlug: input.categorySlug,
    subcategory: input.subcategory,
    segment: input.segment,
    description: `${input.description} [Demo Catalog Sample Data]`,
    priceInr: input.priceInr,
    discountPercent: input.discountPercent,
    finalPriceInr: calcFinal(input.priceInr, input.discountPercent),
    images: input.images,
    rating: input.rating,
    reviewCount: Math.floor(24 + (input.rating * 17) % 140),
    stock: input.stock,
    isTrending: Boolean(input.isTrending),
    isFlashSale: Boolean(input.isFlashSale),
    specifications: input.specifications,
    externalReferenceUrl: input.externalReferenceUrl,
    externalReferenceLabel: input.externalReferenceLabel,
    createdAt: new Date(Date.now() - Math.floor(Math.random() * 25) * 86400000).toISOString(),
  };
}

export function createSeedDatabase(): DatabaseSchema {
  const now = new Date().toISOString();

  const categories: CategoryRecord[] = [
    {
      id: 'cat-electronics',
      slug: 'electronics',
      name: 'Electronics',
      description: 'Flagship smartphones, dual-screen laptops, spatial audio, 4K OLED TVs & smart home tech.',
      image: 'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp',
      accentColor: '#00D4FF',
      subcategories: [
        'Smartphones', 'Laptops', 'Tablets', 'Smartwatches', 'Headphones',
        'Earbuds', 'Speakers', 'Televisions', 'Cameras', 'Keyboards',
        'Computer accessories', 'Gaming accessories', 'Chargers', 'Power banks',
        'Home appliances', 'Refrigerators', 'Washing machines', 'Air conditioners', 'Smart home devices',
      ],
    },
    {
      id: 'cat-fashion',
      slug: 'fashion',
      name: 'Fashion & Clothing',
      description: 'Curated luxury streetwear, tailored essentials, ethnic couture, timepieces & kids collections.',
      image: 'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp',
      accentColor: '#D4AF37',
      segments: ['Men', 'Women', 'Kids'],
      subcategories: [
        'T-shirts', 'Shirts', 'Jeans', 'Trousers', 'Jackets', 'Hoodies',
        'Traditional wear', 'Shoes', 'Sneakers', 'Watches', 'Belts', 'Wallets',
        'Dresses', 'Kurtis', 'Sarees', 'Tops', 'Ethnic wear', 'Handbags',
        'Heels', 'Flats', 'Jewellery', 'Accessories',
        'Boys clothing', 'Girls clothing', 'Baby clothing', 'Kids footwear', 'Toys',
      ],
    },
    {
      id: 'cat-groceries',
      slug: 'groceries',
      name: 'Groceries',
      description: 'Farm-fresh produce, artisanal staples, organic grains, gourmet chocolates & daily essentials.',
      image: 'https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp',
      accentColor: '#10B981',
      subcategories: [
        'Rice', 'Wheat', 'Atta', 'Pulses', 'Dal', 'Cooking oil', 'Spices',
        'Salt', 'Sugar', 'Tea', 'Coffee', 'Milk', 'Curd', 'Butter', 'Cheese',
        'Bread', 'Eggs', 'Biscuits', 'Chocolates', 'Snacks', 'Fruits',
        'Vegetables', 'Dry fruits', 'Frozen food', 'Packaged food',
        'Household cleaning products', 'Personal hygiene products',
      ],
    },
    {
      id: 'cat-home-living',
      slug: 'home-living',
      name: 'Home & Living',
      description: 'Architectural furniture, artisanal cookware, ambient lighting & luxury textiles.',
      image: 'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp',
      accentColor: '#F59E0B',
      subcategories: [
        'Furniture', 'Beds', 'Sofas', 'Tables', 'Chairs', 'Kitchen products',
        'Cookware', 'Lighting', 'Decorations', 'Bedsheets', 'Curtains', 'Storage products',
      ],
    },
    {
      id: 'cat-beauty',
      slug: 'beauty',
      name: 'Beauty & Personal Care',
      description: 'Haute parfumerie, clinical skincare, botanical haircare, studio makeup & precision grooming.',
      image: 'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/1.webp',
      accentColor: '#EC4899',
      subcategories: [
        'Skincare', 'Haircare', 'Perfumes', 'Makeup', 'Grooming products', 'Personal care accessories',
      ],
    },
    {
      id: 'cat-sports',
      slug: 'sports',
      name: 'Sports & Fitness',
      description: 'Pro-grade gym gear, cricket & football kits, carbon badminton rackets & recovery tools.',
      image: 'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-bat/1.webp',
      accentColor: '#38BDF8',
      subcategories: [
        'Gym equipment', 'Dumbbells', 'Sportswear', 'Cricket equipment',
        'Football equipment', 'Badminton equipment', 'Yoga products', 'Fitness accessories',
      ],
    },
  ];

  const products: ProductRecord[] = [
    // ==================== ELECTRONICS (19 subcategories) ====================
    makeProduct({
      id: 'el-01', sku: 'SCR-EL-001', name: 'Apple iPhone 13 Pro Titanium', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Smartphones',
      description: 'Super Retina XDR ProMotion OLED display with triple 12MP Pro camera array and A15 Bionic neural engine.',
      priceInr: 99900, discountPercent: 12, stock: 18, rating: 4.9, isTrending: true, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/1.webp',
        'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/2.webp',
        'https://cdn.dummyjson.com/product-images/smartphones/iphone-13-pro/3.webp',
      ],
      specifications: { Display: '6.1" 120Hz OLED', Storage: '256 GB', Processor: 'A15 Bionic', Battery: '3095 mAh', Connectivity: '5G, Wi-Fi 6' },
      externalReferenceUrl: 'https://en.wikipedia.org/wiki/IPhone_13_Pro',
      externalReferenceLabel: 'View Technical Reference (Wikipedia)',
    }),
    makeProduct({
      id: 'el-02', sku: 'SCR-EL-002', name: 'Samsung Galaxy S23 Ultra Edition', brand: 'Samsung',
      categorySlug: 'electronics', subcategory: 'Smartphones',
      description: 'Edge-to-edge Dynamic AMOLED 2X display with flagship optical zoom and ultrasonic fingerprint security.',
      priceInr: 74999, discountPercent: 18, stock: 24, rating: 4.7, isTrending: true,
      images: [
        'https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/1.webp',
        'https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/2.webp',
        'https://cdn.dummyjson.com/product-images/smartphones/samsung-galaxy-s10/3.webp',
      ],
      specifications: { Display: '6.4" QHD+ AMOLED', RAM: '12 GB', Storage: '256 GB', Camera: 'Triple OIS Array' },
      externalReferenceUrl: 'https://en.wikipedia.org/wiki/Samsung_Galaxy_S_series',
      externalReferenceLabel: 'Galaxy Series Reference',
    }),
    makeProduct({
      id: 'el-03', sku: 'SCR-EL-003', name: 'MacBook Pro 14" Space Grey M-Series', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Laptops',
      description: 'Liquid Retina XDR display, studio-quality 6-speaker sound, and aerospace aluminum unibody chassis.',
      priceInr: 169900, discountPercent: 10, stock: 12, rating: 4.9, isTrending: true,
      images: [
        'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/1.webp',
        'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/2.webp',
        'https://cdn.dummyjson.com/product-images/laptops/apple-macbook-pro-14-inch-space-grey/3.webp',
      ],
      specifications: { Display: '14.2" Liquid Retina XDR', Memory: '16 GB Unified', Storage: '512 GB SSD', Battery: 'Up to 18 hrs' },
      externalReferenceUrl: 'https://en.wikipedia.org/wiki/MacBook_Pro',
      externalReferenceLabel: 'MacBook Pro Specs Reference',
    }),
    makeProduct({
      id: 'el-04', sku: 'SCR-EL-004', name: 'Asus Zenbook Pro Dual-Screen Workstation', brand: 'ASUS',
      categorySlug: 'electronics', subcategory: 'Laptops',
      description: '4K OLED primary display paired with tilting ScreenPad Plus secondary display for creators and engineers.',
      priceInr: 144990, discountPercent: 15, stock: 9, rating: 4.8, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/1.webp',
        'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/2.webp',
        'https://cdn.dummyjson.com/product-images/laptops/asus-zenbook-pro-dual-screen-laptop/3.webp',
      ],
      specifications: { Display: '15.6" 4K OLED + 14" Touch', CPU: 'Intel Core i9', GPU: 'RTX Studio', RAM: '32 GB' },
    }),
    makeProduct({
      id: 'el-05', sku: 'SCR-EL-005', name: 'iPad Mini Starlight Pro Tablet', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Tablets',
      description: 'Compact all-screen Liquid Retina design with Apple Pencil magnetic attach and ultra-fast USB-C.',
      priceInr: 49900, discountPercent: 8, stock: 22, rating: 4.8,
      images: [
        'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/1.webp',
        'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/2.webp',
        'https://cdn.dummyjson.com/product-images/tablets/ipad-mini-2021-starlight/3.webp',
      ],
      specifications: { Display: '8.3" Liquid Retina', Storage: '128 GB', Weight: '293 g' },
    }),
    makeProduct({
      id: 'el-06', sku: 'SCR-EL-006', name: 'Samsung Galaxy Tab S8 Plus Graphite', brand: 'Samsung',
      categorySlug: 'electronics', subcategory: 'Tablets',
      description: '12.4-inch Super AMOLED 120Hz slate with ultra-low latency S Pen included in the box.',
      priceInr: 68999, discountPercent: 14, stock: 15, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/1.webp',
        'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/2.webp',
        'https://cdn.dummyjson.com/product-images/tablets/samsung-galaxy-tab-s8-plus-grey/3.webp',
      ],
      specifications: { Display: '12.4" 120Hz sAMOLED', Battery: '10090 mAh', Stylus: 'S Pen Included' },
    }),
    makeProduct({
      id: 'el-07', sku: 'SCR-EL-007', name: 'Apple Watch Series Gold Stainless', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Smartwatches',
      description: 'Precision ECG, blood oxygen sensor, sapphire crystal front, and always-on Retina display.',
      priceInr: 42900, discountPercent: 16, stock: 20, rating: 4.8, isTrending: true,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/1.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/2.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-watch-series-4-gold/3.webp',
      ],
      specifications: { Case: '44mm Gold Finish', WaterResistance: '50m Swimproof', Sensors: 'ECG, Optical HR' },
    }),
    makeProduct({
      id: 'el-08', sku: 'SCR-EL-008', name: 'AirPods Max Studio Silver ANC', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Headphones',
      description: 'High-fidelity spatial audio over-ear headphones with computational acoustic noise cancellation.',
      priceInr: 59900, discountPercent: 12, stock: 14, rating: 4.9, isTrending: true, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods-max-silver/1.webp',
      ],
      specifications: { Driver: '40mm Dynamic', ANC: 'Active + Transparency', Battery: '20 Hours Listening' },
    }),
    makeProduct({
      id: 'el-09', sku: 'SCR-EL-009', name: 'AirPods Pro Spatial Earbuds', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Earbuds',
      description: 'True wireless earbuds with adaptive EQ, MagSafe charging case, and sweat resistance.',
      priceInr: 24900, discountPercent: 20, stock: 35, rating: 4.8, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/2.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/3.webp',
      ],
      specifications: { Bluetooth: '5.3', Case: 'MagSafe Wireless', Battery: '30 Hours Total' },
    }),
    makeProduct({
      id: 'el-10', sku: 'SCR-EL-010', name: 'HomePod Mini Cosmic Acoustic Speaker', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Speakers',
      description: '360-degree computational room-filling audio speaker wrapped in acoustic mesh fabric.',
      priceInr: 9900, discountPercent: 10, stock: 28, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-homepod-mini-cosmic-grey/1.webp',
      ],
      specifications: { Audio: 'Full-range Neodymium Driver', Microphones: '4-mic Far-field', Connectivity: 'Wi-Fi, Thread' },
    }),
    makeProduct({
      id: 'el-11', sku: 'SCR-EL-011', name: 'SCR Vision 55" 4K QLED Smart TV', brand: 'Sony',
      categorySlug: 'electronics', subcategory: 'Televisions',
      description: 'Bezel-less 4K HDR10+ Dolby Vision television with 120Hz VRR gaming mode and acoustic multi-audio.',
      priceInr: 64990, discountPercent: 22, stock: 11, rating: 4.8, isTrending: true,
      images: [
        'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Screen: '55-inch 4K QLED', RefreshRate: '120 Hz', HDR: 'Dolby Vision IQ', Audio: '40W Dolby Atmos' },
    }),
    makeProduct({
      id: 'el-12', sku: 'SCR-EL-012', name: 'Alpha Mirrorless 4K Cinema Camera', brand: 'Fujifilm',
      categorySlug: 'electronics', subcategory: 'Cameras',
      description: '26.1MP APS-C BSI sensor with 5-axis IBIS stabilization and 4K 60fps 10-bit video capture.',
      priceInr: 89990, discountPercent: 11, stock: 8, rating: 4.9,
      images: [
        'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Sensor: '26.1MP X-Trans CMOS', Video: '4K 60p 10-bit', Mount: 'Interchangeable Lens' },
    }),
    makeProduct({
      id: 'el-13', sku: 'SCR-EL-013', name: 'Keychron Obsidian Mechanical Keyboard', brand: 'Keychron',
      categorySlug: 'electronics', subcategory: 'Keyboards',
      description: 'CNC aluminum hot-swappable mechanical keyboard with PBT keycaps, gasket mount, and RGB backlight.',
      priceInr: 8999, discountPercent: 15, stock: 40, rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Layout: '75% Compact', Switches: 'Gateron Pro Linear', Connection: 'USB-C & Bluetooth 5.1' },
    }),
    makeProduct({
      id: 'el-14', sku: 'SCR-EL-014', name: 'StudioCreator Tripod & Desk Mount Kit', brand: 'Ulanzi',
      categorySlug: 'electronics', subcategory: 'Computer accessories',
      description: 'Heavy-duty studio pedestal and articulated arm for webcams, lighting, and desk creators.',
      priceInr: 3499, discountPercent: 18, stock: 30, rating: 4.5,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/tv-studio-camera-pedestal/1.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/monopod/1.webp',
      ],
      specifications: { Material: 'Anodized Aluminum', MaxLoad: '4.5 kg', Height: '45cm - 165cm' },
    }),
    makeProduct({
      id: 'el-15', sku: 'SCR-EL-015', name: 'DualSense Pro Wireless Gaming Rig Kit', brand: 'Razer',
      categorySlug: 'electronics', subcategory: 'Gaming accessories',
      description: 'Low-latency adaptive trigger controller & RGB dock engineered for competitive PC & console play.',
      priceInr: 11499, discountPercent: 14, stock: 26, rating: 4.8, isTrending: true,
      images: [
        'https://images.unsplash.com/photo-1593305841991-05c297ba4575?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { PollingRate: '1000 Hz', Haptics: 'Dual-Actuator', Battery: '14 hrs + Charging Dock' },
    }),
    makeProduct({
      id: 'el-16', sku: 'SCR-EL-016', name: 'Apple AirPower & 30W GaN Fast Charger', brand: 'Apple',
      categorySlug: 'electronics', subcategory: 'Chargers',
      description: 'Multi-coil wireless charging pad paired with compact USB-C Power Delivery fast charging brick.',
      priceInr: 4490, discountPercent: 20, stock: 55, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpower-wireless-charger/1.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-iphone-charger/1.webp',
      ],
      specifications: { Output: '30W USB-C PD + 15W Qi', Safety: 'Over-voltage Thermal Shield' },
    }),
    makeProduct({
      id: 'el-17', sku: 'SCR-EL-017', name: 'MagSafe Magnetic Power Bank 10000mAh', brand: 'Anker',
      categorySlug: 'electronics', subcategory: 'Power banks',
      description: 'Snap-on magnetic wireless battery pack with 20W bi-directional USB-C fast charging.',
      priceInr: 3999, discountPercent: 25, stock: 48, rating: 4.7, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/1.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-magsafe-battery-pack/2.webp',
      ],
      specifications: { Capacity: '10000 mAh', Wireless: '15W MagSafe', Wired: '20W PD' },
    }),
    makeProduct({
      id: 'el-18', sku: 'SCR-EL-018', name: 'ChefPro Digital Convection Microwave & Blender', brand: 'Philips',
      categorySlug: 'electronics', subcategory: 'Home appliances',
      description: 'Precision digital convection microwave oven with auto-cook menus and stainless steel cavity.',
      priceInr: 14990, discountPercent: 17, stock: 16, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/1.webp',
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/microwave-oven/2.webp',
      ],
      specifications: { Capacity: '28 Litres', Power: '900W Convection', Control: 'Touch Digital LED' },
    }),
    makeProduct({
      id: 'el-19', sku: 'SCR-EL-019', name: 'FrostGuard 340L Smart Inverter Refrigerator', brand: 'LG',
      categorySlug: 'electronics', subcategory: 'Refrigerators',
      description: 'Convertible double-door refrigerator with linear cooling, DoorCooling+ and 3-star energy rating.',
      priceInr: 38990, discountPercent: 15, stock: 10, rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Capacity: '340 Litres', Compressor: 'Smart Inverter', Finish: 'Brushed Steel Black' },
    }),
    makeProduct({
      id: 'el-20', sku: 'SCR-EL-020', name: 'AeroWash 8kg AI Front-Load Washing Machine', brand: 'Bosch',
      categorySlug: 'electronics', subcategory: 'Washing machines',
      description: 'Steam hygiene cycle, EcoSilence brushless motor, and 1400 RPM spin speed for fabric care.',
      priceInr: 36490, discountPercent: 16, stock: 12, rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Load: '8.0 kg Front Load', Spin: '1400 RPM', Motor: '10-Year Brushless Inverter' },
    }),
    makeProduct({
      id: 'el-21', sku: 'SCR-EL-021', name: 'ArcticFlow 1.5 Ton 5-Star Inverter Split AC', brand: 'Daikin',
      categorySlug: 'electronics', subcategory: 'Air conditioners',
      description: 'Triple-display dual inverter AC with PM 2.5 anti-dust filter and 52°C ambient cooling.',
      priceInr: 41990, discountPercent: 19, stock: 14, rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1614631446501-abcf76949eca?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Tonnage: '1.5 Ton', EnergyRating: '5 Star ISEER 5.2', Condenser: '100% Copper' },
    }),
    makeProduct({
      id: 'el-22', sku: 'SCR-EL-022', name: 'Echo Plus Smart Home Hub & Matter Bridge', brand: 'Amazon',
      categorySlug: 'electronics', subcategory: 'Smart home devices',
      description: 'Voice-controlled smart home hub with built-in Zigbee, temperature sensor, and Dolby sound.',
      priceInr: 8999, discountPercent: 22, stock: 33, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/1.webp',
        'https://cdn.dummyjson.com/product-images/mobile-accessories/amazon-echo-plus/2.webp',
      ],
      specifications: { Protocol: 'Wi-Fi, Zigbee, Bluetooth', MicArray: '7 Microphones', Audio: '360° Woofer + Tweeter' },
    }),

    // ==================== FASHION & CLOTHING (Men, Women, Kids) ====================
    // MEN
    makeProduct({
      id: 'fa-m01', sku: 'SCR-FM-001', name: 'Aorus Obsidian Graphic Tee', brand: 'Aorus Studio',
      categorySlug: 'fashion', subcategory: 'T-shirts', segment: 'Men',
      description: '240 GSM combed organic cotton oversized crew-neck t-shirt with metallic print detailing.',
      priceInr: 1499, discountPercent: 20, stock: 60, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/1.webp',
        'https://cdn.dummyjson.com/product-images/mens-shirts/gigabyte-aorus-men-tshirt/2.webp',
      ],
      specifications: { Fabric: '100% Combed Cotton 240GSM', Fit: 'Relaxed Streetwear', Care: 'Cold Machine Wash' },
    }),
    makeProduct({
      id: 'fa-m02', sku: 'SCR-FM-002', name: 'Tailored Checkered Oxford Shirt', brand: 'Raymond',
      categorySlug: 'fashion', subcategory: 'Shirts', segment: 'Men',
      description: 'Breathable woven check shirt with structured collar and mother-of-pearl style buttons.',
      priceInr: 2499, discountPercent: 25, stock: 45, rating: 4.5,
      images: [
        'https://cdn.dummyjson.com/product-images/mens-shirts/blue-&-black-check-shirt/1.webp',
        'https://cdn.dummyjson.com/product-images/mens-shirts/man-plaid-shirt/1.webp',
      ],
      specifications: { Fabric: '100% Egyptian Cotton', Fit: 'Slim Tailored', Collar: 'Button-Down' },
    }),
    makeProduct({
      id: 'fa-m03', sku: 'SCR-FM-003', name: 'Selvedge Dark Indigo Slim Jeans', brand: 'Levi’s',
      categorySlug: 'fashion', subcategory: 'Jeans', segment: 'Men',
      description: 'Stretch-infused 12oz selvedge denim crafted for all-day comfort and crisp silhouette.',
      priceInr: 3499, discountPercent: 15, stock: 50, rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Denim: '98% Cotton, 2% Elastane', Fit: 'Slim Tapered', Wash: 'Deep Raw Indigo' },
    }),
    makeProduct({
      id: 'fa-m04', sku: 'SCR-FM-004', name: 'Executive Pleated Chino Trousers', brand: 'Van Heusen',
      categorySlug: 'fashion', subcategory: 'Trousers', segment: 'Men',
      description: 'Wrinkle-resistant four-way stretch formal trousers in midnight slate.',
      priceInr: 2799, discountPercent: 18, stock: 38, rating: 4.5,
      images: [
        'https://cdn.dummyjson.com/product-images/mens-shirts/man-short-sleeve-shirt/1.webp',
      ],
      specifications: { Fabric: 'Twill Cotton Stretch', Fit: 'Modern Tapered', Pockets: '4 Functional' },
    }),
    makeProduct({
      id: 'fa-m05', sku: 'SCR-FM-005', name: 'Moto Obsidian Leather Biker Jacket', brand: 'Zara Man',
      categorySlug: 'fashion', subcategory: 'Jackets', segment: 'Men',
      description: 'Supple matte-finish biker jacket with gunmetal asymmetric zip and quilted shoulder panels.',
      priceInr: 6999, discountPercent: 22, stock: 22, rating: 4.8, isTrending: true,
      images: [
        'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Outer: 'Full-Grain Vegan Leather', Lining: 'Satin Cupro', Hardware: 'Gunmetal YKK' },
    }),
    makeProduct({
      id: 'fa-m06', sku: 'SCR-FM-006', name: 'Heavyweight Cyber Fleece Hoodie', brand: 'Superdry',
      categorySlug: 'fashion', subcategory: 'Hoodies', segment: 'Men',
      description: '420 GSM French terry hoodie with double-lined hood and matte metallic aglets.',
      priceInr: 3299, discountPercent: 20, stock: 42, rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Fabric: '420 GSM Cotton Fleece', Fit: 'Boxy Drop-Shoulder' },
    }),
    makeProduct({
      id: 'fa-m07', sku: 'SCR-FM-007', name: 'Royal Silk Jacquard Kurta Set', brand: 'Manyavar',
      categorySlug: 'fashion', subcategory: 'Traditional wear', segment: 'Men',
      description: 'Hand-loomed jacquard festive kurta paired with tailored churidar and antique gold buttons.',
      priceInr: 4999, discountPercent: 15, stock: 25, rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Fabric: 'Art Silk Jacquard', Occasion: 'Festive & Wedding', Set: 'Kurta + Bottom' },
    }),
    makeProduct({
      id: 'fa-m08', sku: 'SCR-FM-008', name: 'Nike Air Jordan 1 Crimson & Obsidian', brand: 'Nike',
      categorySlug: 'fashion', subcategory: 'Sneakers', segment: 'Men',
      description: 'Iconic high-top leather basketball silhouette with encapsulated Air-Sole cushioning.',
      priceInr: 13995, discountPercent: 10, stock: 16, rating: 4.9, isTrending: true, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/1.webp',
        'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/2.webp',
        'https://cdn.dummyjson.com/product-images/mens-shoes/nike-air-jordan-1-red-and-black/3.webp',
      ],
      specifications: { Upper: 'Full-Grain Leather', Sole: 'Rubber Cupsole + Air', Sizes: 'UK 7 - UK 11' },
    }),
    makeProduct({
      id: 'fa-m09', sku: 'SCR-FM-009', name: 'Puma Future Rider Velocity Shoes', brand: 'Puma',
      categorySlug: 'fashion', subcategory: 'Shoes', segment: 'Men',
      description: 'Ultra-lightweight Rider Foam midsole with breathable ripstop and suede overlays.',
      priceInr: 6499, discountPercent: 25, stock: 34, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/1.webp',
        'https://cdn.dummyjson.com/product-images/mens-shoes/puma-future-rider-trainers/2.webp',
      ],
      specifications: { Upper: 'Nylon + Suede', Cushioning: 'Federbein Outsole' },
    }),
    makeProduct({
      id: 'fa-m10', sku: 'SCR-FM-010', name: 'Rolex Submariner & Longines Master Automatic', brand: 'Longines',
      categorySlug: 'fashion', subcategory: 'Watches', segment: 'Men',
      description: 'Swiss automatic chronograph timepiece with sapphire crystal, ceramic bezel & 100m water resistance.',
      priceInr: 28990, discountPercent: 15, stock: 11, rating: 4.9, isTrending: true,
      images: [
        'https://cdn.dummyjson.com/product-images/mens-watches/rolex-submariner-watch/1.webp',
        'https://cdn.dummyjson.com/product-images/mens-watches/longines-master-collection/1.webp',
      ],
      specifications: { Movement: 'Automatic Mechanical', Glass: 'Sapphire Crystal', Strap: '316L Stainless Steel' },
    }),
    makeProduct({
      id: 'fa-m11', sku: 'SCR-FM-011', name: 'Italian Full-Grain Reversible Belt', brand: 'Tommy Hilfiger',
      categorySlug: 'fashion', subcategory: 'Belts', segment: 'Men',
      description: 'Reversible black/espresso calfskin leather belt with brushed gunmetal twist buckle.',
      priceInr: 2299, discountPercent: 20, stock: 45, rating: 4.6,
      images: [
        'https://images.unsplash.com/photo-1624222247344-550fb60583dc?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Material: 'Full-Grain Leather', Width: '35 mm', Buckle: 'Brushed Alloy' },
    }),
    makeProduct({
      id: 'fa-m12', sku: 'SCR-FM-012', name: 'RFID-Shielded Obsidian Leather Wallet', brand: 'Fossil',
      categorySlug: 'fashion', subcategory: 'Wallets', segment: 'Men',
      description: 'Slim bifold leather wallet with 8 card slots, currency divider & RFID blocking lining.',
      priceInr: 2499, discountPercent: 22, stock: 52, rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1627123424574-724758594e93?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Protection: 'RFID Shield', Slots: '8 Card + 2 Currency', Material: 'Top-Grain Leather' },
    }),
    // WOMEN
    makeProduct({
      id: 'fa-w01', sku: 'SCR-FW-001', name: 'Noir Silk Evening Gown', brand: 'AND Studio',
      categorySlug: 'fashion', subcategory: 'Dresses', segment: 'Women',
      description: 'Draped silhouette evening dress crafted in lustrous crepe satin for red-carpet poise.',
      priceInr: 4999, discountPercent: 20, stock: 24, rating: 4.8, isTrending: true,
      images: [
        'https://cdn.dummyjson.com/product-images/womens-dresses/black-women\'s-gown/1.webp',
        'https://cdn.dummyjson.com/product-images/womens-dresses/black-women\'s-gown/2.webp',
      ],
      specifications: { Fabric: 'Crepe Satin', Length: 'Maxi', Care: 'Dry Clean' },
    }),
    makeProduct({
      id: 'fa-w02', sku: 'SCR-FW-002', name: 'Chanderi Embroidered Designer Kurti', brand: 'Biba',
      categorySlug: 'fashion', subcategory: 'Kurtis', segment: 'Women',
      description: 'Hand-embroidered zari neckline kurti in breathable Chanderi cotton-silk blend.',
      priceInr: 2299, discountPercent: 25, stock: 40, rating: 4.7,
      images: [
        'https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Fabric: 'Chanderi Silk Blend', Sleeve: '3/4th Embroidered' },
    }),
    makeProduct({
      id: 'fa-w03', sku: 'SCR-FW-003', name: 'Kanjivaram Gold Zari Silk Saree', brand: 'Nalli Heritage',
      categorySlug: 'fashion', subcategory: 'Sarees', segment: 'Women',
      description: 'Authentic woven silk saree featuring intricate temple-border zari pallu and unstitched blouse.',
      priceInr: 8999, discountPercent: 18, stock: 18, rating: 4.9,
      images: [
        'https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Length: '5.5m + 0.8m Blouse', Weave: 'Kanjivaram Brocade' },
    }),
    makeProduct({
      id: 'fa-w04', sku: 'SCR-FW-004', name: 'Summer Breeze Pleated Tunic Top', brand: 'Vero Moda',
      categorySlug: 'fashion', subcategory: 'Tops', segment: 'Women',
      description: 'Lightweight airy pleated top with subtle metallic sheen for day-to-evening versatility.',
      priceInr: 1799, discountPercent: 20, stock: 46, rating: 4.5,
      images: [
        'https://cdn.dummyjson.com/product-images/tops/blue-frock/1.webp',
        'https://cdn.dummyjson.com/product-images/tops/gray-dress/1.webp',
      ],
      specifications: { Fabric: 'Viscose Georgette', Fit: 'Relaxed Fit' },
    }),
    makeProduct({
      id: 'fa-w05', sku: 'SCR-FW-005', name: 'High-Rise Sculpted Denim Jeans', brand: 'Mango',
      categorySlug: 'fashion', subcategory: 'Jeans', segment: 'Women',
      description: 'High-waisted straight-leg denim with subtle stretch recovery and clean hem.',
      priceInr: 2999, discountPercent: 15, stock: 38, rating: 4.6,
      images: [
        'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Rise: 'High Rise', Stretch: 'Comfort Flex' },
    }),
    makeProduct({
      id: 'fa-w06', sku: 'SCR-FW-006', name: 'Marni Crimson Festive Ethnic Suit', brand: 'Fabindia',
      categorySlug: 'fashion', subcategory: 'Ethnic wear', segment: 'Women',
      description: 'Three-piece festive ethnic suit set with woven dupatta and fine gota-patti border.',
      priceInr: 5499, discountPercent: 20, stock: 22, rating: 4.8,
      images: [
        'https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/1.webp',
        'https://cdn.dummyjson.com/product-images/womens-dresses/marni-red-&-black-suit/2.webp',
      ],
      specifications: { Set: 'Kurta, Palazzo & Dupatta', Fabric: 'Silk Cotton' },
    }),
    makeProduct({
      id: 'fa-w07', sku: 'SCR-FW-007', name: 'Prada Structured Leather Tote Handbag', brand: 'Prada',
      categorySlug: 'fashion', subcategory: 'Handbags', segment: 'Women',
      description: 'Saffiano-textured luxury tote handbag with detachable crossbody strap and brushed gold hardware.',
      priceInr: 12999, discountPercent: 15, stock: 14, rating: 4.9, isTrending: true,
      images: [
        'https://cdn.dummyjson.com/product-images/womens-bags/prada-women-bag/1.webp',
        'https://cdn.dummyjson.com/product-images/womens-bags/women-handbag-black/1.webp',
      ],
      specifications: { Material: 'Textured Calfskin', Closure: 'Magnetic Top Zip', Dimensions: '32 x 24 x 13 cm' },
    }),
    makeProduct({
      id: 'fa-w08', sku: 'SCR-FW-008', name: 'Calvin Klein Stiletto Evening Heels', brand: 'Calvin Klein',
      categorySlug: 'fashion', subcategory: 'Heels', segment: 'Women',
      description: 'Sculpted pointed-toe stilettos with memory-foam cushioned footbed.',
      priceInr: 5499, discountPercent: 22, stock: 26, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/womens-shoes/calvin-klein-heel-shoes/1.webp',
        'https://cdn.dummyjson.com/product-images/womens-shoes/golden-shoes-woman/1.webp',
      ],
      specifications: { HeelHeight: '3.5 inches', Insole: 'Memory Cushion' },
    }),
    makeProduct({
      id: 'fa-w09', sku: 'SCR-FW-009', name: 'Artisan Comfort Leather Flats', brand: 'Aldo',
      categorySlug: 'fashion', subcategory: 'Flats', segment: 'Women',
      description: 'Minimalist everyday slip-on flats with ergonomic arch contour.',
      priceInr: 2499, discountPercent: 20, stock: 34, rating: 4.5,
      images: [
        'https://cdn.dummyjson.com/product-images/womens-shoes/black-&-brown-slipper/1.webp',
        'https://cdn.dummyjson.com/product-images/womens-shoes/pampi-shoes/1.webp',
      ],
      specifications: { Upper: 'Soft Matte Leather', Sole: 'Anti-slip TPR' },
    }),
    makeProduct({
      id: 'fa-w10', sku: 'SCR-FW-010', name: 'Emerald Crystal Drop Earrings', brand: 'Tanishq Mia',
      categorySlug: 'fashion', subcategory: 'Jewellery', segment: 'Women',
      description: '18k gold-plated sterling drop earrings studded with faceted emerald-cut crystals.',
      priceInr: 3299, discountPercent: 18, stock: 28, rating: 4.8,
      images: [
        'https://cdn.dummyjson.com/product-images/womens-jewellery/green-crystal-earring/1.webp',
        'https://cdn.dummyjson.com/product-images/womens-jewellery/green-oval-earring/1.webp',
      ],
      specifications: { Plating: '18K Gold Vermeil', Stone: 'Faceted Zirconia' },
    }),
    makeProduct({
      id: 'fa-w11', sku: 'SCR-FW-011', name: 'Polarized Noir Aviator Sunglasses', brand: 'Ray-Ban',
      categorySlug: 'fashion', subcategory: 'Accessories', segment: 'Women',
      description: 'UV400 polarized lenses housed in featherlight titanium frames.',
      priceInr: 4499, discountPercent: 15, stock: 36, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/sunglasses/black-sun-glasses/1.webp',
        'https://cdn.dummyjson.com/product-images/sunglasses/classic-sun-glasses/1.webp',
      ],
      specifications: { UVProtection: '100% UV400 Polarized', Frame: 'Titanium Alloy' },
    }),
    // KIDS
    makeProduct({
      id: 'fa-k01', sku: 'SCR-FK-001', name: 'Junior Explorer Denim & Tee Set', brand: 'UCB Kids',
      categorySlug: 'fashion', subcategory: 'Boys clothing', segment: 'Kids',
      description: 'Soft breathable cotton graphic tee paired with stretch joggers for active kids.',
      priceInr: 1599, discountPercent: 20, stock: 40, rating: 4.6,
      images: [
        'https://images.unsplash.com/photo-1519238263530-99bdd11df2ea?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { AgeGroup: '4 - 12 Years', Fabric: '100% Organic Cotton' },
    }),
    makeProduct({
      id: 'fa-k02', sku: 'SCR-FK-002', name: 'Blossom Tartan Party Dress', brand: 'Marks & Spencer',
      categorySlug: 'fashion', subcategory: 'Girls clothing', segment: 'Kids',
      description: 'Soft cotton-lined A-line dress with flutter sleeves and breathable inner skirt.',
      priceInr: 1899, discountPercent: 18, stock: 35, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/tops/tartan-dress/1.webp',
        'https://cdn.dummyjson.com/product-images/tops/girl-summer-dress/1.webp',
      ],
      specifications: { AgeGroup: '3 - 10 Years', Lining: 'Pure Cotton Voile' },
    }),
    makeProduct({
      id: 'fa-k03', sku: 'SCR-FK-003', name: 'CloudSoft Organic Baby Romper Pack', brand: 'Carter’s',
      categorySlug: 'fashion', subcategory: 'Baby clothing', segment: 'Kids',
      description: 'Hypoallergenic GOTS-certified organic bamboo-cotton baby onesies with snap buttons.',
      priceInr: 1199, discountPercent: 15, stock: 45, rating: 4.9,
      images: [
        'https://cdn.dummyjson.com/product-images/tops/short-frock/1.webp',
      ],
      specifications: { AgeGroup: '0 - 24 Months', Material: 'GOTS Organic Cotton' },
    }),
    makeProduct({
      id: 'fa-k04', sku: 'SCR-FK-004', name: 'Junior Sprint Velcro Light Sneakers', brand: 'Skechers Kids',
      categorySlug: 'fashion', subcategory: 'Kids footwear', segment: 'Kids',
      description: 'Easy-on strap sneakers with cushioned EVA sole and breathable mesh upper.',
      priceInr: 2199, discountPercent: 20, stock: 32, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/mens-shoes/sports-sneakers-off-white-red/1.webp',
      ],
      specifications: { Closure: 'Hook & Loop + Elastic Laces', Weight: '165 g' },
    }),
    makeProduct({
      id: 'fa-k05', sku: 'SCR-FK-005', name: 'STEM Robotics & Wooden Builder Set', brand: 'LEGO & Hamleys',
      categorySlug: 'fashion', subcategory: 'Toys', segment: 'Kids',
      description: 'Creative 320-piece mechanical STEM building kit crafted with child-safe ABS & birchwood.',
      priceInr: 2499, discountPercent: 15, stock: 28, rating: 4.9,
      images: [
        'https://images.unsplash.com/photo-1558060370-d644479cb6f7?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Pieces: '320+', Age: '5+ Years', Safety: 'BIS & EN71 Certified' },
    }),

    // ==================== GROCERIES (27 subcategories) ====================
    makeProduct({
      id: 'gr-01', sku: 'SCR-GR-001', name: 'Royal Aged Basmati Rice 5kg', brand: 'India Gate',
      categorySlug: 'groceries', subcategory: 'Rice',
      description: 'Extra-long slender aromatic grains aged for 24 months for fluffy biryanis and pulao.',
      priceInr: 899, discountPercent: 15, stock: 80, rating: 4.8, isTrending: true,
      images: ['https://cdn.dummyjson.com/product-images/groceries/rice/1.webp'],
      specifications: { Weight: '5 kg', Grain: 'Extra Long Aged Basmati', Origin: 'Punjab, India' },
    }),
    makeProduct({
      id: 'gr-02', sku: 'SCR-GR-002', name: 'Organic Sharbati Whole Wheat 5kg', brand: '24 Mantra',
      categorySlug: 'groceries', subcategory: 'Wheat',
      description: 'Unpolished golden Sharbati wheat grains sourced directly from certified organic farms.',
      priceInr: 420, discountPercent: 10, stock: 65, rating: 4.7,
      images: ['https://cdn.dummyjson.com/product-images/groceries/rice/1.webp'],
      specifications: { Weight: '5 kg', Type: 'Whole Sharbati Wheat' },
    }),
    makeProduct({
      id: 'gr-03', sku: 'SCR-GR-003', name: 'Chakki Fresh Whole Wheat Atta 10kg', brand: 'Aashirvaad',
      categorySlug: 'groceries', subcategory: 'Atta',
      description: 'Stone-ground 100% MP Sharbati wheat flour retaining natural dietary fiber for soft rotis.',
      priceInr: 549, discountPercent: 12, stock: 90, rating: 4.8,
      images: ['https://cdn.dummyjson.com/product-images/groceries/rice/1.webp'],
      specifications: { Weight: '10 kg', Milling: 'Traditional Chakki' },
    }),
    makeProduct({
      id: 'gr-04', sku: 'SCR-GR-004', name: 'Unpolished Mixed Pulses Combo 2kg', brand: 'Tata Sampann',
      categorySlug: 'groceries', subcategory: 'Pulses',
      description: 'Protein-rich assortment of Moong, Masoor, and Chana pulses with zero artificial polish.',
      priceInr: 360, discountPercent: 14, stock: 70, rating: 4.7,
      images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'],
      specifications: { Weight: '2 kg Pack', Processing: 'Unpolished Natural' },
    }),
    makeProduct({
      id: 'gr-05', sku: 'SCR-GR-005', name: 'Premium Toor & Yellow Moong Dal 2kg', brand: 'Tata Sampann',
      categorySlug: 'groceries', subcategory: 'Dal',
      description: 'Farm-fresh unpolished Toor Dal packed with natural nutrients and fast cooking consistency.',
      priceInr: 340, discountPercent: 10, stock: 75, rating: 4.6,
      images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'],
      specifications: { Weight: '2 kg', Protein: '22g per 100g' },
    }),
    makeProduct({
      id: 'gr-06', sku: 'SCR-GR-006', name: 'Cold-Pressed Extra Light Cooking Oil 2L', brand: 'Fortune',
      categorySlug: 'groceries', subcategory: 'Cooking oil',
      description: 'Physically refined heart-friendly cooking oil fortified with Vitamins A & D.',
      priceInr: 440, discountPercent: 12, stock: 85, rating: 4.6,
      images: ['https://cdn.dummyjson.com/product-images/groceries/cooking-oil/1.webp'],
      specifications: { Volume: '2 Litres', Extraction: 'Cold-Pressed' },
    }),
    makeProduct({
      id: 'gr-07', sku: 'SCR-GR-007', name: 'Malabar Whole Spices & Masala Box', brand: 'Everest',
      categorySlug: 'groceries', subcategory: 'Spices',
      description: 'Aromatic Tellicherry pepper, green cardamom, Kashmiri chilli & turmeric chef box.',
      priceInr: 499, discountPercent: 18, stock: 60, rating: 4.8,
      images: ['https://images.unsplash.com/photo-1596040033229-a9821ebd058d?auto=format&fit=crop&w=800&q=80'],
      specifications: { Contents: '6 Essential Spices', Weight: '600g Total' },
    }),
    makeProduct({
      id: 'gr-08', sku: 'SCR-GR-008', name: 'Himalayan Pink Crystal Salt & Iodized Pack', brand: 'Tata Salt',
      categorySlug: 'groceries', subcategory: 'Salt',
      description: 'Pure mineral-rich Himalayan pink rock salt for daily culinary seasoning.',
      priceInr: 140, discountPercent: 10, stock: 120, rating: 4.7,
      images: ['https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp'],
      specifications: { Weight: '1 kg', Purity: '100% Natural Mineral' },
    }),
    makeProduct({
      id: 'gr-09', sku: 'SCR-GR-009', name: 'Unrefined Organic Cane Sugar & Honey', brand: 'Dabur',
      categorySlug: 'groceries', subcategory: 'Sugar',
      description: 'Sulphur-free organic cane sugar crystals paired with pure forest multiflora honey.',
      priceInr: 280, discountPercent: 12, stock: 90, rating: 4.6,
      images: ['https://cdn.dummyjson.com/product-images/groceries/honey-jar/1.webp'],
      specifications: { Weight: '1 kg + 250g', Processing: 'Sulphur-Free' },
    }),
    makeProduct({
      id: 'gr-10', sku: 'SCR-GR-010', name: 'Assam Gold First Flush Loose Leaf Tea', brand: 'Vahdam',
      categorySlug: 'groceries', subcategory: 'Tea',
      description: 'Single-origin upper Assam CTC & orthodox tea leaves with rich malty aroma.',
      priceInr: 450, discountPercent: 15, stock: 64, rating: 4.8,
      images: ['https://images.unsplash.com/photo-1544787219-7f47ccb76574?auto=format&fit=crop&w=800&q=80'],
      specifications: { Weight: '500 g', Harvest: 'Single Origin Assam' },
    }),
    makeProduct({
      id: 'gr-11', sku: 'SCR-GR-011', name: 'Nescafe Gold & Arabica Roast Coffee', brand: 'Nescafe',
      categorySlug: 'groceries', subcategory: 'Coffee',
      description: 'Freeze-dried 100% Arabica & Robusta blend delivering velvety crema in seconds.',
      priceInr: 595, discountPercent: 14, stock: 70, rating: 4.8, isFlashSale: true,
      images: ['https://cdn.dummyjson.com/product-images/groceries/nescafe-coffee/1.webp'],
      specifications: { Weight: '200 g Glass Jar', Roast: 'Medium Dark' },
    }),
    makeProduct({
      id: 'gr-12', sku: 'SCR-GR-012', name: 'Farm Fresh A2 Full Cream Milk 1L', brand: 'Amul',
      categorySlug: 'groceries', subcategory: 'Milk',
      description: 'UHT-treated pure A2 Gir cow milk packed with calcium and natural creaminess.',
      priceInr: 95, discountPercent: 5, stock: 110, rating: 4.8,
      images: ['https://cdn.dummyjson.com/product-images/groceries/milk/1.webp'],
      specifications: { Volume: '1 Litre', Fat: '6.0% Full Cream' },
    }),
    makeProduct({
      id: 'gr-13', sku: 'SCR-GR-013', name: 'Probiotic Thick Set Classic Curd 500g', brand: 'Epigamia',
      categorySlug: 'groceries', subcategory: 'Curd',
      description: 'Creamy live-culture probiotic dahi crafted from pasteurized farm milk.',
      priceInr: 85, discountPercent: 6, stock: 85, rating: 4.7,
      images: ['https://cdn.dummyjson.com/product-images/groceries/milk/1.webp'],
      specifications: { Weight: '500 g', Cultures: 'Live Active Probiotics' },
    }),
    makeProduct({
      id: 'gr-14', sku: 'SCR-GR-014', name: 'Cultured Pasteurized Table Butter 500g', brand: 'Amul',
      categorySlug: 'groceries', subcategory: 'Butter',
      description: 'Classic salted creamy butter ideal for baking, toast, and rich Indian gravies.',
      priceInr: 285, discountPercent: 5, stock: 95, rating: 4.9,
      images: ['https://cdn.dummyjson.com/product-images/groceries/milk/1.webp'],
      specifications: { Weight: '500 g', MilkFat: '80%' },
    }),
    makeProduct({
      id: 'gr-15', sku: 'SCR-GR-015', name: 'Aged Cheddar & Mozzarella Cheese Block', brand: 'Amul',
      categorySlug: 'groceries', subcategory: 'Cheese',
      description: 'Rich melt-ready artisan cheddar & mozzarella block for gourmet sandwiches and pizzas.',
      priceInr: 260, discountPercent: 10, stock: 68, rating: 4.7,
      images: ['https://cdn.dummyjson.com/product-images/groceries/milk/1.webp'],
      specifications: { Weight: '400 g', Type: 'Cheddar + Mozzarella' },
    }),
    makeProduct({
      id: 'gr-16', sku: 'SCR-GR-016', name: 'Artisan Multigrain Sourdough Bread', brand: 'The Baker’s Dozen',
      categorySlug: 'groceries', subcategory: 'Bread',
      description: 'Zero-preservative slow-fermented multigrain loaf topped with flax and pumpkin seeds.',
      priceInr: 110, discountPercent: 9, stock: 50, rating: 4.7,
      images: ['https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp'],
      specifications: { Weight: '400 g', Preservatives: 'Zero' },
    }),
    makeProduct({
      id: 'gr-17', sku: 'SCR-GR-017', name: 'Free-Range Farm Brown Eggs (12 Pack)', brand: 'Eggoz',
      categorySlug: 'groceries', subcategory: 'Eggs',
      description: 'Herbal-fed hen brown eggs sanitized and UV-cleaned for high protein nutrition.',
      priceInr: 165, discountPercent: 10, stock: 90, rating: 4.8,
      images: ['https://cdn.dummyjson.com/product-images/groceries/eggs/1.webp'],
      specifications: { Count: '12 Eggs', Feed: '100% Vegetarian Herbal' },
    }),
    makeProduct({
      id: 'gr-18', sku: 'SCR-GR-018', name: 'Belgian Butter Shortbread Biscuits', brand: 'Walkers',
      categorySlug: 'groceries', subcategory: 'Biscuits',
      description: 'Crisp oven-baked all-butter tea biscuits with a melt-in-mouth texture.',
      priceInr: 249, discountPercent: 15, stock: 72, rating: 4.6,
      images: ['https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=800&q=80'],
      specifications: { Weight: '300 g', ButterContent: '31%' },
    }),
    makeProduct({
      id: 'gr-19', sku: 'SCR-GR-019', name: '70% Dark Belgian Truffle Chocolates', brand: 'Lindt',
      categorySlug: 'groceries', subcategory: 'Chocolates',
      description: 'Single-origin 70% dark cacao truffles crafted by master chocolatiers.',
      priceInr: 650, discountPercent: 15, stock: 54, rating: 4.9, isTrending: true,
      images: ['https://images.unsplash.com/photo-1511381939415-e44015466834?auto=format&fit=crop&w=800&q=80'],
      specifications: { Cacao: '70% Single Origin', Weight: '200 g' },
    }),
    makeProduct({
      id: 'gr-20', sku: 'SCR-GR-020', name: 'Peri-Peri Roasted Makhanas & Snacks', brand: 'Farmley',
      categorySlug: 'groceries', subcategory: 'Snacks',
      description: 'Slow-roasted fox nuts tossed in olive oil and tangy peri-peri spice blend.',
      priceInr: 199, discountPercent: 15, stock: 85, rating: 4.6,
      images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80'],
      specifications: { Weight: '150 g', Cooking: 'Slow Roasted (Non-Fried)' },
    }),
    makeProduct({
      id: 'gr-21', sku: 'SCR-GR-021', name: 'Kashmiri Crisp Apples & Strawberries Pack', brand: 'SCR Fresh',
      categorySlug: 'groceries', subcategory: 'Fruits',
      description: 'Hand-picked orchard-fresh crisp red apples and sweet Mahabaleshwar strawberries.',
      priceInr: 320, discountPercent: 12, stock: 60, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/groceries/apple/1.webp',
        'https://cdn.dummyjson.com/product-images/groceries/strawberry/1.webp',
      ],
      specifications: { Weight: '1.5 kg Combo', Sourcing: 'Cold-Chain Direct' },
    }),
    makeProduct({
      id: 'gr-22', sku: 'SCR-GR-022', name: 'Hydroponic Fresh Vegetables Basket', brand: 'SCR Fresh',
      categorySlug: 'groceries', subcategory: 'Vegetables',
      description: 'Pesticide-free bell peppers, cucumbers, red onions & baby potatoes delivered fresh.',
      priceInr: 249, discountPercent: 10, stock: 70, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/groceries/green-bell-pepper/1.webp',
        'https://cdn.dummyjson.com/product-images/groceries/red-onions/1.webp',
      ],
      specifications: { Weight: '2 kg Assorted', Farming: 'Hydroponic Zero-Residue' },
    }),
    makeProduct({
      id: 'gr-23', sku: 'SCR-GR-023', name: 'California Almonds, Cashews & Pistachios', brand: 'Happilo',
      categorySlug: 'groceries', subcategory: 'Dry fruits',
      description: 'Vacuum-sealed jumbo Grade-A nuts and Iranian pistachios packed with healthy fats.',
      priceInr: 899, discountPercent: 20, stock: 58, rating: 4.8,
      images: ['https://images.unsplash.com/photo-1599599810769-bcde5a160d32?auto=format&fit=crop&w=800&q=80'],
      specifications: { Weight: '750 g', Grade: 'Premium Jumbo Whole' },
    }),
    makeProduct({
      id: 'gr-24', sku: 'SCR-GR-024', name: 'Belgian Vanilla & Berry Gelato Tub', brand: 'Haagen-Dazs',
      categorySlug: 'groceries', subcategory: 'Frozen food',
      description: 'Rich slow-churned frozen gelato made with Madagascar bourbon vanilla and cream.',
      priceInr: 499, discountPercent: 10, stock: 40, rating: 4.8,
      images: ['https://cdn.dummyjson.com/product-images/groceries/ice-cream/1.webp'],
      specifications: { Volume: '473 ml', Storage: '-18°C Frozen Delivery' },
    }),
    makeProduct({
      id: 'gr-25', sku: 'SCR-GR-025', name: 'Cold-Pressed Fruit Juice & Whey Pack', brand: 'Raw Pressery',
      categorySlug: 'groceries', subcategory: 'Packaged food',
      description: '100% cold-pressed Valencia orange juice and protein-boosted breakfast essentials.',
      priceInr: 399, discountPercent: 15, stock: 65, rating: 4.6,
      images: [
        'https://cdn.dummyjson.com/product-images/groceries/juice/1.webp',
        'https://cdn.dummyjson.com/product-images/groceries/protein-powder/1.webp',
      ],
      specifications: { Pack: '4 x 250 ml', AddedSugar: 'None' },
    }),
    makeProduct({
      id: 'gr-26', sku: 'SCR-GR-026', name: 'Eco-Safe Surface & Tissue Cleaning Bundle', brand: 'Lizol & Origami',
      categorySlug: 'groceries', subcategory: 'Household cleaning products',
      description: 'Plant-based multi-surface citrus disinfectant with ultra-soft virgin bamboo tissues.',
      priceInr: 349, discountPercent: 18, stock: 80, rating: 4.7,
      images: ['https://cdn.dummyjson.com/product-images/groceries/tissue-paper-box/1.webp'],
      specifications: { Contents: '1L Cleaner + 2 Tissue Boxes', Formula: 'Biodegradable' },
    }),
    makeProduct({
      id: 'gr-27', sku: 'SCR-GR-027', name: 'Botanical Tea-Tree Hand & Hygiene Wash', brand: 'Attitude',
      categorySlug: 'groceries', subcategory: 'Personal hygiene products',
      description: 'Dermatologist-tested EWG verified botanical hand soap gentle on sensitive skin.',
      priceInr: 299, discountPercent: 15, stock: 75, rating: 4.7,
      images: ['https://cdn.dummyjson.com/product-images/skin-care/attitude-super-leaves-hand-soap/1.webp'],
      specifications: { Volume: '473 ml', Certifications: 'Hypoallergenic, Vegan' },
    }),

    // ==================== HOME AND LIVING (12 subcategories) ====================
    makeProduct({
      id: 'hl-01', sku: 'SCR-HL-001', name: 'Walnut Architectural Credenza Cabinet', brand: 'West Elm',
      categorySlug: 'home-living', subcategory: 'Furniture',
      description: 'Solid kiln-dried walnut console with soft-close fluted doors and brushed brass legs.',
      priceInr: 29990, discountPercent: 18, stock: 10, rating: 4.8,
      images: ['https://cdn.dummyjson.com/product-images/furniture/wooden-bathroom-sink-with-mirror/1.webp'],
      specifications: { Material: 'Solid Walnut & Brass', Dimensions: '150 x 45 x 78 cm' },
    }),
    makeProduct({
      id: 'hl-02', sku: 'SCR-HL-002', name: 'Annibale Colombo King Upholstered Bed', brand: 'Annibale',
      categorySlug: 'home-living', subcategory: 'Beds',
      description: 'Hand-tufted Italian velvet headboard with orthopedic solid beechwood slatted frame.',
      priceInr: 54990, discountPercent: 15, stock: 7, rating: 4.9, isTrending: true,
      images: [
        'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/1.webp',
        'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-bed/2.webp',
      ],
      specifications: { Size: 'King (78 x 72 in)', Frame: 'Solid Beechwood', Upholstery: 'Performance Velvet' },
    }),
    makeProduct({
      id: 'hl-03', sku: 'SCR-HL-003', name: 'Annibale Colombo 3-Seater Lounge Sofa', brand: 'Annibale',
      categorySlug: 'home-living', subcategory: 'Sofas',
      description: 'Deep-seated architectural sofa with high-resilience pocket springs and stain-resistant weave.',
      priceInr: 48990, discountPercent: 20, stock: 9, rating: 4.8, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/1.webp',
        'https://cdn.dummyjson.com/product-images/furniture/annibale-colombo-sofa/2.webp',
      ],
      specifications: { Seating: '3-Seater Lounge', Width: '220 cm', Cushions: 'Feather-wrapped Foam' },
    }),
    makeProduct({
      id: 'hl-04', sku: 'SCR-HL-004', name: 'African Cherry Solid Side & Coffee Table', brand: 'Herman Miller',
      categorySlug: 'home-living', subcategory: 'Tables',
      description: 'Minimalist African cherrywood bedside/accent table with concealed cable routing.',
      priceInr: 12990, discountPercent: 14, stock: 16, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/1.webp',
        'https://cdn.dummyjson.com/product-images/furniture/bedside-table-african-cherry/2.webp',
      ],
      specifications: { Wood: 'African Cherry', Finish: 'Matte Natural Oil' },
    }),
    makeProduct({
      id: 'hl-05', sku: 'SCR-HL-005', name: 'Knoll Saarinen Executive Lounge Chair', brand: 'Knoll',
      categorySlug: 'home-living', subcategory: 'Chairs',
      description: 'Sculptural ergonomic swivel conference chair with molded shell and polished aluminum base.',
      priceInr: 22990, discountPercent: 16, stock: 14, rating: 4.8,
      images: [
        'https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/1.webp',
        'https://cdn.dummyjson.com/product-images/furniture/knoll-saarinen-executive-conference-chair/2.webp',
      ],
      specifications: { Base: 'Die-Cast Aluminum', Swivel: '360° Smooth Tilt' },
    }),
    makeProduct({
      id: 'hl-06', sku: 'SCR-HL-006', name: 'ProBlend & Acacia Kitchen Prep Set', brand: 'KitchenAid',
      categorySlug: 'home-living', subcategory: 'Kitchen products',
      description: 'High-torque countertop blender with acacia chopping board and stainless steel prep tools.',
      priceInr: 6990, discountPercent: 20, stock: 28, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/boxed-blender/1.webp',
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/chopping-board/1.webp',
      ],
      specifications: { Power: '1000W Copper Motor', Jar: '1.5L Borosilicate Glass' },
    }),
    makeProduct({
      id: 'hl-07', sku: 'SCR-HL-007', name: 'Tri-Ply Stainless Steel & Carbon Wok Set', brand: 'Meyer',
      categorySlug: 'home-living', subcategory: 'Cookware',
      description: 'Induction-ready tri-ply stainless steel stockpot with tempered glass lid and seasoned wok.',
      priceInr: 4490, discountPercent: 22, stock: 34, rating: 4.8,
      images: [
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/silver-pot-with-glass-cap/1.webp',
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/carbon-steel-wok/1.webp',
      ],
      specifications: { Compatibility: 'Gas & Induction', Construction: '3-Ply Food Grade 304' },
    }),
    makeProduct({
      id: 'hl-08', sku: 'SCR-HL-008', name: 'Nordic Brushed Brass Ambient Table Lamp', brand: 'Artemide',
      categorySlug: 'home-living', subcategory: 'Lighting',
      description: 'Dimmable warm-LED architectural table lamp casting soft indirect ambient illumination.',
      priceInr: 3990, discountPercent: 15, stock: 25, rating: 4.8,
      images: [
        'https://cdn.dummyjson.com/product-images/home-decoration/table-lamp/1.webp',
        'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { ColorTemp: '2700K - 4000K Dimmable', Material: 'Spun Aluminum & Brass' },
    }),
    makeProduct({
      id: 'hl-09', sku: 'SCR-HL-009', name: 'Botanical Ceramic Planter & Decor Trio', brand: 'Chumbak',
      categorySlug: 'home-living', subcategory: 'Decorations',
      description: 'Hand-glazed matte ceramic planters and sculptural desk accents for modern interiors.',
      priceInr: 1899, discountPercent: 20, stock: 42, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/home-decoration/plant-pot/1.webp',
        'https://cdn.dummyjson.com/product-images/home-decoration/house-showpiece-plant/1.webp',
      ],
      specifications: { Set: '3 Ceramic Pots', Finish: 'Matte Stoneware' },
    }),
    makeProduct({
      id: 'hl-10', sku: 'SCR-HL-010', name: '600TC Egyptian Cotton Sateen Bedsheet', brand: 'Spaces',
      categorySlug: 'home-living', subcategory: 'Bedsheets',
      description: 'Silky 600 thread-count long-staple Egyptian cotton king bedsheet with 2 pillow shams.',
      priceInr: 3499, discountPercent: 25, stock: 36, rating: 4.8,
      images: ['https://images.unsplash.com/photo-1629949009765-40fc74c9ec21?auto=format&fit=crop&w=800&q=80'],
      specifications: { ThreadCount: '600 TC Sateen', Size: 'King 108 x 108 in' },
    }),
    makeProduct({
      id: 'hl-11', sku: 'SCR-HL-011', name: 'Thermal Blackout Linen Curtain Pair', brand: 'D’Decor',
      categorySlug: 'home-living', subcategory: 'Curtains',
      description: 'Triple-weave acoustic & thermal blackout curtains in charcoal linen texture.',
      priceInr: 2799, discountPercent: 18, stock: 30, rating: 4.6,
      images: ['https://images.unsplash.com/photo-1513694203232-719a280e022f?auto=format&fit=crop&w=800&q=80'],
      specifications: { LightBlock: '95% Blackout', Length: '7 Feet (Door/Window)' },
    }),
    makeProduct({
      id: 'hl-12', sku: 'SCR-HL-012', name: 'Modular Spice Rack & Airtight Storage Set', brand: 'Joseph Joseph',
      categorySlug: 'home-living', subcategory: 'Storage products',
      description: 'Rotating countertop spice organizer with borosilicate jars and airtight pantry bins.',
      priceInr: 2199, discountPercent: 15, stock: 45, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/spice-rack/1.webp',
        'https://cdn.dummyjson.com/product-images/kitchen-accessories/lunch-box/1.webp',
      ],
      specifications: { Jars: '12 Airtight Glass', Material: '304 Steel + BPA-Free Seal' },
    }),

    // ==================== BEAUTY & PERSONAL CARE (6 subcategories) ====================
    makeProduct({
      id: 'be-01', sku: 'SCR-BE-001', name: 'Niacinamide & Hyaluronic Hydra Serum Kit', brand: 'The Ordinary',
      categorySlug: 'beauty', subcategory: 'Skincare',
      description: 'Clinical 10% Niacinamide + Barrier Repair Lotion for glass-skin hydration and tone clarity.',
      priceInr: 1499, discountPercent: 15, stock: 50, rating: 4.8, isTrending: true,
      images: [
        'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&w=800&q=80',
        'https://cdn.dummyjson.com/product-images/skin-care/olay-ultra-moisture-shea-butter-body-wash/1.webp',
      ],
      specifications: { Volume: '30ml Serum + 200ml Wash', DermatologistTested: 'Yes, Fragrance-Free' },
    }),
    makeProduct({
      id: 'be-02', sku: 'SCR-BE-002', name: 'Moroccan Argan Keratin Repair Elixir', brand: 'Moroccanoil',
      categorySlug: 'beauty', subcategory: 'Haircare',
      description: 'Cold-pressed Moroccan argan oil infusion that tames frizz and restores luminous shine.',
      priceInr: 1899, discountPercent: 12, stock: 38, rating: 4.7,
      images: ['https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=800&q=80'],
      specifications: { Volume: '100 ml', SulphateFree: 'Yes' },
    }),
    makeProduct({
      id: 'be-03', sku: 'SCR-BE-003', name: 'Chanel Coco Noir Eau De Parfum 100ml', brand: 'Chanel',
      categorySlug: 'beauty', subcategory: 'Perfumes',
      description: 'Magnetic oriental amber scent blending Calabrian bergamot, rose, and Indonesian patchouli.',
      priceInr: 11490, discountPercent: 10, stock: 16, rating: 4.9, isTrending: true, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/fragrances/chanel-coco-noir-eau-de/1.webp',
        'https://cdn.dummyjson.com/product-images/fragrances/dior-j\'adore/1.webp',
        'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Concentration: 'Eau De Parfum (EDP)', Volume: '100 ml', Longevity: '10+ Hours' },
    }),
    makeProduct({
      id: 'be-04', sku: 'SCR-BE-004', name: 'Studio Luxe Eyeshadow & Crimson Lip Set', brand: 'Essence & MAC',
      categorySlug: 'beauty', subcategory: 'Makeup',
      description: '12-shade pigmented velvet eyeshadow palette paired with matte crimson lipstick and mascara.',
      priceInr: 2499, discountPercent: 20, stock: 44, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/beauty/eyeshadow-palette-with-mirror/1.webp',
        'https://cdn.dummyjson.com/product-images/beauty/red-lipstick/1.webp',
        'https://cdn.dummyjson.com/product-images/beauty/essence-mascara-lash-princess/1.webp',
      ],
      specifications: { CrueltyFree: '100% Certified', Finish: 'Velvet Matte & Shimmer' },
    }),
    makeProduct({
      id: 'be-05', sku: 'SCR-BE-005', name: 'Titanium Precision Beard & Grooming Kit', brand: 'Philips',
      categorySlug: 'beauty', subcategory: 'Grooming products',
      description: 'Waterproof titanium-blade precision trimmer with 20 lock-in lengths & soothing face lotion.',
      priceInr: 3299, discountPercent: 18, stock: 35, rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1621607512214-68297480165e?auto=format&fit=crop&w=800&q=80',
        'https://cdn.dummyjson.com/product-images/skin-care/vaseline-men-body-and-face-lotion/1.webp',
      ],
      specifications: { Battery: '120 Mins Li-Ion', Blades: 'Self-Sharpening Titanium' },
    }),
    makeProduct({
      id: 'be-06', sku: 'SCR-BE-006', name: 'Rose Quartz Facial Roller & Powder Brush Kit', brand: 'Sephora Collection',
      categorySlug: 'beauty', subcategory: 'Personal care accessories',
      description: 'Natural rose quartz lymphatic facial roller with kabuki powder brush and vanity canister.',
      priceInr: 1299, discountPercent: 15, stock: 48, rating: 4.6,
      images: ['https://cdn.dummyjson.com/product-images/beauty/powder-canister/1.webp'],
      specifications: { Stone: 'Natural Rose Quartz', Bristles: 'Vegan Microfiber' },
    }),

    // ==================== SPORTS & FITNESS (8 subcategories) ====================
    makeProduct({
      id: 'sp-01', sku: 'SCR-SP-001', name: 'Pro-Grade Adjustable Home Gym Bench & Whey', brand: 'Cult.fit',
      categorySlug: 'sports', subcategory: 'Gym equipment',
      description: 'Heavy-gauge steel 7-angle incline/decline workout bench rated up to 300 kg load.',
      priceInr: 11990, discountPercent: 20, stock: 14, rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { MaxLoad: '300 kg', Angles: '7 Backrest + 3 Seat', Frame: '14-Gauge Steel' },
    }),
    makeProduct({
      id: 'sp-02', sku: 'SCR-SP-002', name: 'Hex Rubber-Coated Cast Iron Dumbbells (20kg Pair)', brand: 'Decathlon',
      categorySlug: 'sports', subcategory: 'Dumbbells',
      description: 'Anti-roll hexagonal rubber-encased dumbbells with ergonomic knurled chrome grip.',
      priceInr: 4499, discountPercent: 16, stock: 26, rating: 4.9, isTrending: true,
      images: [
        'https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?auto=format&fit=crop&w=800&q=80',
      ],
      specifications: { Weight: '2 x 10 kg (20 kg Pair)', Coating: 'Odorless Virgin Rubber' },
    }),
    makeProduct({
      id: 'sp-03', sku: 'SCR-SP-003', name: 'Dri-FIT Aero Compression Training Kit', brand: 'Nike',
      categorySlug: 'sports', subcategory: 'Sportswear',
      description: 'Moisture-wicking 4-way stretch athletic tee & shorts engineered for high-intensity training.',
      priceInr: 2799, discountPercent: 20, stock: 42, rating: 4.7,
      images: ['https://images.unsplash.com/photo-1518459031867-a89b944bffe4?auto=format&fit=crop&w=800&q=80'],
      specifications: { Fabric: 'Dri-FIT Polyester Elastane', Ventilation: 'Laser Mesh Zones' },
    }),
    makeProduct({
      id: 'sp-04', sku: 'SCR-SP-004', name: 'Grade-A English Willow Cricket Bat & Kit', brand: 'SG / MRF',
      categorySlug: 'sports', subcategory: 'Cricket equipment',
      description: 'Hand-pressed English willow bat paired with titanium-grille helmet and leather match ball.',
      priceInr: 7999, discountPercent: 15, stock: 20, rating: 4.9, isTrending: true, isFlashSale: true,
      images: [
        'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-bat/1.webp',
        'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-helmet/1.webp',
        'https://cdn.dummyjson.com/product-images/sports-accessories/cricket-ball/1.webp',
      ],
      specifications: { Willow: 'Grade-A English Willow', Weight: '1180 g', Includes: 'Bat + Helmet + Leather Ball' },
    }),
    makeProduct({
      id: 'sp-05', sku: 'SCR-SP-005', name: 'FIFA Pro Thermo-Bonded Match Football', brand: 'Adidas',
      categorySlug: 'sports', subcategory: 'Football equipment',
      description: 'Seamless thermally bonded surface for predictable flight trajectory and low water uptake.',
      priceInr: 2499, discountPercent: 18, stock: 40, rating: 4.8,
      images: ['https://cdn.dummyjson.com/product-images/sports-accessories/football/1.webp'],
      specifications: { Size: 'Size 5 Official', Construction: 'Thermo-Bonded PU' },
    }),
    makeProduct({
      id: 'sp-06', sku: 'SCR-SP-006', name: 'Carbon Graphite Badminton Racket & Shuttle Pack', brand: 'Yonex',
      categorySlug: 'sports', subcategory: 'Badminton equipment',
      description: 'Isometric high-modulus graphite frame (83g) with 12-pack natural feather shuttlecocks.',
      priceInr: 3999, discountPercent: 15, stock: 30, rating: 4.8,
      images: [
        'https://images.unsplash.com/photo-1626224583764-f87db24ac4ea?auto=format&fit=crop&w=800&q=80',
        'https://cdn.dummyjson.com/product-images/sports-accessories/feather-shuttlecock/1.webp',
      ],
      specifications: { Weight: '4U (83 g)', MaxTension: '30 lbs', Frame: 'Nanomesh Carbon' },
    }),
    makeProduct({
      id: 'sp-07', sku: 'SCR-SP-007', name: 'AlignPro Cork & TPE 6mm Yoga Mat', brand: 'Manduka',
      categorySlug: 'sports', subcategory: 'Yoga products',
      description: 'Dual-layer non-slip eco TPE yoga mat with laser-etched alignment lines and carry strap.',
      priceInr: 1999, discountPercent: 20, stock: 45, rating: 4.8,
      images: ['https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?auto=format&fit=crop&w=800&q=80'],
      specifications: { Thickness: '6 mm High-Density', Dimensions: '183 x 61 cm', Eco: 'PVC-Free TPE' },
    }),
    makeProduct({
      id: 'sp-08', sku: 'SCR-SP-008', name: 'Pro Tennis & Multi-Sport Training Accessories', brand: 'Wilson',
      categorySlug: 'sports', subcategory: 'Fitness accessories',
      description: 'Carbon-composite racket, resistance bands, jump rope & pressurized match balls.',
      priceInr: 3499, discountPercent: 17, stock: 32, rating: 4.7,
      images: [
        'https://cdn.dummyjson.com/product-images/sports-accessories/tennis-racket/1.webp',
        'https://cdn.dummyjson.com/product-images/sports-accessories/tennis-ball/1.webp',
      ],
      specifications: { Contents: 'Racket + 3 Match Balls + Grip', Weight: '285 g Unstrung' },
    }),
  ];

  // Demo Users
  const demoCustomer: UserRecord = {
    id: 'usr-demo-customer',
    name: 'Aarav Sharma (Demo)',
    email: 'demo@scr.shop',
    passwordHash: hashPassword('Demo@1234'),
    role: 'customer',
    phone: '+91 98765 43210',
    rewardPoints: 1250,
    demoWalletBalance: 5000,
    streakCount: 3,
    lastDailyCheckin: null,
    lastSpinAt: null,
    lastCatchAt: null,
    lastMemoryAt: null,
    addresses: [
      {
        id: 'addr-1',
        label: 'Home',
        fullName: 'Aarav Sharma',
        phone: '+91 98765 43210',
        street: '402 Cyber Horizon Towers, HITEC City',
        city: 'Hyderabad',
        state: 'Telangana',
        pinCode: '500081',
        isDefault: true,
      },
    ],
    createdAt: now,
  };

  const demoAdmin: UserRecord = {
    id: 'usr-admin-01',
    name: 'SCR Executive Admin',
    email: 'admin@scr.shop',
    passwordHash: hashPassword('Admin@1234'),
    role: 'admin',
    phone: '+91 90000 00001',
    rewardPoints: 5000,
    demoWalletBalance: 25000,
    streakCount: 7,
    lastDailyCheckin: null,
    lastSpinAt: null,
    lastCatchAt: null,
    lastMemoryAt: null,
    addresses: [],
    createdAt: now,
  };

  // Public + Demo Coupons
  const coupons: CouponRecord[] = [
    {
      code: 'SCRWELCOME10',
      title: 'Welcome 10% Instant Demo Off',
      discountPercent: 10,
      minOrderInr: 499,
      maxDiscountInr: 2500,
      source: 'store',
      ownerUserId: null,
      isActive: true,
      usedBy: [],
      createdAt: now,
    },
    {
      code: 'SCRFLASH15',
      title: 'Flash Sale 15% Demo Boost',
      discountPercent: 15,
      minOrderInr: 1999,
      maxDiscountInr: 5000,
      source: 'store',
      ownerUserId: null,
      isActive: true,
      usedBy: [],
      createdAt: now,
    },
    {
      code: 'TECHVIP20',
      title: 'VIP 20% Off Orders Over ₹10,000',
      discountPercent: 20,
      minOrderInr: 10000,
      maxDiscountInr: 10000,
      source: 'store',
      ownerUserId: null,
      isActive: true,
      usedBy: [],
      createdAt: now,
    },
  ];

  // Seeded Reviews
  const reviews: ReviewRecord[] = [
    {
      id: 'rev-1',
      productId: 'el-01',
      userId: demoCustomer.id,
      userName: 'Aarav Sharma',
      rating: 5,
      comment: 'ProMotion display is razor-sharp and camera low-light performance is phenomenal.',
      createdAt: now,
    },
    {
      id: 'rev-2',
      productId: 'el-03',
      userId: null,
      userName: 'Meera Nair',
      rating: 5,
      comment: 'Runs my 3D WebGL & Blender builds silently with incredible battery endurance.',
      createdAt: now,
    },
    {
      id: 'rev-3',
      productId: 'fa-m08',
      userId: null,
      userName: 'Rohan Verma',
      rating: 5,
      comment: 'Premium leather finish and authentic silhouette. Looks incredible on feet.',
      createdAt: now,
    },
  ];

  // Sample Demo Order so Order History & Tracking work immediately
  const sampleOrder: OrderRecord = {
    id: 'SCR-2026-84920',
    userId: demoCustomer.id,
    actorKey: `user:${demoCustomer.id}`,
    customerName: 'Aarav Sharma',
    email: 'demo@scr.shop',
    phone: '+91 98765 43210',
    shippingAddress: {
      street: '402 Cyber Horizon Towers, HITEC City',
      city: 'Hyderabad',
      state: 'Telangana',
      pinCode: '500081',
    },
    deliveryOption: 'express',
    paymentMethod: 'demo_upi',
    paymentStatus: 'DEMO_PAID',
    orderStatus: 'Shipped',
    items: [
      {
        productId: 'el-09',
        name: 'AirPods Pro Spatial Earbuds',
        brand: 'Apple',
        image: 'https://cdn.dummyjson.com/product-images/mobile-accessories/apple-airpods/1.webp',
        priceInr: 24900,
        discountPercent: 20,
        finalPriceInr: 19920,
        quantity: 1,
      },
    ],
    subtotalInr: 24900,
    productDiscountInr: 4980,
    couponCode: 'SCRWELCOME10',
    couponDiscountInr: 1992,
    deliveryChargeInr: 0,
    totalInr: 17928,
    totalSavingsInr: 6972,
    timeline: [
      { status: 'Order Placed (Demo)', timestamp: new Date(Date.now() - 86400000 * 2).toISOString(), note: 'Demo payment confirmed via Demo UPI.' },
      { status: 'Packed', timestamp: new Date(Date.now() - 86400000).toISOString(), note: 'Quality checked & packed at SCR Fulfillment Hub.' },
      { status: 'Shipped', timestamp: new Date(Date.now() - 3600000 * 6).toISOString(), note: 'Dispatched via SCR Express Logistics.' },
    ],
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
  };

  return {
    users: [demoCustomer, demoAdmin],
    categories,
    products,
    reviews,
    coupons,
    carts: {},
    wishlists: {
      [`user:${demoCustomer.id}`]: {
        actorKey: `user:${demoCustomer.id}`,
        productIds: ['el-01', 'fa-m08', 'be-03'],
        updatedAt: now,
      },
    },
    orders: [sampleOrder],
    rewardEvents: [
      {
        id: 'rew-init-1',
        userId: demoCustomer.id,
        game: 'daily',
        points: 250,
        couponCode: null,
        description: 'Welcome Bonus Points (Demo Account)',
        createdAt: now,
      },
    ],
    supportTickets: [],
  };
}
