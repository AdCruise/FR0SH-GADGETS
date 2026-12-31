import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BatteryCharging,
  Calculator,
  CheckCircle2,
  Clock,
  Minus,
  Plus,
  RotateCcw,
  ShoppingCart,
  Sparkles,
  Sun,
  Zap,
} from 'lucide-react';
import { POWER_APPLIANCES, POWER_PRESETS } from '../data/content';
import { useStore } from '../context/StoreContext';
import {
  calculatePowerRequirements,
  formatNgn,
  recommendPowerStations,
} from '../utils/storeLogic';
import { SmartImage } from '../components/SmartImage';

export const PowerCalculatorPage: React.FC = () => {
  const { products, addToCart } = useStore();
  // Match default live state from Frosh Gadgets (Starlink 1x + Laptop 1x + BLDC Standing Fan 1x, 24h)
  const [quantities, setQuantities] = useState<Record<string, number>>({
    'app-starlink': 1,
    'app-laptop': 1,
    'app-dc-fan': 1,
  });
  const [targetHours, setTargetHours] = useState<number>(24);

  const activeLoads = useMemo(
    () =>
      POWER_APPLIANCES.map((appliance) => ({
        appliance,
        quantity: quantities[appliance.id] || 0,
      })).filter((l) => l.quantity > 0),
    [quantities]
  );

  const calc = useMemo(
    () => calculatePowerRequirements(activeLoads, targetHours),
    [activeLoads, targetHours]
  );

  const recommendations = useMemo(
    () => recommendPowerStations(products, calc),
    [products, calc]
  );

  const toggleAppliance = (id: string) => {
    setQuantities((prev) => {
      const current = prev[id] || 0;
      if (current === 0) return { ...prev, [id]: 1 };
      const next = { ...prev };
      delete next[id];
      return next;
    });
  };

  const adjustQty = (id: string, delta: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setQuantities((prev) => {
      const nextVal = Math.max(0, (prev[id] || 0) + delta);
      if (nextVal === 0) {
        const copy = { ...prev };
        delete copy[id];
        return copy;
      }
      return { ...prev, [id]: nextVal };
    });
  };

  const applyPreset = (presetId: string) => {
    const preset = POWER_PRESETS.find((p) => p.id === presetId);
    if (!preset) return;
    const next: Record<string, number> = {};
    for (const item of preset.items) {
      next[item.applianceId] = item.quantity;
    }
    setQuantities(next);
    setTargetHours(preset.targetHours);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Blue Hero Banner with 1-Click Presets */}
      <section className="rounded-3xl frosh-gradient text-white p-6 sm:p-10 space-y-6 shadow-lg">
        <div className="space-y-2.5">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold">
            <Calculator className="w-3.5 h-3.5" />
            Smart Power Sizing
          </span>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight">
            Power &amp; Solar Calculator
          </h1>
          <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
            Pick your appliances or choose a preset below to find the right power station and solar
            panel size for your backup hours.
          </p>
        </div>

        <div className="pt-4 border-t border-white/15 space-y-3">
          <p className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-blue-100">
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            1-Click Household &amp; Office Presets:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {POWER_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => applyPreset(preset.id)}
                className="text-left p-4 rounded-2xl bg-white/10 hover:bg-white/20 border border-white/20 transition-colors cursor-pointer space-y-1"
              >
                <p className="text-xs sm:text-sm font-extrabold text-white">{preset.label}</p>
                <p className="text-[11px] text-blue-100/90 leading-relaxed">{preset.description}</p>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Main Split: Appliances Picker + Dark Power Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Appliances Selector */}
        <div className="lg:col-span-7 rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-base sm:text-lg font-black text-[#111111] dark:text-white">
              1. Click Appliances to Add to Your Load
            </h2>
            <button
              type="button"
              onClick={() => setQuantities({})}
              className="inline-flex items-center gap-1 text-xs font-bold text-rose-600 hover:underline cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Clear All
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {POWER_APPLIANCES.map((app) => {
              const count = quantities[app.id] || 0;
              const selected = count > 0;
              return (
                <div
                  key={app.id}
                  onClick={() => toggleAppliance(app.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      toggleAppliance(app.id);
                    }
                  }}
                  aria-pressed={selected}
                  className={`p-3.5 rounded-2xl border text-left transition-all cursor-pointer select-none flex flex-col justify-between gap-2 ${
                    selected
                      ? 'bg-[#EBF3FF] dark:bg-blue-950/50 border-[#1447E6] ring-1 ring-[#1447E6]/20'
                      : 'bg-white dark:bg-[#0D0D10] border-slate-200/80 dark:border-[#222226] hover:border-[#1447E6]/50'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#1447E6] dark:text-blue-400 tabular-nums">
                      {app.defaultWatts}W
                    </span>
                    {selected && (
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={(e) => adjustQty(app.id, -1, e)}
                          aria-label={`Decrease ${app.name}`}
                          className="w-5 h-5 rounded-full bg-white dark:bg-[#16161B] text-slate-700 dark:text-slate-200 flex items-center justify-center border border-slate-200 dark:border-[#2A2A32] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-1.5 py-0.5 rounded-full bg-[#1447E6] text-white text-[10px] font-extrabold tabular-nums">
                          {count}x
                        </span>
                        <button
                          type="button"
                          onClick={(e) => adjustQty(app.id, 1, e)}
                          aria-label={`Increase ${app.name}`}
                          className="w-5 h-5 rounded-full bg-white dark:bg-[#16161B] text-slate-700 dark:text-slate-200 flex items-center justify-center border border-slate-200 dark:border-[#2A2A32] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    )}
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#111111] dark:text-white leading-snug line-clamp-2">
                      {app.name}
                    </p>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                      {app.category}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right Dark Power Summary Panel */}
        <aside className="lg:col-span-5 rounded-3xl bg-[#071124] text-white p-6 space-y-5 border border-slate-800 lg:sticky lg:top-20 shadow-xl">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-blue-400">
              Power Summary
            </span>
            <span className="px-3 py-1 rounded-full bg-[#1447E6] text-[11px] font-bold">
              Real-World Estimate
            </span>
          </div>

          {/* Target Backup Duration */}
          <div className="space-y-2">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-300">
              <Clock className="w-3.5 h-3.5 text-blue-400" />
              Target Backup Duration:
            </p>
            <div className="flex flex-wrap gap-2">
              {[
                { hrs: 24, label: '1 Day (24h)' },
                { hrs: 12, label: '12 hrs' },
                { hrs: 6, label: '6 hrs' },
                { hrs: 3, label: '3 hrs' },
              ].map((opt) => (
                <button
                  key={opt.hrs}
                  type="button"
                  onClick={() => setTargetHours(opt.hrs)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                    targetHours === opt.hrs
                      ? 'bg-white text-[#111111]'
                      : 'bg-slate-800/90 text-slate-300 hover:bg-slate-700'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Load & Energy Metrics */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-1">
              <p className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                Continuous Load
              </p>
              <p data-testid="calc-continuous-watts" className="text-2xl font-black tabular-nums">
                {calc.continuousWatts} W
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Peak Surge: {calc.peakSurgeWatts} W
              </p>
            </div>

            <div className="rounded-2xl bg-slate-900/90 border border-slate-800 p-4 space-y-1">
              <p className="inline-flex items-center gap-1 text-[11px] text-slate-400">
                <BatteryCharging className="w-3.5 h-3.5 text-emerald-400" />
                {targetHours}h Target Energy
              </p>
              <p
                data-testid="calc-target-wh"
                className="text-2xl font-black text-emerald-400 tabular-nums"
              >
                {calc.targetEnergyWh.toLocaleString()} Wh
              </p>
              <p className="text-[11px] text-slate-400 tabular-nums">
                Rec. Battery: {calc.recommendedBatteryWh.toLocaleString()} Wh+
              </p>
            </div>
          </div>

          {/* Solar Panel Box */}
          <div className="rounded-2xl bg-[#0D2149] border border-blue-800/60 p-4 space-y-1.5">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-amber-300">
                <Sun className="w-4 h-4" />
                Solar Panel Needed
              </span>
              <span className="text-lg font-black text-emerald-400 tabular-nums">
                {calc.solarWattsNeeded} W
              </span>
            </div>
            <p className="text-[11px] text-blue-100/90 leading-relaxed tabular-nums">
              {calc.solarWattsNeeded > 0
                ? `Max ${calc.panels200W} × 200W panels (or ${calc.panels400W} × 400W) to recharge ${calc.recommendedBatteryWh.toLocaleString()}Wh for ${targetHours}h (~5 peak sun hrs).`
                : 'Select at least one appliance on the left to calculate solar panel sizing.'}
            </p>
          </div>

          {/* Active Load List */}
          {activeLoads.length > 0 && (
            <div className="pt-2 border-t border-slate-800 space-y-2">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                Selected Appliances ({activeLoads.reduce((s, i) => s + i.quantity, 0)})
              </p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                {activeLoads.map(({ appliance, quantity }) => (
                  <div
                    key={appliance.id}
                    className="flex items-center justify-between text-xs text-slate-300"
                  >
                    <span className="truncate">
                      {quantity}× {appliance.name}
                    </span>
                    <span className="font-bold text-white tabular-nums shrink-0 ml-2">
                      {appliance.defaultWatts * quantity}W
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </aside>
      </div>

      {/* Recommended Power Stations */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-xl sm:text-2xl font-black text-[#111111] dark:text-white">
              2. Recommended Power Stations for Your Load
            </h2>
            <p className="text-xs sm:text-sm text-slate-500">
              Ranked by real-world continuous wattage compatibility and LiFePO4 runtime.
            </p>
          </div>
          <Link
            to="/category/power-solar"
            className="text-xs font-bold text-[#1447E6] dark:text-blue-400 hover:underline"
          >
            Browse all Power &amp; Solar →
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {recommendations.map(({ product, estimatedHours, meetsLoad }) => (
            <div
              key={product.id}
              className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-5 flex flex-col gap-4 frosh-card-hover"
            >
              <div className="flex items-start gap-3.5">
                <Link
                  to={`/product/${product.slug}`}
                  className="w-20 h-20 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] p-2 shrink-0 overflow-hidden"
                >
                  <SmartImage src={product.images[0]} alt={product.name} />
                </Link>
                <div className="min-w-0 flex-1 space-y-1">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                      meetsLoad
                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300'
                    }`}
                  >
                    <CheckCircle2 className="w-3 h-3" />
                    {meetsLoad ? 'Handles Full Load' : 'Light Load Only'}
                  </span>
                  <Link
                    to={`/product/${product.slug}`}
                    className="block text-sm font-extrabold text-[#111111] dark:text-white hover:text-[#1447E6] line-clamp-2"
                  >
                    {product.name}
                  </Link>
                  <p className="text-[11px] text-slate-500 tabular-nums">
                    {product.capacityWh}Wh · {product.powerWatts}W Output ·{' '}
                    {product.batteryChemistry || 'LiFePO4'}
                  </p>
                </div>
              </div>

              <div className="rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] px-3.5 py-2.5 flex items-center justify-between text-xs">
                <span className="text-slate-500 dark:text-slate-400">Est. Runtime on Load</span>
                <span className="font-black text-[#1447E6] dark:text-blue-400 tabular-nums">
                  {calc.continuousWatts > 0 ? `~${estimatedHours} hrs` : '—'}
                </span>
              </div>

              <div className="mt-auto flex items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-[#222226]">
                <span className="text-base font-black text-[#111111] dark:text-white tabular-nums">
                  {formatNgn(product.priceNgn)}
                </span>
                <button
                  type="button"
                  onClick={() => addToCart(product, 1)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <ShoppingCart className="w-3.5 h-3.5" />
                  Add to Cart
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
