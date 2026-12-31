import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  BookOpen,
  Calculator,
  ChevronDown,
  Heart,
  HelpCircle,
  Home,
  Inbox,
  LogOut,
  MapPin,
  Moon,
  Package,
  Scale,
  Search,
  ShieldCheck,
  ShoppingBag,
  ShoppingCart,
  Sun,
  Truck,
  User,
} from 'lucide-react';
import { FroshLogo } from './FroshLogo';
import { useStore } from '../context/StoreContext';

export const Header: React.FC = () => {
  const location = useLocation();
  const {
    darkMode,
    toggleDarkMode,
    setSearchOpen,
    cartCount,
    orders,
    wishlist,
    compareIds,
    inbox,
    user,
    signOut,
  } = useStore();

  const [openMenu, setOpenMenu] = useState<'account' | 'help' | null>(null);
  const headerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setOpenMenu(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpenMenu(null);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const isActive = (prefix: string) =>
    prefix === '/' ? location.pathname === '/' : location.pathname.startsWith(prefix);

  const unreadInbox = inbox.filter((m) => !m.read).length;

  return (
    <>
      <header
        ref={headerRef}
        className="sticky top-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md border-b border-zinc-200/90 dark:border-[#222228]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-14 sm:h-[72px] flex items-center justify-between gap-3">
          {/* Left: Brand */}
          <Link
            to="/"
            aria-label="Frosh Gadgets, home"
            className="shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1447E6] rounded-lg"
          >
            <FroshLogo />
          </Link>

          {/* Center: Clean, Uncrowded Main Navigation (Desktop) */}
          <nav
            aria-label="Main Navigation"
            className="hidden lg:flex items-center gap-1.5 text-sm font-semibold text-zinc-700 dark:text-zinc-200"
          >
            <Link
              to="/category/all"
              className={`px-4 py-2.5 rounded-full whitespace-nowrap shrink-0 transition-colors ${
                isActive('/category')
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-black'
                  : 'hover:bg-zinc-100 dark:hover:bg-[#16161C] hover:text-black dark:hover:text-white'
              }`}
            >
              Shop All
            </Link>
            <Link
              to="/power-calculator"
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full whitespace-nowrap shrink-0 transition-colors ${
                isActive('/power-calculator')
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-black'
                  : 'hover:bg-zinc-100 dark:hover:bg-[#16161C] hover:text-black dark:hover:text-white'
              }`}
            >
              <Calculator className="w-4 h-4" />
              <span>Power Calculator</span>
            </Link>
            <Link
              to="/compare"
              className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full whitespace-nowrap shrink-0 transition-colors ${
                isActive('/compare')
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-black'
                  : 'hover:bg-zinc-100 dark:hover:bg-[#16161C] hover:text-black dark:hover:text-white'
              }`}
            >
              <Scale className="w-4 h-4" />
              <span>Compare</span>
              {compareIds.length > 0 && (
                <span className="ml-0.5 text-xs font-bold px-1.5 py-0.5 rounded-full bg-[#1447E6] text-white tabular-nums">
                  {compareIds.length}
                </span>
              )}
            </Link>
            <Link
              to="/blog"
              className={`px-4 py-2.5 rounded-full whitespace-nowrap shrink-0 transition-colors ${
                isActive('/blog')
                  ? 'bg-[#111111] text-white dark:bg-white dark:text-black'
                  : 'hover:bg-zinc-100 dark:hover:bg-[#16161C] hover:text-black dark:hover:text-white'
              }`}
            >
              Guides
            </Link>
          </nav>

          {/* Right: Spacious, Clearly Labeled Controls */}
          <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              aria-label="Search products"
              data-testid="header-search-button"
              className="h-10 sm:h-11 px-3 sm:px-4 rounded-full bg-[#F4F4F6] dark:bg-[#141418] border border-zinc-200 dark:border-[#26262E] text-zinc-800 dark:text-zinc-100 hover:border-[#1447E6] dark:hover:border-white inline-flex items-center gap-2 text-sm font-semibold transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
              <span className="hidden sm:inline">Search</span>
            </button>

            {/* Dark / Light Theme Toggle */}
            <button
              type="button"
              onClick={toggleDarkMode}
              aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
              data-testid="theme-toggle"
              title={darkMode ? 'Switch to Light Mode' : 'Switch to Pitch-Black Dark Mode'}
              className="w-10 h-10 sm:w-11 sm:h-11 rounded-full border border-zinc-200 dark:border-[#26262E] flex items-center justify-center text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#16161C] transition-colors cursor-pointer"
            >
              {darkMode ? <Sun className="w-[18px] h-[18px]" /> : <Moon className="w-[18px] h-[18px]" />}
            </button>

            {/* Account Dropdown */}
            <div className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={openMenu === 'account'}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === 'account' ? null : 'account'))}
                className={`h-11 inline-flex items-center gap-1.5 px-3.5 rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  openMenu === 'account'
                    ? 'bg-zinc-100 dark:bg-[#16161C] text-black dark:text-white'
                    : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#16161C]'
                }`}
              >
                <User className="w-4 h-4" />
                <span>{user.signedIn && user.firstName ? user.firstName : 'Account'}</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openMenu === 'account' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openMenu === 'account' && (
                <div
                  role="menu"
                  aria-label="Account menu"
                  className="absolute right-0 mt-2 w-72 rounded-2xl bg-white dark:bg-[#0B0B0E] border border-zinc-200 dark:border-[#26262E] shadow-2xl py-2 z-50"
                >
                  <div className="px-4 py-3 border-b border-zinc-100 dark:border-[#222228]">
                    {user.signedIn ? (
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-zinc-900 dark:text-white truncate">
                            {user.firstName} {user.lastName}
                          </p>
                          <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">{user.email}</p>
                        </div>
                        <button
                          type="button"
                          onClick={signOut}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600 dark:text-rose-400 hover:underline cursor-pointer shrink-0"
                        >
                          <LogOut className="w-3.5 h-3.5" />
                          Sign Out
                        </button>
                      </div>
                    ) : (
                      <div className="space-y-2.5 text-center">
                        <Link
                          to="/signin"
                          className="btn-pour btn-pour-cobalt block w-full py-2.5 px-4 rounded-xl text-sm font-bold"
                        >
                          <span>Sign In</span>
                        </Link>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">
                          New customer?{' '}
                          <Link
                            to="/signin?mode=signup"
                            className="font-bold text-[#1447E6] dark:text-blue-400 hover:underline"
                          >
                            Create an account
                          </Link>
                        </p>
                      </div>
                    )}
                  </div>

                  <div className="py-1.5 text-sm">
                    <Link
                      to="/account?tab=profile"
                      className="flex items-start gap-3 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-[#141418] transition-colors"
                    >
                      <User className="w-4 h-4 text-[#1447E6] dark:text-blue-400 mt-0.5 shrink-0" />
                      <div>
                        <p className="text-sm font-bold text-zinc-900 dark:text-white">My Account</p>
                        <p className="text-xs text-zinc-500 dark:text-zinc-400">Profile &amp; Settings</p>
                      </div>
                    </Link>

                    <Link
                      to="/account?tab=inbox"
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-[#141418] transition-colors"
                    >
                      <span className="flex items-center gap-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        <Inbox className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        Order Inbox
                      </span>
                      {unreadInbox > 0 && (
                        <span className="text-xs font-bold text-[#1447E6] dark:text-blue-400 tabular-nums">
                          {unreadInbox}
                        </span>
                      )}
                    </Link>

                    <Link
                      to="/account?tab=orders"
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-[#141418] transition-colors"
                    >
                      <span className="flex items-center gap-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        <Package className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        My Orders
                      </span>
                      <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {orders.length}
                      </span>
                    </Link>

                    <Link
                      to="/account?tab=wishlist"
                      className="flex items-center justify-between px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-[#141418] transition-colors"
                    >
                      <span className="flex items-center gap-3 text-sm font-semibold text-zinc-700 dark:text-zinc-200">
                        <Heart className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                        Saved Items
                      </span>
                      <span className="text-xs font-bold text-zinc-500 dark:text-zinc-400 tabular-nums">
                        {wishlist.length}
                      </span>
                    </Link>

                    <Link
                      to="/account?tab=warranty"
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-[#141418] text-sm font-semibold text-zinc-700 dark:text-zinc-200 transition-colors"
                    >
                      <ShieldCheck className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                      Warranty Check
                    </Link>

                    <Link
                      to="/account?tab=addresses"
                      className="flex items-center gap-3 px-4 py-2.5 hover:bg-zinc-50 dark:hover:bg-[#141418] text-sm font-semibold text-zinc-700 dark:text-zinc-200 transition-colors"
                    >
                      <MapPin className="w-4 h-4 text-zinc-500 dark:text-zinc-400" />
                      Delivery Addresses
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Help Dropdown */}
            <div className="relative hidden md:block">
              <button
                type="button"
                aria-expanded={openMenu === 'help'}
                aria-haspopup="menu"
                onClick={() => setOpenMenu((m) => (m === 'help' ? null : 'help'))}
                className={`h-11 inline-flex items-center gap-1.5 px-3.5 rounded-full text-sm font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  openMenu === 'help'
                    ? 'bg-zinc-100 dark:bg-[#16161C] text-black dark:text-white'
                    : 'text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-[#16161C]'
                }`}
              >
                <HelpCircle className="w-4 h-4" />
                <span>Help</span>
                <ChevronDown
                  className={`w-3.5 h-3.5 transition-transform duration-150 ${
                    openMenu === 'help' ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {openMenu === 'help' && (
                <div
                  role="menu"
                  aria-label="Help menu"
                  className="absolute right-0 mt-2 w-64 rounded-2xl bg-white dark:bg-[#0B0B0E] border border-zinc-200 dark:border-[#26262E] shadow-2xl py-2 z-50 text-sm font-semibold"
                >
                  <Link
                    to="/info/faq"
                    className="flex items-center gap-3 px-4 py-2.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#141418]"
                  >
                    <HelpCircle className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                    Help Center &amp; FAQ
                  </Link>
                  <Link
                    to="/track-order"
                    className="flex items-center gap-3 px-4 py-2.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#141418]"
                  >
                    <Truck className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                    Track Your Order
                  </Link>
                  <Link
                    to="/info/shipping-returns"
                    className="flex items-center gap-3 px-4 py-2.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#141418]"
                  >
                    <Package className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                    Shipping &amp; Returns
                  </Link>
                  <Link
                    to="/info/warranty-policy"
                    className="flex items-center gap-3 px-4 py-2.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#141418]"
                  >
                    <ShieldCheck className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                    5-Year Warranty Policy
                  </Link>
                  <Link
                    to="/info/contact"
                    className="flex items-center gap-3 px-4 py-2.5 text-zinc-700 dark:text-zinc-200 hover:bg-zinc-50 dark:hover:bg-[#141418]"
                  >
                    <BookOpen className="w-4 h-4 text-[#1447E6] dark:text-blue-400" />
                    Contact Support
                  </Link>
                </div>
              )}
            </div>

            {/* Cart Link with Liquid Color-Pour Hover */}
            <Link
              to="/cart"
              aria-label="Shopping cart"
              className="btn-pour btn-pour-primary h-10 sm:h-11 px-4 rounded-full text-sm font-bold inline-flex items-center gap-2 whitespace-nowrap"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Cart</span>
              {cartCount > 0 && (
                <span
                  data-testid="cart-badge"
                  className="inline-flex items-center justify-center min-w-[20px] h-[20px] px-1.5 rounded-full bg-[#1447E6] text-white text-xs font-extrabold tabular-nums"
                >
                  {cartCount}
                </span>
              )}
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile Bottom Nav (Clean, Large Readable Tap Targets) */}
      <nav
        aria-label="Mobile Navigation"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white/95 dark:bg-black/95 backdrop-blur-md border-t border-zinc-200 dark:border-[#222228] px-2 py-1 flex items-center justify-around"
      >
        {[
          { to: '/', label: 'Home', icon: Home, match: '/' },
          { to: '/category/all', label: 'Shop', icon: ShoppingBag, match: '/category' },
          { to: '/compare', label: 'Compare', icon: Scale, match: '/compare' },
          { to: '/power-calculator', label: 'Power', icon: Calculator, match: '/power-calculator' },
          { to: '/account', label: 'Account', icon: User, match: '/account' },
        ].map((item) => {
          const Icon = item.icon;
          const active = isActive(item.match);
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center justify-center gap-0.5 px-2.5 py-1 rounded-xl text-[11px] font-bold min-w-[54px] transition-colors ${
                active
                  ? 'text-[#1447E6] dark:text-white'
                  : 'text-zinc-500 dark:text-zinc-500'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
};
