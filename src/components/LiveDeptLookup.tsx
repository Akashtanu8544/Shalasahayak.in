import { useState } from 'react';
import {
  AlertCircle,
  ExternalLink,
  Globe,
  Loader2,
  Search,
  Sparkles,
} from 'lucide-react';
import type { BilingualText, Language, SubdomainId } from '../types/portal';
import { getParentSubdomainId, type AppRoute } from '../utils/routes';

interface LiveDeptLookupProps {
  route: AppRoute;
  pageTitle: string;
  lang: Language;
}

interface GroundingSource {
  title: string;
  uri: string;
}

interface GroundingResult {
  answer: string;
  sources: GroundingSource[];
  searchQueries: string[];
  verifiedAtISO: string;
}

const SUGGESTED_QUERIES: Record<SubdomainId, BilingualText[]> = {
  main: [
    {
      en: 'Latest Rajasthan Govt DA rate 2026 & 7th Pay Commission order',
      hi: 'राजस्थान सरकार नवीनतम महंगाई भत्ता (DA) दर व आदेश',
    },
    {
      en: 'Latest PM POSHAN MDM cooking cost rates in Rajasthan schools',
      hi: 'राजस्थान विद्यालयों में पीएम पोषण (MDM) नवीनतम कन्वर्जन राशि दरें',
    },
    {
      en: 'Latest Rajasthan Shivira Panchang school holiday updates',
      hi: 'राजस्थान शिविरा पंचांग नवीनतम विद्यालय अवकाश व आदेश',
    },
  ],
  peeo: [
    {
      en: 'Latest Rajasthan IFMS 3.0 DDO salary bill & annual increment rules',
      hi: 'राजस्थान IFMS 3.0 डीडीओ वेतन बिल व वार्षिक वेतन वृद्धि नवीनतम नियम',
    },
    {
      en: 'Rajasthan PEEO school verification & ShalaDarpan latest circular',
      hi: 'राजस्थान पीईईओ शाला दर्पण नवीनतम परिपत्र व निर्देश',
    },
  ],
  office: [
    {
      en: 'Rajasthan IFMS 3.0 GA-55, RGHS, GPF & SI slab deduction latest Finance Dept order',
      hi: 'राजस्थान IFMS 3.0 GA-55, RGHS, GPF व SI कटौती स्लैब वित्त विभाग नवीनतम आदेश',
    },
    {
      en: 'Samagra Shiksha Rajasthan SNA composite school grant PFMS audit guidelines',
      hi: 'समग्र शिक्षा राजस्थान SNA कम्पोज़िट स्कूल ग्रांट व ऑडिट दिशा-निर्देश',
    },
  ],
  teacher: [
    {
      en: 'Latest Rajasthan Government employee DA percentage & 8th Pay Commission update',
      hi: 'राजस्थान राज्य कर्मचारियों का नवीनतम DA प्रतिशत व 8वां वेतन आयोग अपडेट',
    },
    {
      en: 'Rajasthan teacher pay fixation & arrear calculation rules on IFMS 3.0',
      hi: 'राजस्थान शिक्षक पे-फिक्सेशन व एरियर नियम (IFMS 3.0)',
    },
  ],
  exam: [
    {
      en: 'RBSE Ajmer latest Board Exam 2026 timetable & seating instructions',
      hi: 'आरबीएसई अजमेर बोर्ड परीक्षा नवीनतम समय-सारणी व बैठक व्यवस्था निर्देश',
    },
    {
      en: 'Rajasthan ShalaDarpan exam marks entry & CCE grading latest guidelines',
      hi: 'राजस्थान शाला दर्पण परीक्षा अंक प्रविष्टि व ग्रेडिंग नवीनतम दिशानिर्देश',
    },
  ],
  shivira: [
    {
      en: 'Rajasthan Education Department Shivira Panchang latest holiday calendar order',
      hi: 'राजस्थान शिक्षा विभाग शिविरा पंचांग नवीनतम अवकाश कैलेंडर आदेश',
    },
    {
      en: 'Rajasthan schools winter/summer vacation & timing circular',
      hi: 'राजस्थान विद्यालय समय परिवर्तन एवं अवकाश नवीनतम आदेश',
    },
  ],
  mdm: [
    {
      en: 'Latest PM POSHAN Mid-Day Meal cooking cost rate per student in Rajasthan',
      hi: 'राजस्थान में पीएम पोषण मिड-डे मील प्रति छात्र नवीनतम कन्वर्जन दर',
    },
    {
      en: 'Panna Dhai Bal Gopal Yojana milk powder norms Rajasthan schools',
      hi: 'राजस्थान विद्यालयों में बाल गोपाल दुग्ध योजना नवीनतम दिशा-निर्देश',
    },
  ],
  incharge: [
    {
      en: 'UDISE+ Rajasthan APAAR ID & Student Progression latest deadline',
      hi: 'UDISE+ राजस्थान अपार आईडी व छात्र प्रोग्रेशन नवीनतम अंतिम तिथि',
    },
    {
      en: 'Rajasthan Lado Protsahan Yojana & school scholarship latest circular',
      hi: 'राजस्थान लाडो प्रोत्साहन योजना व छात्रवृत्ति नवीनतम परिपत्र',
    },
  ],
  tools: [
    {
      en: 'ShalaDarpan Rajasthan Smart ICT lab & staff attendance latest update',
      hi: 'शाला दर्पण राजस्थान स्मार्ट आईसीटी लैब व स्टाफ उपस्थिति नवीनतम अपडेट',
    },
    {
      en: 'ShalaDarpan new admission & T.C. generation latest instructions',
      hi: 'शाला दर्पण नया प्रवेश व टीसी (T.C.) नवीनतम निर्देश',
    },
  ],
  useful: [
    {
      en: 'Rajasthan Education Department latest official circular & application rules',
      hi: 'राजस्थान शिक्षा विभाग नवीनतम आधिकारिक परिपत्र व अवकाश नियम',
    },
  ],
  blogs: [
    {
      en: 'Latest Rajasthan Education Department Bikaner official orders today',
      hi: 'माध्यमिक शिक्षा निदेशालय बीकानेर नवीनतम आधिकारिक आदेश',
    },
  ],
  videos: [
    {
      en: 'Latest ShalaDarpan & IFMS 3.0 portal new features Rajasthan',
      hi: 'शाला दर्पण व IFMS 3.0 पोर्टल के नवीनतम फीचर्स राजस्थान',
    },
  ],
};

