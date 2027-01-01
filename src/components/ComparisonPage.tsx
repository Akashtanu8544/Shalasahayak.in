import {
  ArrowRight,
  Award,
  CheckCircle2,
  FileDown,
  Layers,
  Scale,
  ShieldCheck,
  Sparkles,
  XCircle,
} from 'lucide-react';
import { COMPARISON_PAGES, getComparisonBySlug } from '../data/comparisons';
import { getPillarBySlug } from '../data/topicalMap';
import type { ComparisonSlug, Language } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getComparisonHref,
  getPillarHref,
  getTopicalMapHref,
  isPlainLeftClick,
} from '../utils/routes';
import { Card } from './ui/Card';

interface ComparisonPageProps {
  slug: ComparisonSlug;
  lang: Language;
  onNavigatePath: (href: string) => void;
}

export function ComparisonPage({ slug, lang, onNavigatePath }: ComparisonPageProps) {
  const data = getComparisonBySlug(slug);
  const parentPillar = getPillarBySlug(data.parentPillar);
  const siblingComparisons = COMPARISON_PAGES.filter((c) => c.slug !== data.slug);

  const handleNav = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleExportPdf = () => {
    exportTablePdf({
      lang,
      title: data.title[lang],
      subtitle: `${data.optionA.name[lang]} (${data.optionA.score}/10) vs ${data.optionB.name[lang]} (${data.optionB.score}/10)`,
      columns:
        lang === 'hi'
          ? ['मानदंड', 'भार %', data.optionA.name.hi, data.optionB.name.hi, 'स्रोत']
          : ['Criterion', 'Weight', data.optionA.name.en, data.optionB.name.en, 'Source'],
      rows: data.matrix.map((row) => [
        row.criterion[lang],
        `${row.weight}%`,
        `${row.optionAValue[lang]} (${row.scoreA}/10)`,
        `${row.optionBValue[lang]} (${row.scoreB}/10)`,
        row.sourceNote[lang],
      ]),
      notes: [data.executiveVerdict[lang], data.fairnessDisclosure[lang]],
      signatures: [],
      orientation: 'landscape',
      fileName: `${data.slug}-comparison.pdf`,
    });
  };

  return (
    <div className="mx-auto w-full max-w-full px-4 pt-5 pb-4 sm:px-7 lg:px-10">
      {/* Breadcrumb */}
      <nav
        aria-label={lang === 'hi' ? 'ब्रेडक्रंब' : 'Breadcrumb'}
        className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]"
      >
        <ol className="flex flex-wrap items-center gap-1.5">
          <li>
            <a href="/" onClick={(e) => handleNav(e, '/')} className="hover:text-[var(--accent-primary)]">
              {lang === 'hi' ? 'मुख्य केंद्र' : 'Main Hub'}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li>
            <a
              href={getPillarHref(parentPillar.slug)}
              onClick={(e) => handleNav(e, getPillarHref(parentPillar.slug))}
              className="hover:text-[var(--accent-primary)]"
            >
              {parentPillar.shortTitle[lang]}
            </a>
          </li>
          <li aria-hidden="true">/</li>
          <li aria-current="page" className="font-semibold text-[var(--text-primary)]">
            {data.shortTitle[lang]}
          </li>
        </ol>

        <button
          type="button"
          onClick={handleExportPdf}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1 font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
        >
          <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
          <span>{lang === 'hi' ? 'तुलना PDF डाउनलोड' : 'Download Comparison PDF'}</span>
        </button>
      </nav>

      {/* Answer-First Verdict Banner & Conversion CTA */}
      <section className="welcome-pastel-card overflow-hidden rounded-3xl p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-indigo-700 dark:text-indigo-200">
              <span className="inline-flex items-center gap-1.5">
                <Scale className="h-3.5 w-3.5" aria-hidden="true" />
                {data.kind === 'vs'
                  ? lang === 'hi'
                    ? 'निष्पक्ष तुलना (X vs Y)'
                    : 'Side-by-Side Comparison'
                  : lang === 'hi'
                    ? 'विकल्प तुलना गाइड'
                    : 'Alternatives Guide'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono-tabular">
                ★ {data.aggregateRating.ratingValue}/5 ({data.aggregateRating.reviewCount})
              </span>
              <span aria-hidden="true">·</span>
              <time dateTime={data.updatedISO} className="font-mono-tabular">
                {data.updatedISO}
              </time>
            </div>

            <h2 className="mt-2 text-base font-bold leading-snug tracking-tight text-[#1e1b4b] sm:text-xl dark:text-white">
              {data.shortTitle[lang]}
            </h2>

            <p className="mt-2 flex flex-wrap items-center gap-1.5 text-xs text-[var(--text-secondary)]">
              <span>{lang === 'hi' ? 'संपादित एवं सत्यापित:' : 'Reviewed by'}</span>
              <a
                rel="author"
                href="/about-us#editorial-desk"
                onClick={(e) => handleNav(e, '/about-us#editorial-desk')}
                className="font-semibold text-indigo-700 underline decoration-indigo-300 underline-offset-2 hover:text-indigo-900 dark:text-indigo-300"
              >
                {lang === 'hi' ? 'शाला सहायक संपादकीय डेस्क' : 'ShalaSahayak Editorial Desk'}
              </a>
            </p>

            <p className="mt-3 rounded-2xl border border-indigo-200/80 bg-white/80 p-3.5 text-sm leading-relaxed text-[var(--text-primary)] dark:border-indigo-400/25 dark:bg-slate-900/60">
              <strong className="text-indigo-700 dark:text-indigo-300">
                {lang === 'hi' ? 'त्वरित निष्कर्ष: ' : 'Quick Verdict: '}
              </strong>
              {data.executiveVerdict[lang]}
            </p>
          </div>

          <div className="flex shrink-0 flex-col gap-2.5 lg:w-72">
            <a
              href={data.primaryCta.href}
              onClick={(e) => handleNav(e, data.primaryCta.href)}
              className="nav-pill-active inline-flex h-11 items-center justify-center gap-2 rounded-xl px-4 text-xs font-bold text-white transition-opacity hover:opacity-95"
            >
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              <span>{data.primaryCta.label[lang]}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
            <p className="text-[11px] leading-relaxed text-[var(--text-secondary)]">
              {data.primaryCta.helper[lang]}
            </p>
            <a
              href={data.secondaryCta.href}
              onClick={(e) => handleNav(e, data.secondaryCta.href)}
              className="inline-flex h-9 items-center justify-center gap-1.5 rounded-xl border border-indigo-200/90 bg-white/85 px-4 text-xs font-semibold text-indigo-800 transition-colors hover:bg-white dark:border-indigo-400/30 dark:bg-slate-900/70 dark:text-indigo-200"
            >
              <span>{data.secondaryCta.label[lang]}</span>
              <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </section>

      {/* Side-by-Side Score & Trade-Off Cards */}
      <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-2">
        {[data.optionA, data.optionB].map((opt, idx) => (
          <Card key={idx} padding="lg" className="flex flex-col">
            <div className="flex items-start justify-between gap-3 border-b border-[var(--border-subtle)] pb-3.5">
              <div>
                <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
                  {idx === 0 ? (lang === 'hi' ? 'विकल्प A' : 'Option A') : lang === 'hi' ? 'विकल्प B' : 'Option B'}
                </span>
                <h2 className="mt-0.5 text-base font-bold text-[var(--text-primary)] sm:text-lg">
                  {opt.name[lang]}
                </h2>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">{opt.tagline[lang]}</p>
              </div>
              <div className="flex shrink-0 flex-col items-center rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-1.5 dark:border-emerald-800/60 dark:bg-emerald-950/60">
                <span className="font-mono-tabular text-lg font-bold text-emerald-800 dark:text-emerald-200">
                  {opt.score.toFixed(1)}
                </span>
                <span className="text-[10px] font-semibold text-emerald-700 dark:text-emerald-300">/10</span>
              </div>
            </div>

            <p className="mt-3 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">
                {lang === 'hi' ? 'किसके लिए सर्वश्रेष्ठ: ' : 'Best For: '}
              </strong>
              {opt.bestFor[lang]}
            </p>

            <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300">
                  <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'प्रमुख लाभ' : 'Key Strengths'}</span>
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {opt.pros[lang].map((p, i) => (
                    <li key={i}>• {p}</li>
                  ))}
                </ul>
              </div>

              <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3">
                <h3 className="flex items-center gap-1.5 text-xs font-bold text-amber-700 dark:text-amber-300">
                  <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{lang === 'hi' ? 'सीमाएँ / ध्यान दें' : 'Limitations'}</span>
                </h3>
                <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-[var(--text-secondary)]">
                  {opt.limitations[lang].map((l, i) => (
                    <li key={i}>• {l}</li>
                  ))}
                </ul>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Weighted Feature Comparison Matrix Table */}
      <Card as="section" padding="lg" className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3.5">
          <div>
            <h2 className="flex items-center gap-2 text-base font-bold text-[var(--text-primary)] sm:text-lg">
              <Award className="h-4.5 w-4.5 text-[var(--accent-primary)]" aria-hidden="true" />
              <span>
                {lang === 'hi'
                  ? 'भारित विशेषता तुलना तालिका (Weighted Feature Matrix)'
                  : 'Weighted Feature Comparison Matrix'}
              </span>
            </h2>
            <p className="mt-0.5 text-xs text-[var(--text-muted)]">
              {lang === 'hi'
                ? 'प्रत्येक मानदंड को आधिकारिक राजस्थान नियमों व व्यावहारिक उपयोगिता के आधार पर अंकित किया गया है।'
                : 'Every criterion is scored transparently against official Rajasthan rules and real school/office workflows.'}
            </p>
          </div>
        </div>

        <div className="mt-4 overflow-x-auto">
          <table className="w-full min-w-[680px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] bg-[var(--bg-canvas)] text-[11px] font-bold uppercase tracking-wide text-[var(--text-muted)]">
                <th className="px-3 py-2.5">{lang === 'hi' ? 'मानदंड' : 'Criterion'}</th>
                <th className="px-3 py-2.5 text-center">{lang === 'hi' ? 'भार' : 'Weight'}</th>
                <th className="px-3 py-2.5">{data.optionA.name[lang]}</th>
                <th className="px-3 py-2.5">{data.optionB.name[lang]}</th>
                <th className="px-3 py-2.5">{lang === 'hi' ? 'स्रोत संदर्भ' : 'Source'}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {data.matrix.map((row, idx) => (
                <tr key={idx} className="hover:bg-[var(--bg-subtle)]/50">
                  <td className="px-3 py-3 font-semibold text-[var(--text-primary)]">
                    {row.criterion[lang]}
                  </td>
                  <td className="px-3 py-3 text-center font-mono-tabular font-semibold text-[var(--text-muted)]">
                    {row.weight}%
                  </td>
                  <td className="px-3 py-3 text-[var(--text-secondary)]">
                    <div>{row.optionAValue[lang]}</div>
                    <span className="mt-1 inline-block font-mono-tabular text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                      {row.scoreA}/10
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[var(--text-secondary)]">
                    <div>{row.optionBValue[lang]}</div>
                    <span className="mt-1 inline-block font-mono-tabular text-[11px] font-bold text-sky-700 dark:text-sky-300">
                      {row.scoreB}/10
                    </span>
                  </td>
                  <td className="px-3 py-3 text-[11px] text-[var(--text-muted)]">
                    {row.sourceNote[lang]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Fairness Guidelines & Citations */}
        <div className="mt-5 rounded-xl border border-emerald-200/80 bg-emerald-50/55 p-4 dark:border-emerald-900/60 dark:bg-emerald-950/35">
          <p className="flex items-start gap-2 text-xs leading-relaxed text-emerald-950 dark:text-emerald-100">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
            <span>{data.fairnessDisclosure[lang]}</span>
          </p>
          <div className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 pl-6 text-[11px] text-emerald-900/80 dark:text-emerald-200/80">
            <strong className="font-semibold">
              {lang === 'hi' ? 'प्रमुख संदर्भ:' : 'Primary Sources:'}
            </strong>
            {data.citations.map((c, i) => (
              <span key={i}>
                {c.label} ({c.authority})
              </span>
            ))}
          </div>
        </div>
      </Card>

      {/* Sibling Comparisons & Parent Pillar Links */}
      <Card as="section" padding="md" className="mt-6">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
          <h2 className="flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
            <Layers className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
            <span>
              {lang === 'hi' ? 'अन्य निष्पक्ष तुलना गाइड' : 'More Rajasthan Education Comparisons'}
            </span>
          </h2>
          <a
            href={getTopicalMapHref()}
            onClick={(e) => handleNav(e, getTopicalMapHref())}
            className="text-xs font-semibold text-[var(--accent-primary)] hover:underline"
          >
            {lang === 'hi' ? 'टॉपिकल मैप देखें' : 'View Topical Map'}
          </a>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-3 md:grid-cols-3">
          {siblingComparisons.map((sib) => {
            const href = getComparisonHref(sib.slug);
            return (
              <a
                key={sib.slug}
                href={href}
                onClick={(e) => handleNav(e, href)}
                className="group rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-colors hover:border-[var(--accent-primary)]"
              >
                <h3 className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {sib.shortTitle[lang]}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] text-[var(--text-secondary)]">
                  {sib.executiveVerdict[lang]}
                </p>
              </a>
            );
          })}
        </div>
      </Card>
    </div>
  );
}
