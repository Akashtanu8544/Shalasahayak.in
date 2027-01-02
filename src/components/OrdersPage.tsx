import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpDown,
  Building2,
  Calendar,
  ExternalLink,
  FileDown,
  FileSpreadsheet,
  FileText,
  Search,
  Sparkles,
  X,
} from 'lucide-react';
import { CIRCULARS } from '../data/circularsAndGuides';
import type { Language } from '../types/portal';
import { triggerHaptic } from '../utils/haptics';
import { getCircularHref, getLocalizedPath, isPlainLeftClick } from '../utils/routes';
import { OfficialPortalLogo } from './OfficialPortalLogo';
import { Telegram3DIcon } from './SocialShareBar';

export interface OrdersPageProps {
  lang: Language;
  onNavigatePath: (path: string) => void;
}

const ORDERS_TELEGRAM_CHANNEL_URL = 'https://t.me/shalasahayakin';
const IPR_PDF_PATH = '/assets/aistudio/Circular_regarding_On-Line_Submission_of_IPR_cf837775.pdf';

export type OrderPortalId =
  | 'rajshaladarpan'
  | 'educationsector'
  | 'schemes'
  | 'paymanager'
  | 'education'
  | 'rajpsp';

interface SyncedOrderItem {
  id: string;
  portal_id: OrderPortalId;
  portal_name_hi: string;
  portal_name_en: string;
  title: string;
  url: string;
  canonical_url?: string;
  pdf_url?: string | null;
  file_type?: 'pdf' | 'docx' | 'xlsx' | 'link' | string;
  date?: string | null;
  order_no?: string | null;
  detected_at?: string | null;
}

interface SyncedPortalGroup {
  id: OrderPortalId;
  name_hi: string;
  name_en: string;
  description_hi: string;
  description_en: string;
  base_url: string;
  status: 'ok' | 'cached' | 'error' | 'pending' | string;
  error?: string | null;
  source_url_used?: string | null;
  last_checked_at?: string | null;
  last_success_at?: string | null;
  count: number;
  orders: SyncedOrderItem[];
}

interface OrdersFeedPayload {
  schema_version?: number;
  meta?: {
    baseline_initialized?: boolean;
    last_updated?: string | null;
    last_sync_status?: string;
    source_attribution?: string;
    total_orders?: number;
    portal_count?: number;
  };
  portals?: Partial<Record<OrderPortalId, SyncedPortalGroup>>;
  orders?: SyncedOrderItem[];
}

interface PortalMetaConfig {
  id: OrderPortalId;
  nameHi: string;
  nameEn: string;
  shortHi: string;
  shortEn: string;
  descriptionHi: string;
  descriptionEn: string;
  baseUrl: string;
  hostLabel: string;
  iconPortalId: string;
  accentCard: string;
  accentBadge: string;
}

