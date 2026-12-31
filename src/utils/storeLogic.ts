import { PowerAppliance, Product, ProductCondition } from '../types';

export function formatNgn(amount: number): string {
  const safe = Math.round(Number(amount) || 0);
  return `₦${safe.toLocaleString('en-NG')}`;
}

export function getDiscountPercent(priceNgn: number, compareAtPriceNgn?: number): number {
  if (!compareAtPriceNgn || compareAtPriceNgn <= priceNgn) return 0;
  return Math.round(((compareAtPriceNgn - priceNgn) / compareAtPriceNgn) * 100);
}

export interface PaySmallSmallBreakdown {
  depositNgn: number;
  remainingNgn: number;
  oneMonthWeeklyNgn: number;
  twoMonthsWeeklyNgn: number;
  oneMonthMonthlyNgn: number;
  twoMonthsMonthlyNgn: number;
}

export function calculatePaySmallSmall(
  priceNgn: number,
  depositPercent = 10
): PaySmallSmallBreakdown {
  const clampedPercent = Math.min(90, Math.max(10, depositPercent));
  const depositNgn = Math.round((priceNgn * clampedPercent) / 100);
  const remainingNgn = Math.max(0, priceNgn - depositNgn);
  return {
    depositNgn,
    remainingNgn,
    oneMonthWeeklyNgn: Math.ceil(remainingNgn / 4),
    twoMonthsWeeklyNgn: Math.ceil(remainingNgn / 8),
    oneMonthMonthlyNgn: remainingNgn,
    twoMonthsMonthlyNgn: Math.ceil(remainingNgn / 2),
  };
}

export function getConditionLabel(condition?: ProductCondition): string {
  if (condition === 'open-box') return 'Open Box';
  if (condition === 'uk-used') return 'UK Used';
  if (condition === 'nigerian-used') return 'Nigerian Used';
  return 'Brand New';
}

export function getShortPackagingTag(product: Product): string {
  if (product.condition === 'open-box') return 'Open Box · Unboxed';
  if (product.condition === 'uk-used') return 'UK Used · Grade A+';
  if (product.condition === 'nigerian-used') return 'NG Used · Verified';
  return 'Brand New · Sealed Box';
}

export function buildInterleavedTopPicks(products: Product[]): Product[] {
  const pickGroup = (predicate: (p: Product) => boolean, limit: number) => {
    const matching = products.filter(predicate);
    return [
      ...matching.filter((p) => p.featured || p.bestSeller),
      ...matching.filter((p) => !p.featured && !p.bestSeller),
    ].slice(0, limit);
  };

  const buckets = [
    pickGroup((p) => p.subcategorySlug === 'smartphones', 4),
    pickGroup((p) => p.categorySlug === 'power-solar', 3),
    pickGroup((p) => p.subcategorySlug === 'power-banks' || p.subcategorySlug === 'chargers', 2),
    pickGroup((p) => p.subcategorySlug === 'laptops', 1),
    pickGroup((p) => p.subcategorySlug === 'refrigeration', 1).concat(
      pickGroup((p) => p.categorySlug === 'appliances' && p.subcategorySlug !== 'refrigeration', 1)
    ),
  ];

  const out: Product[] = [];
  const seen = new Set<string>();
  const maxLen = Math.max(0, ...buckets.map((b) => b.length));
  for (let i = 0; i < maxLen; i++) {
    for (const bucket of buckets) {
      const item = bucket[i];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        out.push(item);
      }
    }
  }
  return out;
}

