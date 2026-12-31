import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Eye,
  MessageCircle,
  PhoneCall,
  Search,
  ShieldCheck,
  Truck,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';
import { STORE_INFO } from '../data/content';
import { ProductCondition } from '../types';
import { preloadImageUrl, STUDIO_MEDIA } from '../utils/catalogEnricher';
import {
  buildInterleavedTopPicks,
  calculatePaySmallSmall,
  formatNgn,
  getShortPackagingTag,
} from '../utils/storeLogic';

type HomeTab = 'all' | 'smartphones' | 'laptops' | 'accessories' | 'power-solar' | 'appliances';
type ConditionFilter = 'all' | ProductCondition;

const CONDITION_GUIDES: Record<ConditionFilter, { label: string; plainHelp: string }> = {
  all: {
    label: 'All Conditions',
    plainHelp:
      'Every product clearly states whether it is Brand New Sealed, Open Box, UK Used, or Nigerian Used.',
  },
  'brand-new': {
    label: 'Brand New · Sealed Box',
    plainHelp:
      'Factory-sealed retail box, never opened or activated, with complete accessories and full warranty.',
  },
  'open-box': {
    label: 'Open Box · Unboxed',
    plainHelp:
      'Opened only for inspection — looks brand new with 100% battery health, original box, and full warranty.',
  },
  'uk-used': {
    label: 'UK Used · Grade A+',
    plainHelp:
      'Clean foreign-used unit tested across 42 hardware checks — 92%+ battery health, never repaired, 6-month warranty.',
  },
  'nigerian-used': {
    label: 'Nigerian Used',
    plainHelp:
      'Verified single-owner local unit with clean body, tested battery & IMEI, backed by our 90-day warranty.',
  },
};

const POPULAR_SEARCHES = ['iPhone 16', 'Samsung', 'Refrigerator', 'EcoFlow', 'UK Used', 'MacBook'];

