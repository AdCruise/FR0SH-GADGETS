export type ProductCondition = 'brand-new' | 'open-box' | 'uk-used' | 'nigerian-used';

export interface ProductVariant {
  id: string;
  name: string;
  label: string;
  priceDeltaNgn?: number;
  priceNgn?: number;
  stock?: number;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  title?: string;
  comment: string;
  date: string;
  verifiedPurchase?: boolean;
  location?: string;
}

export interface ProductQA {
  id: string;
  question: string;
  answer: string;
  askedBy?: string;
  date?: string;
}

export interface PowerSpecs {
  capacityWh?: number;
  outputWatts?: number;
  surgeWatts?: number;
  solarInputWatts?: number;
  acChargeTimeMins?: number;
  cycleLife?: number;
  upsSwitchMs?: number;
  ports?: {
    acOutlets: number;
    usbC: number;
    usbA: number;
    dcCarPort: number;
  };
}

export interface ProductGallerySlide {
  id: string;
  kind: 'photo' | 'detail-zoom' | 'specs-card';
  src: string;
  label: string;
  focusOrigin?: string;
}

export interface Product {
  id: string;
  sku: string;
  name: string;
  slug: string;
  brand: string;
  categorySlug: 'gadgets' | 'power-solar' | 'appliances' | string;
  subcategorySlug: string;
  shortDescription: string;
  description: string;
  priceNgn: number;
  compareAtPriceNgn?: number;
  stock: number;
  rating: number;
  reviewCount: number;
  images: string[];
  gallerySlides?: ProductGallerySlide[];
  featured: boolean;
  bestSeller: boolean;
  flashDeal: boolean;
  isNew: boolean;
  warrantyMonths: number;
  deliveryEstimate: string;
  energyRating?: string;
  capacityWh?: number;
  powerWatts?: number;
  batteryChemistry?: string;
  powerSpecs?: PowerSpecs;
  specs: Record<string, string>;
  highlights: string[];
  inTheBox: string[];
  variants: ProductVariant[];
  frequentlyBoughtWithIds: string[];
  reviews: ProductReview[];
  qa: ProductQA[];
  condition: ProductCondition;
  packagingStatus?: string;
  conditionSummary?: string;
  unitsSold?: number;
}

export interface CartItem {
  productId: string;
  variantId?: string;
  variantLabel?: string;
  quantity: number;
  unitPriceNgn: number;
}

export type PaymentPlanMode = 'full' | 'pay-small-small';

export interface OrderRecord {
  id: string;
  createdAt: string;
  status: 'Order Placed' | 'Quality Inspected' | 'Dispatched' | 'Out for Delivery' | 'Delivered';
  paymentMode: PaymentPlanMode;
  paymentMethod: string;
  items: {
    productId: string;
    name: string;
    image: string;
    quantity: number;
    unitPriceNgn: number;
    variantLabel?: string;
  }[];
  totalNgn: number;
  amountPaidNgn: number;
  installmentPlan?: {
    durationMonths: 1 | 2;
    frequency: 'weekly' | 'monthly';
    payments: { date: string; amountNgn: number; note: string }[];
  };
  customer: {
    fullName: string;
    email: string;
    phone: string;
    city: string;
    state: string;
    address: string;
  };
}

export interface WarrantyRegistration {
  id: string;
  serialNumber: string;
  productName: string;
  purchaseDate: string;
  orderNumber: string;
  registeredAt: string;
  warrantyExpiry: string;
}

export interface SavedAddress {
  id: string;
  label: string;
  fullName: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  isDefault?: boolean;
}

export interface InboxMessage {
  id: string;
  subject: string;
  body: string;
  date: string;
  read: boolean;
  tag: 'Order' | 'Pay Small-Small' | 'Warranty' | 'Support';
}

export interface UserProfile {
  signedIn: boolean;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
}

export interface ToastItem {
  id: string;
  title: string;
  description?: string;
}

export interface BlogArticle {
  id: string;
  slug: string;
  title: string;
  excerpt: string;
  category: string;
  readTimeMinutes: number;
  publishedAt: string;
  author: {
    name: string;
    role: string;
  };
  coverImage: string;
  sections: {
    heading: string;
    body: string;
    keyTakeaways?: string[];
  }[];
  recommendedProductIds: string[];
}

export interface PowerAppliance {
  id: string;
  name: string;
  category: string;
  defaultWatts: number;
  surgeMultiplier: number;
  defaultHoursPerDay: number;
  iconName: string;
}

export interface PowerPreset {
  id: string;
  label: string;
  description: string;
  items: { applianceId: string; quantity: number }[];
  targetHours: number;
}
