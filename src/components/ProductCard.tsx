import React, { memo, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Eye,
  Heart,
  Plus,
  ShoppingCart,
  Star,
} from 'lucide-react';
import { Product } from '../types';
import { useStore } from '../context/StoreContext';
import { preloadImageUrl } from '../utils/catalogEnricher';
import {
  calculatePaySmallSmall,
  formatNgn,
  getDiscountPercent,
  getShortPackagingTag,
} from '../utils/storeLogic';
import { getSlidesForProduct, ProductGalleryStage } from './ProductGalleryStage';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
  eager?: boolean;
}

const ProductCardInner: React.FC<ProductCardProps> = ({
  product,
  priority = false,
  eager = true,
}) => {
  const {
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    setQuickViewProduct,
  } = useStore();
  const [slideIdx, setSlideIdx] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const slides = getSlidesForProduct(product);
  const totalSlides = slides.length;
  const activeSlideIdx = slideIdx % Math.max(1, totalSlides);

  // Preload alternate angles for eager cards so sliding angles is 0ms instant
  useEffect(() => {
    if (!eager) return;
    for (const img of product.images) {
      preloadImageUrl(img);
    }
  }, [eager, product.images]);

  const warmAllSlides = () => {
    for (const img of product.images) {
      preloadImageUrl(img);
    }
  };

  const handlePrevSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    warmAllSlides();
    setSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
  };

  const handleNextSlide = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    warmAllSlides();
    setSlideIdx((prev) => (prev + 1) % totalSlides);
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    warmAllSlides();
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current == null || totalSlides <= 1) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 36) {
      if (delta < 0) {
        setSlideIdx((prev) => (prev + 1) % totalSlides);
      } else {
        setSlideIdx((prev) => (prev - 1 + totalSlides) % totalSlides);
      }
    }
  };

  const discount = getDiscountPercent(product.priceNgn, product.compareAtPriceNgn);
  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);
  const smallSmall = calculatePaySmallSmall(product.priceNgn, 10);

  const conditionColorClass =
    product.condition === 'uk-used'
      ? 'text-amber-700 dark:text-amber-400'
      : product.condition === 'open-box'
      ? 'text-[#1447E6] dark:text-sky-400'
      : product.condition === 'nigerian-used'
      ? 'text-purple-700 dark:text-purple-400'
      : 'text-emerald-700 dark:text-emerald-400';

  return (
    <article
      data-testid="product-card"
      onMouseEnter={warmAllSlides}
      className="group bg-white dark:bg-[#0B0B0E] rounded-3xl border border-zinc-200/90 dark:border-[#222228] p-4 sm:p-5 flex flex-col frosh-card-hover relative overflow-hidden"
    >
      {/* Interactive Swipeable Product Image Stage (Slide Angles Right on Card) */}
      <div
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className="relative aspect-[4/3] rounded-2xl overflow-hidden border border-zinc-100 dark:border-[#1E1E24] bg-white mb-3 select-none"
      >
        <Link
          to={`/product/${product.slug}`}
          aria-label={`View full details for ${product.name}`}
          className="block w-full h-full"
        >
          <ProductGalleryStage
            product={product}
            activeIndex={activeSlideIdx}
            compact
            priority={priority}
            eager={eager}
          />
        </Link>

        {/* Top Left: Photo Counter (Multi-Angle Indicator) */}
        {totalSlides > 1 && (
          <span
            data-testid="card-photo-counter"
            className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-lg bg-black/75 text-white text-[11px] font-bold tracking-tight tabular-nums pointer-events-none"
          >
            {activeSlideIdx + 1}/{totalSlides}
          </span>
        )}

        {/* Top Right: Wishlist Heart + Eye Quick-View Popup Button */}
        <div className="absolute top-2.5 right-2.5 flex flex-col gap-2">
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWishlisted ? `Remove ${product.name} from saved items` : `Save ${product.name}`}
            className={`w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200/90 dark:border-[#2D2D36] flex items-center justify-center shadow-xs transition-colors cursor-pointer ${
              isWishlisted
                ? 'text-rose-500 border-rose-300 dark:border-rose-500/50'
                : 'text-zinc-700 dark:text-zinc-200 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick view ${product.name}`}
            data-testid="card-quick-view-eye"
            title="Quick View — see full details & photos"
            className="w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200/90 dark:border-[#2D2D36] flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:text-[#1447E6] hover:border-[#1447E6] dark:hover:text-white shadow-xs transition-colors cursor-pointer"
          >
            <Eye className="w-4 h-4" />
          </button>
        </div>

        {/* Direct On-Image Left / Right Slide Arrows (Slide Angles Without Opening Product) */}
        {totalSlides > 1 && (
          <>
            <button
              type="button"
              onClick={handlePrevSlide}
              aria-label={`Previous view of ${product.name}`}
              data-testid="card-prev-photo"
              className="absolute left-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200/90 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white shadow-sm opacity-90 sm:opacity-80 sm:group-hover:opacity-100 hover:scale-105 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={handleNextSlide}
              aria-label={`Next view of ${product.name}`}
              data-testid="card-next-photo"
              className="absolute right-2 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200/90 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white shadow-sm opacity-90 sm:opacity-80 sm:group-hover:opacity-100 hover:scale-105 transition cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>

            {/* Bottom Center Interactive Slide Dots */}
            <div className="absolute bottom-2.5 left-1/2 -translate-x-1/2 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-xs">
              {slides.map((s, idx) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    warmAllSlides();
                    setSlideIdx(idx);
                  }}
                  aria-label={`Slide to ${s.label} of ${product.name}`}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    idx === activeSlideIdx
                      ? 'w-4 bg-white'
                      : 'w-1.5 bg-white/50 hover:bg-white/85'
                  }`}
                />
              ))}
            </div>
          </>
        )}
      </div>

      {/* Clear Below-Image View Switcher Tabs (Easy for all ages to read and tap) */}
      {totalSlides > 1 && (
        <div
          role="tablist"
          aria-label={`Views of ${product.name}`}
          className="grid gap-1.5 mb-3.5"
          style={{ gridTemplateColumns: `repeat(${totalSlides}, minmax(0, 1fr))` }}
        >
          {slides.map((s, idx) => {
            const active = idx === activeSlideIdx;
            return (
              <button
                key={s.id}
                type="button"
                role="tab"
                aria-selected={active}
                data-testid={`card-slide-tab-${idx}`}
                onClick={() => {
                  warmAllSlides();
                  setSlideIdx(idx);
                }}
                className={`h-8 px-1.5 rounded-lg text-[11px] sm:text-xs font-bold truncate transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#111111] text-white dark:bg-white dark:text-black'
                    : 'bg-[#F4F4F6] dark:bg-[#15151B] text-zinc-600 dark:text-zinc-400 hover:text-black dark:hover:text-white'
                }`}
              >
                {s.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Clear Condition & Packaging Status Line */}
      <div className="flex items-center justify-between gap-2 text-xs font-bold mb-1.5">
        <span className={`truncate ${conditionColorClass}`}>
          {getShortPackagingTag(product)}
        </span>
        <button
          type="button"
          onClick={() => toggleCompare(product)}
          aria-label={isCompared ? `Remove ${product.name} from compare` : `Compare ${product.name}`}
          className={`inline-flex items-center gap-1 text-xs font-bold shrink-0 cursor-pointer transition-colors ${
            isCompared
              ? 'text-[#1447E6] dark:text-blue-400'
              : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
          }`}
        >
          {isCompared ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
          <span>{isCompared ? 'Comparing' : 'Compare'}</span>
        </button>
      </div>

      {/* Product Name (Large, Crystal-Clear Display Type) */}
      <Link to={`/product/${product.slug}`} className="block mb-1.5">
        <h3 className="font-display text-base sm:text-[17px] font-bold text-[#111111] dark:text-white leading-snug line-clamp-2 group-hover:text-[#1447E6] dark:group-hover:text-blue-400 transition-colors">
          {product.name}
        </h3>
      </Link>

      {/* Plain-English Product Description */}
      <p className="text-[13px] sm:text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed mb-3">
        {product.shortDescription}
      </p>

      {/* Rating & Buyers Line */}
      <div className="flex items-center gap-2 text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400 mb-4 tabular-nums">
        <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
        <span className="font-bold text-zinc-900 dark:text-zinc-100">{product.rating.toFixed(1)}</span>
        <span aria-hidden="true">·</span>
        <span>{product.unitsSold ?? 60}+ bought</span>
      </div>

      {/* Price + Pay Small-Small + Spacious Liquid Color-Pour Buttons */}
      <div className="mt-auto pt-3.5 border-t border-zinc-100 dark:border-[#1E1E26] space-y-3.5">
        <div>
          <div className="flex items-baseline gap-2 flex-wrap">
            <span className="text-lg sm:text-xl font-extrabold text-[#111111] dark:text-white tabular-nums">
              {formatNgn(product.priceNgn)}
            </span>
            {product.compareAtPriceNgn && product.compareAtPriceNgn > product.priceNgn && (
              <span className="text-xs sm:text-sm text-zinc-400 dark:text-zinc-500 line-through tabular-nums">
                {formatNgn(product.compareAtPriceNgn)}
              </span>
            )}
            {discount > 0 && (
              <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                Save {discount}%
              </span>
            )}
          </div>
          <p className="text-xs sm:text-[13px] font-semibold text-[#1447E6] dark:text-blue-400 mt-1 tabular-nums">
            Pay Small-Small: {formatNgn(smallSmall.depositNgn)} down (0% interest)
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            aria-label={`Add ${product.name} to cart`}
            data-testid="card-add-to-cart"
            className="btn-pour btn-pour-primary flex-1 h-11 sm:h-12 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
          >
            <ShoppingCart className="w-4 h-4 shrink-0" />
            <span>Add to Cart</span>
          </button>

          <button
            type="button"
            onClick={() => setQuickViewProduct(product)}
            aria-label={`Quick preview of ${product.name}`}
            data-testid="card-quick-view"
            className="btn-pour btn-pour-outline h-11 sm:h-12 px-4 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
          >
            <Eye className="w-4 h-4 shrink-0" />
            <span>View</span>
          </button>
        </div>
      </div>
    </article>
  );
};

export const ProductCard = memo(ProductCardInner);
