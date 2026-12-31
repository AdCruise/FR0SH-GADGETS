import React from 'react';
import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, Zap } from 'lucide-react';
import { FroshLogo } from './FroshLogo';
import { STORE_INFO } from '../data/content';

export const Footer: React.FC = () => {
  return (
    <footer className="bg-[#0A0A0C] dark:bg-black text-zinc-400 border-t border-zinc-800 dark:border-[#1E1E24] pb-20 md:pb-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
        {/* Brand & Contact */}
        <div className="lg:col-span-4 space-y-4">
          <Link to="/" aria-label="Frosh Gadgets, home" className="inline-block">
            <FroshLogo inverted />
          </Link>
          <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed max-w-sm">
            Frosh Gadgets is Nigeria’s trusted store for Brand New, Open Box &amp; Grade A+ UK Used
            phones, laptops, LiFePO4 portable power stations, and inverter home appliances — with
            0% Pay Small-Small.
          </p>
          <div className="space-y-2.5 text-xs text-zinc-300">
            <p className="flex items-center gap-2.5">
              <MapPin className="w-4 h-4 text-blue-400 shrink-0" />
              <span>{STORE_INFO.address}</span>
            </p>
            <p className="flex items-center gap-2.5">
              <Phone className="w-4 h-4 text-blue-400 shrink-0" />
              <a
                href={STORE_INFO.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:text-white transition-colors"
              >
                {STORE_INFO.phoneDisplay}
              </a>
            </p>
            <p className="flex items-center gap-2.5">
              <Mail className="w-4 h-4 text-blue-400 shrink-0" />
              <a href={`mailto:${STORE_INFO.email}`} className="hover:text-white transition-colors">
                {STORE_INFO.email}
              </a>
            </p>
          </div>
        </div>

        {/* Shop Categories */}
        <div className="lg:col-span-3 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Shop Categories
          </h4>
          <ul className="space-y-2.5 text-xs text-zinc-400">
            <li>
              <Link to="/category/gadgets?sub=smartphones" className="hover:text-white transition-colors">
                Phones (Sealed, Open Box &amp; UK Used)
              </Link>
            </li>
            <li>
              <Link to="/category/gadgets?sub=laptops" className="hover:text-white transition-colors">
                Laptops &amp; MacBooks
              </Link>
            </li>
            <li>
              <Link to="/category/gadgets?sub=accessories" className="hover:text-white transition-colors">
                Accessories &amp; Power Banks
              </Link>
            </li>
            <li>
              <Link to="/category/power-solar" className="hover:text-white transition-colors">
                Power Stations &amp; Solar
              </Link>
            </li>
            <li>
              <Link to="/category/appliances" className="hover:text-white transition-colors">
                Home Appliances
              </Link>
            </li>
          </ul>
        </div>

        {/* Interactive Tools & Account */}
        <div className="lg:col-span-3 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Interactive Tools &amp; Account
          </h4>
          <ul className="space-y-2.5 text-xs text-zinc-400">
            <li>
              <Link
                to="/power-calculator"
                className="inline-flex items-center gap-1.5 font-bold text-blue-400 hover:text-white transition-colors"
              >
                <Zap className="w-3.5 h-3.5" />
                Interactive Power &amp; Runtime Calculator
              </Link>
            </li>
            <li>
              <Link to="/compare" className="hover:text-white transition-colors">
                Side-by-Side Spec Comparison
              </Link>
            </li>
            <li>
              <Link to="/track-order" className="hover:text-white transition-colors">
                Real-Time Order Tracker
              </Link>
            </li>
            <li>
              <Link to="/account?tab=warranty" className="hover:text-white transition-colors">
                Serial Number Warranty Registration
              </Link>
            </li>
            <li>
              <Link to="/blog" className="hover:text-white transition-colors">
                Solar &amp; Gadget Buying Guides (Blog)
              </Link>
            </li>
          </ul>
        </div>

        {/* Support & Policies */}
        <div className="lg:col-span-2 space-y-3">
          <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
            Support &amp; Policies
          </h4>
          <ul className="space-y-2.5 text-xs text-zinc-400">
            <li>
              <Link to="/info/about" className="hover:text-white transition-colors">
                About Frosh Gadgets
              </Link>
            </li>
            <li>
              <Link to="/info/contact" className="hover:text-white transition-colors">
                Contact Us &amp; Experience Centers
              </Link>
            </li>
            <li>
              <Link to="/info/faq" className="hover:text-white transition-colors">
                Frequently Asked Questions (FAQ)
              </Link>
            </li>
            <li>
              <Link to="/info/shipping-returns" className="hover:text-white transition-colors">
                Shipping, Delivery &amp; 14-Day Returns
              </Link>
            </li>
            <li>
              <Link to="/info/warranty-policy" className="hover:text-white transition-colors">
                5-Year LiFePO4 Warranty Policy
              </Link>
            </li>
            <li className="flex items-center gap-1.5 flex-wrap">
              <Link to="/info/privacy" className="hover:text-white transition-colors">
                Privacy Policy
              </Link>
              <span aria-hidden="true">•</span>
              <Link to="/info/terms" className="hover:text-white transition-colors">
                Terms of Service
              </Link>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-zinc-800/80 dark:border-[#1E1E24]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-zinc-500">
          <p>© 2026 Frosh Gadgets Ltd. All rights reserved.</p>
          <div className="flex items-center gap-4 text-xs font-bold text-zinc-300">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-sky-400 inline-block" aria-hidden="true" />
              paystack
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-amber-400 inline-block" aria-hidden="true" />
              Flutterwave
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-sm bg-indigo-400 inline-block" aria-hidden="true" />
              stripe
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
};
