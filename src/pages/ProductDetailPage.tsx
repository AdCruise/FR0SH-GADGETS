import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Box,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Heart,
  MessageCircle,
  Minus,
  Package,
  Plus,
  Scale,
  ShieldCheck,
  ShoppingCart,
  Star,
  Truck,
  Wallet,
  X,
  Zap,
  ZoomIn,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import {
  getSlidesForProduct,
  ProductGalleryStage,
  ProductGalleryThumb,
} from '../components/ProductGalleryStage';
import { STORE_INFO } from '../data/content';
import {
  calculatePaySmallSmall,
  formatNgn,
  getDiscountPercent,
  getShortPackagingTag,
} from '../utils/storeLogic';

export const ProductDetailPage: React.FC = () => {
  const { slug } = useParams();
  const navigate = useNavigate();
  const {
    products,
    addToCart,
    wishlist,
    toggleWishlist,
    compareIds,
    toggleCompare,
    addProductReview,
    addProductQuestion,
  } = useStore();

  const product = useMemo(
    () => products.find((p) => p.slug === slug) || products[0],
    [products, slug]
  );

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState<string | undefined>(
    product.variants[0]?.id
  );
  const [qty, setQty] = useState(1);
  const [pssFrequency, setPssFrequency] = useState<'weekly' | 'monthly'>('weekly');
  const [pssDuration, setPssDuration] = useState<1 | 2>(2);
  const [activeTab, setActiveTab] = useState<'specs' | 'reviews' | 'qa'>('specs');

  // Review form state
  const [revName, setRevName] = useState('');
  const [revLocation, setRevLocation] = useState('Lagos');
  const [revRating, setRevRating] = useState(5);
  const [revTitle, setRevTitle] = useState('');
  const [revComment, setRevComment] = useState('');

  // Q&A form state
  const [qaName, setQaName] = useState('');
  const [qaQuestion, setQaQuestion] = useState('');

  const tabsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setSelectedImageIdx(0);
    setSelectedVariantId(product.variants[0]?.id);
    setQty(1);
    setActiveTab('specs');
  }, [product.id]);

  const activeVariant = product.variants.find((v) => v.id === selectedVariantId);
  const effectivePrice =
    activeVariant?.priceNgn ??
    (activeVariant?.priceDeltaNgn != null
      ? product.priceNgn + activeVariant.priceDeltaNgn
      : product.priceNgn);

  const discount = getDiscountPercent(effectivePrice, product.compareAtPriceNgn);
  const pss = calculatePaySmallSmall(effectivePrice, 10);
  const isWishlisted = wishlist.includes(product.id);
  const isCompared = compareIds.includes(product.id);

  const similarProducts = useMemo(() => {
    return products
      .filter((p) => p.id !== product.id && p.categorySlug === product.categorySlug)
      .slice(0, 4);
  }, [products, product]);

  const handleStartPaySmallSmall = () => {
    addToCart(product, qty, selectedVariantId);
    navigate('/checkout?mode=pay-small-small');
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!revName.trim() || !revComment.trim()) return;
    addProductReview(product.id, {
      author: revName.trim(),
      location: revLocation.trim() || 'Nigeria',
      rating: revRating,
      title: revTitle.trim() || undefined,
      comment: revComment.trim(),
    });
    setRevName('');
    setRevTitle('');
    setRevComment('');
    setRevRating(5);
  };

  const handleSubmitQuestion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!qaQuestion.trim()) return;
    addProductQuestion(product.id, qaQuestion.trim(), qaName.trim() || 'Frosh Customer');
    setQaName('');
    setQaQuestion('');
  };

  const whatsappHref = `${STORE_INFO.whatsappUrl}?text=${encodeURIComponent(
    `Hello Frosh Gadgets, I'm interested in ${product.name} (${getShortPackagingTag(product)}) at ${formatNgn(effectivePrice)}. Is it available for immediate dispatch?`
  )}`;

  const subcategoryName = product.subcategorySlug
    .split('-')
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');

  const conditionTone =
    product.condition === 'uk-used'
      ? 'border-amber-300/80 dark:border-amber-500/35 bg-amber-50/70 dark:bg-amber-950/20 text-amber-950 dark:text-amber-200'
      : product.condition === 'open-box'
      ? 'border-blue-300/80 dark:border-blue-500/35 bg-blue-50/70 dark:bg-blue-950/20 text-blue-950 dark:text-blue-200'
      : product.condition === 'nigerian-used'
      ? 'border-purple-300/80 dark:border-purple-500/35 bg-purple-50/70 dark:bg-purple-950/20 text-purple-950 dark:text-purple-200'
      : 'border-emerald-300/80 dark:border-emerald-500/35 bg-emerald-50/70 dark:bg-emerald-950/20 text-emerald-950 dark:text-emerald-200';

  return (
    <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-5 sm:py-8 pb-24 md:pb-12 space-y-10">
      {/* Breadcrumb */}
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500">
        <Link to="/" className="hover:text-[#1447E6]">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <Link
          to={`/category/${product.categorySlug}?sub=${product.subcategorySlug}`}
          className="hover:text-[#1447E6]"
        >
          {subcategoryName}
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="font-bold text-zinc-900 dark:text-white line-clamp-1">{product.name}</span>
      </nav>

      {/* Top Split: Multi-Photo Gallery + Contiguous Purchase Module */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
        {/* Left 100% Product-Specific Image Gallery */}
        <div className="lg:col-span-6 space-y-3.5 lg:sticky lg:top-24">
          {(() => {
            const slides = getSlidesForProduct(product);
            const totalSlides = slides.length;
            const safeIdx = selectedImageIdx % Math.max(1, totalSlides);
            const activeSlide = slides[safeIdx];
            return (
              <>
                <div className="relative rounded-3xl border border-zinc-200/90 dark:border-[#222228] aspect-square bg-white overflow-hidden">
                  <ProductGalleryStage product={product} activeIndex={safeIdx} />

                  {/* Active Slide Label */}
                  {activeSlide && (
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 rounded-lg bg-black/80 text-white text-xs font-bold tabular-nums">
                      {activeSlide.label} · {safeIdx + 1}/{totalSlides}
                    </span>
                  )}

                  {/* Prev / Next Gallery Arrows */}
                  {totalSlides > 1 && (
                    <>
                      <button
                        type="button"
                        onClick={() =>
                          setSelectedImageIdx((i) => (i - 1 + totalSlides) % totalSlides)
                        }
                        aria-label="Previous product view"
                        className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white shadow-sm cursor-pointer"
                      >
                        <ChevronLeft className="w-5 h-5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedImageIdx((i) => (i + 1) % totalSlides)}
                        aria-label="Next product view"
                        className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-black/85 border border-zinc-200 dark:border-[#2E2E36] flex items-center justify-center text-zinc-900 dark:text-white shadow-sm cursor-pointer"
                      >
                        <ChevronRight className="w-5 h-5" />
                      </button>
                    </>
                  )}

                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-black/80 hover:bg-black text-white text-xs font-bold backdrop-blur-xs cursor-pointer"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                    <span>Larger View</span>
                  </button>
                </div>

                {/* Product-Specific Thumbnail Strip */}
                {totalSlides > 1 && (
                  <div
                    className="grid gap-2.5"
                    style={{ gridTemplateColumns: `repeat(${Math.min(4, totalSlides)}, minmax(0, 1fr))` }}
                  >
                    {slides.map((s, idx) => (
                      <ProductGalleryThumb
                        key={s.id}
                        slide={s}
                        productName={product.name}
                        active={idx === safeIdx}
                        onClick={() => setSelectedImageIdx(idx)}
                      />
                    ))}
                  </div>
                )}
              </>
            );
          })()}
        </div>

        {/* Right Purchase Module */}
        <div className="lg:col-span-6 space-y-5">
          {/* Clean Unboxed Metadata Line */}
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <p className="font-bold text-zinc-500 dark:text-zinc-400">
              <span className="uppercase tracking-wider text-[#1447E6] dark:text-blue-400">
                {product.brand}
              </span>
              {product.energyRating ? ` · Energy Class ${product.energyRating}` : ''}
              {product.batteryChemistry ? ` · ${product.batteryChemistry}` : ''}
              {product.unitsSold ? ` · ${product.unitsSold}+ bought` : ''}
            </p>
            {product.sku && (
              <span className="text-[11px] font-mono text-zinc-400">SKU: {product.sku}</span>
            )}
          </div>

          {/* Product Title */}
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white leading-tight">
            {product.name}
          </h1>

          {/* Rating + Stock Line */}
          <div className="flex flex-wrap items-center gap-3 text-xs sm:text-sm">
            <button
              type="button"
              onClick={() => {
                setActiveTab('reviews');
                tabsRef.current?.scrollIntoView({ behavior: 'smooth' });
              }}
              className="inline-flex items-center gap-1.5 font-bold text-zinc-900 dark:text-white hover:text-[#1447E6] cursor-pointer"
            >
              <Star className="w-4 h-4 text-amber-400 fill-amber-400" />
              <span className="tabular-nums">{product.rating.toFixed(1)}</span>
              <span className="text-zinc-500 underline font-medium tabular-nums">
                ({product.reviewCount} reviews)
              </span>
            </button>
            <span className="text-zinc-300 dark:text-zinc-700">|</span>
            <span className="font-bold text-emerald-600 dark:text-emerald-400">
              In Stock ({product.stock} ready to ship)
            </span>
          </div>

          {/* Price Box */}
          <div className="rounded-2xl bg-white dark:bg-[#0D0D10] border border-zinc-200/85 dark:border-[#222226] p-4 sm:p-5 space-y-1">
            <div className="flex flex-wrap items-baseline gap-3">
              <span className="text-3xl font-extrabold text-[#111111] dark:text-white tabular-nums">
                {formatNgn(effectivePrice)}
              </span>
              {product.compareAtPriceNgn && product.compareAtPriceNgn > effectivePrice && (
                <>
                  <span className="text-sm text-zinc-400 line-through tabular-nums">
                    {formatNgn(product.compareAtPriceNgn)}
                  </span>
                  {discount > 0 && (
                    <span className="text-xs font-extrabold text-emerald-700 dark:text-emerald-400 tabular-nums">
                      Save {discount}%
                    </span>
                  )}
                </>
              )}
            </div>
            <p className="text-xs text-zinc-500 dark:text-zinc-400">
              Includes official warranty certificate &amp; insured nationwide delivery
            </p>
          </div>

          {/* Condition & Packaging Guarantee Block */}
          <div className={`rounded-2xl border p-4 space-y-1.5 ${conditionTone}`}>
            <p className="text-xs sm:text-sm font-extrabold flex items-center gap-2">
              <Box className="w-4 h-4 shrink-0" />
              <span>Condition &amp; Box: {product.packagingStatus || getShortPackagingTag(product)}</span>
            </p>
            <p className="text-xs leading-relaxed opacity-90">
              {product.conditionSummary}
            </p>
          </div>

          {/* Variant Selector (if present) */}
          {product.variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-xs font-extrabold text-zinc-700 dark:text-zinc-300">
                Select {product.variants[0].name || 'Option'}:
              </p>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => {
                  const active = selectedVariantId === v.id;
                  return (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariantId(v.id)}
                      className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                        active
                          ? 'bg-[#1447E6] text-white border-[#1447E6]'
                          : 'bg-white dark:bg-[#0D0D10] text-zinc-700 dark:text-zinc-200 border-zinc-200 dark:border-[#26262C] hover:border-[#1447E6]'
                      }`}
                    >
                      {v.label}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Pay Small-Small Interactive Box */}
          <div className="rounded-2xl bg-white dark:bg-[#0D0D10] border border-zinc-200/90 dark:border-[#242429] p-4 sm:p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#1447E6] text-white flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-xs sm:text-sm font-extrabold text-[#111111] dark:text-white">
                    Pay Small-Small (0% Interest)
                  </h2>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400 tabular-nums">
                    Lock in with 10% ({formatNgn(pss.depositNgn)}) &amp; spread over 1–2 months
                  </p>
                </div>
              </div>

              <div className="inline-flex rounded-full bg-[#F5F5F7] dark:bg-[#16161B] p-0.5 border border-zinc-200 dark:border-[#26262C] shrink-0">
                {(['weekly', 'monthly'] as const).map((freq) => (
                  <button
                    key={freq}
                    type="button"
                    onClick={() => setPssFrequency(freq)}
                    className={`px-3 py-1 rounded-full text-[11px] font-bold capitalize transition-colors cursor-pointer ${
                      pssFrequency === freq
                        ? 'bg-[#1447E6] text-white'
                        : 'text-zinc-600 dark:text-zinc-400'
                    }`}
                  >
                    {freq}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPssDuration(1)}
                className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer ${
                  pssDuration === 1
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-black border-zinc-900 dark:border-white'
                    : 'bg-[#F5F5F7] dark:bg-[#16161B] text-zinc-900 dark:text-white border-zinc-200 dark:border-[#26262C]'
                }`}
              >
                <p
                  className={`text-[11px] font-semibold ${
                    pssDuration === 1 ? 'opacity-75' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  1 Month ({pssFrequency === 'weekly' ? '4 wks' : '1 payment'})
                </p>
                <p className="text-sm sm:text-base font-extrabold mt-0.5 tabular-nums">
                  {formatNgn(
                    pssFrequency === 'weekly' ? pss.oneMonthWeeklyNgn : pss.oneMonthMonthlyNgn
                  )}
                  /{pssFrequency === 'weekly' ? 'wk' : 'mo'}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPssDuration(2)}
                className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer ${
                  pssDuration === 2
                    ? 'bg-zinc-900 dark:bg-white text-white dark:text-black border-zinc-900 dark:border-white'
                    : 'bg-[#F5F5F7] dark:bg-[#16161B] text-zinc-900 dark:text-white border-zinc-200 dark:border-[#26262C]'
                }`}
              >
                <p
                  className={`text-[11px] font-semibold ${
                    pssDuration === 2 ? 'opacity-75' : 'text-zinc-500 dark:text-zinc-400'
                  }`}
                >
                  2 Months ({pssFrequency === 'weekly' ? '8 wks' : '2 payments'})
                </p>
                <p className="text-sm sm:text-base font-extrabold mt-0.5 tabular-nums">
                  {formatNgn(
                    pssFrequency === 'weekly' ? pss.twoMonthsWeeklyNgn : pss.twoMonthsMonthlyNgn
                  )}
                  /{pssFrequency === 'weekly' ? 'wk' : 'mo'}
                </p>
              </button>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                No BVN or loan needed · Delivered at 100%
              </p>
              <button
                type="button"
                onClick={handleStartPaySmallSmall}
                className="btn-pour btn-pour-cobalt px-5 py-2.5 rounded-full text-xs sm:text-sm font-bold cursor-pointer tabular-nums"
              >
                <span>Start with {formatNgn(pss.depositNgn)}</span>
              </button>
            </div>
          </div>

          {/* Description & Highlights */}
          <div className="space-y-2.5 text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
            <p>{product.description || product.shortDescription}</p>
            {product.highlights.length > 0 && (
              <ul className="space-y-1.5 pt-1">
                {product.highlights.map((h, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-zinc-700 dark:text-zinc-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Quantity + Primary CTAs */}
          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <div className="inline-flex items-center rounded-full border border-zinc-200 dark:border-[#2A2A32] bg-white dark:bg-[#0D0D10] h-12 px-2">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#1C1C22] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="w-8 text-center text-sm font-extrabold tabular-nums">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(product.stock || 20, q + 1))}
                aria-label="Increase quantity"
                className="w-8 h-8 rounded-full flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-[#1C1C22] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <button
              type="button"
              onClick={() => addToCart(product, qty, selectedVariantId)}
              className="btn-pour btn-pour-primary flex-1 min-w-[200px] h-12 px-6 rounded-full text-sm sm:text-base font-bold inline-flex items-center justify-center gap-2 cursor-pointer tabular-nums"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Add to Cart — {formatNgn(effectivePrice * qty)}</span>
            </button>

            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pour btn-pour-whatsapp h-12 px-5 rounded-full text-sm font-bold inline-flex items-center gap-2"
            >
              <MessageCircle className="w-4 h-4" />
              <span>WhatsApp</span>
            </a>

            <button
              type="button"
              onClick={() => toggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Remove from wishlist' : 'Add to wishlist'}
              className={`w-12 h-12 rounded-full border flex items-center justify-center transition-colors cursor-pointer ${
                isWishlisted
                  ? 'border-rose-300 bg-rose-50 dark:bg-rose-950/40 text-rose-500'
                  : 'border-zinc-200 dark:border-[#2A2A32] bg-white dark:bg-[#0D0D10] text-zinc-600 dark:text-zinc-300 hover:border-rose-300 hover:text-rose-500'
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
            </button>
          </div>

          <div>
            <button
              type="button"
              onClick={() => toggleCompare(product)}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-bold border transition-colors cursor-pointer ${
                isCompared
                  ? 'bg-[#1447E6] text-white border-[#1447E6]'
                  : 'bg-white dark:bg-[#0D0D10] border-zinc-200 dark:border-[#2A2A32] text-zinc-700 dark:text-zinc-200 hover:border-[#1447E6]'
              }`}
            >
              {isCompared ? <Check className="w-3.5 h-3.5" /> : <Scale className="w-3.5 h-3.5" />}
              <span>{isCompared ? 'Added to Compare' : 'Compare Specs'}</span>
            </button>
          </div>

          {/* Delivery & Warranty Guarantee Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#0D0D10] border border-zinc-200/85 dark:border-[#222226]">
              <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-[#16161B] text-[#1447E6] dark:text-blue-400 flex items-center justify-center shrink-0">
                <Truck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
                  Fast Insured Delivery
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  {product.deliveryEstimate}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3 p-4 rounded-2xl bg-white dark:bg-[#0D0D10] border border-zinc-200/85 dark:border-[#222226]">
              <div className="w-9 h-9 rounded-xl bg-[#F5F5F7] dark:bg-[#16161B] text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-extrabold text-zinc-900 dark:text-white">
                  {product.warrantyMonths}-Month Official Warranty
                </p>
                <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                  Local Lagos &amp; Abuja service center + serial registration
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs: Specs, Reviews, Q&A */}
      <div
        ref={tabsRef}
        className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-zinc-200/85 dark:border-[#222226] overflow-hidden"
      >
        <div
          role="tablist"
          aria-label="Product details sections"
          className="flex items-center overflow-x-auto no-scrollbar border-b border-zinc-200 dark:border-[#222226] bg-[#F5F5F7]/70 dark:bg-[#141418]"
        >
          {[
            { id: 'specs', label: 'Specs & In The Box' },
            { id: 'reviews', label: `Customer Reviews (${product.reviewCount})` },
            { id: 'qa', label: `Q&A (${product.qa.length})` },
          ].map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={activeTab === tab.id}
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`px-5 sm:px-6 py-4 text-xs sm:text-sm font-extrabold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === tab.id
                  ? 'border-[#1447E6] text-[#1447E6] dark:text-white dark:border-white bg-white dark:bg-[#0D0D10]'
                  : 'border-transparent text-zinc-500 hover:text-zinc-900 dark:hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="p-4 sm:p-8">
          {/* Technical Specs Tab */}
          {activeTab === 'specs' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
              <div className="lg:col-span-8">
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white mb-4 flex items-center gap-2">
                  <Zap className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                  Complete Technical Specifications
                </h3>
                <div className="rounded-2xl border border-zinc-200 dark:border-[#222226] overflow-hidden divide-y divide-zinc-200 dark:divide-[#222226]">
                  <div className="grid grid-cols-1 sm:grid-cols-3 px-4 py-3 text-xs sm:text-sm bg-[#F5F5F7]/70 dark:bg-[#141418]">
                    <span className="font-bold text-zinc-600 dark:text-zinc-400">Condition &amp; Box</span>
                    <span className="sm:col-span-2 font-semibold text-zinc-900 dark:text-white">
                      {product.packagingStatus || getShortPackagingTag(product)}
                    </span>
                  </div>
                  {Object.entries(product.specs).map(([k, v], idx) => (
                    <div
                      key={k}
                      className={`grid grid-cols-1 sm:grid-cols-3 px-4 py-3 text-xs sm:text-sm ${
                        idx % 2 === 1 ? 'bg-[#F5F5F7]/70 dark:bg-[#141418]' : ''
                      }`}
                    >
                      <span className="font-bold text-zinc-600 dark:text-zinc-400">{k}</span>
                      <span className="sm:col-span-2 font-semibold text-zinc-900 dark:text-white">
                        {v}
                      </span>
                    </div>
                  ))}
                  {product.powerSpecs?.ports && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 px-4 py-3 text-xs sm:text-sm">
                      <span className="font-bold text-zinc-600 dark:text-zinc-400">
                        Output Ports Breakdown
                      </span>
                      <span className="sm:col-span-2 font-semibold text-zinc-900 dark:text-white">
                        {product.powerSpecs.ports.acOutlets}x Pure Sine Wave AC ·{' '}
                        {product.powerSpecs.ports.usbC}x USB-C PD · {product.powerSpecs.ports.usbA}x
                        USB-A · {product.powerSpecs.ports.dcCarPort}x 12V DC
                      </span>
                    </div>
                  )}
                  {product.powerSpecs?.surgeWatts && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 px-4 py-3 text-xs sm:text-sm bg-[#F5F5F7]/70 dark:bg-[#141418]">
                      <span className="font-bold text-zinc-600 dark:text-zinc-400">
                        Peak Surge Handling
                      </span>
                      <span className="sm:col-span-2 font-semibold text-zinc-900 dark:text-white">
                        {product.powerSpecs.surgeWatts}W Peak Surge
                      </span>
                    </div>
                  )}
                </div>
              </div>

              <div className="lg:col-span-4">
                <div className="p-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#141418] border border-zinc-200/80 dark:border-[#242429]">
                  <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white mb-3 flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                    What’s In The Box
                  </h3>
                  <ul className="space-y-2.5 text-xs text-zinc-700 dark:text-zinc-300">
                    {(product.inTheBox.length > 0
                      ? product.inTheBox
                      : [product.name, 'Official Frosh Warranty Card', 'Power / Charging Cable']
                    ).map((item, idx) => (
                      <li key={idx} className="flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-[#1447E6] dark:text-blue-400 shrink-0" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
          )}

          {/* Reviews Tab */}
          {activeTab === 'reviews' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                    Customer Feedback ({product.reviews.length} written{' '}
                    {product.reviews.length === 1 ? 'review' : 'reviews'})
                  </h3>
                  <span className="inline-flex items-center gap-1 text-xs font-extrabold text-amber-500 tabular-nums">
                    <Star className="w-4 h-4 fill-current" />
                    {product.rating.toFixed(1)} / 5.0
                  </span>
                </div>

                {product.reviews.length === 0 ? (
                  <p className="text-xs sm:text-sm text-zinc-500 p-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#141418]">
                    No written reviews yet for this model. Be the first to share your experience!
                  </p>
                ) : (
                  product.reviews.map((rev) => (
                    <article
                      key={rev.id}
                      className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#141418] border border-zinc-200/70 dark:border-[#242429] space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1 text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, idx) => (
                            <Star key={idx} className="w-3.5 h-3.5 fill-current" />
                          ))}
                        </div>
                        <span className="text-[11px] text-zinc-400 tabular-nums">{rev.date}</span>
                      </div>
                      {rev.title && (
                        <h4 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                          {rev.title}
                        </h4>
                      )}
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        {rev.comment}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                        <span className="font-bold text-zinc-800 dark:text-zinc-200">
                          {rev.author}
                        </span>
                        {rev.location && <span>· {rev.location}</span>}
                        {rev.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 text-emerald-600 dark:text-emerald-400 font-bold">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified Buyer
                          </span>
                        )}
                      </div>
                    </article>
                  ))
                )}
              </div>

              {/* Write a Review Form */}
              <form
                onSubmit={handleSubmitReview}
                className="lg:col-span-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#141418] border border-zinc-200/80 dark:border-[#242429] p-5 space-y-4 h-fit"
              >
                <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                  Write a Verified Review
                </h3>

                <div className="space-y-1.5">
                  <span className="block text-xs font-bold text-zinc-600 dark:text-zinc-300">
                    Your Rating
                  </span>
                  <div className="flex items-center gap-1.5">
                    {[1, 2, 3, 4, 5].map((starVal) => (
                      <button
                        key={starVal}
                        type="button"
                        onClick={() => setRevRating(starVal)}
                        aria-label={`Rate ${starVal} out of 5 stars`}
                        className="p-1 cursor-pointer"
                      >
                        <Star
                          className={`w-5 h-5 ${
                            starVal <= revRating
                              ? 'text-amber-400 fill-amber-400'
                              : 'text-zinc-300 dark:text-zinc-600'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div>
                    <label htmlFor="rev-name" className="block font-bold mb-1">
                      Your Name *
                    </label>
                    <input
                      id="rev-name"
                      type="text"
                      required
                      value={revName}
                      onChange={(e) => setRevName(e.target.value)}
                      placeholder="e.g. Tunde A."
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D0D10] border border-zinc-200 dark:border-[#2A2A32] focus:outline-none focus:border-[#1447E6]"
                    />
                  </div>
                  <div>
                    <label htmlFor="rev-location" className="block font-bold mb-1">
                      City / State
                    </label>
                    <input
                      id="rev-location"
                      type="text"
                      value={revLocation}
                      onChange={(e) => setRevLocation(e.target.value)}
                      placeholder="Lagos"
                      className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D0D10] border border-zinc-200 dark:border-[#2A2A32] focus:outline-none focus:border-[#1447E6]"
                    />
                  </div>
                </div>

                <div className="text-xs">
                  <label htmlFor="rev-title" className="block font-bold mb-1">
                    Review Headline
                  </label>
                  <input
                    id="rev-title"
                    type="text"
                    value={revTitle}
                    onChange={(e) => setRevTitle(e.target.value)}
                    placeholder="Great battery runtime & fast Lagos delivery"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D0D10] border border-zinc-200 dark:border-[#2A2A32] focus:outline-none focus:border-[#1447E6]"
                  />
                </div>

                <div className="text-xs">
                  <label htmlFor="rev-comment" className="block font-bold mb-1">
                    Your Experience *
                  </label>
                  <textarea
                    id="rev-comment"
                    rows={3}
                    required
                    value={revComment}
                    onChange={(e) => setRevComment(e.target.value)}
                    placeholder="Share how this device performs for your daily setup..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D0D10] border border-zinc-200 dark:border-[#2A2A32] focus:outline-none focus:border-[#1447E6]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Publish Review
                </button>
              </form>
            </div>
          )}

          {/* Q&A Tab */}
          {activeTab === 'qa' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <h3 className="text-base font-extrabold text-zinc-900 dark:text-white">
                  Questions &amp; Answers ({product.qa.length})
                </h3>
                {product.qa.length === 0 ? (
                  <p className="text-xs sm:text-sm text-zinc-500 p-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#141418]">
                    No questions yet for this product. Ask our engineers anything about specs, box contents, or warranty!
                  </p>
                ) : (
                  product.qa.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-2xl bg-[#F5F5F7] dark:bg-[#141418] border border-zinc-200/70 dark:border-[#242429] space-y-2"
                    >
                      <p className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white">
                        Q: {item.question}
                      </p>
                      <p className="text-xs sm:text-sm text-zinc-600 dark:text-zinc-300 leading-relaxed">
                        <strong className="text-[#1447E6] dark:text-blue-400">Frosh Engineer:</strong>{' '}
                        {item.answer}
                      </p>
                    </div>
                  ))
                )}
              </div>

              <form
                onSubmit={handleSubmitQuestion}
                className="lg:col-span-5 rounded-2xl bg-[#F5F5F7] dark:bg-[#141418] border border-zinc-200/80 dark:border-[#242429] p-5 space-y-4 h-fit"
              >
                <h3 className="text-sm font-extrabold text-zinc-900 dark:text-white">
                  Ask a Technical Question
                </h3>
                <div className="text-xs">
                  <label htmlFor="qa-name" className="block font-bold mb-1">
                    Your Name
                  </label>
                  <input
                    id="qa-name"
                    type="text"
                    value={qaName}
                    onChange={(e) => setQaName(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D0D10] border border-zinc-200 dark:border-[#2A2A32]"
                  />
                </div>
                <div className="text-xs">
                  <label htmlFor="qa-question" className="block font-bold mb-1">
                    Question *
                  </label>
                  <textarea
                    id="qa-question"
                    rows={3}
                    required
                    value={qaQuestion}
                    onChange={(e) => setQaQuestion(e.target.value)}
                    placeholder="Ask about battery health, box accessories, delivery, or Pay Small-Small..."
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-[#0D0D10] border border-zinc-200 dark:border-[#2A2A32]"
                  />
                </div>
                <button
                  type="submit"
                  className="w-full py-2.5 px-4 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Post Question
                </button>
              </form>
            </div>
          )}
        </div>
      </div>

      {/* Similar Products */}
      {similarProducts.length > 0 && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-bold text-[#111111] dark:text-white">
            Similar Products You Might Consider
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {similarProducts.slice(0, 3).map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      )}

      {/* Mobile Sticky Bottom Buy Bar */}
      <div
        data-testid="pdp-mobile-buy-bar"
        className="md:hidden fixed bottom-0 inset-x-0 z-50 h-16 bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-zinc-200 dark:border-[#222228] px-3.5 flex items-center gap-2.5"
      >
        <div className="min-w-0 pr-1">
          <p className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400 leading-none">
            Total
          </p>
          <p className="text-base font-extrabold text-[#111111] dark:text-white tabular-nums truncate">
            {formatNgn(effectivePrice * qty)}
          </p>
        </div>
        <button
          type="button"
          onClick={() => addToCart(product, qty, selectedVariantId)}
          className="btn-pour btn-pour-primary flex-1 h-11 rounded-xl text-sm font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
        >
          <ShoppingCart className="w-4 h-4" />
          <span>Add to Cart</span>
        </button>
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Chat on WhatsApp"
          className="btn-pour btn-pour-whatsapp w-11 h-11 rounded-xl flex items-center justify-center shrink-0"
        >
          <MessageCircle className="w-5 h-5" />
        </a>
      </div>

      {/* Lightbox Modal */}
      {lightboxOpen && (() => {
        const slides = getSlidesForProduct(product);
        const totalSlides = slides.length;
        const safeIdx = selectedImageIdx % Math.max(1, totalSlides);
        return (
          <div
            role="dialog"
            aria-modal="true"
            aria-label="Product image gallery"
            className="fixed inset-0 z-50 bg-black/90 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setLightboxOpen(false)}
          >
            <div
              className="relative max-w-3xl w-full bg-white dark:bg-[#0B0B0E] border border-zinc-200 dark:border-[#24242C] rounded-3xl p-5 sm:p-6 space-y-4"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between gap-2">
                <p className="text-sm sm:text-base font-bold text-zinc-900 dark:text-white truncate">
                  {product.name} ({safeIdx + 1}/{totalSlides})
                </p>
                <button
                  type="button"
                  onClick={() => setLightboxOpen(false)}
                  aria-label="Close image viewer"
                  className="w-9 h-9 rounded-full bg-zinc-100 dark:bg-[#1A1A20] flex items-center justify-center text-zinc-700 dark:text-zinc-200 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              <div className="relative aspect-[4/3] bg-white rounded-2xl overflow-hidden border border-zinc-200 dark:border-[#24242C]">
                <ProductGalleryStage product={product} activeIndex={safeIdx} />
                {totalSlides > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedImageIdx((i) => (i - 1 + totalSlides) % totalSlides)
                      }
                      aria-label="Previous image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-black/85 shadow flex items-center justify-center text-zinc-900 dark:text-white cursor-pointer"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedImageIdx((i) => (i + 1) % totalSlides)}
                      aria-label="Next image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-white/95 dark:bg-black/85 shadow flex items-center justify-center text-zinc-900 dark:text-white cursor-pointer"
                    >
                      <ChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
};
