import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  CreditCard,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Trash2,
  Truck,
  Wallet,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { calculatePaySmallSmall, formatNgn } from '../utils/storeLogic';
import { SmartImage } from '../components/SmartImage';

export const CartPage: React.FC = () => {
  const { cart, products, updateCartQty, removeFromCart, clearCart, cartSubtotalNgn } = useStore();

  const detailedItems = useMemo(
    () =>
      cart
        .map((c) => {
          const product = products.find((p) => p.id === c.productId);
          return product ? { ...c, product } : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [cart, products]
  );

  const freeDeliveryThreshold = 500000;
  const deliveryFee = cartSubtotalNgn >= freeDeliveryThreshold || cartSubtotalNgn === 0 ? 0 : 8500;
  const grandTotal = cartSubtotalNgn + deliveryFee;
  const pss = calculatePaySmallSmall(grandTotal, 10);

  if (detailedItems.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-14 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-[#EBF3FF] dark:bg-[#16161B] text-[#1447E6] flex items-center justify-center mx-auto">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
          Your Shopping Cart is Empty
        </h1>
        <p className="text-sm text-slate-500 max-w-md mx-auto">
          Explore phones, power banks, LiFePO4 solar stations, laptops, and inverter appliances. Pay
          in full or start Pay Small-Small from 10%.
        </p>
        <Link
          to="/category/all"
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-sm font-bold"
        >
          Browse Catalog
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <div className="flex items-center justify-between gap-4">
        <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
          Shopping Cart ({detailedItems.reduce((s, i) => s + i.quantity, 0)})
        </h1>
        <button
          type="button"
          onClick={clearCart}
          className="text-xs font-bold text-rose-600 hover:underline cursor-pointer"
        >
          Clear Cart
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Line Items */}
        <div className="lg:col-span-8 space-y-4">
          {detailedItems.map((item) => (
            <div
              key={`${item.productId}-${item.variantId || 'base'}`}
              className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4"
            >
              <Link
                to={`/product/${item.product.slug}`}
                className="w-24 h-24 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] p-2 shrink-0 overflow-hidden"
              >
                <SmartImage src={item.product.images[0]} alt={item.product.name} />
              </Link>
              <div className="min-w-0 flex-1 space-y-1">
                <p className="text-[11px] font-bold uppercase text-[#1447E6] dark:text-blue-400">
                  {item.product.brand}
                </p>
                <Link
                  to={`/product/${item.product.slug}`}
                  className="text-sm sm:text-base font-extrabold text-[#111111] dark:text-white hover:text-[#1447E6] line-clamp-2"
                >
                  {item.product.name}
                </Link>
                {item.variantLabel && (
                  <p className="text-xs text-slate-500">Option: {item.variantLabel}</p>
                )}
                <p className="text-sm font-black text-[#1447E6] dark:text-blue-400 tabular-nums">
                  {formatNgn(item.unitPriceNgn)}
                </p>
              </div>

              <div className="flex items-center gap-3 self-end sm:self-center">
                <div className="inline-flex items-center rounded-full border border-slate-200 dark:border-[#2A2A32] bg-[#F8F9FA] dark:bg-[#16161B] p-1">
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQty(item.productId, item.variantId, item.quantity - 1)
                    }
                    aria-label={`Decrease quantity for ${item.product.name}`}
                    className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white dark:hover:bg-[#24242B] cursor-pointer"
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="w-8 text-center text-xs font-extrabold tabular-nums">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      updateCartQty(item.productId, item.variantId, item.quantity + 1)
                    }
                    aria-label={`Increase quantity for ${item.product.name}`}
                    className="w-7 h-7 rounded-full flex items-center justify-center hover:bg-white dark:hover:bg-[#24242B] cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => removeFromCart(item.productId, item.variantId)}
                  aria-label={`Remove ${item.product.name}`}
                  className="w-9 h-9 rounded-full bg-rose-50 dark:bg-rose-950/50 text-rose-600 flex items-center justify-center hover:bg-rose-100 cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}

          <Link
            to="/category/all"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#1447E6] dark:text-blue-400 hover:underline"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Continue Shopping
          </Link>
        </div>

        {/* Summary Card */}
        <aside className="lg:col-span-4 rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 space-y-5 sticky top-20">
          <h2 className="text-base font-black text-[#111111] dark:text-white">Order Summary</h2>

          <div className="space-y-2.5 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Subtotal</span>
              <span className="font-bold tabular-nums">{formatNgn(cartSubtotalNgn)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Insured Delivery</span>
              <span className="font-bold text-emerald-600 tabular-nums">
                {deliveryFee === 0 ? 'FREE' : formatNgn(deliveryFee)}
              </span>
            </div>
            <div className="pt-3 border-t border-slate-100 dark:border-[#222226] flex justify-between text-base font-black">
              <span>Total</span>
              <span className="text-[#1447E6] dark:text-blue-400 tabular-nums">
                {formatNgn(grandTotal)}
              </span>
            </div>
          </div>

          <div className="rounded-2xl bg-[#EFF5FF] dark:bg-[#16161B] p-3.5 text-xs space-y-1">
            <p className="font-extrabold text-[#1447E6] dark:text-blue-400 inline-flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5" />
              Pay Small-Small Available (0% Interest)
            </p>
            <p className="text-slate-600 dark:text-slate-300 tabular-nums">
              Reserve your cart today with just <strong>{formatNgn(pss.depositNgn)}</strong> (10%).
            </p>
          </div>

          <div className="space-y-2.5">
            <Link
              to="/checkout"
              className="w-full py-3 px-5 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <span>Checkout in Full</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/checkout?mode=pay-small-small"
              className="w-full py-3 px-5 rounded-full bg-white dark:bg-[#16161B] border border-[#1447E6] text-[#1447E6] dark:text-blue-300 hover:bg-[#EBF3FF] dark:hover:bg-[#24242B] text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <Wallet className="w-4 h-4" />
              <span>Checkout with Pay Small-Small</span>
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
};

export const CheckoutPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { cart, products, cartSubtotalNgn, placeOrder, user } = useStore();

  const [paymentMode, setPaymentMode] = useState<'full' | 'pay-small-small'>(
    searchParams.get('mode') === 'pay-small-small' ? 'pay-small-small' : 'full'
  );
  const [depositPercent, setDepositPercent] = useState(10);
  const [durationMonths, setDurationMonths] = useState<1 | 2>(2);
  const [frequency, setFrequency] = useState<'weekly' | 'monthly'>('weekly');
  const [paymentMethod, setPaymentMethod] = useState('Paystack (Card / Bank Transfer / USSD)');

  const [fullName, setFullName] = useState(
    user.signedIn ? `${user.firstName} ${user.lastName}`.trim() : ''
  );
  const [email, setEmail] = useState(user.email || '');
  const [phone, setPhone] = useState(user.phone || '');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('Victoria Island');
  const [state, setState] = useState('Lagos');

  const detailedItems = useMemo(
    () =>
      cart
        .map((c) => {
          const product = products.find((p) => p.id === c.productId);
          return product ? { ...c, product } : null;
        })
        .filter((x): x is NonNullable<typeof x> => Boolean(x)),
    [cart, products]
  );

  const deliveryFee = cartSubtotalNgn >= 500000 || cartSubtotalNgn === 0 ? 0 : 8500;
  const grandTotal = cartSubtotalNgn + deliveryFee;
  const pss = calculatePaySmallSmall(grandTotal, depositPercent);
  const amountDueNow = paymentMode === 'full' ? grandTotal : pss.depositNgn;

  if (detailedItems.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-black">No Items in Cart</h1>
        <Link
          to="/category/all"
          className="inline-flex px-6 py-3 rounded-full bg-[#1447E6] text-white text-sm font-bold"
        >
          Shop Catalog
        </Link>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName.trim() || !email.trim() || !phone.trim() || !address.trim()) return;

    const order = placeOrder({
      paymentMode,
      paymentMethod,
      items: detailedItems.map((i) => ({
        productId: i.productId,
        name: i.product.name,
        image: i.product.images[0] || '',
        quantity: i.quantity,
        unitPriceNgn: i.unitPriceNgn,
        variantLabel: i.variantLabel,
      })),
      totalNgn: grandTotal,
      amountPaidNgn: amountDueNow,
      installmentPlan:
        paymentMode === 'pay-small-small'
          ? {
              durationMonths,
              frequency,
              payments: [
                {
                  date: new Date().toISOString().slice(0, 10),
                  amountNgn: amountDueNow,
                  note: `Initial ${depositPercent}% Pay Small-Small Lock-In Deposit`,
                },
              ],
            }
          : undefined,
      customer: {
        fullName: fullName.trim(),
        email: email.trim(),
        phone: phone.trim(),
        city: city.trim(),
        state,
        address: address.trim(),
      },
    });
    navigate(`/order-confirmation/${order.id}`);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <Link
        to="/cart"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-[#1447E6]"
      >
        <ArrowLeft className="w-3.5 h-3.5" />
        Back to Cart
      </Link>

      <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
        Secure Checkout
      </h1>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Forms */}
        <div className="lg:col-span-7 space-y-6">
          {/* Payment Plan Choice */}
          <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 space-y-4">
            <h2 className="text-base font-black">1. Choose How You Want to Pay</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => setPaymentMode('full')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  paymentMode === 'full'
                    ? 'border-[#1447E6] bg-[#EBF3FF] dark:bg-blue-950/50'
                    : 'border-slate-200 dark:border-[#2A2A32]'
                }`}
              >
                <p className="text-sm font-extrabold">Pay in Full</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Immediate same-day dispatch in Lagos &amp; Abuja.
                </p>
                <p className="text-base font-black text-[#1447E6] dark:text-blue-400 mt-2 tabular-nums">
                  {formatNgn(grandTotal)}
                </p>
              </button>

              <button
                type="button"
                onClick={() => setPaymentMode('pay-small-small')}
                className={`p-4 rounded-2xl border text-left transition-all cursor-pointer ${
                  paymentMode === 'pay-small-small'
                    ? 'border-[#1447E6] bg-[#EBF3FF] dark:bg-blue-950/50'
                    : 'border-slate-200 dark:border-[#2A2A32]'
                }`}
              >
                <p className="text-sm font-extrabold">Pay Small-Small (0% Interest)</p>
                <p className="text-xs text-slate-500 mt-0.5">
                  Lock price with 10%+ now, top up bit-by-bit.
                </p>
                <p className="text-base font-black text-[#1447E6] dark:text-blue-400 mt-2 tabular-nums">
                  Start with {formatNgn(pss.depositNgn)}
                </p>
              </button>
            </div>

            {paymentMode === 'pay-small-small' && (
              <div className="p-4 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] space-y-4">
                <div className="space-y-1.5">
                  <div className="flex justify-between text-xs font-bold">
                    <label htmlFor="deposit-slider">Initial Deposit ({depositPercent}%)</label>
                    <span className="text-[#1447E6] dark:text-blue-400 tabular-nums">
                      {formatNgn(pss.depositNgn)}
                    </span>
                  </div>
                  <input
                    id="deposit-slider"
                    type="range"
                    min={10}
                    max={80}
                    step={5}
                    value={depositPercent}
                    onChange={(e) => setDepositPercent(Number(e.target.value))}
                    className="w-full accent-[#1447E6]"
                  />
                </div>
                <div className="flex flex-wrap gap-2 text-xs">
                  {([1, 2] as const).map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setDurationMonths(m)}
                      className={`px-3.5 py-1.5 rounded-full font-bold cursor-pointer ${
                        durationMonths === m
                          ? 'bg-[#1447E6] text-white'
                          : 'bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#2A2A32]'
                      }`}
                    >
                      {m} Month{m > 1 ? 's' : ''}
                    </button>
                  ))}
                  {(['weekly', 'monthly'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setFrequency(f)}
                      className={`px-3.5 py-1.5 rounded-full font-bold capitalize cursor-pointer ${
                        frequency === f
                          ? 'bg-[#111114] text-white'
                          : 'bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#2A2A32]'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Delivery Info */}
          <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 space-y-4">
            <h2 className="text-base font-black">2. Delivery &amp; Contact Information</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label htmlFor="ck-name" className="block font-bold mb-1">
                  Full Name *
                </label>
                <input
                  id="ck-name"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Chidi Okafor"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
              <div>
                <label htmlFor="ck-phone" className="block font-bold mb-1">
                  Phone / WhatsApp *
                </label>
                <input
                  id="ck-phone"
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="0803 555 0192"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ck-email" className="block font-bold mb-1">
                  Email Address *
                </label>
                <input
                  id="ck-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor="ck-address" className="block font-bold mb-1">
                  Street Address *
                </label>
                <input
                  id="ck-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="24 Adeola Odeku Street, Victoria Island"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
              <div>
                <label htmlFor="ck-city" className="block font-bold mb-1">
                  City / Area *
                </label>
                <input
                  id="ck-city"
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
              <div>
                <label htmlFor="ck-state" className="block font-bold mb-1">
                  State *
                </label>
                <select
                  id="ck-state"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                >
                  {['Lagos', 'Abuja (FCT)', 'Rivers (Port Harcourt)', 'Oyo (Ibadan)', 'Enugu', 'Kano', 'Edo', 'Ogun'].map(
                    (st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    )
                  )}
                </select>
              </div>
            </div>
          </div>

          {/* Payment Gateway */}
          <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 space-y-3">
            <h2 className="text-base font-black flex items-center gap-2">
              <CreditCard className="w-4 h-4 text-[#1447E6]" />
              3. Payment Channel
            </h2>
            <div className="space-y-2 text-xs">
              {[
                'Paystack (Card / Bank Transfer / USSD)',
                'Flutterwave Instant Checkout',
                'Stripe International Card (USD)',
                'Showroom POS / Cash on Pickup (VI Lagos)',
              ].map((method) => (
                <label
                  key={method}
                  className={`flex items-center gap-3 p-3.5 rounded-xl border cursor-pointer ${
                    paymentMethod === method
                      ? 'border-[#1447E6] bg-[#EBF3FF]/70 dark:bg-blue-950/40 font-bold'
                      : 'border-slate-200 dark:border-[#222226]'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    checked={paymentMethod === method}
                    onChange={() => setPaymentMethod(method)}
                    className="accent-[#1447E6]"
                  />
                  <span>{method}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Right Summary */}
        <aside className="lg:col-span-5 rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200/80 dark:border-[#222226] p-6 space-y-5 sticky top-20">
          <h2 className="text-base font-black">Order Items ({detailedItems.length})</h2>
          <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
            {detailedItems.map((item) => (
              <div key={`${item.productId}-${item.variantId || ''}`} className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] p-1 shrink-0">
                  <SmartImage src={item.product.images[0]} alt={item.product.name} />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-bold truncate">{item.product.name}</p>
                  <p className="text-[11px] text-slate-500">Qty: {item.quantity}</p>
                </div>
                <span className="text-xs font-extrabold tabular-nums">
                  {formatNgn(item.unitPriceNgn * item.quantity)}
                </span>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-slate-100 dark:border-[#222226] space-y-2 text-xs sm:text-sm">
            <div className="flex justify-between">
              <span className="text-slate-500">Order Total</span>
              <span className="font-bold tabular-nums">{formatNgn(grandTotal)}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500">Delivery</span>
              <span className="font-bold text-emerald-600">
                {deliveryFee === 0 ? 'FREE Insured' : formatNgn(deliveryFee)}
              </span>
            </div>
            <div className="flex justify-between text-base font-black pt-2 border-t border-slate-100 dark:border-[#222226]">
              <span>{paymentMode === 'full' ? 'Amount Due Today' : `Pay Today (${depositPercent}%)`}</span>
              <span className="text-[#1447E6] dark:text-blue-400 tabular-nums">
                {formatNgn(amountDueNow)}
              </span>
            </div>
            {paymentMode === 'pay-small-small' && (
              <p className="text-[11px] text-slate-500 tabular-nums">
                Remaining balance {formatNgn(grandTotal - amountDueNow)} payable bit-by-bit at 0% interest.
              </p>
            )}
          </div>

          <button
            type="submit"
            className="w-full py-3.5 px-6 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-sm font-bold transition-colors cursor-pointer tabular-nums"
          >
            Confirm Order — {formatNgn(amountDueNow)}
          </button>

          <div className="flex items-center justify-center gap-4 text-[11px] text-slate-500">
            <span className="inline-flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
              256-Bit TLS Encrypted
            </span>
            <span className="inline-flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-[#1447E6]" />
              14-Day Replacement
            </span>
          </div>
        </aside>
      </form>
    </div>
  );
};

export const OrderConfirmationPage: React.FC = () => {
  const { orderId } = useParams();
  const { orders } = useStore();
  const order = orders.find((o) => o.id === orderId) || orders[0];

  if (!order) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-black">Order Not Found</h1>
        <Link to="/" className="text-sm font-bold text-[#1447E6] underline">
          Return Home
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
      <div className="rounded-3xl bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#222226] p-6 sm:p-10 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="w-9 h-9" />
        </div>
        <div className="space-y-1.5">
          <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
            Order Confirmed
          </p>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#111111] dark:text-white">
            Thank you, {order.customer.fullName}!
          </h1>
          <p className="text-xs sm:text-sm text-slate-500">
            Your order reference is <strong className="text-slate-900 dark:text-white">{order.id}</strong>.
          </p>
        </div>

        <div className="rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] p-5 text-left space-y-2.5 text-xs sm:text-sm">
          <div className="flex justify-between">
            <span className="text-slate-500">Payment Mode</span>
            <span className="font-bold">
              {order.paymentMode === 'pay-small-small'
                ? 'Pay Small-Small (0% Interest)'
                : 'Paid in Full'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Amount Paid Now</span>
            <span className="font-extrabold text-[#1447E6] dark:text-blue-400 tabular-nums">
              {formatNgn(order.amountPaidNgn)}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Total Order Value</span>
            <span className="font-bold tabular-nums">{formatNgn(order.totalNgn)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-slate-500">Delivery Destination</span>
            <span className="font-bold text-right">
              {order.customer.city}, {order.customer.state}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap justify-center gap-3">
          <Link
            to={`/track-order?id=${order.id}`}
            className="px-6 py-3 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs sm:text-sm font-bold"
          >
            Track Order &amp; Plan
          </Link>
          <Link
            to="/category/all"
            className="px-6 py-3 rounded-full border border-slate-200 dark:border-[#2A2A32] text-xs sm:text-sm font-bold"
          >
            Continue Shopping
          </Link>
        </div>
      </div>
    </div>
  );
};
