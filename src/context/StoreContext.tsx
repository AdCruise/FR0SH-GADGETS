import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import initialProductsRaw from '../data/products.json';
import { DEFAULT_RECENT_SEARCHES } from '../data/content';
import {
  CartItem,
  InboxMessage,
  OrderRecord,
  Product,
  ProductQA,
  ProductReview,
  SavedAddress,
  ToastItem,
  UserProfile,
  WarrantyRegistration,
} from '../types';
import { getCompareGroup } from '../utils/storeLogic';
import { enrichCatalogProducts } from '../utils/catalogEnricher';

const STORAGE_KEYS = {
  cart: 'fg_cart_v1',
  wishlist: 'fg_wishlist_v1',
  compare: 'fg_compare_v1',
  theme: 'fg_theme_v1',
  recentSearches: 'fg_recent_searches_v1',
  orders: 'fg_orders_v1',
  warranties: 'fg_warranties_v1',
  addresses: 'fg_addresses_v1',
  inbox: 'fg_inbox_v1',
  user: 'fg_user_v1',
  customReviews: 'fg_custom_reviews_v1',
  customQa: 'fg_custom_qa_v1',
};

const SEED_ORDERS: OrderRecord[] = [
  {
    id: 'FG-2026-8841',
    createdAt: '2026-12-20T10:30:00Z',
    status: 'Quality Inspected',
    paymentMode: 'pay-small-small',
    paymentMethod: 'Paystack Instant Transfer',
    items: [
      {
        productId: 'prod-gad-1',
        name: 'Apple iPhone 16 Pro Max 256GB (Desert Titanium — Factory Unlocked)',
        image:
          'https://ng.jumia.is/unsafe/fit-in/520x520/filters:fill(white)/product/76/7283183/1.jpg?1937',
        quantity: 1,
        unitPriceNgn: 1980000,
      },
    ],
    totalNgn: 1980000,
    amountPaidNgn: 594000,
    installmentPlan: {
      durationMonths: 2,
      frequency: 'weekly',
      payments: [
        { date: '2026-12-20', amountNgn: 198000, note: 'Initial 10% Lock-In Deposit' },
        { date: '2026-12-27', amountNgn: 396000, note: 'Weekly Pay Small-Small Top-Up' },
      ],
    },
    customer: {
      fullName: 'Chidi Okafor',
      email: 'chidi.okafor@example.com',
      phone: '0803 555 0192',
      city: 'Victoria Island',
      state: 'Lagos',
      address: '14 Akin Adesola Street, Victoria Island, Lagos',
    },
  },
];

const SEED_INBOX: InboxMessage[] = [
  {
    id: 'msg-1',
    subject: 'Welcome to Frosh Gadgets — Pay Small-Small Activated',
    body: 'You can reserve any phone, laptop, solar station, or home appliance with just 10% down at 0% interest. Top up anytime from ₦1,000 inside your Account portal.',
    date: '2026-12-28',
    read: false,
    tag: 'Pay Small-Small',
  },
  {
    id: 'msg-2',
    subject: 'Sample Order FG-2026-8841 Ready to Track',
    body: 'Use Order ID FG-2026-8841 on the Track Order page or inside Orders to inspect real-time milestones and test Pay Small-Small top-ups.',
    date: '2026-12-29',
    read: true,
    tag: 'Order',
  },
];

const SEED_ADDRESSES: SavedAddress[] = [
  {
    id: 'addr-1',
    label: 'Lagos Office',
    fullName: 'Frosh Guest Customer',
    phone: '0704 560 3933',
    address: '24 Adeola Odeku Street, Victoria Island',
    city: 'Lagos',
    state: 'Lagos',
    isDefault: true,
  },
];

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

interface StoreContextValue {
  products: Product[];
  cart: CartItem[];
  wishlist: string[];
  compareIds: string[];
  darkMode: boolean;
  searchOpen: boolean;
  searchInitialQuery: string;
  quickViewProduct: Product | null;
  recentSearches: string[];
  orders: OrderRecord[];
  warranties: WarrantyRegistration[];
  addresses: SavedAddress[];
  inbox: InboxMessage[];
  user: UserProfile;
  toasts: ToastItem[];
  cartCount: number;
  cartSubtotalNgn: number;

  setSearchOpen: (open: boolean) => void;
  openSearchWithQuery: (query: string) => void;
  setQuickViewProduct: (product: Product | null) => void;
  toggleDarkMode: () => void;
  addRecentSearch: (q: string) => void;
  clearRecentSearches: () => void;

  addToCart: (product: Product, quantity?: number, variantId?: string) => void;
  updateCartQty: (productId: string, variantId: string | undefined, qty: number) => void;
  removeFromCart: (productId: string, variantId?: string) => void;
  clearCart: () => void;