const PORTAL_META: readonly PortalMetaConfig[] = [
  {
    id: 'rajshaladarpan',
    nameHi: 'शाला दर्पण',
    nameEn: 'ShalaDarpan',
    shortHi: 'शाला दर्पण',
    shortEn: 'ShalaDarpan',
    descriptionHi: 'राजस्थान राजकीय विद्यालयों के आदेश, परिपत्र, शिविरा व स्टाफ सूचनाएँ',
    descriptionEn: 'Rajasthan government school circulars, notices, Shivira & staff updates',
    baseUrl: 'https://rajshaladarpan.rajasthan.gov.in/',
    hostLabel: 'rajshaladarpan.rajasthan.gov.in',
    iconPortalId: 'shaladarpan-main',
    accentCard: 'border-indigo-200/80 dark:border-indigo-800/50',
    accentBadge: 'bg-indigo-50 text-indigo-700 ring-indigo-200/80 dark:bg-indigo-950/60 dark:text-indigo-300 dark:ring-indigo-800/60',
  },
  {
    id: 'educationsector',
    nameHi: 'शिक्षा क्षेत्र पोर्टल',
    nameEn: 'Education Sector Portal',
    shortHi: 'शिक्षा क्षेत्र',
    shortEn: 'Education Sector',
    descriptionHi: 'माध्यमिक व प्रारंभिक शिक्षा निदेशालय से जुड़े विभागीय आदेश व परिपत्र',
    descriptionEn: 'Departmental orders & circulars across Rajasthan Education Sector',
    baseUrl: 'https://educationsector.rajasthan.gov.in/',
    hostLabel: 'educationsector.rajasthan.gov.in',
    iconPortalId: 'shaladarpan-main',
    accentCard: 'border-sky-200/80 dark:border-sky-800/50',
    accentBadge: 'bg-sky-50 text-sky-700 ring-sky-200/80 dark:bg-sky-950/60 dark:text-sky-300 dark:ring-sky-800/60',
  },
  {
    id: 'schemes',
    nameHi: 'विभागीय योजनाएं',
    nameEn: 'Departmental Schemes',
    shortHi: 'योजनाएं',
    shortEn: 'Schemes',
    descriptionHi: 'छात्रवृत्ति, लाडो प्रोत्साहन, बाल गोपाल, ट्रांसपोर्ट वाउचर व विभागीय योजना आदेश',
    descriptionEn: 'Student scholarships, Lado, transport voucher & departmental scheme orders',
    baseUrl: 'https://schemes.rajasthan.gov.in/',
    hostLabel: 'schemes.rajasthan.gov.in',
    iconPortalId: 'gyan-sankalp',
    accentCard: 'border-emerald-200/80 dark:border-emerald-800/50',
    accentBadge: 'bg-emerald-50 text-emerald-700 ring-emerald-200/80 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60',
  },
  {
    id: 'paymanager',
    nameHi: 'पेमैनेजर / वेतन आदेश',
    nameEn: 'PayManager / Salary Orders',
    shortHi: 'पेमैनेजर',
    shortEn: 'PayManager',
    descriptionHi: 'वेतन, DA, बकाया (Arrear), DDO बिल पासिंग एवं IFMS/PayManager आदेश',
    descriptionEn: 'Salary, DA, arrear, DDO bill processing & PayManager/IFMS orders',
    baseUrl: 'https://paymanager.rajasthan.gov.in/',
    hostLabel: 'paymanager.rajasthan.gov.in',
    iconPortalId: 'paymanager',
    accentCard: 'border-amber-200/80 dark:border-amber-800/50',
    accentBadge: 'bg-amber-50 text-amber-800 ring-amber-200/80 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-800/60',
  },
  {
    id: 'education',
    nameHi: 'शिक्षा विभाग (माध्यमिक / प्रारंभिक आदेश)',
    nameEn: 'Education Dept. (Secondary / Elementary)',
    shortHi: 'शिक्षा विभाग',
    shortEn: 'Education Dept.',
    descriptionHi: 'बीकानेर निदेशालय माध्यमिक एवं प्रारंभिक शिक्षा के मुख्य आदेश व परिपत्र',
    descriptionEn: 'Bikaner Directorate Secondary & Elementary Education official orders',
    baseUrl: 'https://education.rajasthan.gov.in/',
    hostLabel: 'education.rajasthan.gov.in',
    iconPortalId: 'rbse',
    accentCard: 'border-rose-200/80 dark:border-rose-800/50',
    accentBadge: 'bg-rose-50 text-rose-700 ring-rose-200/80 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
  },
  {
    id: 'rajpsp',
    nameHi: 'प्राइवेट स्कूल पोर्टल (PSP)',
    nameEn: 'Private School Portal (PSP)',
    shortHi: 'PSP पोर्टल',
    shortEn: 'RajPSP',
    descriptionHi: 'निजी विद्यालय मान्यता, RTE प्रवेश, पुनर्भरण व PSP पोर्टल के आदेश',
    descriptionEn: 'Private school recognition, RTE admissions, reimbursement & PSP orders',
    baseUrl: 'https://rajpsp.rajasthan.gov.in/',
    hostLabel: 'rajpsp.rajasthan.gov.in',
    iconPortalId: 'rajpsp',
    accentCard: 'border-violet-200/80 dark:border-violet-800/50',
    accentBadge: 'bg-violet-50 text-violet-700 ring-violet-200/80 dark:bg-violet-950/60 dark:text-violet-300 dark:ring-violet-800/60',
  },
];

type PortalFilter = 'all' | OrderPortalId | 'curated';

