import { useMemo, useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  ExternalLink,
  FileDown,
  FileText,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CIRCULARS } from '../data/circularsAndGuides';
import type { Language } from '../types/portal';
import { triggerHaptic } from '../utils/haptics';
import { RAJASTHAN_CITY_THEMES } from '../utils/rajasthanThemes';
import { getCircularHref, getLocalizedPath, isPlainLeftClick } from '../utils/routes';

export interface OrdersPageProps {
  lang: Language;
  onNavigatePath: (path: string) => void;
}

const IPR_PDF_PATH = '/assets/aistudio/Circular_regarding_On-Line_Submission_of_IPR_cf837775.pdf';

type OrderFilter = 'all' | 'office' | 'mdm' | 'shivira' | 'teacher' | 'exam';

const FILTER_LABELS: Array<{ id: OrderFilter; en: string; hi: string }> = [
  { id: 'all', en: 'All Orders', hi: 'सभी आदेश' },
  { id: 'office', en: 'IFMS & Finance', hi: 'IFMS व वित्त' },
  { id: 'teacher', en: 'Service & DA', hi: 'सेवा व DA' },
  { id: 'mdm', en: 'MDM / Poshan', hi: 'MDM पोषाहार' },
  { id: 'shivira', en: 'Shivira & School', hi: 'शिविरा व स्कूल' },
  { id: 'exam', en: 'Exams & RBSE', hi: 'परीक्षा व RBSE' },
];

