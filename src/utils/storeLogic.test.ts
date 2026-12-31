import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
  buildInterleavedTopPicks,
  calculatePaySmallSmall,
  calculatePowerRequirements,
  filterAndSortProducts,
  formatNgn,
  getConditionLabel,
  getDiscountPercent,
  recommendPowerStations,
  searchCatalog,
} from './storeLogic';
import { enrichCatalogProducts } from './catalogEnricher';
import { POWER_APPLIANCES } from '../data/content';
import type { Product } from '../types';

const rawProducts: Product[] = JSON.parse(
  fs.readFileSync(new URL('../data/products.json', import.meta.url), 'utf8')
);
const products: Product[] = enrichCatalogProducts(rawProducts);

test('catalog contains all 115 products with valid prices, slugs, and 100% product-specific galleries', () => {
  assert.equal(products.length, 115);
  for (const p of products) {
    assert.ok(p.id && p.slug && p.name);
    assert.ok(p.priceNgn > 0);
    assert.ok(p.images.length >= 1, `Expected >= 1 authentic image for ${p.id}`);
    assert.ok(
      (p.gallerySlides?.length ?? 0) >= 3,
      `Expected >= 3 product-specific slides for ${p.id}, got ${p.gallerySlides?.length}`
    );
    // Never inject generic studio category shots into individual product galleries
    for (const img of p.images) {
      assert.ok(
        !img.startsWith('/src/assets/images/'),
        `Generic studio asset leaked into product ${p.id}: ${img}`
      );
    }
    // Jumia-sourced products must never keep mismatched generic Unsplash secondary photos
    if (p.images[0].includes('ng.jumia.is/')) {
      for (const img of p.images) {
        assert.ok(
          !img.includes('images.unsplash.com'),
          `Mismatched Unsplash photo leaked into Jumia product ${p.id}: ${img}`
        );
      }
    }
    assert.ok(p.packagingStatus && p.conditionSummary);
    assert.ok((p.unitsSold ?? 0) > 0);
  }

  // Verified multi-angle Jumia product keeps authentic same-SKU angles (1.jpg, 2.jpg, 3.jpg)
  const iphone15Pm = products.find((p) => p.id === 'prod-gad-18');
  assert.ok(iphone15Pm);
  assert.equal(iphone15Pm.images.length, 3);
  assert.ok(iphone15Pm.images.every((url) => url.includes('/product/76/7283183/')));

  // Single-source product (Hisense Fridge) has 100% its own image across Full View, Close-Up & Box/Specs
  const hisenseFridge = products.find((p) => p.id === 'prod-app-7');
  assert.ok(hisenseFridge);
  assert.equal(hisenseFridge.images.length, 1);
  assert.equal(hisenseFridge.gallerySlides?.length, 3);
  assert.ok(hisenseFridge.gallerySlides!.every((s) => s.src === hisenseFridge.images[0]));
});

test('catalog includes brand-new, open-box, uk-used, and nigerian-used condition tiers', () => {
  assert.equal(getConditionLabel('open-box'), 'Open Box');
  assert.equal(getConditionLabel('uk-used'), 'UK Used');
  assert.equal(getConditionLabel('nigerian-used'), 'Nigerian Used');
  assert.equal(getConditionLabel('brand-new'), 'Brand New');

  const openBox = filterAndSortProducts(products, { categorySlug: 'all', condition: 'open-box' });
  const ukUsed = filterAndSortProducts(products, { categorySlug: 'all', condition: 'uk-used' });
  const ngUsed = filterAndSortProducts(products, { categorySlug: 'all', condition: 'nigerian-used' });
  assert.ok(openBox.length >= 4);
  assert.ok(ukUsed.length >= 3);
  assert.ok(ngUsed.length >= 2);
});

test('formatNgn and discount percent compute accurately', () => {
  assert.equal(formatNgn(1550000), '₦1,550,000');
  assert.equal(getDiscountPercent(1550000, 1690000), 8);
  assert.equal(getDiscountPercent(500000, 500000), 0);
});

test('Pay Small-Small computes 10% deposit and 0% interest weekly/monthly splits', () => {
  const plan = calculatePaySmallSmall(1780000, 10);
  assert.equal(plan.depositNgn, 178000);
  assert.equal(plan.remainingNgn, 1602000);
  assert.equal(plan.oneMonthWeeklyNgn, 400500);
  assert.equal(plan.twoMonthsWeeklyNgn, 200250);
  assert.equal(plan.twoMonthsMonthlyNgn, 801000);
});

test('searchCatalog ranks exact name/brand matches accurately across all products', () => {
  const iphoneResults = searchCatalog(products, 'iPhone 15 Pro Max');
  assert.ok(iphoneResults.length >= 1);
  assert.ok(iphoneResults[0].name.toLowerCase().includes('iphone 15 pro max'));

  const ecoflowResults = searchCatalog(products, 'EcoFlow RIVER 2 Pro');
  assert.ok(ecoflowResults.length >= 1);
  assert.ok(ecoflowResults[0].brand === 'EcoFlow');

  const openBoxResults = searchCatalog(products, 'Open Box');
  assert.ok(openBoxResults.length >= 4);
});

test('filterAndSortProducts filters by category, brand, price, and sorts', () => {
  const phones = filterAndSortProducts(products, {
    categorySlug: 'gadgets',
    subcategorySlug: 'smartphones',
    brand: 'Apple',
    sortBy: 'price-asc',
  });
  assert.ok(phones.length >= 1);
  assert.ok(phones.every((p) => p.brand === 'Apple' && p.subcategorySlug === 'smartphones'));
  for (let i = 1; i < phones.length; i++) {
    assert.ok(phones[i].priceNgn >= phones[i - 1].priceNgn);
  }
});

test('buildInterleavedTopPicks mixes categories without duplicates', () => {
  const picks = buildInterleavedTopPicks(products);
  assert.ok(picks.length >= 8);
  const ids = new Set(picks.map((p) => p.id));
  assert.equal(ids.size, picks.length);
});

test('calculatePowerRequirements matches Frosh Gadgets load sizing math', () => {
  const starlink = POWER_APPLIANCES.find((a) => a.id === 'app-starlink')!;
  const laptop = POWER_APPLIANCES.find((a) => a.id === 'app-laptop')!;
  const fan = POWER_APPLIANCES.find((a) => a.id === 'app-dc-fan')!;
  const res = calculatePowerRequirements(
    [
      { appliance: starlink, quantity: 1 },
      { appliance: laptop, quantity: 1 },
      { appliance: fan, quantity: 1 },
    ],
    24
  );
  // 65 + 65 + 28 = 158W; surge = 158 + 65*0.5 = 191W; 24h = 3792Wh; /0.85 = 4462Wh; solar = 900W
  assert.equal(res.continuousWatts, 158);
  assert.equal(res.peakSurgeWatts, 191);
  assert.equal(res.targetEnergyWh, 3792);
  assert.equal(res.recommendedBatteryWh, 4462);
  assert.equal(res.solarWattsNeeded, 900);

  const recs = recommendPowerStations(products, res);
  assert.ok(recs.length >= 1);
});