function isSafeHttpUrl(raw?: string | null): raw is string {
  if (!raw) return false;
  try {
    const parsed = new URL(raw);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function getFileBadge(fileType?: string): { label: string; className: string; isSpreadsheet: boolean } {
  const ft = (fileType || 'link').toLowerCase();
  if (ft === 'pdf') {
    return {
      label: 'PDF',
      className: 'bg-rose-50 text-rose-700 ring-rose-200 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-800/60',
      isSpreadsheet: false,
    };
  }
  if (ft === 'docx' || ft === 'doc') {
    return {
      label: 'DOCX',
      className: 'bg-blue-50 text-blue-700 ring-blue-200 dark:bg-blue-950/60 dark:text-blue-300 dark:ring-blue-800/60',
      isSpreadsheet: false,
    };
  }
  if (ft === 'xlsx' || ft === 'xls') {
    return {
      label: 'XLSX',
      className: 'bg-emerald-50 text-emerald-700 ring-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:ring-emerald-800/60',
      isSpreadsheet: true,
    };
  }
  return {
    label: 'LINK',
    className: 'bg-slate-100 text-slate-700 ring-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:ring-slate-700',
    isSpreadsheet: false,
  };
}

export function OrdersPage({ lang, onNavigatePath }: OrdersPageProps) {
  const isHi = lang === 'hi';
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<PortalFilter>('all');
  const [yearFilter, setYearFilter] = useState<string>('all');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [expandedPortals, setExpandedPortals] = useState<Record<string, boolean>>({});
  const [feed, setFeed] = useState<OrdersFeedPayload | null>(null);
  const [loading, setLoading] = useState(true);

  const toHref = (p: string) => getLocalizedPath(p, lang);

  const loadFeed = useCallback(async () => {
    try {
      const resp = await fetch('/data/orders.json', { cache: 'no-cache' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const payload = (await resp.json()) as OrdersFeedPayload;
      setFeed(payload);
    } catch {
      setFeed((prev) => prev ?? null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadFeed();
  }, [loadFeed]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      triggerHaptic('selection');
      onNavigatePath(href);
    }
  };

  const normalizedQuery = query.trim().toLowerCase();

  const availableYears = useMemo(() => {
    const yrs = new Set<string>();
    for (const meta of PORTAL_META) {
      const remote = feed?.portals?.[meta.id];
      const rawOrders = Array.isArray(remote?.orders) ? remote.orders : [];
      for (const o of rawOrders) {
        const y = (o.date || '').slice(0, 4);
        if (/^20\d{2}$/.test(y)) yrs.add(y);
      }
    }
    return Array.from(yrs).sort((a, b) => b.localeCompare(a));
  }, [feed]);

  const portalGroups = useMemo(() => {
    return PORTAL_META.map((meta) => {
      const remote = feed?.portals?.[meta.id];
      const rawOrders = Array.isArray(remote?.orders) ? remote.orders : [];
      const filteredOrders = rawOrders
        .filter((o) => {
          if (yearFilter !== 'all' && !(o.date || '').startsWith(yearFilter)) return false;
          if (!normalizedQuery) return true;
          return [o.title, o.order_no || '', o.date || '', o.portal_name_hi, o.portal_name_en].some((f) =>
            f.toLowerCase().includes(normalizedQuery)
          );
        })
        .sort((a, b) => {
          const da = a.date || (sortOrder === 'oldest' ? '9999-99-99' : '');
          const db = b.date || (sortOrder === 'oldest' ? '9999-99-99' : '');
          return sortOrder === 'newest' ? db.localeCompare(da) : da.localeCompare(db);
        });

      return {
        meta,
        status: remote?.status || (loading ? 'loading' : 'pending'),
        totalCount: rawOrders.length,
        orders: filteredOrders,
      };
    });
  }, [feed, loading, normalizedQuery, sortOrder, yearFilter]);

  const totalLiveOrders = useMemo(
    () => portalGroups.reduce((acc, g) => acc + g.orders.length, 0),
    [portalGroups]
  );

  const filteredCirculars = useMemo(() => {
    if (!normalizedQuery) return CIRCULARS;
    return CIRCULARS.filter((c) =>
      [
        c.orderNo,
        c.title.en,
        c.title.hi,
        c.department.en,
        c.department.hi,
        c.summary.en,
        c.summary.hi,
        ...c.keywords,
      ].some((f) => f.toLowerCase().includes(normalizedQuery))
    );
  }, [normalizedQuery]);

  const visiblePortalGroups = useMemo(() => {
    if (filter === 'curated') return [];
    if (filter === 'all') return portalGroups;
    return portalGroups.filter((g) => g.meta.id === filter);
  }, [filter, portalGroups]);

  const showCuratedSection = filter === 'all' || filter === 'curated';

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 pt-4 pb-10 sm:px-6 lg:px-8">
      {/* Join Telegram Channel Banner (replaces sync strip) */}
      <section className="rounded-3xl border border-sky-200/90 bg-white/85 p-4 shadow-[0_10px_28px_-18px_rgba(2,132,199,0.28)] backdrop-blur-md sm:px-6 sm:py-4 dark:border-sky-800/50 dark:bg-slate-900/75">
        <div className="flex flex-col items-center justify-between gap-3 text-center sm:flex-row sm:text-left">
          <div className="flex items-center gap-3">
            <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-[#0088cc]/10 ring-1 ring-[#0088cc]/25">
              <Telegram3DIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="text-sm font-extrabold text-[var(--text-primary)] sm:text-base">
                {isHi
                  ? 'सभी नवीनतम राजकीय आदेशों के लिए Telegram चैनल से जुड़ें'
                  : 'Join our Telegram Channel for all latest orders & updates'}
              </p>
              <p className="text-xs text-[var(--text-secondary)]">
                {isHi
                  ? 'नया आदेश जारी होते ही सीधी सूचना व PDF प्राप्त करें · @shalasahayakin'
                  : 'Instant alerts & PDF copies as soon as new orders are published · @shalasahayakin'}
              </p>
            </div>
          </div>

          <a
            href={ORDERS_TELEGRAM_CHANNEL_URL}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => triggerHaptic('success')}
            className="haptic-tap inline-flex h-10 shrink-0 items-center gap-2 rounded-xl bg-[#0088cc] px-5 text-xs font-bold text-white shadow-sm hover:bg-[#0077b3] sm:text-sm"
          >
            <Telegram3DIcon className="h-4 w-4 shrink-0" />
            <span>{isHi ? 'Telegram चैनल से जुड़ें' : 'Join Telegram Channel'}</span>
            <ExternalLink className="h-3.5 w-3.5 opacity-85" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Sticky Glassmorphic Search & Portal Filter Tabs */}
      <div className="sticky top-2 z-20 mt-4 rounded-2xl border border-slate-200/80 bg-white/85 p-3 shadow-[0_12px_28px_-16px_rgba(15,23,42,0.18)] backdrop-blur-lg dark:border-slate-700/70 dark:bg-slate-900/85">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:justify-between">
          <div className="no-scrollbar flex items-center gap-1.5 overflow-x-auto pb-0.5 lg:flex-wrap lg:pb-0">
            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setFilter('all');
              }}
              className={`haptic-tap h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 text-xs font-bold transition-colors ${
                filter === 'all'
                  ? 'bg-[#111827] text-white shadow-sm dark:bg-[#fde68a] dark:text-[#111827]'
                  : 'border border-[var(--border-subtle)] bg-white/90 text-[var(--text-primary)] hover:border-amber-400 dark:bg-slate-800'
              }`}
            >
              {isHi ? 'सभी पोर्टल' : 'All Portals'} ({totalLiveOrders})
            </button>

            {portalGroups.map(({ meta, totalCount }) => {
              const active = filter === meta.id;
              return (
                <button
                  key={meta.id}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    setFilter(meta.id);
                  }}
                  className={`haptic-tap h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                    active
                      ? 'bg-[#111827] text-white shadow-sm dark:bg-[#fde68a] dark:text-[#111827]'
                      : 'border border-[var(--border-subtle)] bg-white/90 text-[var(--text-primary)] hover:border-amber-400 dark:bg-slate-800'
                  }`}
                >
                  {isHi ? meta.shortHi : meta.shortEn}{' '}
                  <span className="tabular-nums opacity-75">({totalCount})</span>
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setFilter('curated');
              }}
              className={`haptic-tap h-9 shrink-0 whitespace-nowrap rounded-full px-3.5 text-xs font-semibold transition-colors ${
                filter === 'curated'
                  ? 'bg-[#111827] text-white shadow-sm dark:bg-[#fde68a] dark:text-[#111827]'
                  : 'border border-[var(--border-subtle)] bg-white/90 text-[var(--text-primary)] hover:border-amber-400 dark:bg-slate-800'
              }`}
            >
              {isHi ? 'विभागीय परिपत्र' : 'Circulars'} ({CIRCULARS.length})
            </button>
          </div>

          <div className="relative w-full shrink-0 lg:w-72">
            <Search
              className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-[var(--accent-primary)] opacity-75"
              aria-hidden="true"
            />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                isHi
                  ? 'आदेश क्रमांक, DA, शिविरा, RTE खोजें...'
                  : 'Search order no, DA, Shivira, RTE...'
              }
              className="h-9 w-full rounded-full border border-[var(--border-subtle)] bg-white/95 pr-9 pl-9.5 text-xs font-medium text-[var(--text-primary)] shadow-inner placeholder:text-[var(--text-muted)] focus:border-[var(--accent-primary)] focus:outline-none dark:bg-slate-800"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('light');
                  setQuery('');
                }}
                aria-label="Clear search"
                className="absolute top-1/2 right-3 -translate-y-1/2 rounded-full p-0.5 opacity-65 hover:opacity-100"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Compact Year Filter & Sort Row */}
        {availableYears.length > 0 && (
          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200/70 pt-2.5 dark:border-slate-700/60">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="mr-1 text-[11px] font-semibold text-[var(--text-muted)]">
                {isHi ? 'वर्ष:' : 'Year:'}
              </span>
              <button
                type="button"
                onClick={() => {
                  triggerHaptic('selection');
                  setYearFilter('all');
                }}
                className={`haptic-tap h-7 rounded-full px-3 text-[11px] font-semibold transition-colors ${
                  yearFilter === 'all'
                    ? 'bg-amber-600 text-white'
                    : 'border border-[var(--border-subtle)] bg-white/90 text-[var(--text-primary)] hover:border-amber-400 dark:bg-slate-800'
                }`}
              >
                {isHi ? 'सभी वर्ष' : 'All Years'}
              </button>
              {availableYears.map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => {
                    triggerHaptic('selection');
                    setYearFilter(yr);
                  }}
                  className={`haptic-tap h-7 rounded-full px-3 text-[11px] font-semibold tabular-nums transition-colors ${
                    yearFilter === yr
                      ? 'bg-amber-600 text-white'
                      : 'border border-[var(--border-subtle)] bg-white/90 text-[var(--text-primary)] hover:border-amber-400 dark:bg-slate-800'
                  }`}
                >
                  {yr}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => {
                triggerHaptic('selection');
                setSortOrder((prev) => (prev === 'newest' ? 'oldest' : 'newest'));
              }}
              className="haptic-tap inline-flex h-7 items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-white/90 px-3 text-[11px] font-semibold text-[var(--text-primary)] hover:border-amber-400 dark:bg-slate-800"
            >
              <ArrowUpDown className="h-3 w-3 text-amber-600 dark:text-amber-400" aria-hidden="true" />
              <span>
                {sortOrder === 'newest'
                  ? isHi
                    ? 'नवीनतम पहले'
                    : 'Newest first'
                  : isHi
                    ? 'पुराने पहले'
                    : 'Oldest first'}
              </span>
            </button>
          </div>
        )}
      </div>

      {/* All 6 Portals in Single-Column Rows */}
      {visiblePortalGroups.length > 0 && (
        <div className="mt-5 flex flex-col gap-4">
          {visiblePortalGroups.map(({ meta, orders, totalCount, status }) => (
            <section
              key={meta.id}
              id={`portal-${meta.id}`}
              aria-labelledby={`portal-heading-${meta.id}`}
              className={`rounded-3xl border ${meta.accentCard} bg-white/85 p-4 shadow-[0_12px_28px_-22px_rgba(15,23,42,0.2)] backdrop-blur-sm sm:p-5 dark:bg-slate-900/75`}
            >
              {/* Clean Portal Header (no external link button) */}
              <div className="flex items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
                <div className="flex min-w-0 items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white p-1.5 shadow-xs ring-1 ring-slate-200/80 dark:bg-slate-800 dark:ring-slate-700">
                    <OfficialPortalLogo portalId={meta.iconPortalId} className="h-7 w-7" />
                  </div>
                  <div className="min-w-0">
                    <h2
                      id={`portal-heading-${meta.id}`}
                      className="text-base font-extrabold leading-snug text-[var(--text-primary)] sm:text-lg"
                    >
                      {isHi ? meta.nameHi : meta.nameEn}
                    </h2>
                    <p className="truncate text-xs text-[var(--text-secondary)]">
                      {isHi ? meta.descriptionHi : meta.descriptionEn}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-bold tabular-nums ring-1 ${meta.accentBadge}`}
                >
                  {orders.length} {isHi ? 'आदेश' : orders.length === 1 ? 'order' : 'orders'}
                </span>
              </div>

              {/* Single-Column Order Rows */}
              {orders.length > 0 ? (
                <>
                <ul className="mt-2 divide-y divide-slate-200/75 dark:divide-slate-700/60">
                  {(expandedPortals[meta.id] || filter !== 'all' || Boolean(normalizedQuery) || yearFilter !== 'all'
                    ? orders
                    : orders.slice(0, 12)
                  ).map((item) => {
                    const safeUrl = isSafeHttpUrl(item.url) ? item.url : meta.baseUrl;
                    const safePdf = isSafeHttpUrl(item.pdf_url) ? item.pdf_url : null;
                    const badge = getFileBadge(item.file_type);

                    return (
                      <li
                        key={item.id}
                        className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-[11px]">
                            <span
                              className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 font-extrabold tracking-wide ring-1 ${badge.className}`}
                            >
                              {badge.isSpreadsheet ? (
                                <FileSpreadsheet className="h-3 w-3" aria-hidden="true" />
                              ) : (
                                <FileText className="h-3 w-3" aria-hidden="true" />
                              )}
                              <span>{badge.label}</span>
                            </span>
                            {item.date && (
                              <span className="inline-flex items-center gap-1 font-medium tabular-nums text-[var(--text-muted)]">
                                <Calendar className="h-3 w-3" aria-hidden="true" />
                                <span>{item.date}</span>
                              </span>
                            )}
                            {item.order_no && (
                              <span className="font-semibold text-amber-700 dark:text-amber-300">
                                {item.order_no}
                              </span>
                            )}
                          </div>

                          <a
                            href={safeUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group block text-sm font-bold leading-snug text-[var(--text-primary)] hover:text-amber-700 dark:hover:text-amber-300"
                          >
                            <span>{item.title}</span>
                            <ExternalLink
                              className="ml-1.5 inline h-3.5 w-3.5 -translate-y-0.5 opacity-50 transition-opacity group-hover:opacity-100"
                              aria-hidden="true"
                            />
                          </a>
                        </div>

                        {safePdf && (
                          <a
                            href={safePdf}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="haptic-tap inline-flex h-8 shrink-0 items-center gap-1 self-start rounded-lg bg-rose-50 px-3 text-xs font-semibold text-rose-700 ring-1 ring-rose-200 hover:bg-rose-100 sm:self-center dark:bg-rose-950/50 dark:text-rose-300 dark:ring-rose-800/60"
                          >
                            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>PDF</span>
                          </a>
                        )}
                      </li>
                    );
                  })}
                </ul>
                {filter === 'all' && !normalizedQuery && yearFilter === 'all' && orders.length > 12 && (
                  <div className="mt-2 flex justify-center border-t border-slate-200/60 pt-2.5 dark:border-slate-700/50">
                    <button
                      type="button"
                      onClick={() => {
                        triggerHaptic('selection');
                        setExpandedPortals((prev) => ({ ...prev, [meta.id]: !prev[meta.id] }));
                      }}
                      className="haptic-tap rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-4 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-amber-500"
                    >
                      {expandedPortals[meta.id]
                        ? isHi
                          ? 'कम दिखाएँ'
                          : 'Show less'
                        : isHi
                          ? `और ${orders.length - 12} पुराने आदेश देखें`
                          : `Show ${orders.length - 12} earlier orders`}
                    </button>
                  </div>
                )}
                </>
              ) : (
                <p className="pt-3 text-xs font-medium text-[var(--text-muted)] sm:text-sm">
                  {normalizedQuery || yearFilter !== 'all'
                    ? isHi
                      ? totalCount > 0
                        ? 'चुने गए वर्ष या खोज से मेल खाने वाला कोई आदेश इस पोर्टल में नहीं मिला।'
                        : `"${query}" से मेल खाने वाला कोई आदेश इस पोर्टल में नहीं मिला।`
                      : 'No orders matched your current year or search filter in this portal.'
                    : status === 'loading'
                      ? isHi
                        ? 'आदेश लोड हो रहे हैं...'
                        : 'Loading latest orders...'
                      : isHi
                        ? 'नए आदेश जारी होते ही यहाँ सूचीबद्ध होंगे। तुरंत सूचना के लिए ऊपर Telegram चैनल से जुड़ें।'
                        : 'New orders will appear here automatically. Join the Telegram channel above for instant updates.'}
                </p>
              )}
            </section>
          ))}
        </div>
      )}

      {/* Curated Departmental Circulars & Featured Official PDFs */}
      {showCuratedSection && (
        <div className="mt-10 space-y-5">
          <div className="flex items-center justify-between border-b border-[var(--border-subtle)] pb-2.5">
            <h2 className="text-xl font-extrabold text-[var(--text-primary)]">
              {isHi ? 'प्रमुख विभागीय परिपत्र एवं व्याख्या गाइड' : 'Featured Official Circulars & Guides'}
            </h2>
            <span className="text-xs font-semibold tabular-nums text-[var(--text-muted)]">
              {filteredCirculars.length} {isHi ? 'परिपत्र' : 'circulars'}
            </span>
          </div>

          {/* Featured Latest Official PDF: IPR 2027 */}
          <section className="rounded-3xl border border-amber-300/70 bg-white/85 p-5 shadow-[var(--tile-shadow)] backdrop-blur-sm sm:p-6 dark:border-amber-700/50 dark:bg-slate-900/75">
            <div className="flex flex-col items-center justify-between gap-4 text-center md:flex-row md:text-left">
              <div className="flex flex-col items-center gap-4 md:flex-row">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300">
                  <Sparkles className="h-7 w-7" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-extrabold uppercase tracking-wider text-amber-700 dark:text-amber-300">
                    {isHi ? 'प्रमुख नवीनतम परिपत्र · PDF संलग्न' : 'Featured Official Circular · PDF Attached'}
                  </p>
                  <h3 className="mt-1 text-lg font-extrabold text-[var(--text-primary)] sm:text-xl">
                    {isHi
                      ? 'अचल संपत्ति विवरण (IPR 2027) ऑनलाइन जमा करने संबंधी परिपत्र'
                      : 'Online Submission of Immovable Property Return (IPR 2027) — DoP Circular'}
                  </h3>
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

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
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
        </div>
      )}

      {showCuratedSection && filteredCirculars.length === 0 && (
        <div className="mt-8 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-10 text-center">
          <p className="text-base font-bold text-[var(--text-primary)]">
            {isHi ? 'इस खोज के लिए कोई परिपत्र नहीं मिला।' : 'No matching circulars found.'}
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

      {/* Our Sources Strip (right above Footer) */}
      <section
        aria-labelledby="orders-sources-heading"
        className="mt-10 rounded-3xl border border-[var(--border-subtle)] bg-white/85 px-5 py-4 shadow-[0_10px_24px_-18px_rgba(15,23,42,0.18)] backdrop-blur-sm dark:bg-slate-900/75"
      >
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2
            id="orders-sources-heading"
            className="shrink-0 text-sm font-extrabold uppercase tracking-wider text-[var(--text-primary)]"
          >
            {isHi ? 'हमारे स्रोत (Our Sources)' : 'Our Sources'}
          </h2>
          <div className="flex flex-wrap items-center gap-2">
            {PORTAL_META.map((meta) => (
              <a
                key={meta.id}
                href={meta.baseUrl}
                target="_blank"
                rel="noopener noreferrer"
                title={meta.hostLabel}
                className="haptic-tap inline-flex items-center gap-1.5 rounded-full border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-amber-500 hover:text-amber-700 dark:hover:text-amber-300"
              >
                <OfficialPortalLogo portalId={meta.iconPortalId} className="h-4 w-4 shrink-0" />
                <span>{isHi ? meta.nameHi : meta.nameEn}</span>
                <ExternalLink className="h-3 w-3 shrink-0 opacity-60" aria-hidden="true" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
