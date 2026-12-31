import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Clock, Search, Sparkles, X, Zap } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { POPULAR_SEARCHES } from '../data/content';
import { formatNgn, getShortPackagingTag, searchCatalog } from '../utils/storeLogic';
import { SmartImage } from './SmartImage';

export const SearchModal: React.FC = () => {
  const {
    products,
    searchOpen,
    searchInitialQuery,
    setSearchOpen,
    recentSearches,
    addRecentSearch,
    clearRecentSearches,
  } = useStore();
  const [query, setQuery] = useState('');
  const inputRef = useRef<HTMLInputElement>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (searchOpen) {
      if (searchInitialQuery) {
        setQuery(searchInitialQuery);
      }
      const t = window.setTimeout(() => inputRef.current?.focus(), 40);
      return () => window.clearTimeout(t);
    }
  }, [searchOpen, searchInitialQuery]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && searchOpen) {
        setSearchOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, setSearchOpen]);

  const results = useMemo(() => searchCatalog(products, query), [products, query]);

  if (!searchOpen) return null;

  const handleSelectProduct = (slug: string, name: string) => {
    if (query.trim()) addRecentSearch(query.trim());
    else addRecentSearch(name.split(' ').slice(0, 3).join(' '));
    setSearchOpen(false);
    navigate(`/product/${slug}`);
  };

  const handleViewAllResults = (e: React.FormEvent) => {
    e.preventDefault();
    if (!query.trim()) return;
    addRecentSearch(query.trim());
    setSearchOpen(false);
    navigate(`/category/all?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Search Frosh Gadgets catalog"
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/70 backdrop-blur-sm pt-10 sm:pt-16 px-3 sm:px-4"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl rounded-3xl bg-white dark:bg-[#0D0D10] border border-zinc-200 dark:border-[#242429] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search Bar */}
        <form
          onSubmit={handleViewAllResults}
          className="flex items-center gap-3 px-4 sm:px-5 py-3.5 sm:py-4 border-b border-zinc-100 dark:border-[#222226]"
        >
          <Search className="w-5 h-5 text-[#1447E6] dark:text-blue-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search iPhones, UK Used, Open Box, MacBooks, EcoFlow, inverters..."
            aria-label="Search catalog input"
            data-testid="search-modal-input"
            className="w-full bg-transparent text-sm sm:text-base text-zinc-900 dark:text-white placeholder:text-zinc-400 dark:placeholder:text-zinc-500 focus:outline-none"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search query"
              className="text-xs font-semibold text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer shrink-0"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            aria-label="Close search"
            className="w-8 h-8 rounded-full bg-zinc-100 dark:bg-[#1A1A20] flex items-center justify-center text-zinc-600 dark:text-zinc-300 hover:bg-zinc-200 dark:hover:bg-[#24242B] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </form>

        <div className="max-h-[72vh] overflow-y-auto p-4 sm:p-5 space-y-5">
          {/* Recent & Popular */}
          {!query.trim() && (
            <div className="space-y-3">
              {recentSearches.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500">
                      <Clock className="w-3.5 h-3.5" />
                      Recent:
                    </span>
                    {recentSearches.map((term) => (
                      <button
                        key={term}
                        type="button"
                        onClick={() => setQuery(term)}
                        className="px-3 py-1 rounded-full bg-[#F5F5F7] dark:bg-[#16161B] border border-zinc-200 dark:border-[#26262C] text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:border-[#1447E6] hover:text-[#1447E6] dark:hover:text-white transition-colors cursor-pointer"
                      >
                        {term}
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    onClick={clearRecentSearches}
                    className="text-xs font-semibold text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
              )}

              <div className="flex flex-wrap items-center gap-1.5">
                <span className="inline-flex items-center gap-1 text-xs font-semibold text-zinc-500">
                  <Sparkles className="w-3.5 h-3.5 text-[#1447E6] dark:text-blue-400" />
                  Popular:
                </span>
                {[...POPULAR_SEARCHES, 'Open Box', 'UK Used'].map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => setQuery(term)}
                    className="px-3 py-1 rounded-full bg-white dark:bg-[#16161B] border border-zinc-200 dark:border-[#26262C] text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:border-[#1447E6] hover:text-[#1447E6] dark:hover:text-white transition-colors cursor-pointer"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results List */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400">
                {query.trim()
                  ? `${results.length} matching result${results.length === 1 ? '' : 's'} for "${query.trim()}"`
                  : 'Featured Power & Tech Picks'}
              </p>
              {query.trim() && results.length > 0 && (
                <button
                  type="button"
                  onClick={handleViewAllResults}
                  className="text-xs font-bold text-[#1447E6] dark:text-blue-400 hover:underline cursor-pointer"
                >
                  View all in catalog →
                </button>
              )}
            </div>

            {results.length === 0 ? (
              <div className="py-10 text-center space-y-2">
                <p className="text-sm font-bold text-zinc-900 dark:text-white">
                  No products found for “{query.trim()}”
                </p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">
                  Try searching by brand (Apple, Samsung, EcoFlow, Oraimo, Hisense) or condition (Brand New, Open Box, UK Used).
                </p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 dark:divide-[#1E1E24]">
                {results.slice(0, 8).map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => handleSelectProduct(p.slug, p.name)}
                    className="w-full flex items-center gap-3.5 py-3 px-2 rounded-xl hover:bg-zinc-50 dark:hover:bg-[#16161B] transition-colors text-left cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-xl bg-[#F5F5F7] dark:bg-[#1A1A20] border border-zinc-200/70 dark:border-[#26262C] p-1 shrink-0 overflow-hidden">
                      <SmartImage src={p.images[0]} alt={p.name} className="w-full h-full object-contain" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[11px] font-bold text-zinc-500 dark:text-zinc-400 truncate">
                        <span className="uppercase text-[#1447E6] dark:text-blue-400">{p.brand}</span>
                        {' · '}
                        <span>{getShortPackagingTag(p)}</span>
                        {p.capacityWh ? ` · ${p.capacityWh}Wh` : ''}
                        {p.powerWatts ? (
                          <span className="inline-flex items-center gap-0.5 ml-1">
                            · <Zap className="w-3 h-3 inline text-amber-500" />
                            {p.powerWatts}W
                          </span>
                        ) : null}
                      </p>
                      <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                        {p.name}
                      </p>
                      <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                        {p.shortDescription}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-extrabold text-zinc-900 dark:text-white tabular-nums">
                        {formatNgn(p.priceNgn)}
                      </p>
                      <p
                        className={`text-[11px] font-bold ${
                          p.stock > 0 ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-500'
                        }`}
                      >
                        {p.stock > 0 ? 'In Stock' : 'Out of Stock'}
                      </p>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
