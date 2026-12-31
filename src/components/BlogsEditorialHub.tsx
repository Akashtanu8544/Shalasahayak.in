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
    }).sort((a, b) => b.updatedISO.localeCompare(a.updatedISO));
  }, [activeCategory, search]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  return (
    <div className="mx-auto w-full max-w-[1180px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Unified Luminous Pastel Editorial Header */}
      <header className="welcome-pastel-card mb-6 rounded-3xl p-6 sm:p-8">
        <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
          {isHi
            ? 'शाला सहायक संपादकीय डेस्क · विद्यालय एवं स्टाफरूम नोट्स'
            : 'ShalaSahayak Editorial Desk · Practical School & Staffroom Notes'}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {isHi
            ? 'राजस्थान शिक्षक ब्लॉग्स, नियम एवं सरल मार्गदर्शिकाएँ'
            : 'Rajasthan Teacher Blogs, Rule Guides & Portal Walkthroughs'}
        </h1>
        <p className="mt-2.5 max-w-3xl text-sm leading-7 text-[var(--text-secondary)]">
          {isHi
            ? 'हर महीने IFMS 3.0 वेतन बिल, DA आदेश, GA-55 आयकर प्रपत्र, RGHS सीमा, शिविरा पंचांग, RTE प्रवेश या PM POSHAN रजिस्टर तैयार करते समय शिक्षक साथियों को जो वास्तविक प्रश्न आते हैं, उन्हीं का सरल व नियम-आधारित उत्तर यहाँ एक साथ लिखा गया है।'
            : 'Every month in Rajasthan schools, teachers, principals, and office staff run into the same practical questions—IFMS 3.0 salary bills, DA arrear orders, GA-55 income tax sheets, RGHS limits, Shivira holidays, RTE admissions, and PM POSHAN registers. These plain-language guides walk you through each task step by step.'}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[var(--text-muted)]">
          <span>
            {isHi ? 'संपादकीय समीक्षा:' : 'Reviewed by'}{' '}
            <a
              rel="author"
              href="/about-us#editorial-desk"
              onClick={(e) => handleLink(e, '/about-us#editorial-desk')}
              className="font-semibold text-[var(--text-primary)] hover:text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'शाला सहायक संपादकीय टीम' : 'ShalaSahayak Editorial Team'}
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {BLOG_POSTS.length} {isHi ? 'विस्तृत लेख' : 'In-Depth Articles'} · {GUIDES.length}{' '}
            {isHi ? 'विभागीय गाइड्स' : 'Portal Guides'}
          </span>
          <a
            href={getPortalsHref()}
            onClick={(e) => handleLink(e, getPortalsHref())}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200/90 bg-white/90 px-3 py-1.5 font-bold text-indigo-700 shadow-2xs transition-colors hover:bg-indigo-50 dark:border-indigo-500/35 dark:bg-slate-900/80 dark:text-indigo-200"
          >
            <Smartphone className="h-3.5 w-3.5" />
            {isHi ? 'ऑल पोर्टल्स लॉन्चर' : 'All Portals App'}
          </a>
        </div>
      </header>

      {/* Category Filter Tabs & Search */}
      <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setActiveCategory('all')}
            className={`rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
              activeCategory === 'all'
                ? 'nav-pill-active text-white'
                : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-indigo-300 hover:text-[var(--text-primary)]'
            }`}
          >
            {isHi ? `सभी (${BLOG_POSTS.length})` : `All (${BLOG_POSTS.length})`}
          </button>
          {BLOG_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategory(cat.id)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition-all ${
                activeCategory === cat.id
                  ? 'nav-pill-active text-white'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-indigo-300 hover:text-[var(--text-primary)]'
              }`}
            >
              {isHi ? cat.labelHi : cat.labelEn}
            </button>
          ))}
        </div>

        <div className="relative w-full lg:w-72">
          <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-[var(--text-muted)]" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={
              isHi
                ? 'लेख खोजें (DA, GA-55, RGHS, शिविरा)...'
                : 'Search guides (DA, GA-55, RGHS, Shivira)...'
            }
            className="h-9.5 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-xs text-[var(--text-primary)] shadow-2xs focus:border-[var(--accent-primary)] focus:outline-none"
          />
        </div>
      </div>

      {/* Editorial Posts Grid */}
      {filteredPosts.length === 0 ? (
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center shadow-[var(--tile-shadow)]">
          <p className="text-sm font-semibold text-[var(--text-primary)]">
            {isHi ? 'इस फ़िल्टर में कोई लेख नहीं मिला।' : 'No articles matched your search.'}
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveCategory('all');
              setSearch('');
            }}
            className="nav-pill-active mt-4 rounded-xl px-4 py-2 text-xs font-bold text-white"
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
                className="group flex flex-col justify-between rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] transition-all duration-200 hover:-translate-y-0.5 hover:border-indigo-300/80 hover:shadow-[var(--tile-shadow-hover)] dark:hover:border-indigo-500/45"
              >
                <div>
                  <p className="text-[11.5px] font-semibold text-indigo-600 dark:text-indigo-300">
                    {isHi ? cat.labelHi : cat.labelEn} · {post.readMinutes}{' '}
                    {isHi ? 'मिनट' : 'min read'} · {post.updatedISO}
                  </p>
                  <h2 className="mt-1.5 text-[16px] font-bold leading-snug text-[var(--text-primary)] sm:text-[17px]">
                    <a
                      href={`/blog/${post.slug}`}
                      onClick={(e) => handleLink(e, `/blog/${post.slug}`)}
                      className="transition-colors group-hover:text-[var(--accent-primary)]"
                    >
                      {isHi ? post.titleHi : post.titleEn}
                    </a>
                  </h2>
                  <p className="mt-2 text-[13px] leading-relaxed text-[var(--text-secondary)]">
                    {isHi ? post.metaDescriptionHi : post.metaDescriptionEn}
                  </p>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3.5">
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
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:text-[var(--accent-primary)]"
                  >
                    {isHi ? 'पूरा लेख पढ़ें' : 'Read Article'}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </a>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Existing Departmental Walkthroughs Section */}
      <section className="mt-10 border-t border-[var(--border-subtle)] pt-7">
        <h2 className="mb-4 flex items-center gap-2 text-base font-bold text-[var(--text-primary)] sm:text-lg">
          <BookOpen className="h-4.5 w-4.5 text-[var(--accent-primary)]" />
          {isHi ? 'विभागीय स्टेप-बाय-स्टेप पोर्टल गाइड्स' : 'Departmental Step-by-Step Guides'}
        </h2>
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-3">
          {GUIDES.slice(0, 9).map((guide) => (
            <a
              key={guide.slug}
              href={`/guide/${guide.slug}`}
              onClick={(e) => handleLink(e, `/guide/${guide.slug}`)}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] transition-all hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/45"
            >
              <p className="text-[11px] font-medium text-[var(--text-muted)]">
                {guide.category} · {guide.readMinutes} {isHi ? 'मिनट' : 'min'}
              </p>
              <p className="mt-1.5 text-[13px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                {isHi ? guide.title.hi : guide.title.en}
              </p>
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}
