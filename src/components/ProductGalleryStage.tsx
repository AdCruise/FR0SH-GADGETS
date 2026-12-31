import React from 'react';
import { Box, CheckCircle2, ShieldCheck, ZoomIn } from 'lucide-react';
import { Product, ProductGallerySlide } from '../types';
import { buildProductGallerySlides } from '../utils/catalogEnricher';
import { getShortPackagingTag } from '../utils/storeLogic';
import { SmartImage } from './SmartImage';

interface ProductGalleryStageProps {
  product: Product;
  activeIndex: number;
  compact?: boolean;
  priority?: boolean;
  eager?: boolean;
  className?: string;
}

export function getSlidesForProduct(product: Product): ProductGallerySlide[] {
  if (product.gallerySlides && product.gallerySlides.length > 0) {
    return product.gallerySlides;
  }
  return buildProductGallerySlides(product, product.images);
}

export const ProductGalleryStage: React.FC<ProductGalleryStageProps> = ({
  product,
  activeIndex,
  compact = false,
  priority = false,
  eager = true,
  className = '',
}) => {
  const slides = getSlidesForProduct(product);
  const slide = slides[activeIndex % Math.max(1, slides.length)];

  if (!slide) return null;

  if (slide.kind === 'specs-card') {
    const specEntries = Object.entries(product.specs || {}).slice(0, 3);
    const items =
      specEntries.length > 0
        ? specEntries.map(([k, v]) => ({ label: k, value: v }))
        : (product.highlights || []).slice(0, 3).map((h, i) => ({
            label: `Highlight ${i + 1}`,
            value: h,
          }));

    return (
      <div
        data-testid="gallery-specs-slide"
        className={`w-full h-full bg-[#F7F7FA] dark:bg-[#131318] flex flex-col justify-between ${
          compact ? 'p-4' : 'p-6 sm:p-8'
        } ${className}`}
      >
        <div className="flex items-center gap-3 pb-3 border-b border-zinc-200/80 dark:border-[#24242C]">
          <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl bg-white p-1.5 border border-zinc-200/80 dark:border-[#24242C] shrink-0 overflow-hidden">
            <SmartImage
              src={slide.src}
              alt={`${product.name} thumbnail`}
              eager={eager}
              className="w-full h-full object-contain"
            />
          </div>
          <div className="min-w-0">
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#1447E6] dark:text-blue-400">
              {product.brand} · Exact Box Details
            </p>
            <p className="text-xs sm:text-sm font-bold text-[#111111] dark:text-white leading-snug line-clamp-2 mt-0.5">
              {product.packagingStatus || getShortPackagingTag(product)}
            </p>
          </div>
        </div>

        <div className="space-y-2 my-auto py-2">
          {items.map((item) => (
            <div
              key={item.label}
              className="flex items-start justify-between gap-3 text-xs sm:text-[13px] py-1.5 border-b border-zinc-200/60 dark:border-[#202028] last:border-b-0"
            >
              <span className="font-semibold text-zinc-500 dark:text-zinc-400 shrink-0">
                {item.label}
              </span>
              <span className="font-bold text-[#111111] dark:text-zinc-100 text-right line-clamp-1">
                {item.value}
              </span>
            </div>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 pt-2.5 border-t border-zinc-200/80 dark:border-[#24242C] text-[11px] sm:text-xs font-bold text-emerald-700 dark:text-emerald-400">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            {product.warrantyMonths}-Month Warranty
          </span>
          <span className="inline-flex items-center gap-1 text-zinc-600 dark:text-zinc-300">
            <Box className="w-3.5 h-3.5 shrink-0" />
            Verified Unit
          </span>
        </div>
      </div>
    );
  }

  if (slide.kind === 'detail-zoom') {
    return (
      <div
        data-testid="gallery-detail-slide"
        className={`relative w-full h-full bg-white overflow-hidden flex items-center justify-center ${
          compact ? 'p-3' : 'p-5'
        } ${className}`}
      >
        <SmartImage
          src={slide.src}
          alt={`${product.name} — close-up detail view`}
          eager={eager}
          priority={priority}
          className="w-full h-full object-contain transition-transform duration-300"
          style={{
            transform: 'scale(1.68)',
            transformOrigin: slide.focusOrigin || '50% 28%',
          }}
        />
        <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[11px] font-bold pointer-events-none">
          <ZoomIn className="w-3 h-3" />
          Close-Up Detail
        </span>
      </div>
    );
  }

  return (
    <div
      data-testid="gallery-photo-slide"
      className={`w-full h-full bg-white flex items-center justify-center overflow-hidden ${
        compact ? 'p-4 sm:p-5' : 'p-5 sm:p-8'
      } ${className}`}
    >
      <SmartImage
        src={slide.src}
        alt={`${product.name} — ${slide.label}`}
        eager={eager}
        priority={priority}
        className="w-full h-full object-contain transition-transform duration-300 group-hover:scale-[1.03]"
      />
    </div>
  );
};

export const ProductGalleryThumb: React.FC<{
  slide: ProductGallerySlide;
  productName: string;
  active: boolean;
  onClick: () => void;
}> = ({ slide, productName, active, onClick }) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={`View ${slide.label} of ${productName}`}
      aria-pressed={active}
      className={`relative aspect-square rounded-xl border-2 overflow-hidden transition-all cursor-pointer flex items-center justify-center ${
        slide.kind === 'specs-card'
          ? 'bg-[#F5F5F7] dark:bg-[#141418] p-1.5'
          : 'bg-white p-1.5'
      } ${
        active
          ? 'border-[#1447E6] dark:border-white ring-2 ring-[#1447E6]/20 dark:ring-white/25'
          : 'border-zinc-200 dark:border-[#26262E] opacity-80 hover:opacity-100'
      }`}
    >
      {slide.kind === 'specs-card' ? (
        <div className="flex flex-col items-center justify-center text-center gap-1 text-zinc-700 dark:text-zinc-200">
          <CheckCircle2 className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
          <span className="text-[10px] font-extrabold leading-tight">Box &amp; Specs</span>
        </div>
      ) : (
        <SmartImage
          src={slide.src}
          alt={`${productName} ${slide.label}`}
          className="w-full h-full object-contain"
          style={
            slide.kind === 'detail-zoom'
              ? { transform: 'scale(1.6)', transformOrigin: slide.focusOrigin || '50% 28%' }
              : undefined
          }
        />
      )}
    </button>
  );
};
