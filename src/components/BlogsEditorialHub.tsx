import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Calculator, Search, ShieldCheck, Smartphone } from 'lucide-react';
import {
  BLOG_CATEGORIES,
  BLOG_POSTS,
  getBlogCategoryMeta,
  type BlogCategoryId,
} from '../data/blogPosts';
import { GUIDES } from '../data/circularsAndGuides';
import type { Language } from '../types/portal';
import { getPortalsHref, isPlainLeftClick } from '../utils/routes';

interface BlogsEditorialHubProps {
  lang: Language;
  onNavigatePath: (path: string) => void;
}

export function BlogsEditorialHub({ lang, onNavigatePath }: BlogsEditorialHubProps) {
  const isHi = lang === 'hi';
  const [activeCategory, setActiveCategory] = useState<'all' | BlogCategoryId>('all');
  const [search, setSearch] = useState('');

  const filteredPosts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return BLOG_POSTS.filter((post) => {
      if (activeCategory !== 'all' && post.category !== activeCategory) return false;
      if (!q) return true;
      return (
        post.titleEn.toLowerCase().includes(q) ||
        post.titleHi.includes(q) ||
        post.metaDescriptionEn.toLowerCase().includes(q) ||
        post.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [activeCategory, search]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1160px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Editorial Header */}
      <header className="mb-6 border-b border-[var(--border-subtle)] pb-5">
        <p className="text-xs font-semibold text-[var(--accent-primary)]">
          {isHi ? 'शाला सहायक संपादकीय केंद्र · राजस्थान शिक्षा विभाग नियम व मार्गदर्शिका' : 'ShalaSahayak Editorial Hub · Rajasthan Education Rules & Tool Guides'}
        </p>
        <h1 className="mt-1.5 text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {isHi
            ? 'राजस्थान शिक्षक ब्लॉग्स, नियम एवं टूल मार्गदर्शिकाएँ'
            : 'Rajasthan Teacher Blogs, Rule Guides & Portal Walkthroughs'}
        </h1>
        <p className="mt-2 max-w-3xl text-sm leading-relaxed text-[var(--text-secondary)]">
          {isHi
            ? 'वित्त विभाग आदेशों, IFMS 3.0, GA-55 आयकर, OPS पेंशन, शिविरा पंचांग, RTE 25% प्रवेश, PM POSHAN MDM और शाला दर्पण हेतु आधिकारिक नियमों पर आधारित विस्तृत लेख — सीधे इंटरैक्टिव टूल्स से जुड़े हुए।'
            : 'Rule-cited, people-first walkthroughs for Rajasthan Finance Dept orders, IFMS 3.0 GA-55 & Form 10E tax relief, OPS pension, Shivira Panchang, RTE 25% admission, PM POSHAN MDM, and ShalaDarpan—each linked directly to browser-local calculators.'}
        </p>
        <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
          <span>
            {isHi ? 'संपादकीय टीम:' : 'Editorial Desk:'}{' '}
            <a
              rel="author"
              href="/about-us#editorial-desk"
              onClick={(e) => handleLink(e, '/about-us')}
              className="font-semibold text-[var(--text-primary)] hover:underline"
            >
              ShalaSahayak Editorial Desk
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {BLOG_POSTS.length} {isHi ? 'गहन संपादकीय लेख' : 'Rule-Cited Editorial Guides'} · {GUIDES.length}{' '}
            {isHi ? 'विभागीय हेल्प गाइड्स' : 'Departmental Walkthroughs'}
          </span>
          <a
            href={getPortalsHref()}
            onClick={(e) => handleLink(e, getPortalsHref())}
            className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--accent-primary)]/40 bg-[var(--accent-primary)]/10 px-2.5 py-1 font-bold text-[var(--accent-primary)] hover:bg-[var(--accent-primary)]/20"
          >
            <Smartphone className="h-3.5 w-3.5" />
            {isHi ? 'ऑल पोर्टल्स लॉन्चर (/portals)' : 'Open Standalone Portals App (/portals)'}
          </a>
        </div>
      </header>

      {/* Category Filter Tabs & Search */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`rounded-lg border px-3 py-1.5 text-xs font-bold transition-colors ${
              activeCategory === 'all'
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
            }`}
          >
            {isHi ? `सभी (${BLOG_POSTS.length})` : `All (${BLOG_POSTS.length})`}
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeCategory === cat.id
                  ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)] text-white dark:text-slate-950'
                  : 'border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              {isHi ? cat.labelHi : cat.labelEn}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isHi ? 'लेख खोजें (DA, GA-55, RTE, Pension)...' : 'Search articles (DA, GA-55, RTE, OPS)...'}
            className="h-9 w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Editorial Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-8 text-center">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {isHi ? 'इस फ़िल्टर में कोई लेख नहीं मिला।' : 'No editorial articles matched your filter.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearch('');
            }}
            className="mt-3 rounded-lg bg-[var(--accent-primary)] px-4 py-1.5 text-xs font-bold text-white dark:text-slate-950"
          >
            {isHi ? 'सभी लेख दिखाएँ' : 'Show All Articles'}
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredPosts.map((post) => {
            const cat = getBlogCategoryMeta(post.category);
            return (
              <article
                key={post.slug}
                className="flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 transition-colors hover:border-[var(--accent-primary)]/60"
              >
                <div>
                  <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
                    {isHi ? cat.labelHi : cat.labelEn} · {post.readMinutes} {isHi ? 'मिनट' : 'min read'} · {post.updatedISO}
                  </p>
                  <h2 className="mt-1.5 text-base font-bold leading-snug text-[var(--text-primary)]">
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => handleLink(e, `/blog/${post.slug}`)}
                      className="hover:text-[var(--accent-primary)]"
                    >
                      {isHi ? post.titleHi : post.titleEn}
                    </a>
                  </h2>
                  <p className="mt-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                    {isHi ? post.metaDescriptionHi : post.metaDescriptionEn}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
                  <a
                    href={post.primaryTool.href}
                    onClick={(e) => handleLink(e, post.primaryTool.href)}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--accent-primary)] hover:underline"
                  >
                    <Calculator className="h-3.5 w-3.5" />
                    {isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn}
                  </a>
                  <a
                    href={`/blog/${post.slug}`}
                    onClick={(e) => handleLink(e, `/blog/${post.slug}`)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)]"
                  >
                    {isHi ? 'पढ़ें' : 'Read Guide'}
                    <ArrowRight className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Existing Departmental Walkthroughs Section */}
      <section className="mt-10 border-t border-[var(--border-subtle)] pt-6">
        <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
          <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
          {isHi ? 'विभागीय स्टेप-बाय-स्टेप पोर्टल गाइड्स' : 'Departmental Portal Step-by-Step Guides'}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.slice(0, 9).map((guide) => (
            <a
              key={guide.slug}
              href={`/guide/${guide.slug}`}
              onClick={(e) => handleLink(e, `/guide/${guide.slug}`)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
            >
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {guide.category} · {guide.readMinutes} min
              </p>
              <p className="mt-1 text-xs font-bold leading-snug text-[var(--text-primary)]">
                {isHi ? guide.title.hi : guide.title.en}
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
