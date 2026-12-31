import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Heart,
  Inbox,
  Lock,
  MapPin,
  Package,
  Search,
  ShieldCheck,
  Trash2,
  Truck,
  User,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { formatNgn } from '../utils/storeLogic';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

const TRACK_STAGES = [
  'Order Placed',
  'Quality Inspected',
  'Dispatched',
  'Out for Delivery',
  'Delivered',
] as const;

export const OrderTrackingPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const { orders, topUpInstallment } = useStore();
  const [queryId, setQueryId] = useState(searchParams.get('id') || orders[0]?.id || 'FG-2026-8841');
  const [topUpAmount, setTopUpAmount] = useState('50000');

  const matchedOrder = useMemo(
    () => orders.find((o) => o.id.toLowerCase() === queryId.trim().toLowerCase()),
    [orders, queryId]
  );

  const stageIndex = matchedOrder ? TRACK_STAGES.indexOf(matchedOrder.status) : 0;
  const pctPaid = matchedOrder
    ? Math.min(100, Math.round((matchedOrder.amountPaidNgn / matchedOrder.totalNgn) * 100))
    : 0;

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div className="rounded-3xl frosh-gradient text-white p-6 sm:p-10 space-y-4">
        <h1 className="text-2xl sm:text-3xl font-black">Real-Time Order &amp; Pay Small-Small Tracker</h1>
        <p className="text-xs sm:text-sm text-blue-100 max-w-2xl">
          Enter your Frosh Gadgets order number to check inspection, dispatch status, or top up your
          Pay Small-Small balance live.
        </p>

        <div className="flex flex-col sm:flex-row gap-3 pt-1">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={queryId}
              onChange={(e) => setQueryId(e.target.value)}
              aria-label="Order number"
              placeholder="e.g. FG-2026-8841"
              className="w-full pl-11 pr-4 py-3 rounded-full bg-white text-slate-900 text-sm font-bold focus:outline-none"
            />
          </div>
          {orders.length > 0 && (
            <button
              type="button"
              onClick={() => setQueryId(orders[0].id)}
              className="px-5 py-3 rounded-full bg-white/15 hover:bg-white/25 text-xs font-bold whitespace-nowrap cursor-pointer"
            >
              Load {orders[0].id}
            </button>
          )}
        </div>
      </div>

      {!matchedOrder ? (
        <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#222226] p-8 text-center space-y-2">
          <p className="text-base font-extrabold">No order matched “{queryId}”</p>
          <p className="text-xs text-slate-500">
            Try sample order <strong>FG-2026-8841</strong> or place a new order from the catalog.
          </p>
        </div>
      ) : (
        <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 sm:p-8 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 dark:border-[#222226] pb-4">
            <div>
              <p className="text-xs text-slate-500">Order Number</p>
              <h2 className="text-xl font-black text-[#111111] dark:text-white">{matchedOrder.id}</h2>
            </div>
            <span className="px-3.5 py-1.5 rounded-full bg-[#EBF3FF] dark:bg-blue-950 text-[#1447E6] dark:text-blue-300 text-xs font-extrabold">
              {matchedOrder.status}
            </span>
          </div>

          {/* 5-Stage Milestone Stepper */}
          <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
            {TRACK_STAGES.map((stage, idx) => {
              const reached = idx <= stageIndex;
              return (
                <div
                  key={stage}
                  className={`p-3 rounded-2xl border text-center space-y-1.5 ${
                    reached
                      ? 'border-[#1447E6] bg-[#EBF3FF]/60 dark:bg-blue-950/40'
                      : 'border-slate-200 dark:border-[#222226] opacity-60'
                  }`}
                >
                  <CheckCircle2
                    className={`w-5 h-5 mx-auto ${
                      reached ? 'text-[#1447E6] dark:text-blue-400' : 'text-slate-400'
                    }`}
                  />
                  <p className="text-[11px] font-bold">{stage}</p>
                </div>
              );
            })}
          </div>

          {/* Pay Small-Small Live Progress & Top-Up */}
          {matchedOrder.paymentMode === 'pay-small-small' && (
            <div className="rounded-2xl bg-[#EFF5FF] dark:bg-[#16161B] border border-blue-200/80 dark:border-[#2A2A32] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 text-sm font-extrabold text-[#111111] dark:text-white">
                  <Wallet className="w-4 h-4 text-[#1447E6]" />
                  Pay Small-Small Progress ({pctPaid}%)
                </span>
                <span className="text-xs font-bold text-[#1447E6] dark:text-blue-400 tabular-nums">
                  {formatNgn(matchedOrder.amountPaidNgn)} / {formatNgn(matchedOrder.totalNgn)}
                </span>
              </div>

              <div className="h-3 rounded-full bg-white dark:bg-[#0D0D10] overflow-hidden">
                <div
                  className="h-full rounded-full bg-[#1447E6] transition-all duration-300"
                  style={{ width: `${pctPaid}%` }}
                />
              </div>

              {matchedOrder.amountPaidNgn < matchedOrder.totalNgn ? (
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <input
                    type="number"
                    min={1000}
                    step={1000}
                    value={topUpAmount}
                    onChange={(e) => setTopUpAmount(e.target.value)}
                    aria-label="Top-up amount in Naira"
                    className="w-40 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#2A2A32] text-xs font-bold tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() => topUpInstallment(matchedOrder.id, Number(topUpAmount) || 0)}
                    className="px-4 py-2 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs font-bold cursor-pointer"
                  >
                    Top Up Balance Now
                  </button>
                  <span className="text-[11px] text-slate-500 tabular-nums">
                    Remaining: {formatNgn(matchedOrder.totalNgn - matchedOrder.amountPaidNgn)}
                  </span>
                </div>
              ) : (
                <p className="text-xs font-bold text-emerald-600 dark:text-emerald-400">
                  100% Paid! Your item has passed final inspection and is dispatched.
                </p>
              )}
            </div>
          )}

          {/* Items */}
          <div className="space-y-3">
            {matchedOrder.items.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center gap-3.5 p-3 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B]"
              >
                <div className="w-14 h-14 rounded-xl bg-white dark:bg-[#16161B] p-1 shrink-0">
                  <SmartImage src={item.image} alt={item.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs sm:text-sm font-extrabold truncate">{item.name}</p>
                  <p className="text-xs text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="text-sm font-black tabular-nums">
                  {formatNgn(item.unitPriceNgn * item.quantity)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export const AccountPage: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'profile';
  const {
    user,
    updateProfile,
    signOut,
    orders,
    wishlist,
    products,
    warranties,
    registerWarranty,
    addresses,
    addAddress,
    removeAddress,
    inbox,
    markInboxRead,
  } = useStore();

  const [firstName, setFirstName] = useState(user.firstName || '');
  const [lastName, setLastName] = useState(user.lastName || '');
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');

  // Warranty form
  const [serialNumber, setSerialNumber] = useState('');
  const [warProduct, setWarProduct] = useState(products[0]?.name || '');
  const [warOrder, setWarOrder] = useState(orders[0]?.id || 'FG-2026-8841');
  const [warDate, setWarDate] = useState(new Date().toISOString().slice(0, 10));

  // Address form
  const [addrLabel, setAddrLabel] = useState('Home');
  const [addrName, setAddrName] = useState('');
  const [addrPhone, setAddrPhone] = useState('');
  const [addrStreet, setAddrStreet] = useState('');
  const [addrCity, setAddrCity] = useState('Lagos');
  const [addrState, setAddrState] = useState('Lagos');

  const wishlistProducts = useMemo(
    () => products.filter((p) => wishlist.includes(p.id)),
    [products, wishlist]
  );

  const tabs = [
    { id: 'profile', label: 'My Account', icon: User },
    { id: 'inbox', label: `Inbox (${inbox.filter((m) => !m.read).length})`, icon: Inbox },
    { id: 'orders', label: `Orders (${orders.length})`, icon: Package },
    { id: 'wishlist', label: `Wishlist (${wishlist.length})`, icon: Heart },
    { id: 'warranty', label: 'Warranty Registration', icon: ShieldCheck },
    { id: 'addresses', label: 'Address Book', icon: MapPin },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
            Account Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Manage your profile, Pay Small-Small orders, wishlist, warranty serials, and addresses.
          </p>
        </div>
        {user.signedIn ? (
          <button
            type="button"
            onClick={signOut}
            className="px-4 py-2 rounded-full border border-slate-200 dark:border-[#2A2A32] text-xs font-bold text-rose-600 cursor-pointer"
          >
            Sign Out
          </button>
        ) : (
          <Link
            to="/signin"
            className="px-5 py-2.5 rounded-full bg-[#1447E6] text-white text-xs font-bold"
          >
            Sign In / Create Account
          </Link>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <nav className="lg:col-span-3 rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-3 space-y-1">
          {tabs.map((t) => {
            const Icon = t.icon;
            const active = activeTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setSearchParams({ tab: t.id })}
                className={`w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#1447E6] text-white'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-[#F8F9FA] dark:hover:bg-[#1A1A20]'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="lg:col-span-9 rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 sm:p-8">
          {/* Profile Tab */}
          {activeTab === 'profile' && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                updateProfile({ firstName, lastName, email, phone, signedIn: true });
              }}
              className="space-y-5 max-w-xl"
            >
              <h2 className="text-lg font-black">Profile &amp; Contact Details</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label htmlFor="prof-first" className="block font-bold mb-1">
                    First Name
                  </label>
                  <input
                    id="prof-first"
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="First name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  />
                </div>
                <div>
                  <label htmlFor="prof-last" className="block font-bold mb-1">
                    Last Name
                  </label>
                  <input
                    id="prof-last"
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="Last name"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  />
                </div>
                <div>
                  <label htmlFor="prof-email" className="block font-bold mb-1">
                    Email Address
                  </label>
                  <input
                    id="prof-email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@example.com"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  />
                </div>
                <div>
                  <label htmlFor="prof-phone" className="block font-bold mb-1">
                    Phone Number
                  </label>
                  <input
                    id="prof-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0704 560 3933"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="px-6 py-2.5 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs font-bold cursor-pointer"
              >
                Save Profile Changes
              </button>
            </form>
          )}

          {/* Inbox Tab */}
          {activeTab === 'inbox' && (
            <div className="space-y-4">
              <h2 className="text-lg font-black">Inbox (Order Mail)</h2>
              {inbox.map((msg) => (
                <div
                  key={msg.id}
                  onClick={() => markInboxRead(msg.id)}
                  className={`p-4 rounded-2xl border cursor-pointer space-y-1.5 ${
                    msg.read
                      ? 'bg-[#F8F9FA] dark:bg-[#16161B] border-slate-200/80 dark:border-[#222226]'
                      : 'bg-[#EBF3FF]/60 dark:bg-blue-950/40 border-[#1447E6]/40'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-extrabold text-[#1447E6] dark:text-blue-400">
                      {msg.tag}
                    </span>
                    <span className="text-slate-400 tabular-nums">{msg.date}</span>
                  </div>
                  <p className="text-sm font-extrabold">{msg.subject}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {msg.body}
                  </p>
                </div>
              ))}
            </div>
          )}

          {/* Orders Tab */}
          {activeTab === 'orders' && (
            <div className="space-y-4">
              <h2 className="text-lg font-black">Orders &amp; Pay Small-Small Plans</h2>
              {orders.map((ord) => (
                <div
                  key={ord.id}
                  className="p-4 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200/80 dark:border-[#2A2A32] flex flex-wrap items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <p className="text-sm font-black">{ord.id}</p>
                    <p className="text-xs text-slate-500">
                      {ord.items.length} item(s) · {ord.status} · Paid{' '}
                      <strong className="tabular-nums">{formatNgn(ord.amountPaidNgn)}</strong> /{' '}
                      <strong className="tabular-nums">{formatNgn(ord.totalNgn)}</strong>
                    </p>
                  </div>
                  <Link
                    to={`/track-order?id=${ord.id}`}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1447E6] text-white text-xs font-bold"
                  >
                    <Truck className="w-3.5 h-3.5" />
                    Track / Top Up
                  </Link>
                </div>
              ))}
            </div>
          )}

          {/* Wishlist Tab */}
          {activeTab === 'wishlist' && (
            <div className="space-y-4">
              <h2 className="text-lg font-black">Saved Wishlist ({wishlistProducts.length})</h2>
              {wishlistProducts.length === 0 ? (
                <p className="text-xs text-slate-500">
                  Tap the heart icon on any product to save it here.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {wishlistProducts.map((p) => (
                    <ProductCard key={p.id} product={p} />
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Warranty Registration Tab */}
          {activeTab === 'warranty' && (
            <div className="space-y-6">
              <div>
                <h2 className="text-lg font-black">Serial Number Warranty Registration</h2>
                <p className="text-xs text-slate-500 mt-1">
                  Activate official local Lagos &amp; Abuja warranty coverage (up to 60 months on
                  LiFePO4 power stations).
                </p>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!serialNumber.trim()) return;
                  registerWarranty({
                    serialNumber: serialNumber.trim(),
                    productName: warProduct,
                    orderNumber: warOrder,
                    purchaseDate: warDate,
                  });
                  setSerialNumber('');
                }}
                className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs"
              >
                <div>
                  <label htmlFor="war-sn" className="block font-bold mb-1">
                    Device Serial Number (S/N) *
                  </label>
                  <input
                    id="war-sn"
                    type="text"
                    required
                    value={serialNumber}
                    onChange={(e) => setSerialNumber(e.target.value)}
                    placeholder="e.g. FG-LFP-2026-99104"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  />
                </div>
                <div>
                  <label htmlFor="war-order" className="block font-bold mb-1">
                    Order Reference
                  </label>
                  <input
                    id="war-order"
                    type="text"
                    value={warOrder}
                    onChange={(e) => setWarOrder(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  />
                </div>
                <div>
                  <label htmlFor="war-prod" className="block font-bold mb-1">
                    Product Model
                  </label>
                  <select
                    id="war-prod"
                    value={warProduct}
                    onChange={(e) => setWarProduct(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  >
                    {products.slice(0, 30).map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor="war-date" className="block font-bold mb-1">
                    Purchase Date
                  </label>
                  <input
                    id="war-date"
                    type="date"
                    value={warDate}
                    onChange={(e) => setWarDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white font-bold cursor-pointer"
                  >
                    Register Serial Number
                  </button>
                </div>
              </form>

              {warranties.length > 0 && (
                <div className="space-y-2.5 pt-4 border-t border-slate-100 dark:border-[#222226]">
                  <h3 className="text-sm font-extrabold">Registered Devices</h3>
                  {warranties.map((w) => (
                    <div
                      key={w.id}
                      className="p-3.5 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 flex flex-wrap justify-between gap-2 text-xs"
                    >
                      <div>
                        <p className="font-extrabold">{w.productName}</p>
                        <p className="text-slate-500 font-mono">S/N: {w.serialNumber}</p>
                      </div>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">
                        Active until {w.warrantyExpiry}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Address Book Tab */}
          {activeTab === 'addresses' && (
            <div className="space-y-6">
              <h2 className="text-lg font-black">Address Book</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((a) => (
                  <div
                    key={a.id}
                    className="p-4 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32] space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-[#1447E6] dark:text-blue-400">
                        {a.label}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeAddress(a.id)}
                        aria-label={`Delete ${a.label} address`}
                        className="text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="font-bold">{a.fullName}</p>
                    <p className="text-slate-600 dark:text-slate-300">{a.address}</p>
                    <p className="text-slate-500">
                      {a.city}, {a.state} · {a.phone}
                    </p>
                  </div>
                ))}
              </div>

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!addrName.trim() || !addrStreet.trim()) return;
                  addAddress({
                    label: addrLabel,
                    fullName: addrName,
                    phone: addrPhone,
                    address: addrStreet,
                    city: addrCity,
                    state: addrState,
                  });
                  setAddrName('');
                  setAddrPhone('');
                  setAddrStreet('');
                }}
                className="pt-4 border-t border-slate-100 dark:border-[#222226] grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs"
              >
                <input
                  type="text"
                  value={addrLabel}
                  onChange={(e) => setAddrLabel(e.target.value)}
                  placeholder="Label (Home, Office)"
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
                <input
                  type="text"
                  required
                  value={addrName}
                  onChange={(e) => setAddrName(e.target.value)}
                  placeholder="Recipient Full Name *"
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
                <input
                  type="text"
                  required
                  value={addrStreet}
                  onChange={(e) => setAddrStreet(e.target.value)}
                  placeholder="Street Address *"
                  className="sm:col-span-2 px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
                <input
                  type="tel"
                  value={addrPhone}
                  onChange={(e) => setAddrPhone(e.target.value)}
                  placeholder="Phone Number"
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
                <input
                  type="text"
                  value={addrCity}
                  onChange={(e) => setAddrCity(e.target.value)}
                  placeholder="City"
                  className="px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
                <button
                  type="submit"
                  className="sm:col-span-2 w-fit px-5 py-2.5 rounded-full bg-[#1447E6] text-white font-bold cursor-pointer"
                >
                  Add New Address
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export const SignInPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { signIn } = useStore();
  const [mode, setMode] = useState<'signin' | 'signup'>(
    searchParams.get('mode') === 'signup' ? 'signup' : 'signin'
  );
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password.trim()) return;
    signIn({
      firstName: firstName.trim() || email.split('@')[0],
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
    });
    navigate('/account?tab=profile');
  };

  return (
    <div className="max-w-md mx-auto px-4 py-12">
      <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#222226] p-6 sm:p-8 space-y-6 shadow-sm">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-2xl bg-[#EBF3FF] dark:bg-blue-950 text-[#1447E6] flex items-center justify-center mx-auto">
            <Lock className="w-5 h-5" />
          </div>
          <h1 className="font-display text-2xl font-bold text-[#111111] dark:text-white">
            {mode === 'signin' ? 'Sign In to Frosh Gadgets' : 'Create Your Frosh Account'}
          </h1>
          <p className="text-xs text-slate-500">
            Track Pay Small-Small installments, register warranties, and checkout faster.
          </p>
        </div>

        <div className="grid grid-cols-2 p-1 rounded-full bg-[#F8F9FA] dark:bg-[#16161B] text-xs font-bold">
          <button
            type="button"
            onClick={() => setMode('signin')}
            className={`py-2 rounded-full cursor-pointer ${
              mode === 'signin' ? 'bg-[#1447E6] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => setMode('signup')}
            className={`py-2 rounded-full cursor-pointer ${
              mode === 'signup' ? 'bg-[#1447E6] text-white' : 'text-slate-600 dark:text-slate-300'
            }`}
          >
            Start Here
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          {mode === 'signup' && (
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="auth-fn" className="block font-bold mb-1">
                  First Name *
                </label>
                <input
                  id="auth-fn"
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
              <div>
                <label htmlFor="auth-ln" className="block font-bold mb-1">
                  Last Name *
                </label>
                <input
                  id="auth-ln"
                  type="text"
                  required
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="auth-email" className="block font-bold mb-1">
              Email Address *
            </label>
            <input
              id="auth-email"
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
            />
          </div>

          {mode === 'signup' && (
            <div>
              <label htmlFor="auth-phone" className="block font-bold mb-1">
                Phone / WhatsApp
              </label>
              <input
                id="auth-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="0704 560 3933"
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
              />
            </div>
          )}

          <div>
            <label htmlFor="auth-pass" className="block font-bold mb-1">
              Password *
            </label>
            <input
              id="auth-pass"
              type="password"
              required
              minLength={4}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-sm font-bold cursor-pointer"
          >
            {mode === 'signin' ? 'Sign In' : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
};