export function searchCatalog(products: Product[], rawQuery: string): Product[] {
  const q = rawQuery.trim().toLowerCase();
  if (!q) {
    return products.filter((p) => p.featured || p.bestSeller).slice(0, 8);
  }
  const tokens = q.split(/\s+/).filter(Boolean);

  const scored = products
    .map((p) => {
      const name = p.name.toLowerCase();
      const brand = p.brand.toLowerCase();
      const sku = p.sku.toLowerCase();
      const shortDesc = p.shortDescription.toLowerCase();
      const category = `${p.categorySlug} ${p.subcategorySlug}`.toLowerCase();
      const condText = `${getConditionLabel(p.condition)} ${p.packagingStatus ?? ''}`.toLowerCase();
      const specsText = Object.entries(p.specs)
        .map(([k, v]) => `${k} ${v}`)
        .join(' ')
        .toLowerCase();
      const capacityText = `${p.capacityWh ?? ''}wh ${p.powerWatts ?? ''}w ${p.batteryChemistry ?? ''}`.toLowerCase();
      const haystack = `${name} ${brand} ${sku} ${shortDesc} ${category} ${condText} ${specsText} ${capacityText}`;

      const matchesAll = tokens.every((tok) => haystack.includes(tok));
      if (!matchesAll) return null;

      let score = 0;
      if (name === q) score += 100;
      if (name.startsWith(q)) score += 60;
      if (name.includes(q)) score += 45;
      if (brand === q || brand.includes(q)) score += 30;
      if (sku.includes(q)) score += 35;
      if (shortDesc.includes(q)) score += 15;
      if (p.featured) score += 5;
      if (p.bestSeller) score += 4;
      if (p.stock > 0) score += 3;

      return { product: p, score };
    })
    .filter((entry): entry is { product: Product; score: number } => entry !== null);

  scored.sort((a, b) => b.score - a.score || b.product.rating - a.product.rating);
  return scored.map((s) => s.product);
}

export interface CategoryFilterOptions {
  categorySlug: string;
  subcategorySlug?: string | null;
  searchQuery?: string;
  maxPrice?: number;
  brand?: string;
  condition?: 'all' | ProductCondition;
  minCapacityWh?: number;
  chemistry?: string;
  inStockOnly?: boolean;
  sortBy?: 'featured' | 'price-asc' | 'price-desc' | 'rating' | 'capacity-desc';
}

export function filterAndSortProducts(
  products: Product[],
  options: CategoryFilterOptions
): Product[] {
  let list = [...products];

  // Category & Subcategory filter
  if (options.categorySlug && options.categorySlug !== 'all') {
    list = list.filter((p) => p.categorySlug === options.categorySlug);
  }

  if (options.subcategorySlug && options.subcategorySlug !== 'all') {
    if (options.subcategorySlug === 'accessories') {
      list = list.filter(
        (p) =>
          p.categorySlug === 'gadgets' &&
          p.subcategorySlug !== 'smartphones' &&
          p.subcategorySlug !== 'laptops' &&
          p.subcategorySlug !== 'tablets'
      );
    } else {
      list = list.filter((p) => p.subcategorySlug === options.subcategorySlug);
    }
  }

  // Search within category
  if (options.searchQuery && options.searchQuery.trim()) {
    const matchedIds = new Set(searchCatalog(list, options.searchQuery).map((p) => p.id));
    list = list.filter((p) => matchedIds.has(p.id));
  }

  // Max Price
  if (options.maxPrice != null && options.maxPrice > 0) {
    list = list.filter((p) => p.priceNgn <= options.maxPrice!);
  }

  // Brand
  if (options.brand && options.brand !== 'All') {
    list = list.filter((p) => p.brand.toLowerCase() === options.brand!.toLowerCase());
  }

  // Condition
  if (options.condition && options.condition !== 'all') {
    list = list.filter((p) => (p.condition || 'brand-new') === options.condition);
  }

  // Min Capacity Wh
  if (options.minCapacityWh && options.minCapacityWh > 0) {
    list = list.filter((p) => (p.capacityWh ?? 0) >= options.minCapacityWh!);
  }

  // Chemistry
  if (options.chemistry && options.chemistry !== 'All') {
    list = list.filter(
      (p) => (p.batteryChemistry || '').toLowerCase() === options.chemistry!.toLowerCase()
    );
  }

  // In stock only
  if (options.inStockOnly) {
    list = list.filter((p) => p.stock > 0);
  }

  // Sort
  const sort = options.sortBy || 'featured';
  if (sort === 'price-asc') {
    list.sort((a, b) => a.priceNgn - b.priceNgn);
  } else if (sort === 'price-desc') {
    list.sort((a, b) => b.priceNgn - a.priceNgn);
  } else if (sort === 'rating') {
    list.sort((a, b) => b.rating - a.rating || b.reviewCount - a.reviewCount);
  } else if (sort === 'capacity-desc') {
    list.sort((a, b) => (b.capacityWh ?? 0) - (a.capacityWh ?? 0));
  } else {
    list.sort((a, b) => {
      const aScore = (a.featured ? 2 : 0) + (a.bestSeller ? 1 : 0);
      const bScore = (b.featured ? 2 : 0) + (b.bestSeller ? 1 : 0);
      return bScore - aScore || b.rating - a.rating;
    });
  }

  return list;
}

