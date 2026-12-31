import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Check,
  Plus,
  Scale,
  Search,
  ShoppingCart,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { COMPARE_PRESETS } from '../data/content';
import { formatNgn, getCompareGroup, getConditionLabel } from '../utils/storeLogic';
import { SmartImage } from '../components/SmartImage';

export const ComparePage: React.FC = () => {
  const { products, compareIds, toggleCompare, setCompareIdsDirect, clearCompare, addToCart } =
    useStore();
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');
  const [differencesOnly, setDifferencesOnly] = useState(false);

  const selectedProducts = useMemo(
    () =>
      compareIds
        .map((id) => products.find((p) => p.id === id))
        .filter((p): p is NonNullable<typeof p> => Boolean(p)),
    [compareIds, products]
  );

  const lockedGroup = selectedProducts[0] ? getCompareGroup(selectedProducts[0]) : null;

  const pickerCandidates = useMemo(() => {
    const q = pickerQuery.trim().toLowerCase();
    return products
      .filter((p) => {
        if (lockedGroup && getCompareGroup(p) !== lockedGroup) return false;
        if (!q) return true;
        return (
          p.name.toLowerCase().includes(q) ||
          p.brand.toLowerCase().includes(q) ||
          p.subcategorySlug.toLowerCase().includes(q)
        );
      })
      .slice(0, 40);
  }, [products, lockedGroup, pickerQuery]);

  const specRows = useMemo(() => {
    if (selectedProducts.length === 0) return [];
    const baseRows: { label: string; values: string[] }[] = [
      { label: 'Brand', values: selectedProducts.map((p) => p.brand) },
      { label: 'Price', values: selectedProducts.map((p) => formatNgn(p.priceNgn)) },
      { label: 'Condition', values: selectedProducts.map((p) => getConditionLabel(p.condition)) },
      {
        label: 'Rating',
        values: selectedProducts.map((p) => `${p.rating.toFixed(1)} ★ (${p.reviewCount} reviews)`),
      },
      {
        label: 'Warranty',
        values: selectedProducts.map((p) => `${p.warrantyMonths} Months`),
      },
      {
        label: 'Battery Capacity',
        values: selectedProducts.map((p) => (p.capacityWh ? `${p.capacityWh} Wh` : '—')),
      },
      {
        label: 'Power Rating',
        values: selectedProducts.map((p) => (p.powerWatts ? `${p.powerWatts} W` : '—')),
      },
      {
        label: 'Battery Chemistry',
        values: selectedProducts.map((p) => p.batteryChemistry || '—'),
      },
    ];

    const baseLabelsLower = new Set(baseRows.map((r) => r.label.toLowerCase()));
    const dynamicKeys = new Set<string>();
    for (const p of selectedProducts) {
      for (const k of Object.keys(p.specs)) {
        if (!baseLabelsLower.has(k.toLowerCase())) {
          dynamicKeys.add(k);
        }
      }
    }

    const dynamicRows = Array.from(dynamicKeys).map((key) => ({
      label: key,
      values: selectedProducts.map((p) => p.specs[key] || '—'),
    }));

    const all = [...baseRows, ...dynamicRows].filter((row) =>
      row.values.some((v) => v !== '—')
    );

    if (!differencesOnly || selectedProducts.length < 2) return all;
    return all.filter((row) => new Set(row.values).size > 1);
  }, [selectedProducts, differencesOnly]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200/80 dark:border-[#222226] pb-5">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
              Compare Products
            </h1>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 text-xs font-extrabold tabular-nums">
              <Scale className="w-3.5 h-3.5" />
              {selectedProducts.length}/4
            </span>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1">
            Compare 2 to 4 same-category devices side by side.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedProducts.length < 4 && (
            <button
              type="button"
              onClick={() => setPickerOpen(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1447E6] hover:bg-[#185ADB] text-white text-xs font-bold transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{selectedProducts.length === 0 ? 'Pick Products' : 'Add Product'}</span>
            </button>
          )}

          {selectedProducts.length >= 2 && (
            <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32] text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={differencesOnly}
                onChange={(e) => setDifferencesOnly(e.target.checked)}
                className="accent-[#1447E6] rounded"
              />
              <span>Differences Only</span>
            </label>
          )}

          {selectedProducts.length > 0 && (
            <button
              type="button"
              onClick={clearCompare}
              className="px-3.5 py-2 rounded-full bg-[#EFEFEF] dark:bg-[#16161B] hover:bg-rose-600 hover:text-white text-xs font-semibold transition-colors cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {/* Empty State with Popular Presets */}
      {selectedProducts.length === 0 ? (
        <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 sm:p-12 text-center space-y-6 shadow-[0_12px_40px_rgba(0,74,173,0.06)]">
          <div className="w-14 h-14 rounded-2xl bg-[#EBF3FF] dark:bg-[#16161B] text-[#1447E6] dark:text-blue-400 flex items-center justify-center mx-auto">
            <Scale className="w-7 h-7" />
          </div>

          <div className="space-y-2 max-w-md mx-auto">
            <h2 className="font-display text-xl sm:text-2xl font-bold text-[#0A192F] dark:text-white">
              Nothing Selected Yet
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed">
              Pick 2 to 4 products from the same category (Phones, Laptops, Power Stations, Tablets,
              or Appliances) to compare specs side by side.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setPickerOpen(true)}
            className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1447E6] hover:bg-[#185ADB] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Pick Products to Compare</span>
          </button>

          <div className="pt-6 border-t border-slate-100 dark:border-[#222226] space-y-3">
            <p className="text-xs font-bold text-slate-500 inline-flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#1447E6]" />
              Or try a popular comparison:
            </p>
            <div className="flex items-center justify-center gap-2 flex-wrap">
              {COMPARE_PRESETS.map((preset) => (
                <button
                  key={preset.label}
                  type="button"
                  onClick={() => setCompareIdsDirect(preset.ids)}
                  className="px-3.5 py-1.5 rounded-full bg-[#F8F9FA] dark:bg-[#16161B] hover:bg-[#1447E6] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      ) : (
        /* Side-by-Side Comparison Matrix */
        <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] overflow-x-auto">
          <table className="w-full min-w-[680px] text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-200 dark:border-[#222226]">
                <th className="p-5 w-48 align-bottom text-xs font-extrabold uppercase tracking-wider text-slate-500">
                  Specification
                </th>
                {selectedProducts.map((p) => (
                  <th key={p.id} className="p-5 align-top border-l border-slate-100 dark:border-[#222226]">
                    <div className="space-y-3">
                      <div className="flex justify-end">
                        <button
                          type="button"
                          onClick={() => toggleCompare(p)}
                          aria-label={`Remove ${p.name} from comparison`}
                          className="w-7 h-7 rounded-full bg-slate-100 dark:bg-[#16161B] hover:bg-rose-100 hover:text-rose-600 flex items-center justify-center cursor-pointer"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <Link
                        to={`/product/${p.slug}`}
                        className="block h-32 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] p-3"
                      >
                        <SmartImage src={p.images[0]} alt={p.name} />
                      </Link>
                      <Link
                        to={`/product/${p.slug}`}
                        className="block text-sm font-extrabold text-[#111111] dark:text-white hover:text-[#1447E6] line-clamp-2"
                      >
                        {p.name}
                      </Link>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-base font-black text-[#1447E6] dark:text-blue-400 tabular-nums">
                          {formatNgn(p.priceNgn)}
                        </span>
                        <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-500 tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-current" />
                          {p.rating.toFixed(1)}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => addToCart(p, 1)}
                        className="w-full py-2 px-3 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingCart className="w-3.5 h-3.5" />
                        Add to Cart
                      </button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-[#222226] text-xs sm:text-sm">
              {specRows.map((row, idx) => (
                <tr
                  key={row.label}
                  className={idx % 2 === 0 ? 'bg-[#F8F9FA]/60 dark:bg-[#16161B]' : ''}
                >
                  <td className="p-4 font-bold text-slate-600 dark:text-slate-400">{row.label}</td>
                  {row.values.map((val, cIdx) => (
                    <td
                      key={cIdx}
                      className="p-4 font-semibold text-slate-900 dark:text-white border-l border-slate-100 dark:border-[#222226]"
                    >
                      {val}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Product Picker Modal */}
      {pickerOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Pick products to compare"
          className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPickerOpen(false)}
        >
          <div
            className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#222226] shadow-2xl overflow-hidden max-h-[82vh] flex flex-col"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-5 border-b border-slate-100 dark:border-[#222226] flex items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-black text-slate-900 dark:text-white">
                  Pick Products to Compare ({selectedProducts.length}/4)
                </h2>
                {lockedGroup && (
                  <p className="text-xs text-slate-500">
                    Showing compatible devices in <strong>{lockedGroup}</strong>
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => setPickerOpen(false)}
                aria-label="Close product picker"
                className="w-8 h-8 rounded-full bg-slate-100 dark:bg-[#16161B] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 border-b border-slate-100 dark:border-[#222226]">
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={pickerQuery}
                  onChange={(e) => setPickerQuery(e.target.value)}
                  placeholder="Search models, brands..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32] text-xs sm:text-sm focus:outline-none focus:border-[#1447E6]"
                />
              </div>
            </div>

            <div className="overflow-y-auto p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
              {pickerCandidates.map((p) => {
                const active = compareIds.includes(p.id);
                return (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => toggleCompare(p)}
                    className={`flex items-center gap-3 p-3 rounded-2xl border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#1447E6] bg-[#EBF3FF] dark:bg-blue-950/50'
                        : 'border-slate-200 dark:border-[#222226] hover:border-[#1447E6]'
                    }`}
                  >
                    <div className="w-12 h-12 rounded-xl bg-white dark:bg-[#16161B] p-1 shrink-0">
                      <SmartImage src={p.images[0]} alt={p.name} />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {p.name}
                      </p>
                      <p className="text-xs font-bold text-[#1447E6] dark:text-blue-400 tabular-nums">
                        {formatNgn(p.priceNgn)}
                      </p>
                    </div>
                    {active && <Check className="w-4 h-4 text-[#1447E6] shrink-0" />}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