function renderFormattedLines(text: string) {
  const lines = text
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  return (
    <div className="space-y-2 text-sm leading-relaxed text-[var(--text-secondary)]">
      {lines.map((line, idx) => {
        const clean = line.replace(/^[-*•]\s+/, '').replace(/\*\*(.*?)\*\*/g, '$1');
        const isBullet = /^[-*•]\s+/.test(line);
        if (isBullet) {
          return (
            <div key={idx} className="flex items-start gap-2">
              <span
                className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--accent-primary)]"
                aria-hidden="true"
              />
              <p className="flex-1">{clean}</p>
            </div>
          );
        }
        return (
          <p key={idx} className="font-medium text-[var(--text-primary)]">
            {clean}
          </p>
        );
      })}
    </div>
  );
}

export function LiveDeptLookup({ route, pageTitle, lang }: LiveDeptLookupProps) {
  const category = getParentSubdomainId(route);
  const presets = SUGGESTED_QUERIES[category] ?? SUGGESTED_QUERIES.main;

  const [query, setQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<GroundingResult | null>(null);
  const [error, setError] = useState('');

  const runSearch = async (searchText: string) => {
    const trimmed = searchText.trim();
    if (trimmed.length < 3 || loading) return;

    setQuery(trimmed);
    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/search-grounding', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: trimmed,
          pageTitle,
          lang,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(
          typeof data?.error === 'string'
            ? data.error
            : lang === 'hi'
              ? 'लाइव सत्यापन अभी उपलब्ध नहीं है। कृपया थोड़ी देर बाद प्रयास करें।'
              : 'Live Google Search verification could not complete right now.'
        );
        setResult(null);
      } else {
        setResult({
          answer: typeof data.answer === 'string' ? data.answer : '',
          sources: Array.isArray(data.sources) ? data.sources : [],
          searchQueries: Array.isArray(data.searchQueries) ? data.searchQueries : [],
          verifiedAtISO: typeof data.verifiedAtISO === 'string' ? data.verifiedAtISO : '',
        });
      }
    } catch {
      setError(
        lang === 'hi'
          ? 'नेटवर्क त्रुटि: सर्वर से लाइव जानकारी प्राप्त नहीं हो सकी।'
          : 'Network error while reaching the live verification endpoint.'
      );
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runSearch(query);
  };

  return (
    <section
      id="live-dept-verify"
      aria-labelledby="live-dept-verify-heading"
      className="mt-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-4">
        <div className="flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
            <Globe className="h-4 w-4" aria-hidden="true" />
          </span>
          <div>
            <h2
              id="live-dept-verify-heading"
              className="text-base font-bold tracking-tight text-[var(--text-primary)] sm:text-lg"
            >
              {lang === 'hi'
                ? 'नवीनतम विभागीय दरें व आदेश सत्यापित करें (Google Search)'
                : 'Verify Latest Rajasthan Dept. Rates & Orders (Live Google Search)'}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'ताज़ा DA दरें, MDM कन्वर्जन राशि, शिविरा अवकाश या RBSE परिपत्र सीधे लाइव वेब स्रोतों से जांचें'
                : 'Check up-to-date Rajasthan DA rates, PM POSHAN norms, Shivira holidays, or circulars with live Google Search citations'}
            </p>
          </div>
        </div>
        <span className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-200">
          <Sparkles className="h-3 w-3" aria-hidden="true" />
          {lang === 'hi' ? 'लाइव वेब ग्राउंडिंग' : 'Live Search Grounded'}
        </span>
      </div>

      {/* Quick Verification Chips */}
      <div className="mt-4 flex flex-wrap gap-2">
        {presets.map((preset, idx) => (
          <button
            key={idx}
            type="button"
            disabled={loading}
            onClick={() => runSearch(preset[lang])}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-1.5 text-left text-xs font-medium text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)] disabled:opacity-60"
          >
            <Search className="h-3 w-3 shrink-0 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>{preset[lang]}</span>
          </button>
        ))}
      </div>

      {/* Custom Verification Input */}
      <form onSubmit={handleSubmit} className="mt-3.5 flex flex-col gap-2 sm:flex-row">
        <label className="sr-only" htmlFor="live-verify-input">
          {lang === 'hi' ? 'विभागीय जानकारी खोजें' : 'Ask for latest department updates'}
        </label>
        <input
          id="live-verify-input"
          type="text"
          maxLength={400}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            lang === 'hi'
              ? 'उदा. राजस्थान में वर्तमान DA दर कितनी है? या नवीनतम MDM कन्वर्जन राशि...'
              : 'e.g. Current Rajasthan Govt DA rate, latest UDISE+ deadline, or RBSE order...'
          }
          className="h-10 flex-1 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3.5 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || query.trim().length < 3}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl bg-[var(--accent-primary)] px-4 text-xs font-bold text-white transition-colors hover:bg-[var(--accent-primary-hover)] disabled:opacity-60 dark:text-slate-950"
        >
          {loading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" aria-hidden="true" />
              <span>{lang === 'hi' ? 'खोज जारी है...' : 'Verifying...'}</span>
            </>
          ) : (
            <>
              <Search className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{lang === 'hi' ? 'लाइव सत्यापित करें' : 'Verify via Google Search'}</span>
            </>
          )}
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="mt-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50/80 p-3.5 text-xs text-rose-800 dark:border-rose-900/60 dark:bg-rose-950/40 dark:text-rose-200"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {result && (
        <div className="mt-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-4 sm:p-5">
          {renderFormattedLines(result.answer)}

          {result.sources.length > 0 && (
            <div className="mt-4 border-t border-[var(--border-subtle)] pt-3.5">
              <p className="text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                {lang === 'hi'
                  ? 'सत्यापित वेब स्रोत (Google Search Sources)'
                  : 'Verified Web Sources (Google Search)'}
              </p>
              <ul className="mt-2 flex flex-wrap gap-2">
                {result.sources.map((src) => (
                  <li key={src.uri}>
                    <a
                      href={src.uri}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex max-w-xs items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-2.5 py-1 text-xs font-medium text-[var(--accent-primary)] transition-colors hover:border-[var(--accent-primary)]"
                    >
                      <span className="truncate">{src.title}</span>
                      <ExternalLink className="h-3 w-3 shrink-0" aria-hidden="true" />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