export interface PowerLoadInput {
  appliance: PowerAppliance;
  quantity: number;
}

export interface PowerCalculationResult {
  continuousWatts: number;
  peakSurgeWatts: number;
  targetEnergyWh: number;
  recommendedBatteryWh: number;
  solarWattsNeeded: number;
  panels200W: number;
  panels400W: number;
}

export function calculatePowerRequirements(
  loads: PowerLoadInput[],
  targetHours: number
): PowerCalculationResult {
  const active = loads.filter((l) => l.quantity > 0);
  const continuousWatts = active.reduce(
    (sum, item) => sum + item.appliance.defaultWatts * item.quantity,
    0
  );

  // Peak surge = continuous load + highest single appliance startup surge delta
  const maxSurgeDelta = active.reduce((maxDelta, item) => {
    const delta = item.appliance.defaultWatts * Math.max(0, item.appliance.surgeMultiplier - 1);
    return Math.max(maxDelta, delta);
  }, 0);
  const peakSurgeWatts = Math.round(continuousWatts + maxSurgeDelta);

  const targetEnergyWh = Math.round(continuousWatts * targetHours);
  // Real-world inverter + depth-of-discharge factor (~85% usable efficiency)
  const recommendedBatteryWh = targetEnergyWh > 0 ? Math.ceil(targetEnergyWh / 0.85) : 0;

  // Recharge recommended battery in ~5 peak sun hours -> round up to nearest 100W
  const rawSolar = recommendedBatteryWh > 0 ? recommendedBatteryWh / 5 : 0;
  const solarWattsNeeded = rawSolar > 0 ? Math.ceil(rawSolar / 100) * 100 : 0;
  const panels200W = solarWattsNeeded > 0 ? Math.ceil(solarWattsNeeded / 200) : 0;
  const panels400W = solarWattsNeeded > 0 ? Math.ceil(solarWattsNeeded / 400) : 0;

  return {
    continuousWatts,
    peakSurgeWatts,
    targetEnergyWh,
    recommendedBatteryWh,
    solarWattsNeeded,
    panels200W,
    panels400W,
  };
}

export function recommendPowerStations(
  products: Product[],
  calc: PowerCalculationResult
): { product: Product; estimatedHours: number; meetsLoad: boolean }[] {
  const stations = products.filter(
    (p) =>
      p.categorySlug === 'power-solar' &&
      (p.capacityWh ?? 0) >= 200 &&
      (p.powerWatts ?? 0) >= 200
  );

  return stations
    .map((product) => {
      const cap = product.capacityWh ?? 0;
      const outW = product.powerWatts ?? 0;
      const meetsLoad = outW >= calc.continuousWatts;
      const estimatedHours =
        calc.continuousWatts > 0 ? Number(((cap * 0.85) / calc.continuousWatts).toFixed(1)) : 0;
      return { product, estimatedHours, meetsLoad };
    })
    .sort((a, b) => {
      // Prefer stations that meet both continuous load and target capacity, closest fit first
      const aMeetsCap = (a.product.capacityWh ?? 0) >= calc.recommendedBatteryWh;
      const bMeetsCap = (b.product.capacityWh ?? 0) >= calc.recommendedBatteryWh;
      const aTier = (a.meetsLoad ? 2 : 0) + (aMeetsCap ? 2 : 0);
      const bTier = (b.meetsLoad ? 2 : 0) + (bMeetsCap ? 2 : 0);
      if (bTier !== aTier) return bTier - aTier;
      return (a.product.capacityWh ?? 0) - (b.product.capacityWh ?? 0);
    })
    .slice(0, 6);
}

export function getCompareGroup(product: Product): string {
  if (product.categorySlug === 'power-solar') return 'power-solar';
  if (product.subcategorySlug === 'power-banks' || product.subcategorySlug === 'chargers') {
    return 'power-banks';
  }
  if (product.subcategorySlug === 'smartphones') return 'smartphones';
  if (product.subcategorySlug === 'laptops') return 'laptops';
  if (product.subcategorySlug === 'tablets') return 'tablets';
  if (product.categorySlug === 'appliances') return 'appliances';
  return product.subcategorySlug || product.categorySlug;
}
