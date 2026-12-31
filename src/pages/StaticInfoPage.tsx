import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Award,
  CreditCard,
  Headphones,
  HelpCircle,
  Mail,
  MapPin,
  Phone,
  Send,
  ShieldCheck,
  Truck,
} from 'lucide-react';
import { FAQ_ITEMS, STORE_INFO } from '../data/content';
import { useStore } from '../context/StoreContext';

const INFO_TABS = [
  { id: 'about', label: 'About Frosh Gadgets' },
  { id: 'contact', label: 'Contact & Showrooms' },
  { id: 'faq', label: 'FAQ' },
  { id: 'shipping-returns', label: 'Shipping & 14-Day Returns' },
  { id: 'warranty-policy', label: '5-Year Warranty Policy' },
  { id: 'privacy', label: 'Privacy Policy' },
  { id: 'terms', label: 'Terms of Service' },
];

export const StaticInfoPage: React.FC = () => {
  const { pageSlug } = useParams();
  const { addToast } = useStore();
  const active = pageSlug || 'about';

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('Solar & Power Station Sizing Inquiry');
  const [message, setMessage] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !message.trim()) return;
    addToast(
      'Message Received!',
      'A Frosh Energy & Gadget Specialist will reply within 30 minutes.'
    );
    setName('');
    setEmail('');
    setMessage('');
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      {/* Sub-navigation */}
      <div className="flex flex-wrap gap-2">
        {INFO_TABS.map((t) => (
          <Link
            key={t.id}
            to={`/info/${t.id}`}
            className={`px-3.5 py-2 rounded-xl text-xs font-bold transition-colors ${
              active === t.id
                ? 'bg-[#1447E6] text-white'
                : 'bg-white dark:bg-[#0D0D10] border border-slate-200 dark:border-[#222226] text-slate-600 dark:text-slate-300 hover:border-[#1447E6]'
            }`}
          >
            {t.label}
          </Link>
        ))}
      </div>

      {/* About */}
      {active === 'about' && (
        <div className="bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] p-6 sm:p-10 space-y-6">
          <span className="inline-block px-3 py-1 rounded-full bg-[#EBF3FF] dark:bg-blue-950 text-[#1447E6] dark:text-blue-300 text-xs font-bold">
            Our Mission
          </span>
          <h1 className="text-2xl sm:text-4xl font-black text-slate-900 dark:text-white">
            Powering Uninterrupted Living &amp; Productivity Across Africa
          </h1>
          <p className="text-xs sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
            Founded by energy systems engineers and consumer technology specialists,{' '}
            <strong>Frosh Gadgets</strong> bridges the gap between clean, silent LiFePO4 solar
            backup power and ultra-efficient consumer gadgets and inverter home appliances. Every
            item in our catalog is load-tested in our Lagos engineering lab for real-world Watt-hour
            accuracy, pure sine wave stability, and tropical durability.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <div className="p-5 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B]">
              <Award className="w-6 h-6 text-[#1447E6] mb-2" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                100% Authentic Tier-1 Tech
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Direct factory-sealed units from EcoFlow, Anker SOLIX, Apple, Samsung, Starlink, and
                LG.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B]">
              <ShieldCheck className="w-6 h-6 text-emerald-600 mb-2" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Local Service &amp; Warranty Labs
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                In-house board-level diagnostics and battery cell balancing in Victoria Island,
                Ikeja, and Abuja.
              </p>
            </div>
            <div className="p-5 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B]">
              <Truck className="w-6 h-6 text-[#185ADB] mb-2" />
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-white">
                Insured White-Glove Fleet
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Safe heavy-battery handling and same-day dispatch across major metro hubs.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Contact */}
      {active === 'contact' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <div className="lg:col-span-5 bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] p-6 space-y-5">
            <span className="inline-block px-3 py-1 rounded-full bg-[#EBF3FF] dark:bg-blue-950 text-[#1447E6] dark:text-blue-300 text-xs font-bold">
              Experience Centers
            </span>
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Visit or Message Our Engineers
            </h1>
            <div className="space-y-3 text-xs sm:text-sm text-slate-600 dark:text-slate-300">
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1447E6] shrink-0 mt-1" />
                <span>
                  <strong>Lagos Flagship Showroom:</strong> {STORE_INFO.lagosShowroom}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1447E6] shrink-0 mt-1" />
                <span>
                  <strong>Ikeja Diagnostics Hub:</strong> {STORE_INFO.ikejaHub}
                </span>
              </p>
              <p className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#1447E6] shrink-0 mt-1" />
                <span>
                  <strong>Abuja Center:</strong> {STORE_INFO.abujaHub}
                </span>
              </p>
              <p className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#1447E6] shrink-0" />
                <a
                  href={STORE_INFO.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#1447E6] transition-colors"
                >
                  {STORE_INFO.phoneDisplay}
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail className="w-4 h-4 text-[#1447E6] shrink-0" />
                <a
                  href={`mailto:${STORE_INFO.email}`}
                  className="hover:text-[#1447E6] transition-colors"
                >
                  {STORE_INFO.email}
                </a>
              </p>
            </div>
          </div>

          <form
            onSubmit={handleSubmit}
            className="lg:col-span-7 bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] p-6 sm:p-8 space-y-4"
          >
            <h2 className="text-lg font-black text-slate-900 dark:text-white">
              Send Us a Direct Inquiry
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div>
                <label htmlFor="c-name" className="block font-bold mb-1">
                  Your Name *
                </label>
                <input
                  id="c-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Full name"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
              <div>
                <label htmlFor="c-email" className="block font-bold mb-1">
                  Email Address *
                </label>
                <input
                  id="c-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
                />
              </div>
            </div>
            <div className="text-xs">
              <label htmlFor="c-subject" className="block font-bold mb-1">
                Subject
              </label>
              <select
                id="c-subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
              >
                <option>Solar &amp; Power Station Sizing Inquiry</option>
                <option>Corporate / Bulk Procurement Quote</option>
                <option>Order Delivery Status</option>
                <option>Warranty &amp; Technical Service</option>
              </select>
            </div>
            <div className="text-xs">
              <label htmlFor="c-msg" className="block font-bold mb-1">
                Message *
              </label>
              <textarea
                id="c-msg"
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what appliances or gadgets you need help with..."
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200 dark:border-[#2A2A32]"
              />
            </div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#1447E6] hover:bg-[#0E38BD] text-white text-xs sm:text-sm font-bold cursor-pointer"
            >
              <Send className="w-4 h-4" />
              Send Message
            </button>
          </form>
        </div>
      )}

      {/* FAQ */}
      {active === 'faq' && (
        <div className="bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] p-6 sm:p-10 space-y-6">
          <div className="flex items-center gap-2">
            <HelpCircle className="w-6 h-6 text-[#1447E6]" />
            <h1 className="text-2xl font-black text-slate-900 dark:text-white">
              Frequently Asked Questions
            </h1>
          </div>
          <div className="space-y-4">
            {FAQ_ITEMS.map((item, idx) => (
              <div
                key={idx}
                className="p-5 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200/80 dark:border-[#2A2A32] space-y-1.5"
              >
                <h3 className="text-sm sm:text-base font-extrabold text-slate-900 dark:text-white">
                  {item.q}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                  {item.a}
                </p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Policy Pages */}
      {(active === 'shipping-returns' ||
        active === 'warranty-policy' ||
        active === 'privacy' ||
        active === 'terms') && (
        <div className="bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] p-6 sm:p-10 space-y-4 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          <span className="inline-block px-3 py-1 rounded-full bg-[#EBF3FF] dark:bg-blue-950 text-[#1447E6] dark:text-blue-300 text-xs font-bold">
            Official Frosh Policy
          </span>
          <h1 className="text-2xl font-black text-slate-900 dark:text-white capitalize">
            {active.replace('-', ' & ')}
          </h1>
          <p>
            At <strong>Frosh Gadgets</strong>, customer trust and engineering transparency come
            first. All orders above ₦500,000 qualify for Free Insured Delivery. If your item arrives
            with any factory defect, we provide an immediate 14-day replacement or full refund,
            backed by up to 5 years (60 months) local LiFePO4 warranty coverage at our Lagos and
            Abuja service hubs.
          </p>
          <p>
            Customer data, shipping addresses, and payment tokens are processed strictly over
            256-bit TLS encryption via PCI-DSS Level 1 compliant gateways (Paystack, Flutterwave,
            and Stripe). We never store raw card numbers on our servers.
          </p>
        </div>
      )}

      {/* Service & Buyer Guarantees */}
      <section
        aria-label="Frosh Gadgets Service Guarantees"
        className="bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] p-6 sm:p-8"
      >
        <div className="mb-5">
          <span className="inline-block px-3 py-1 rounded-full bg-[#EBF3FF] dark:bg-blue-950 text-[#1447E6] dark:text-blue-300 text-xs font-bold">
            Why Shop With Frosh
          </span>
          <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white mt-2">
            Our Service &amp; Buyer Guarantees
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Up to 5-Year Local Warranty',
              desc: 'Authorized service center in Lagos & Abuja for all LiFePO4 stations & gadgets.',
            },
            {
              icon: Truck,
              title: 'Same-Day White-Glove Delivery',
              desc: 'Same-day dispatch in Lagos & Abuja; insured 2–4 day delivery across all 36 states.',
            },
            {
              icon: Headphones,
              title: 'Certified Solar & Load Engineers',
              desc: 'Free load sizing & changeover consultation before and after purchase.',
            },
            {
              icon: CreditCard,
              title: '100% Secure Multi-Channel Pay',
              desc: 'Pay via Paystack, Flutterwave, Stripe USD, Instant Transfer, or Showroom POS.',
            },
          ].map((g) => {
            const Icon = g.icon;
            return (
              <div
                key={g.title}
                className="flex items-start gap-3.5 p-4 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200/70 dark:border-[#2A2A32]"
              >
                <div className="w-10 h-10 rounded-xl bg-[#1447E6]/10 dark:bg-[#1447E6]/25 border border-[#185ADB]/20 text-[#1447E6] dark:text-blue-400 flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white">
                    {g.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {g.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
};