export const HomePage: React.FC = () => {
  const { products, openSearchWithQuery, setQuickViewProduct } = useStore();
  const navigate = useNavigate();

  const [heroSearch, setHeroSearch] = useState('');
  const [activeTab, setActiveTab] = useState<HomeTab>('all');
  const [conditionFilter, setConditionFilter] = useState<ConditionFilter>('all');
  const [dealIdx, setDealIdx] = useState(0);
  const [dealPaused, setDealPaused] = useState(false);
  const dealTouchStartX = useRef<number | null>(null);

  const interleaved = useMemo(() => buildInterleavedTopPicks(products), [products]);

  const heroDeals = useMemo(() => {
    const inStock = interleaved.filter((p) => p.stock > 0);
    return (inStock.length > 0 ? inStock : products).slice(0, 6);
  }, [interleaved, products]);

  // Auto-advance the Featured Deal slider smoothly unless paused on hover/touch
  useEffect(() => {
    if (dealPaused || heroDeals.length <= 1) return;
    const id = window.setInterval(() => {
      setDealIdx((prev) => (prev + 1) % heroDeals.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [dealPaused, heroDeals.length]);

  const currentDeal = heroDeals[dealIdx % Math.max(1, heroDeals.length)];

  const displayedProducts = useMemo(() => {
    let base: typeof products;
    if (activeTab === 'all') {
      base = conditionFilter === 'all' ? interleaved : products;
    } else if (activeTab === 'smartphones') {
      base = products.filter((p) => p.subcategorySlug === 'smartphones');
    } else if (activeTab === 'laptops') {
      base = products.filter((p) => p.subcategorySlug === 'laptops');
    } else if (activeTab === 'accessories') {
      base = products.filter(
        (p) =>
          p.categorySlug === 'gadgets' &&
          p.subcategorySlug !== 'smartphones' &&
          p.subcategorySlug !== 'laptops' &&
          p.subcategorySlug !== 'tablets'
      );
    } else {
      base = products.filter((p) => p.categorySlug === activeTab);
    }

    if (conditionFilter !== 'all') {
      base = base.filter((p) => p.condition === conditionFilter);
    }

    return base.slice(0, 9);
  }, [activeTab, conditionFilter, interleaved, products]);

  // Immediately warm cache for hero deals & visible products so scroll & sliding feel 0ms instant
  useEffect(() => {
    heroDeals.forEach((p) => {
      if (p.images[0]) preloadImageUrl(p.images[0]);
    });
    displayedProducts.forEach((p) => {
      p.images.forEach((img) => preloadImageUrl(img));
    });
  }, [heroDeals, displayedProducts]);

  const viewAllLink = useMemo(() => {
    if (activeTab === 'all') return '/category/all';
    if (activeTab === 'smartphones') return '/category/gadgets?sub=smartphones';
    if (activeTab === 'laptops') return '/category/gadgets?sub=laptops';
    if (activeTab === 'accessories') return '/category/gadgets?sub=accessories';
    return `/category/${activeTab}`;
  }, [activeTab]);

  const handleHeroSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = heroSearch.trim();
    if (!trimmed) {
      openSearchWithQuery('');
      return;
    }
    navigate(`/category/all?q=${encodeURIComponent(trimmed)}`);
  };

  const departmentCards = [
    {
      to: '/category/gadgets?sub=smartphones',
      title: 'Phones & iPhones',
      sub: 'Sealed Box, Open Box & UK Used',
      img: STUDIO_MEDIA.smartphoneBoxAngle,
    },
    {
      to: '/category/gadgets?sub=laptops',
      title: 'Laptops & MacBooks',
      sub: 'For work, school & creative studio',
      img: STUDIO_MEDIA.laptopAngle,
    },
    {
      to: '/category/power-solar',
      title: 'Power Stations & Solar',
      sub: 'Silent backup for light & internet',
      img: STUDIO_MEDIA.powerLifestyle,
    },
    {
      to: '/category/appliances',
      title: 'Home Appliances',
      sub: 'Inverter fridges, fans & freezers',
      img: STUDIO_MEDIA.applianceStudio,
    },
    {
      to: '/category/gadgets?sub=accessories',
      title: 'Power Banks & Audio',
      sub: 'Fast chargers, cables & earbuds',
      img: STUDIO_MEDIA.accessoriesKit,
    },
  ];

  return (
    <div className="space-y-12 sm:space-y-16 pb-20">
      {/* SECTION 1: Architectural Editorial Hero + Interactive Featured Deal Slider */}
      <section className="bg-white dark:bg-black border-b border-zinc-200/85 dark:border-[#1F1F26] pt-6 pb-10 sm:pt-10 sm:pb-14">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            {/* Left: Clear Plain-English Headline, Search & Liquid-Pour CTAs */}
            <div className="lg:col-span-7 space-y-6">
              <div className="space-y-3.5">
                <p className="text-xs sm:text-sm font-bold uppercase tracking-[0.14em] text-[#1447E6] dark:text-blue-400">
                  Frosh Gadgets Nigeria · 0% Interest Pay Small-Small
                </p>
                <h1
                  className="font-display font-bold tracking-tight text-[#111111] dark:text-white leading-[1.06]"
                  style={{ fontSize: 'clamp(2.15rem, 4.3vw, 3.6rem)', textWrap: 'balance' }}
                >
                  Original phones, solar power &amp; home appliances — made simple.
                </h1>
                <p className="text-base sm:text-lg text-zinc-600 dark:text-zinc-300 leading-relaxed max-w-xl">
                  Slide through real photos right on any card, tap the eye icon for an instant
                  preview, or reserve with 10% down at 0% interest.
                </p>
              </div>

              {/* Big, Effortless Search Bar */}
              <div className="space-y-2.5 max-w-xl">
                <form
                  onSubmit={handleHeroSearchSubmit}
                  className="flex items-center gap-2 p-1.5 pl-4 rounded-2xl bg-[#F4F4F6] dark:bg-[#111115] border border-zinc-200 dark:border-[#2A2A32] focus-within:border-[#1447E6] dark:focus-within:border-white transition-colors"
                >
                  <Search className="w-5 h-5 text-zinc-400 shrink-0" />
                  <input
                    type="text"
                    value={heroSearch}
                    onChange={(e) => setHeroSearch(e.target.value)}
                    placeholder="Search iPhone 16, Fridge, EcoFlow..."
                    aria-label="Search Frosh Gadgets catalog"
                    data-testid="hero-search-input"
                    className="flex-1 min-w-0 h-11 bg-transparent text-sm sm:text-base font-medium text-[#111111] dark:text-white placeholder:text-zinc-500 dark:placeholder:text-zinc-400 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="btn-pour btn-pour-cobalt h-11 px-5 sm:px-6 rounded-xl text-sm font-bold cursor-pointer shrink-0 whitespace-nowrap"
                  >
                    <span>Search</span>
                  </button>
                </form>

                {/* 1-Tap Popular Searches */}
                <div className="flex items-center gap-2 flex-wrap text-xs sm:text-[13px]">
                  <span className="font-semibold text-zinc-500 dark:text-zinc-400">Popular:</span>
                  {POPULAR_SEARCHES.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => navigate(`/category/all?q=${encodeURIComponent(term)}`)}
                      className="px-3 py-1 rounded-full bg-[#F4F4F6] dark:bg-[#141418] border border-zinc-200/80 dark:border-[#26262E] text-zinc-700 dark:text-zinc-200 hover:border-[#1447E6] dark:hover:border-white font-semibold transition-colors cursor-pointer"
                    >
                      {term}
                    </button>
                  ))}
                </div>
              </div>

              {/* Primary & Secondary Liquid Color-Pour CTAs */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <Link
                  to="/category/gadgets?sub=smartphones"
                  data-testid="hero-shop-phones"
                  className="btn-pour btn-pour-primary h-12 sm:h-[52px] px-7 rounded-full text-sm sm:text-base font-bold inline-flex items-center gap-2.5 whitespace-nowrap"
                >
                  <span>Browse All Phones</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/category/power-solar"
                  className="btn-pour btn-pour-outline h-12 sm:h-[52px] px-7 rounded-full text-sm sm:text-base font-bold inline-flex items-center gap-2 whitespace-nowrap"
                >
                  <span>Power &amp; Solar</span>
                </Link>
              </div>
            </div>

            {/* Right: Interactive Featured Deal Spotlight Slider + Calm 3-Point Assurance Strip */}
            <div className="lg:col-span-5 space-y-4">
              {currentDeal && (
                <div
                  data-testid="hero-featured-slider"
                  onMouseEnter={() => setDealPaused(true)}
                  onMouseLeave={() => setDealPaused(false)}
                  onTouchStart={(e) => {
                    setDealPaused(true);
                    dealTouchStartX.current = e.touches[0]?.clientX ?? null;
                  }}
                  onTouchEnd={(e) => {
                    if (dealTouchStartX.current != null) {
                      const delta =
                        (e.changedTouches[0]?.clientX ?? dealTouchStartX.current) -
                        dealTouchStartX.current;
                      dealTouchStartX.current = null;
                      if (Math.abs(delta) > 36) {
                        setDealIdx((prev) =>
                          delta < 0
                            ? (prev + 1) % heroDeals.length
                            : (prev - 1 + heroDeals.length) % heroDeals.length
                        );
                      }
                    }
                  }}
                  className="rounded-3xl border border-zinc-200/90 dark:border-[#24242C] bg-[#F6F6F8] dark:bg-[#0B0B0E] p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                      Featured Deal · {(dealIdx % heroDeals.length) + 1}/{heroDeals.length}
                    </span>
                    <span className="font-bold text-emerald-700 dark:text-emerald-400 truncate">
                      {getShortPackagingTag(currentDeal)}
                    </span>
                  </div>

                  {/* Interactive Image Stage with Quick-View Eye & Arrows */}
                  <div className="relative h-48 sm:h-52 rounded-2xl bg-white border border-zinc-200/70 dark:border-[#24242C] overflow-hidden flex items-center justify-center p-4">
                    <Link
                      to={`/product/${currentDeal.slug}`}
                      className="block w-full h-full flex items-center justify-center"
                    >
                      <SmartImage
                        src={currentDeal.images[0]}
                        alt={currentDeal.name}
                        priority
                        eager
                        className="w-full h-full object-contain hover:scale-[1.03] transition-transform duration-300"
                      />
                    </Link>

                    <button
                      type="button"
                      onClick={() => setQuickViewProduct(currentDeal)}
                      aria-label={`Quick view ${currentDeal.name}`}
                      title="Quick View"
                      className="absolute top-2.5 right-2.5 w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200 dark:border-[#2E2E36] flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:text-[#1447E6] dark:hover:text-white shadow-xs cursor-pointer"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() =>
                        setDealIdx((prev) => (prev - 1 + heroDeals.length) % heroDeals.length)
                      }
                      aria-label="Previous featured deal"
                      className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white shadow-xs cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>

                    <button
                      type="button"
                      onClick={() => setDealIdx((prev) => (prev + 1) % heroDeals.length)}
                      aria-label="Next featured deal"
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white shadow-xs cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Deal Details */}
                  <Link to={`/product/${currentDeal.slug}`} className="group block space-y-1">
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#111111] dark:text-white leading-snug line-clamp-1 group-hover:text-[#1447E6] dark:group-hover:text-blue-400 transition-colors">
                      {currentDeal.name}
                    </h2>
                    <div className="flex items-baseline justify-between gap-2 pt-0.5 flex-wrap">
                      <span className="text-xl font-extrabold text-[#111111] dark:text-white tabular-nums">
                        {formatNgn(currentDeal.priceNgn)}
                      </span>
                      <span className="text-xs sm:text-sm font-bold text-[#1447E6] dark:text-blue-400 tabular-nums">
                        10% down: {formatNgn(calculatePaySmallSmall(currentDeal.priceNgn, 10).depositNgn)}
                      </span>
                    </div>
                  </Link>

                  {/* Dots Navigation */}
                  <div className="flex items-center justify-between pt-2 border-t border-zinc-200/80 dark:border-[#222228]">
                    <div className="flex items-center gap-1.5">
                      {heroDeals.map((d, idx) => (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => setDealIdx(idx)}
                          aria-label={`View featured deal ${idx + 1}: ${d.name}`}
                          className={`h-2 rounded-full transition-all cursor-pointer ${
                            idx === dealIdx % heroDeals.length
                              ? 'w-6 bg-[#1447E6] dark:bg-white'
                              : 'w-2 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400'
                          }`}
                        />
                      ))}
                    </div>
                    <Link
                      to={`/product/${currentDeal.slug}`}
                      className="text-xs sm:text-sm font-bold text-[#1447E6] dark:text-blue-400 hover:underline inline-flex items-center gap-1"
                    >
                      <span>Open deal</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              )}

              {/* Calm 3-Point Assurance Strip */}
              <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
                {[
                  {
                    icon: ShieldCheck,
                    title: 'Genuine Warranty',
                    sub: 'Up to 5 years',
                    tone: 'text-emerald-600 dark:text-emerald-400',
                  },
                  {
                    icon: Truck,
                    title: 'Fast Delivery',
                    sub: 'Lagos & Abuja',
                    tone: 'text-[#1447E6] dark:text-blue-400',
                  },
                  {
                    icon: Wallet,
                    title: '10% Deposit',
                    sub: '0% Interest',
                    tone: 'text-amber-600 dark:text-amber-400',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <div
                      key={item.title}
                      className="rounded-2xl bg-[#F6F6F8] dark:bg-[#0B0B0E] border border-zinc-200/80 dark:border-[#222228] p-3 text-center"
                    >
                      <Icon className={`w-5 h-5 mx-auto mb-1 ${item.tone}`} />
                      <p className="text-xs font-bold text-[#111111] dark:text-white leading-tight">
                        {item.title}
                      </p>
                      <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                        {item.sub}
                      </p>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* SECTION 2: Simple, Unmistakable "Shop by Department" Grid */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
        <div className="flex items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
              Shop by Department
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-1">
              Choose a category below to see verified items in stock.
            </p>
          </div>
          <Link
            to="/category/all"
            className="text-sm font-bold text-[#1447E6] dark:text-blue-400 hover:underline inline-flex items-center gap-1.5 shrink-0"
          >
            <span>All {products.length} items</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {departmentCards.map((dept) => (
            <Link
              key={dept.title}
              to={dept.to}
              className="group rounded-2xl bg-white dark:bg-[#0B0B0E] border border-zinc-200/90 dark:border-[#222228] overflow-hidden frosh-card-hover flex sm:flex-col"
            >
              <div className="w-28 sm:w-full aspect-square sm:aspect-[16/10] bg-[#F4F4F6] dark:bg-[#141418] overflow-hidden shrink-0">
                <SmartImage
                  src={dept.img}
                  alt={dept.title}
                  eager
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-4 flex flex-col justify-center">
                <h3 className="font-display text-base font-bold text-[#111111] dark:text-white group-hover:text-[#1447E6] dark:group-hover:text-blue-400 transition-colors">
                  {dept.title}
                </h3>
                <p className="text-xs sm:text-[13px] text-zinc-500 dark:text-zinc-400 mt-1 leading-snug">
                  {dept.sub}
                </p>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* SECTION 3: Featured Product Showcase (Spacious 3-Col Desktop / 1-Col Phone) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
          <div>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
              Browse Verified Products
            </h2>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-1">
              Slide the arrows on any photo to inspect angles immediately, or tap the eye icon for a
              quick details popup.
            </p>
          </div>

          {/* Spacious Category Tabs (44px tall) */}
          <div
            role="tablist"
            aria-label="Product category tabs"
            className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1"
          >
            {(
              [
                { id: 'all', label: 'Top Picks' },
                { id: 'smartphones', label: 'Phones' },
                { id: 'laptops', label: 'Laptops' },
                { id: 'accessories', label: 'Accessories' },
                { id: 'power-solar', label: 'Power & Solar' },
                { id: 'appliances', label: 'Appliances' },
              ] as { id: HomeTab; label: string }[]
            ).map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setActiveTab(tab.id)}
                  className={`h-11 px-5 rounded-full text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#111111] text-white dark:bg-white dark:text-black'
                      : 'bg-white dark:bg-[#0B0B0E] border border-zinc-200 dark:border-[#26262E] text-zinc-700 dark:text-zinc-300 hover:border-[#111111] dark:hover:border-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Senior-Friendly Condition Filter + Plain-English Explanation Box */}
        <div className="rounded-2xl bg-white dark:bg-[#0B0B0E] border border-zinc-200/90 dark:border-[#222228] p-4 sm:p-5 space-y-3">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-0.5">
            <span className="text-xs sm:text-sm font-bold text-zinc-600 dark:text-zinc-300 shrink-0 mr-1">
              Box Condition:
            </span>
            {(
              [
                'all',
                'brand-new',
                'open-box',
                'uk-used',
                'nigerian-used',
              ] as ConditionFilter[]
            ).map((condId) => {
              const active = conditionFilter === condId;
              return (
                <button
                  key={condId}
                  type="button"
                  data-testid={`condition-filter-${condId}`}
                  onClick={() => setConditionFilter(condId)}
                  className={`h-10 px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    active
                      ? 'bg-[#1447E6] text-white'
                      : 'bg-[#F4F4F6] dark:bg-[#15151B] text-zinc-700 dark:text-zinc-300 hover:text-black dark:hover:text-white'
                  }`}
                >
                  {CONDITION_GUIDES[condId].label}
                </button>
              );
            })}
          </div>
          <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
            <strong className="text-[#111111] dark:text-white">
              {CONDITION_GUIDES[conditionFilter].label}:
            </strong>{' '}
            {CONDITION_GUIDES[conditionFilter].plainHelp}
          </p>
        </div>

        {/* Spacious, Breathable Product Grid: 1 Col on Phone, 2 on Tablet, 3 on Desktop */}
        {displayedProducts.length === 0 ? (
          <div className="rounded-3xl bg-white dark:bg-[#0B0B0E] border border-zinc-200 dark:border-[#24242C] p-12 text-center space-y-4">
            <p className="text-base font-bold text-[#111111] dark:text-white">
              No products in this department match that box condition right now.
            </p>
            <button
              type="button"
              onClick={() => setConditionFilter('all')}
              className="btn-pour btn-pour-cobalt h-11 px-6 rounded-full text-sm font-bold cursor-pointer"
            >
              <span>Show All Conditions</span>
            </button>
          </div>
        ) : (
          <div
            data-testid="home-product-grid"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {displayedProducts.map((product, idx) => (
              <ProductCard
                key={product.id}
                product={product}
                priority={idx < 3}
                eager
              />
            ))}
          </div>
        )}

        {/* Explore Full Catalog CTA */}
        <div className="pt-3 flex justify-center">
          <Link
            to={viewAllLink}
            className="btn-pour btn-pour-outline h-12 px-8 rounded-full text-sm sm:text-base font-bold inline-flex items-center gap-2.5"
          >
            <span>View Full Catalog ({products.length} Products)</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* SECTION 4: Simple 3-Step Pay Small-Small + Direct Human Assistance */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-3xl bg-white dark:bg-[#0B0B0E] border border-zinc-200/90 dark:border-[#222228] p-6 sm:p-10 space-y-8">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div className="max-w-2xl">
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
                How Pay Small-Small Works (0% Interest)
              </h2>
              <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 mt-1.5">
                No bank loan. No BVN stress. Pay in simple installments over 1 to 2 months and receive
                your verified gadget as soon as your balance is complete.
              </p>
            </div>
            <Link
              to="/track-order"
              className="btn-pour btn-pour-outline h-11 px-6 rounded-full text-sm font-bold inline-flex items-center gap-2 self-start lg:self-auto whitespace-nowrap"
            >
              <span>Track Your Plan</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                step: '1',
                title: 'Reserve with 10% down',
                body: 'Pick the exact gadget you want, choose Pay Small-Small at checkout, and lock in your price with a 10% deposit.',
              },
              {
                step: '2',
                title: 'Pay at your own pace',
                body: 'Add any amount from ₦1,000 weekly or monthly inside your Account page with a clear receipt for every payment.',
              },
              {
                step: '3',
                title: 'Delivered with warranty',
                body: 'Once your balance reaches 100%, we run a final inspection and deliver straight to your doorstep anywhere in Nigeria.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl bg-[#F6F6F8] dark:bg-[#131318] border border-zinc-200/75 dark:border-[#24242C] p-6 space-y-3"
              >
                <div className="w-10 h-10 rounded-full bg-[#1447E6] text-white font-display text-base font-bold flex items-center justify-center">
                  {item.step}
                </div>
                <h3 className="font-display text-lg font-bold text-[#111111] dark:text-white">
                  {item.title}
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 leading-relaxed">
                  {item.body}
                </p>
              </div>
            ))}
          </div>

          {/* Direct Human Help Bar */}
          <div className="rounded-2xl bg-[#F6F6F8] dark:bg-[#131318] border border-zinc-200/80 dark:border-[#24242C] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-emerald-600/15 text-emerald-700 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <PhoneCall className="w-5 h-5" />
              </div>
              <div>
                <h3 className="font-display text-base sm:text-lg font-bold text-[#111111] dark:text-white">
                  Prefer to speak with someone before buying?
                </h3>
                <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-0.5">
                  Our Ikeja team can help you pick the right phone, fridge, or solar setup on
                  WhatsApp or phone ({STORE_INFO.phoneDisplay}).
                </p>
              </div>
            </div>
            <a
              href={STORE_INFO.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pour btn-pour-whatsapp h-12 px-6 rounded-full text-sm font-bold inline-flex items-center justify-center gap-2 shrink-0 whitespace-nowrap"
            >
              <MessageCircle className="w-4 h-4" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      </section>
    </div>
  );
};
