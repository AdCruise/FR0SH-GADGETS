import React from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowRight, BookOpen, Calculator, CheckCircle2, Clock, User } from 'lucide-react';
import { BLOG_ARTICLES } from '../data/content';
import { useStore } from '../context/StoreContext';
import { ProductCard } from '../components/ProductCard';
import { SmartImage } from '../components/SmartImage';

export const BlogListPage: React.FC = () => {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
      <div className="rounded-3xl frosh-gradient text-white p-8 sm:p-12 space-y-3">
        <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-white text-xs font-bold">
          Frosh Engineering Knowledge Hub
        </span>
        <h1 className="text-2xl sm:text-4xl font-black">
          Solar, Power Station &amp; Tech Buying Guides
        </h1>
        <p className="text-xs sm:text-base text-blue-100 max-w-2xl">
          Practical, no-jargon technical guides written by our energy systems engineers to help you
          eliminate blackouts and cut your electricity costs.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {BLOG_ARTICLES.map((article) => (
          <Link
            key={article.id}
            to={`/blog/${article.slug}`}
            className="group bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] overflow-hidden frosh-card-hover flex flex-col"
          >
            <div className="aspect-[16/9] overflow-hidden bg-[#F8F9FA] dark:bg-[#16161B] p-4 flex items-center justify-center">
              <SmartImage
                src={article.coverImage}
                alt={article.title}
                className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-500"
              />
            </div>
            <div className="p-6 flex-1 flex flex-col">
              <div className="flex items-center gap-2 text-xs font-bold text-[#1447E6] dark:text-blue-400 mb-2">
                <BookOpen className="w-3.5 h-3.5" />
                <span>{article.category}</span>
                <span className="text-slate-400 font-normal">• {article.readTimeMinutes}m read</span>
              </div>
              <h2 className="text-lg font-black text-slate-900 dark:text-white group-hover:text-[#1447E6] mb-2 leading-snug">
                {article.title}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 line-clamp-3 mb-4">
                {article.excerpt}
              </p>
              <div className="mt-auto pt-4 border-t border-slate-100 dark:border-[#222226] flex items-center justify-between text-xs">
                <span className="text-slate-500">{article.author.name}</span>
                <span className="font-bold text-[#1447E6] dark:text-blue-400 inline-flex items-center gap-1">
                  Read Article <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
};

export const BlogDetailPage: React.FC = () => {
  const { slug } = useParams();
  const { products } = useStore();
  const article = BLOG_ARTICLES.find((a) => a.slug === slug) ?? BLOG_ARTICLES[0];
  const recommended = article.recommendedProductIds
    .map((id) => products.find((p) => p.id === id))
    .filter((p): p is NonNullable<typeof p> => Boolean(p));

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-12">
      <article className="bg-white dark:bg-[#0D0D10] rounded-3xl border border-slate-200 dark:border-[#222226] overflow-hidden shadow-xs">
        <div className="frosh-gradient p-6 sm:p-10 text-white space-y-3">
          <span className="inline-block px-3 py-1 rounded-full bg-white/20 text-xs font-bold">
            {article.category}
          </span>
          <h1 className="text-xl sm:text-3xl lg:text-4xl font-black max-w-3xl leading-tight">
            {article.title}
          </h1>
          <div className="flex flex-wrap items-center gap-4 text-xs text-blue-100 pt-1">
            <span className="inline-flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-amber-300" />
              {article.author.name} ({article.author.role})
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              {article.readTimeMinutes} min read • Published {article.publishedAt}
            </span>
          </div>
        </div>

        <div className="p-6 sm:p-10 space-y-8">
          <p className="text-sm sm:text-base font-medium text-slate-700 dark:text-slate-200 leading-relaxed bg-[#F8F9FA] dark:bg-[#16161B] p-4 rounded-2xl border border-slate-200/80 dark:border-[#2A2A32]">
            {article.excerpt}
          </p>

          {article.sections.map((sec, idx) => (
            <div key={idx} className="space-y-3">
              <h2 className="text-lg sm:text-xl font-black text-slate-900 dark:text-white">
                {sec.heading}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                {sec.body}
              </p>
              {sec.keyTakeaways && (
                <div className="p-4 rounded-2xl bg-[#F8F9FA] dark:bg-[#16161B] border border-slate-200/80 dark:border-[#2A2A32] space-y-2 mt-2">
                  <p className="text-xs font-extrabold uppercase tracking-wider text-[#1447E6] dark:text-blue-400">
                    Key Engineering Takeaways:
                  </p>
                  {sec.keyTakeaways.map((tk, tIdx) => (
                    <div
                      key={tIdx}
                      className="flex items-start gap-2 text-xs text-slate-700 dark:text-slate-200"
                    >
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                      <span>{tk}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}

          <div className="p-6 rounded-2xl frosh-gradient text-white flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-black">Test Your Exact Appliance Load Live</h3>
              <p className="text-xs text-blue-100">
                Use our interactive Power Calculator to compute continuous watts and exact battery
                runtime.
              </p>
            </div>
            <Link
              to="/power-calculator"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-white text-[#1447E6] text-xs font-extrabold hover:bg-blue-50 transition-colors"
            >
              <Calculator className="w-4 h-4" />
              Open Power Calculator
            </Link>
          </div>
        </div>
      </article>

      {recommended.length > 0 && (
        <section className="space-y-5">
          <h2 className="text-xl font-black text-slate-900 dark:text-white">
            Recommended Products Mentioned in This Guide
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recommended.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
};
