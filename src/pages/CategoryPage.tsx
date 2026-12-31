import React, { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import {
  BatteryCharging,
  ChevronRight,
  Laptop,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Smartphone,
  Tv,
  X,
  Zap,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { ProductCondition } from '../types';
import { filterAndSortProducts, formatNgn } from '../utils/storeLogic';

const CATEGORY_TITLES: Record<string, string> = {
  all: 'All Products',
  gadgets: 'Gadgets & Electronics',
  'power-solar': 'Power Stations & Solar',
  appliances: 'Home Appliances',
};

const SUBCATEGORY_TITLES: Record<string, string> = {
  smartphones: 'Phones (Sealed, Open Box & Used)',
  laptops: 'Laptops & MacBooks',
  tablets: 'iPads & Tablets',
  accessories: 'Phone Accessories & Power Banks',
  'power-banks': 'Mega Power Banks',
  chargers: 'Fast Chargers & Adapters',
  'audio-wearables': 'Audio & Wearables',
  'wifi-internet': 'Starlink & Wi-Fi Routers',
  'portable-power-stations': 'Portable Power Stations',
  'home-backup-systems': 'Home Backup Inverters',
  'foldable-solar-panels': 'Foldable Solar Panels',
  'solar-generator-kits': 'Solar Generator Kits',
  refrigeration: 'Inverter Refrigerators & Freezers',
  'cooling-climate': 'BLDC Fans & Inverter ACs',
  'kitchen-appliances': 'Low-Wattage Kitchen Appliances',
  'home-entertainment-care': 'Smart TVs & Home Care',
};

export const CategoryPage: React.FC = () => {
  const { slug = 'all' } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const sub = searchParams.get('sub');
  const initialQuery = searchParams.get('q') || '';

  const { products } = useStore();

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [localQuery, setLocalQuery] = useState(initialQuery);
  const [maxPrice, setMaxPrice] = useState(3500000);
  const [brand, setBrand] = useState('All');
  const [condition, setCondition] = useState<'all' | ProductCondition>('all');
  const [minCapacityWh, setMinCapacityWh] = useState(0);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState<
    'featured' | 'price-asc' | 'price-desc' | 'rating' | 'capacity-desc'
  >('featured');

  const allBrands = useMemo(() => {
    const set = new Set(products.map((p) => p.brand).filter(Boolean));
    return ['All', ...Array.from(set).sort((a, b) => a.localeCompare(b))];
  }, [products]);

  const filtered = useMemo(
    () =>
      filterAndSortProducts(products, {
        categorySlug: slug,
        subcategorySlug: sub,
        searchQuery: localQuery,
        maxPrice,
        brand,
        condition,
        minCapacityWh,
        inStockOnly,
        sortBy,
      }),
    [products, slug, sub, localQuery, maxPrice, brand, condition, minCapacityWh, inStockOnly, sortBy]
  );

  const pageTitle = sub
    ? SUBCATEGORY_TITLES[sub] || sub.replace(/-/g, ' ')
    : CATEGORY_TITLES[slug] || 'All Products';

  const activeFilterCount =
    (localQuery.trim() ? 1 : 0) +
    (maxPrice < 3500000 ? 1 : 0) +
    (brand !== 'All' ? 1 : 0) +
    (condition !== 'all' ? 1 : 0) +
    (minCapacityWh > 0 ? 1 : 0) +
    (inStockOnly ? 1 : 0);

  const handleReset = () => {
    setLocalQuery('');
    setMaxPrice(3500000);
    setBrand('All');
    setCondition('all');
    setMinCapacityWh(0);
    setInStockOnly(false);
    setSortBy('featured');
    if (searchParams.get('q')) {
      const next = new URLSearchParams(searchParams);
      next.delete('q');
      setSearchParams(next);
    }
  };

  const renderFilterControls = () => (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="inline-flex items-center gap-2 text-sm font-extrabold text-[#111111] dark:text-white">
          <SlidersHorizontal className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
          Filter Catalog
        </h2>
        <button
          type="button"
          onClick={handleReset}
          className="inline-flex items-center gap-1 text-xs font-bold text-[#1447E6] dark:text-blue-400 hover:underline cursor-pointer"
        >
          <RotateCcw className="w-3 h-3" />
          Reset
        </button>
      </div>

      {/* Search Within Category */}
      <div className="space-y-1.5">
        <label
          htmlFor="category-search"
          className="block text-xs font-bold text-zinc-700 dark:text-zinc-300"
        >
          Search Within Category
        </label>
        <div className="relative">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            id="category-search"
            type="text"
            value={localQuery}
            onChange={(e) => setLocalQuery(e.target.value)}
            placeholder="Model, Open Box, UK Used, Wh..."
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#F5F5F7] dark:bg-[#16161B] border border-zinc-200 dark:border-[#26262C] text-xs text-zinc-900 dark:text-white placeholder:text-zinc-400 focus:outline-none focus:border-[#1447E6]"
          />
        </div>
      </div>

      {/* Condition & Packaging */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Condition &amp; Box Status</p>
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: 'all', label: 'All' },
              { id: 'brand-new', label: 'Brand New · Sealed' },
              { id: 'open-box', label: 'Open Box' },
              { id: 'uk-used', label: 'UK Used' },
              { id: 'nigerian-used', label: 'Nigerian Used' },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setCondition(opt.id)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                condition === opt.id
                  ? 'bg-[#1447E6] text-white'
                  : 'bg-[#F5F5F7] dark:bg-[#16161B] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-[#26262C] hover:border-[#1447E6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* Max Price Slider */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label htmlFor="max-price-range" className="font-bold text-zinc-700 dark:text-zinc-300">
            Max Price
          </label>
          <span className="font-extrabold text-[#1447E6] dark:text-blue-400 tabular-nums">
            {formatNgn(maxPrice)}
          </span>
        </div>
        <input
          id="max-price-range"
          type="range"
          min={50000}
          max={3500000}
          step={25000}
          value={maxPrice}
          onChange={(e) => setMaxPrice(Number(e.target.value))}
          className="w-full accent-[#1447E6] cursor-pointer"
        />
        <div className="flex items-center justify-between text-[11px] text-zinc-400 tabular-nums">
          <span>₦50,000</span>
          <span>₦3,500,000</span>
        </div>
      </div>

      {/* Brand Chips */}
      <div className="space-y-2">
        <p className="text-xs font-bold text-zinc-700 dark:text-zinc-300">Brand</p>
        <div className="flex flex-wrap gap-1.5">
          {allBrands.map((b) => {
            const active = brand === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setBrand(b)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-zinc-900 text-white dark:bg-white dark:text-black'
                    : 'bg-[#F5F5F7] dark:bg-[#16161B] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-[#26262C] hover:border-[#1447E6]'
                }`}
              >
                {b}
              </button>
            );
          })}
        </div>
      </div>

      {/* Minimum Battery Capacity (Wh) */}
      <div className="space-y-2">
        <p className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-700 dark:text-zinc-300">
          <BatteryCharging className="w-3.5 h-3.5 text-emerald-500" />
          Min Battery Capacity (Wh)
        </p>
        <div className="grid grid-cols-2 gap-1.5">
          {[
            { val: 0, label: 'Any' },
            { val: 300, label: '300Wh+' },
            { val: 1000, label: '1,000Wh+' },
            { val: 2000, label: '2,000Wh+' },
          ].map((opt) => (
            <button
              key={opt.val}
              type="button"
              onClick={() => setMinCapacityWh(opt.val)}
              className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold transition-colors cursor-pointer ${
                minCapacityWh === opt.val
                  ? 'bg-[#1447E6] text-white'
                  : 'bg-[#F5F5F7] dark:bg-[#16161B] text-zinc-700 dark:text-zinc-300 border border-zinc-200/80 dark:border-[#26262C] hover:border-[#1447E6]'
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {/* In Stock Only */}
      <label className="flex items-center gap-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 cursor-pointer">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(e) => setInStockOnly(e.target.checked)}
          className="accent-[#1447E6] rounded"
        />
        <span>In Stock for Immediate Dispatch Only</span>
      </label>
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 space-y-5">
      {/* Top Breadcrumb + Quick Category Links */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-xs text-zinc-500">
          <Link to="/" className="hover:text-[#1447E6] transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5" />
          <span className="font-bold text-zinc-900 dark:text-white">{pageTitle}</span>
        </nav>

        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
          {[
            { to: '/category/gadgets?sub=smartphones', label: 'Phones', icon: Smartphone },
            { to: '/category/gadgets?sub=laptops', label: 'Laptops', icon: Laptop },
            { to: '/category/gadgets?sub=accessories', label: 'Accessories', icon: Zap },
            { to: '/category/power-solar', label: 'Power & Solar', icon: BatteryCharging },
            { to: '/category/appliances', label: 'Appliances', icon: Tv },
          ].map((pill) => {
            const Icon = pill.icon;
            return (
              <Link
                key={pill.label}
                to={pill.to}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 dark:border-[#242429] bg-white dark:bg-[#0D0D10] text-xs font-bold text-zinc-700 dark:text-zinc-200 hover:border-[#1447E6] hover:text-[#1447E6] dark:hover:text-white whitespace-nowrap shrink-0 transition"
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{pill.label}</span>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Heading Row */}
      <div className="flex items-baseline justify-between gap-4 border-b border-zinc-200/80 dark:border-[#1E1E24] pb-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
          {pageTitle}
        </h1>
        <span className="text-xs sm:text-sm font-semibold text-zinc-500 tabular-nums shrink-0">
          {filtered.length} items
        </span>
      </div>

      {/* Quick Condition Strip on Mobile & Desktop */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        {(
          [
            { id: 'all', label: 'All Conditions' },
            { id: 'brand-new', label: 'Brand New · Sealed' },
            { id: 'open-box', label: 'Open Box' },
            { id: 'uk-used', label: 'UK Used · Grade A+' },
            { id: 'nigerian-used', label: 'Nigerian Used' },
          ] as const
        ).map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCondition(c.id)}
            className={`h-10 px-4 rounded-full text-xs sm:text-sm font-bold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              condition === c.id
                ? 'bg-[#1447E6] text-white'
                : 'bg-white dark:bg-[#0B0B0E] border border-zinc-200 dark:border-[#24242C] text-zinc-700 dark:text-zinc-300'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      {/* Main Split: Sidebar (Desktop) + Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Filters Sidebar */}
        <aside className="hidden lg:block lg:col-span-3 rounded-3xl bg-white dark:bg-[#0B0B0E] border border-zinc-200/85 dark:border-[#222228] p-5 sticky top-20">
          {renderFilterControls()}
        </aside>

        {/* Right Product Listing */}
        <div className="lg:col-span-9 space-y-5">
          {/* Sort + Mobile Filter Bar */}
          <div className="rounded-2xl bg-white dark:bg-[#0B0B0E] border border-zinc-200/85 dark:border-[#222228] px-4 sm:px-5 py-3.5 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(true)}
                className="btn-pour btn-pour-primary lg:hidden h-10 inline-flex items-center gap-1.5 px-4 rounded-xl text-sm font-bold cursor-pointer"
              >
                <SlidersHorizontal className="w-4 h-4" />
                <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
              </button>
              <p className="hidden sm:block text-sm text-zinc-600 dark:text-zinc-300">
                Showing <strong className="text-zinc-900 dark:text-white tabular-nums">{filtered.length}</strong> verified products
              </p>
            </div>

            <div className="flex items-center gap-2 ml-auto">
              <label htmlFor="sort-select" className="text-sm font-semibold text-zinc-600 dark:text-zinc-400">
                Sort:
              </label>
              <select
                id="sort-select"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                className="h-10 px-3.5 rounded-xl bg-[#F4F4F6] dark:bg-[#141418] border border-zinc-200 dark:border-[#26262E] text-sm font-bold text-zinc-900 dark:text-white focus:outline-none focus:border-[#1447E6] cursor-pointer"
              >
                <option value="featured">Best Match</option>
                <option value="price-asc">Price: Low to High</option>
                <option value="price-desc">Price: High to Low</option>
                <option value="rating">Highest Rated</option>
                <option value="capacity-desc">Battery Wh: High to Low</option>
              </select>
            </div>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-3xl bg-white dark:bg-[#0B0B0E] border border-zinc-200 dark:border-[#24242C] p-10 text-center space-y-4">
              <p className="text-base font-extrabold text-zinc-900 dark:text-white">
                No products match your active filters
              </p>
              <p className="text-sm text-zinc-500 dark:text-zinc-400">
                Try increasing your max price slider, clearing the search term, or selecting All brands.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="btn-pour btn-pour-cobalt h-11 inline-flex items-center gap-2 px-6 rounded-full text-sm font-bold cursor-pointer"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset Filters</span>
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {filtered.map((product, idx) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  priority={idx < 6}
                  eager={idx < 24}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Mobile Collapsible Filter Sheet */}
      {mobileFiltersOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Filter catalog"
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end lg:hidden"
          onClick={() => setMobileFiltersOpen(false)}
        >
          <div
            className="w-full max-h-[85vh] overflow-y-auto rounded-t-3xl bg-white dark:bg-[#0B0B0E] border-t border-zinc-200 dark:border-[#24242C] p-5 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-2 border-b border-zinc-100 dark:border-[#222228]">
              <span className="font-display text-lg font-bold text-zinc-900 dark:text-white">
                Filter Products
              </span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filters"
                className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-[#1A1A20] flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderFilterControls()}
            <button
              type="button"
              onClick={() => setMobileFiltersOpen(false)}
              className="btn-pour btn-pour-primary w-full h-12 rounded-xl text-sm font-bold cursor-pointer"
            >
              <span>Show {filtered.length} Results</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
