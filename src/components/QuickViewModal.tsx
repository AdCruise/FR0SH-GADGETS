import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  Box,
  Check,
  ChevronLeft,
  ChevronRight,
  MessageCircle,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Wallet,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { STORE_INFO } from '../data/content';
import {
  calculatePaySmallSmall,
  formatNgn,
  getDiscountPercent,
  getShortPackagingTag,
} from '../utils/storeLogic';
import {
  getSlidesForProduct,
  ProductGalleryStage,
  ProductGalleryThumb,
} from './ProductGalleryStage';

export const QuickViewModal: React.FC = () => {
  const { quickViewProduct, setQuickViewProduct, addToCart } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);

  useEffect(() => {
    setSlideIdx(0);
  }, [quickViewProduct?.id]);

  useEffect(() => {
    if (!quickViewProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setQuickViewProduct(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [quickViewProduct, setQuickViewProduct]);

  if (!quickViewProduct) return null;

  const product = quickViewProduct;
  const slides = getSlidesForProduct(product);
  const totalSlides = slides.length;
  const activeSlideIdx = slideIdx % Math.max(1, totalSlides);
  const activeSlide = slides[activeSlideIdx];

  const discount = getDiscountPercent(product.priceNgn, product.compareAtPriceNgn);
  const smallSmall = calculatePaySmallSmall(product.priceNgn, 10);

  const whatsappText = encodeURIComponent(
    `Hello Frosh Gadgets! I'm interested in the ${product.name} (${getShortPackagingTag(product)}) listed at ${formatNgn(product.priceNgn)}. Is it ready for delivery?`
  );
  const whatsappLink = `${STORE_INFO.whatsappUrl}?text=${whatsappText}`;

  const conditionTone =
    product.condition === 'uk-used'
      ? 'border-amber-300/80 dark:border-amber-500/35 bg-amber-50/75 dark:bg-amber-950/20 text-amber-950 dark:text-amber-200'
      : product.condition === 'open-box'
      ? 'border-blue-300/80 dark:border-blue-500/35 bg-blue-50/75 dark:bg-blue-950/20 text-blue-950 dark:text-blue-200'
      : product.condition === 'nigerian-used'
      ? 'border-purple-300/80 dark:border-purple-500/35 bg-purple-50/75 dark:bg-purple-950/20 text-purple-950 dark:text-purple-200'
      : 'border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50/75 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Quick preview: ${product.name}`}
      data-testid="quick-view-modal"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-sm sm:p-4"
      onClick={() => setQuickViewProduct(null)}
    >
      <div
        className="w-full sm:max-w-3xl max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#0B0B0E] border-t sm:border border-zinc-200 dark:border-[#24242C] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Close Bar */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-5 sm:px-6 py-4 bg-white/95 dark:bg-[#0B0B0E]/95 backdrop-blur-md border-b border-zinc-100 dark:border-[#202028]">
          <p className="text-xs sm:text-sm font-bold uppercase tracking-wider text-zinc-600 dark:text-zinc-300">
            {product.brand} · Quick Preview
          </p>
          <button
            type="button"
            onClick={() => setQuickViewProduct(null)}
            aria-label="Close preview"
            className="w-10 h-10 rounded-full bg-zinc-100 dark:bg-[#18181F] flex items-center justify-center text-zinc-800 dark:text-zinc-100 hover:bg-zinc-200 dark:hover:bg-[#24242E] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-7 grid grid-cols-1 md:grid-cols-12 gap-6 sm:gap-7">
          {/* Left: 100% Product-Specific Gallery */}
          <div className="md:col-span-5 space-y-3">
            <div className="relative aspect-square rounded-2xl border border-zinc-200/80 dark:border-[#24242C] bg-white overflow-hidden">
              <ProductGalleryStage product={product} activeIndex={activeSlideIdx} compact />
              {totalSlides > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p - 1 + totalSlides) % totalSlides)}
                    aria-label="Previous view"
                    className="absolute left-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setSlideIdx((p) => (p + 1) % totalSlides)}
                    aria-label="Next view"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </>
              )}
              {activeSlide && (
                <span className="absolute bottom-2.5 right-2.5 px-2.5 py-1 rounded-lg bg-black/80 text-white text-[11px] font-bold tabular-nums">
                  {activeSlide.label} · {activeSlideIdx + 1}/{totalSlides}
                </span>
              )}
            </div>

            {/* Thumbnail Switcher */}
            {totalSlides > 1 && (
              <div
                className="grid gap-2"
                style={{ gridTemplateColumns: `repeat(${Math.min(4, totalSlides)}, minmax(0, 1fr))` }}
              >
                {slides.map((s, i) => (
                  <ProductGalleryThumb
                    key={s.id}
                    slide={s}
                    productName={product.name}
                    active={i === activeSlideIdx}
                    onClick={() => setSlideIdx(i)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Right: Details, Condition & Packaging Box, Liquid-Pour CTAs */}
          <div className="md:col-span-7 space-y-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs sm:text-sm text-zinc-600 dark:text-zinc-400 tabular-nums">
                <span className="inline-flex items-center gap-1 font-bold text-zinc-900 dark:text-white">
                  <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
                  {product.rating.toFixed(1)}
                </span>
                <span>({product.reviewCount} reviews)</span>
                <span>·</span>
                <span>{product.unitsSold ?? 80}+ bought</span>
              </div>

              <h2 className="font-display text-xl sm:text-2xl font-bold text-[#111111] dark:text-white leading-snug">
                {product.name}
              </h2>

              <p className="text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                {product.shortDescription}
              </p>
            </div>

            {/* Condition & Box Guarantee Callout */}
            <div className={`rounded-2xl border p-4 space-y-1.5 ${conditionTone}`}>
              <p className="text-sm font-extrabold flex items-center gap-2">
                <Box className="w-4 h-4 shrink-0" />
                <span>{product.packagingStatus || getShortPackagingTag(product)}</span>
              </p>
              <p className="text-xs sm:text-sm leading-relaxed opacity-90">
                {product.conditionSummary}
              </p>
            </div>

            {/* Price & Pay Small-Small */}
            <div className="rounded-2xl bg-[#F6F6F8] dark:bg-[#131318] border border-zinc-200/80 dark:border-[#24242C] p-4 space-y-2">
              <div className="flex items-baseline gap-2.5 flex-wrap">
                <span className="text-2xl font-extrabold text-[#111111] dark:text-white tabular-nums">
                  {formatNgn(product.priceNgn)}
                </span>
                {product.compareAtPriceNgn && product.compareAtPriceNgn > product.priceNgn && (
                  <span className="text-sm text-zinc-400 line-through tabular-nums">
                    {formatNgn(product.compareAtPriceNgn)}
                  </span>
                )}
                {discount > 0 && (
                  <span className="text-xs sm:text-sm font-extrabold text-emerald-700 dark:text-emerald-400">
                    Save {discount}%
                  </span>
                )}
              </div>
              <p className="text-xs sm:text-sm font-semibold text-[#1447E6] dark:text-blue-400 flex items-center gap-2 tabular-nums">
                <Wallet className="w-4 h-4 shrink-0" />
                <span>
                  Pay Small-Small (0% Interest): Start with {formatNgn(smallSmall.depositNgn)} down
                </span>
              </p>
            </div>

            {/* Key Highlights */}
            {product.highlights.length > 0 && (
              <ul className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs sm:text-sm text-zinc-700 dark:text-zinc-300">
                {product.highlights.slice(0, 4).map((h, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Trust Micro-strip */}
            <div className="flex flex-wrap items-center gap-x-5 gap-y-1.5 text-xs sm:text-sm font-semibold text-zinc-600 dark:text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                {product.warrantyMonths}-Month Warranty
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                {product.deliveryEstimate}
              </span>
            </div>

            {/* Liquid Color-Pour Actions */}
            <div className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <button
                type="button"
                data-testid="quick-view-add-to-cart"
                onClick={() => {
                  addToCart(product, 1);
                  setQuickViewProduct(null);
                }}
                className="btn-pour btn-pour-primary flex-1 h-12 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Add to Cart</span>
              </button>

              <a
                href={whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-pour btn-pour-whatsapp h-12 px-5 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>WhatsApp</span>
              </a>
            </div>

            <Link
              to={`/product/${product.slug}`}
              onClick={() => setQuickViewProduct(null)}
              className="w-full inline-flex items-center justify-center gap-1.5 text-sm font-bold text-[#1447E6] dark:text-blue-400 hover:underline pt-1"
            >
              <span>View full specs, reviews &amp; Q&amp;A</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
};