  toggleWishlist: (productId: string) => void;
  toggleCompare: (product: Product) => void;
  setCompareIdsDirect: (ids: string[]) => void;
  clearCompare: () => void;

  addProductReview: (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => void;
  addProductQuestion: (productId: string, question: string, askedBy: string) => void;

  placeOrder: (order: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>) => OrderRecord;
  topUpInstallment: (orderId: string, amountNgn: number) => void;

  registerWarranty: (entry: Omit<WarrantyRegistration, 'id' | 'registeredAt' | 'warrantyExpiry'>) => void;
  addAddress: (addr: Omit<SavedAddress, 'id'>) => void;
  removeAddress: (id: string) => void;
  markInboxRead: (id: string) => void;

  signIn: (profile: Omit<UserProfile, 'signedIn'>) => void;
  signOut: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;

  addToast: (title: string, description?: string) => void;
  dismissToast: (id: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customReviews, setCustomReviews] = useState<Record<string, ProductReview[]>>(() =>
    readJson(STORAGE_KEYS.customReviews, {})
  );
  const [customQa, setCustomQa] = useState<Record<string, ProductQA[]>>(() =>
    readJson(STORAGE_KEYS.customQa, {})
  );

  const baseEnrichedProducts = useMemo(
    () => enrichCatalogProducts(initialProductsRaw as unknown as Product[]),
    []
  );

  const products: Product[] = useMemo(() => {
    return baseEnrichedProducts.map((p) => {
      const extraReviews = customReviews[p.id] || [];
      const extraQa = customQa[p.id] || [];
      if (!extraReviews.length && !extraQa.length) return p;

      const mergedReviews = [...extraReviews, ...p.reviews];
      const mergedReviewCount = p.reviewCount + extraReviews.length;
      const avgRating =
        extraReviews.length > 0
          ? Number(
              (
                (p.rating * Math.max(1, p.reviewCount) +
                  extraReviews.reduce((s, r) => s + r.rating, 0)) /
                (Math.max(1, p.reviewCount) + extraReviews.length)
              ).toFixed(1)
            )
          : p.rating;

      return {
        ...p,
        reviews: mergedReviews,
        reviewCount: mergedReviewCount,
        rating: avgRating,
        qa: [...extraQa, ...p.qa],
      };
    });
  }, [baseEnrichedProducts, customReviews, customQa]);

  const [cart, setCart] = useState<CartItem[]>(() => readJson(STORAGE_KEYS.cart, []));
  const [wishlist, setWishlist] = useState<string[]>(() => readJson(STORAGE_KEYS.wishlist, []));
  const [compareIds, setCompareIds] = useState<string[]>(() => readJson(STORAGE_KEYS.compare, []));
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const stored = readJson<string | null>(STORAGE_KEYS.theme, null);
    return stored === 'dark';
  });
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchInitialQuery, setSearchInitialQuery] = useState('');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const openSearchWithQuery = (query: string) => {
    setSearchInitialQuery(query);
    setSearchOpen(true);
  };
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    readJson(STORAGE_KEYS.recentSearches, DEFAULT_RECENT_SEARCHES)
  );
  const [orders, setOrders] = useState<OrderRecord[]>(() =>
    readJson(STORAGE_KEYS.orders, SEED_ORDERS)
  );
  const [warranties, setWarranties] = useState<WarrantyRegistration[]>(() =>
    readJson(STORAGE_KEYS.warranties, [])
  );
  const [addresses, setAddresses] = useState<SavedAddress[]>(() =>
    readJson(STORAGE_KEYS.addresses, SEED_ADDRESSES)
  );
  const [inbox, setInbox] = useState<InboxMessage[]>(() =>
    readJson(STORAGE_KEYS.inbox, SEED_INBOX)
  );
  const [user, setUser] = useState<UserProfile>(() =>
    readJson(STORAGE_KEYS.user, {
      signedIn: false,
      firstName: '',
      lastName: '',
      email: '',
      phone: '',
    })
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
    localStorage.setItem(STORAGE_KEYS.theme, JSON.stringify(darkMode ? 'dark' : 'light'));
  }, [darkMode]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.wishlist, JSON.stringify(wishlist));
  }, [wishlist]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.compare, JSON.stringify(compareIds));
  }, [compareIds]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.recentSearches, JSON.stringify(recentSearches));
  }, [recentSearches]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.warranties, JSON.stringify(warranties));
  }, [warranties]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.addresses, JSON.stringify(addresses));
  }, [addresses]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.inbox, JSON.stringify(inbox));
  }, [inbox]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customReviews, JSON.stringify(customReviews));
  }, [customReviews]);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.customQa, JSON.stringify(customQa));
  }, [customQa]);

  // Global "/" shortcut to open search
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        !searchOpen &&
        !(e.target instanceof HTMLInputElement) &&
        !(e.target instanceof HTMLTextAreaElement) &&
        !(e.target instanceof HTMLSelectElement)
      ) {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen]);

  const addToast = (title: string, description?: string) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, description }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  const toggleDarkMode = () => setDarkMode((prev) => !prev);

  const addRecentSearch = (q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((item) => item.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  };

  const clearRecentSearches = () => setRecentSearches([]);

  const addToCart = (product: Product, quantity = 1, variantId?: string) => {
    const variant = variantId ? product.variants.find((v) => v.id === variantId) : undefined;
    const unitPriceNgn =
      variant?.priceNgn ??
      (variant?.priceDeltaNgn != null ? product.priceNgn + variant.priceDeltaNgn : product.priceNgn);

    setCart((prev) => {
      const idx = prev.findIndex(
        (item) => item.productId === product.id && item.variantId === variantId
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], quantity: next[idx].quantity + quantity };
        return next;
      }
      return [
        ...prev,
        {
          productId: product.id,
          variantId,
          variantLabel: variant?.label,
          quantity,
          unitPriceNgn,
        },
      ];
    });
    addToast('Added to Cart', `${product.name}${variant ? ` (${variant.label})` : ''}`);
  };

  const updateCartQty = (productId: string, variantId: string | undefined, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId, variantId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.productId === productId && item.variantId === variantId
          ? { ...item, quantity: qty }
          : item
      )
    );
  };

  const removeFromCart = (productId: string, variantId?: string) => {
    setCart((prev) =>
      prev.filter((item) => !(item.productId === productId && item.variantId === variantId))
    );
  };

  const clearCart = () => setCart([]);

  const toggleWishlist = (productId: string) => {
    const exists = wishlist.includes(productId);
    setWishlist((prev) => (exists ? prev.filter((id) => id !== productId) : [productId, ...prev]));
    const prod = products.find((p) => p.id === productId);
    if (prod) {
      addToast(exists ? 'Removed from Wishlist' : 'Saved to Wishlist', prod.name);
    }
  };

  const toggleCompare = (product: Product) => {
    if (compareIds.includes(product.id)) {
      setCompareIds((prev) => prev.filter((id) => id !== product.id));
      addToast('Removed from Compare', product.name);
      return;
    }
    if (compareIds.length >= 4) {
      addToast('Compare Limit Reached', 'You can compare up to 4 products at a time.');
      return;
    }
    if (compareIds.length > 0) {
      const first = products.find((p) => p.id === compareIds[0]);
      if (first && getCompareGroup(first) !== getCompareGroup(product)) {
        setCompareIds([product.id]);
        addToast('Started New Category Comparison', `Switched compare list to ${product.name}`);
        return;
      }
    }
    setCompareIds((prev) => [...prev, product.id]);
    addToast('Added to Compare', product.name);
  };

  const setCompareIdsDirect = (ids: string[]) => {
    const valid = ids.filter((id) => products.some((p) => p.id === id)).slice(0, 4);
    setCompareIds(valid);
  };

  const clearCompare = () => setCompareIds([]);

  const addProductReview = (productId: string, review: Omit<ProductReview, 'id' | 'date'>) => {
    const newReview: ProductReview = {
      ...review,
      id: `rev-${Date.now()}`,
      date: new Date().toISOString().slice(0, 10),
      verifiedPurchase: true,
    };
    setCustomReviews((prev) => ({
      ...prev,
      [productId]: [newReview, ...(prev[productId] || [])],
    }));
    addToast('Review Published', 'Thank you for sharing your verified feedback!');
  };

  const addProductQuestion = (productId: string, question: string, askedBy: string) => {
    const newQa: ProductQA = {
      id: `qa-${Date.now()}`,
      question,
      askedBy: askedBy || 'Frosh Customer',
      date: new Date().toISOString().slice(0, 10),
      answer:
        'Thank you for asking! A Frosh Gadgets engineer has received your question. All units ship factory-sealed with local Lagos & Abuja warranty and qualify for 0% Pay Small-Small.',
    };
    setCustomQa((prev) => ({
      ...prev,
      [productId]: [newQa, ...(prev[productId] || [])],
    }));
    addToast('Question Posted', 'Your question is now live on this product page.');
  };

  const placeOrder = (orderInput: Omit<OrderRecord, 'id' | 'createdAt' | 'status'>): OrderRecord => {
    const id = `FG-2026-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: OrderRecord = {
      ...orderInput,
      id,
      createdAt: new Date().toISOString(),
      status: 'Order Placed',
    };
    setOrders((prev) => [newOrder, ...prev]);
    setInbox((prev) => [
      {
        id: `msg-${Date.now()}`,
        subject: `Order ${id} Confirmed (${orderInput.paymentMode === 'pay-small-small' ? 'Pay Small-Small' : 'Paid in Full'})`,
        body: `We have received your order ${id} for ${orderInput.items.length} item(s). Track real-time updates anytime on the Order Tracker.`,
        date: new Date().toISOString().slice(0, 10),
        read: false,
        tag: orderInput.paymentMode === 'pay-small-small' ? 'Pay Small-Small' : 'Order',
      },
      ...prev,
    ]);
    clearCart();
    return newOrder;
  };

  const topUpInstallment = (orderId: string, amountNgn: number) => {
    if (amountNgn < 1000) return;
    setOrders((prev) =>
      prev.map((order) => {
        if (order.id !== orderId) return order;
        const remaining = Math.max(0, order.totalNgn - order.amountPaidNgn);
        const applied = Math.min(remaining, amountNgn);
        const nextPaid = order.amountPaidNgn + applied;
        const isCompleted = nextPaid >= order.totalNgn;
        return {
          ...order,
          amountPaidNgn: nextPaid,
          status: isCompleted ? 'Dispatched' : order.status,
          installmentPlan: {
            durationMonths: order.installmentPlan?.durationMonths ?? 2,
            frequency: order.installmentPlan?.frequency ?? 'weekly',
            payments: [
              ...(order.installmentPlan?.payments || []),
              {
                date: new Date().toISOString().slice(0, 10),
                amountNgn: applied,
                note: isCompleted ? 'Final Pay Small-Small Balance Cleared (100%)' : 'Pay Small-Small Top-Up',
              },
            ],
          },
        };
      })
    );
    addToast('Payment Applied!', `₦${amountNgn.toLocaleString('en-NG')} credited to ${orderId}.`);
  };

  const registerWarranty = (
    entry: Omit<WarrantyRegistration, 'id' | 'registeredAt' | 'warrantyExpiry'>
  ) => {
    const purchase = new Date(entry.purchaseDate || Date.now());
    const expiry = new Date(purchase);
    expiry.setFullYear(expiry.getFullYear() + 2);
    const rec: WarrantyRegistration = {
      ...entry,
      id: `war-${Date.now()}`,
      registeredAt: new Date().toISOString().slice(0, 10),
      warrantyExpiry: expiry.toISOString().slice(0, 10),
    };
    setWarranties((prev) => [rec, ...prev]);
    addToast('Warranty Registered', `Serial ${entry.serialNumber} is now verified.`);
  };

  const addAddress = (addr: Omit<SavedAddress, 'id'>) => {
    setAddresses((prev) => [
      { ...addr, id: `addr-${Date.now()}` },
      ...prev.map((a) => (addr.isDefault ? { ...a, isDefault: false } : a)),
    ]);
    addToast('Address Saved', `${addr.label} added to your Address Book.`);
  };

  const removeAddress = (id: string) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const markInboxRead = (id: string) => {
    setInbox((prev) => prev.map((m) => (m.id === id ? { ...m, read: true } : m)));
  };

  const signIn = (profile: Omit<UserProfile, 'signedIn'>) => {
    setUser({ ...profile, signedIn: true });
    addToast('Welcome Back!', `Signed in as ${profile.firstName || profile.email}`);
  };

  const signOut = () => {
    setUser({ signedIn: false, firstName: '', lastName: '', email: '', phone: '' });
    addToast('Signed Out', 'You have been signed out of your Frosh Gadgets account.');
  };

  const updateProfile = (patch: Partial<UserProfile>) => {
    setUser((prev) => ({ ...prev, ...patch }));
    addToast('Profile Updated', 'Your account details have been saved.');
  };

  const cartCount = useMemo(() => cart.reduce((s, item) => s + item.quantity, 0), [cart]);
  const cartSubtotalNgn = useMemo(
    () => cart.reduce((s, item) => s + item.unitPriceNgn * item.quantity, 0),
    [cart]
  );

  return (
    <StoreContext.Provider
      value={{
        products,
        cart,
        wishlist,
        compareIds,
        darkMode,
        searchOpen,
        searchInitialQuery,
        quickViewProduct,
        recentSearches,
        orders,
        warranties,
        addresses,
        inbox,
        user,
        toasts,
        cartCount,
        cartSubtotalNgn,
        setSearchOpen,
        openSearchWithQuery,
        setQuickViewProduct,
        toggleDarkMode,
        addRecentSearch,
        clearRecentSearches,
        addToCart,
        updateCartQty,
        removeFromCart,
        clearCart,
        toggleWishlist,
        toggleCompare,
        setCompareIdsDirect,
        clearCompare,
        addProductReview,
        addProductQuestion,
        placeOrder,
        topUpInstallment,
        registerWarranty,
        addAddress,
        removeAddress,
        markInboxRead,
        signIn,
        signOut,
        updateProfile,
        addToast,
        dismissToast,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore() {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