export function OrdersPage({ lang, onNavigatePath }: OrdersPageProps) {
  const isHi = lang === 'hi';
  const city = RAJASTHAN_CITY_THEMES.jaisalmer;
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<OrderFilter>('all');

  const toHref = (p: string) => getLocalizedPath(p, lang);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath(href);
    }
  };

  const filteredCirculars = useMemo(() => {
    const q = query.trim().toLowerCase();
    return CIRCULARS.filter((c) => {
      if (filter !== 'all') {
        if (filter === 'shivira' && !['shivira', 'peeo', 'data', 'tools'].includes(c.subdomainId)) {
          return false;
        } else if (filter !== 'shivira' && c.subdomainId !== filter) {
          return false;
        }
      }
      if (!q) return true;
      return [
        c.orderNo,
        c.title.en,
        c.title.hi,
        c.department.en,
        c.department.hi,
        c.summary.en,
        c.summary.hi,
        ...c.keywords,
      ].some((f) => f.toLowerCase().includes(q));
    });
  }, [filter, query]);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-5 pb-12 sm:px-6 lg:px-8">
      {/* Jaisalmer Golden City Dotted Hero */}
      <section className={`rj-hero-base ${city.heroClass} rounded-3xl px-5 py-8 text-center sm:px-10 sm:py-10`}>
        <p className={`text-xs font-bold uppercase tracking-widest ${city.accentText}`}>
          {isHi ? `${city.nameHi} · ${city.taglineHi}` : `${city.nameEn} · ${city.taglineEn}`}
        </p>
        <h1 className="mx-auto mt-1.5 max-w-3xl text-xl font-semibold tracking-tight sm:text-2xl lg:text-[1.85rem]">
          {isHi ? 'राजकीय आदेश, परिपत्र एवं PDF' : 'Rajasthan Govt. Orders & Circulars'}
        </h1>
        <p className="mx-auto mt-1.5 max-w-2xl text-xs opacity-80 sm:text-sm">
          {isHi
            ? 'शिक्षा विभाग, वित्त विभाग, IFMS 3.0, DA और IPR 2027 के प्रमुख आदेश एक ही स्थान पर।'
            : 'Verified Rajasthan Education, Finance, IFMS 3.0, DA & IPR 2027 orders in one clean archive.'}
        </p>

        {/* Minimalistic Centered Search Bar */}
        <div className="mx-auto mt-6 max-w-xl">
          <div className="relative">
            <Search className="pointer-events-none absolute top-1/2 left-4 h-4.5 w-4.5 -translate-y-1/2 opacity-55" aria-hidden="true" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isHi
                  ? 'आदेश क्रमांक, DA, IPR, MDM, IFMS खोजें...'
                  : 'Search order number, DA, IPR, MDM, IFMS...'
              }
              className="h-12 w-full rounded-2xl border border-amber-300/80 bg-white/95 pr-10 pl-11 text-sm font-medium text-[#111827] shadow-sm placeholder:text-slate-500 focus:border-amber-600 focus:outline-none dark:border-amber-500/40 dark:bg-slate-900/90 dark:text-white"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setQuery('');
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-1 opacity-65 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Featured Latest Official PDF: IPR 2027 */}
      <section className="mt-6 rounded-3xl border border-amber-300/70 bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6 dark:border-amber-700/50">
        <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
          <div className="flex flex-col items-center gap-4 md:flex-row">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
              <Sparkles className="h-7 w-7" aria-hidden="true" />
            </span>
            <div>
              <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                {isHi ? 'प्रमुख नवीनतम परिपत्र · PDF संलग्न' : 'Featured Official Circular · PDF Attached'}
              </p>
              <h2 className="mt-1 text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
                {isHi
                  ? 'अचल संपत्ति विवरण (IPR 2027) ऑनलाइन जमा करने संबंधी परिपत्र'
                  : 'Online Submission of Immovable Property Return (IPR 2027) — DoP Circular'}
              </h2>
              <p className="mt-1 text-xs text-[var(--text-secondary)] sm:text-sm">
                {isHi
                  ? 'क्रमांक: प.3(3)का./क-1/गो.प्र./2026/33775 · अंतिम तिथि: 31 जनवरी 2027 · RajKaj V2.0 / SSO'
                  : 'Order No.: P.3(3)Ka/Ka-1/Go.Pra/2026/33775 · Last Date: 31 Jan 2027 · RajKaj V2.0 / SSO'}
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-center gap-2.5">
            <a
              href={toHref('/blog/rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide')}
              onClick={(e) => handleLink(e, toHref('/blog/rajasthan-govt-employee-ipr-online-2027-rajkaj-sso-guide'))}
              className="haptic-tap inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 text-xs font-medium text-[var(--text-primary)] hover:border-amber-500"
            >
              <span>{isHi ? 'गाइड पढ़ें' : 'Read Guide'}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={IPR_PDF_PATH}
              download
              onClick={() => triggerHaptic('success')}
              className="haptic-tap inline-flex h-11 items-center gap-2 rounded-xl bg-amber-600 px-5 text-sm font-bold text-white shadow-sm hover:bg-amber-700"
            >
              <FileDown className="h-4 w-4" aria-hidden="true" />
              <span>{isHi ? 'आदेश PDF डाउनलोड' : 'Download PDF'}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Filter Tabs */}
      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        {FILTER_LABELS.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setFilter(tab.id);
              }}
              className={`haptic-tap rounded-full px-4 py-2 text-xs font-bold sm:text-sm ${
                active
                  ? 'bg-[#111827] text-white shadow-sm dark:bg-[#fde68a] dark:text-[#111827]'
                  : 'border border-[var(--border-subtle)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:border-amber-500'
              }`}
            >
              {isHi ? tab.hi : tab.en}
            </button>
          );
        })}
      </div>

      {/* Orders Grid (Full Titles, Centered Icon Accent) */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredCirculars.map((circ) => {
          const href = toHref(getCircularHref(circ.id));
          return (
            <article
              key={circ.id}
              className="haptic-tap flex flex-col rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 text-center shadow-[var(--tile-shadow)] transition-colors hover:border-amber-500/70"
            >
              <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 text-amber-700 ring-1 ring-amber-200 dark:bg-amber-950/50 dark:text-amber-300 dark:ring-amber-800/60">
                <FileText className="h-6 w-6" aria-hidden="true" />
              </span>

              <p className="mt-3 text-xs font-bold tabular-nums text-amber-700 dark:text-amber-300">
                {circ.orderNo}
              </p>

              <h3 className="mt-1.5 text-base font-extrabold leading-snug text-[var(--text-primary)]">
                {circ.title[lang]}
              </h3>

              <div className="mt-2.5 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[var(--text-muted)]">
                <span className="inline-flex items-center gap-1">
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span className="tabular-nums">{circ.dateISO}</span>
                </span>
                <span className="inline-flex items-center gap-1">
                  <Building2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{circ.department[lang]}</span>
                </span>
              </div>

              <div className="mt-auto flex flex-wrap items-center justify-center gap-2 pt-5">
                <a
                  href={href}
                  onClick={(e) => handleLink(e, href)}
                  className="haptic-tap inline-flex h-9.5 items-center gap-1.5 rounded-xl bg-[#111827] px-4 text-xs font-bold text-white hover:bg-[#1e293b] dark:bg-[#fde68a] dark:text-[#111827]"
                >
                  <span>{isHi ? 'पूरा आदेश पढ़ें' : 'Read Full Order'}</span>
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
                {circ.officialPortalUrl && (
                  <a
                    href={circ.officialPortalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="haptic-tap inline-flex h-9.5 items-center gap-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-bold text-[var(--text-primary)] hover:border-amber-500"
                  >
                    <span>{isHi ? 'पोर्टल' : 'Portal'}</span>
                    <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {filteredCirculars.length === 0 && (
        <div className="mt-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-base font-bold text-[var(--text-primary)]">
            {isHi ? 'इस खोज के लिए कोई आदेश नहीं मिला।' : 'No matching orders found.'}
          </p>
          <button
            type="button"
            onClick={() => {
              triggerHaptic('light');
              setQuery('');
              setFilter('all');
            }}
            className="mt-3 rounded-xl bg-amber-600 px-4 py-2 text-xs font-bold text-white"
          >
            {isHi ? 'फ़िल्टर रीसेट करें' : 'Reset Filters'}
          </button>
        </div>
      )}
    </div>
  );
}
