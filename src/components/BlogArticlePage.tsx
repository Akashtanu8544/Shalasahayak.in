import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  FileCheck2,
  FileDown,
  FileText,
  Printer,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  BLOG_POSTS,
  getBlogCategoryMeta,
  getBlogPostBySlug,
  type BlogPost,
  type BlogPostSlug,
} from '../data/blogPosts';
import { getCalculatorTools, getFormatTools } from '../data/toolDirectory';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';
import { DEFAULT_SITE_ORIGIN } from '../utils/siteConstants';
import { PortalLoginDeck } from './PortalLoginDeck';
import { RichTileSvg } from './RichColorIcons';
import { SocialFollowPanel } from './SocialFollowPanel';
import { SocialShareBar } from './SocialShareBar';

interface BlogArticlePageProps {
  slug: BlogPostSlug;
  lang: Language;
  onNavigatePath: (path: string) => void;
}

/**
 * Splits a long paragraph cleanly into shorter scannable chunks (2–3 sentences max on mobile).
 */
function splitShortParagraphs(text: string): string[] {
  const clean = text.trim();
  if (!clean) return [];
  if (clean.length <= 220) return [clean];
  const sentences = clean.match(/[^.।!?]+[.।!?]+(\s|$)/g);
  if (!sentences || sentences.length <= 2) return [clean];
  const chunks: string[] = [];
  let buf = '';
  for (const s of sentences) {
    if (buf.length > 0 && buf.length + s.length > 220) {
      chunks.push(buf.trim());
      buf = s;
    } else {
      buf += s;
    }
  }
  if (buf.trim()) chunks.push(buf.trim());
  return chunks;
}

/**
 * Renders a step/bullet line with the leading action verb or label bolded
 * (e.g. "Step 1 — Property Details: ..." or "Update Profile: ...").
 */
function renderBoldActionBullet(text: string): React.ReactNode {
  const colonIdx = text.indexOf(':');
  if (colonIdx > 0 && colonIdx <= 64) {
    const head = text.slice(0, colonIdx + 1);
    const tail = text.slice(colonIdx + 1).trim();
    return (
      <>
        <strong className="font-bold text-[var(--text-primary)]">{head}</strong>{' '}
        <span>{tail}</span>
      </>
    );
  }
  const dashIdx = text.indexOf(' — ');
  if (dashIdx > 0 && dashIdx <= 64) {
    const head = text.slice(0, dashIdx);
    const tail = text.slice(dashIdx + 3).trim();
    return (
      <>
        <strong className="font-bold text-[var(--text-primary)]">{head}:</strong>{' '}
        <span>{tail}</span>
      </>
    );
  }
  return <span>{text}</span>;
}

/**
 * Derives 3 concise TL;DR bullets (Effective Date, Key Rule/Rate, Applicability)
 * from explicit post.tldr or existing metadata so every blog article supports Section 1.
 */
function getTldrBullets(post: BlogPost, isHi: boolean): Array<{ label: string; value: string }> {
  if (post.tldr) {
    return [
      {
        label: isHi ? 'प्रभावी / अद्यतन तिथि' : 'Effective Date',
        value: isHi ? post.tldr.effectiveDateHi : post.tldr.effectiveDateEn,
      },
      {
        label: isHi ? 'मुख्य नियम / दर' : 'Key Rule / Rate',
        value: isHi ? post.tldr.keyRuleHi : post.tldr.keyRuleEn,
      },
      {
        label: isHi ? 'लागू क्षेत्र / पात्रता' : 'Applicability',
        value: isHi ? post.tldr.applicabilityHi : post.tldr.applicabilityEn,
      },
    ];
  }

  const desc = (isHi ? post.metaDescriptionHi : post.metaDescriptionEn).trim();
  const shortRule = desc.length > 145 ? `${desc.slice(0, 142).trimEnd()}…` : desc;

  return [
    {
      label: isHi ? 'प्रभावी / अद्यतन तिथि' : 'Effective Date',
      value: isHi
        ? `अद्यतन: ${post.updatedISO} (${post.officialRef.split('·')[0].trim()})`
        : `Verified ${post.updatedISO} · ${post.officialRef.split('·')[0].trim()}`,
    },
    {
      label: isHi ? 'मुख्य नियम / दर' : 'Key Rule / Rate',
      value: shortRule,
    },
    {
      label: isHi ? 'लागू क्षेत्र / पात्रता' : 'Applicability',
      value: isHi
        ? 'राजस्थान राजकीय विद्यालय शिक्षक, संस्थाप्रधान, PEEO एवं DDO कार्यालय'
        : 'Rajasthan Govt. school teachers, Principals, PEEOs & DDO offices',
    },
  ];
}

export function BlogArticlePage({ slug, lang, onNavigatePath }: BlogArticlePageProps) {
  const isHi = lang === 'hi';
  const post = getBlogPostBySlug(slug) ?? BLOG_POSTS[0];
  const catMeta = getBlogCategoryMeta(post.category);
  const morePosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);
  const [pdfPreviewOpen, setPdfPreviewOpen] = useState(false);

  const tldrBullets = getTldrBullets(post, isHi);

  // Sync valid FAQPage JSON-LD (Question & Answer rich snippet schema) matching the visible FAQ section
  useEffect(() => {
    const validFaqs = post.faqs
      .map((faq) => ({
        question: (isHi ? faq.qHi : faq.qEn).trim(),
        answer: (isHi ? faq.aHi : faq.aEn).trim(),
      }))
      .filter((item) => item.question.length > 0 && item.answer.length > 0);

    const existing = document.getElementById('ld-faq');
    if (validFaqs.length === 0) {
      if (existing) existing.remove();
      return;
    }

    const canonicalUrl = `${DEFAULT_SITE_ORIGIN}${isHi ? '/hi' : ''}/blog/${post.slug}`;
    const faqSchema = {
      '@context': 'https://schema.org',
      '@type': 'FAQPage',
      '@id': `${canonicalUrl}#faq`,
      inLanguage: isHi ? 'hi-IN' : 'en-IN',
      mainEntity: validFaqs.map((item) => ({
        '@type': 'Question',
        name: item.question,
        acceptedAnswer: {
          '@type': 'Answer',
          text: item.answer,
        },
      })),
    };

    let scriptEl = existing as HTMLScriptElement | null;
    if (!scriptEl) {
      scriptEl = document.createElement('script');
      scriptEl.type = 'application/ld+json';
      scriptEl.id = 'ld-faq';
      document.head.appendChild(scriptEl);
    }
    scriptEl.textContent = JSON.stringify(faqSchema);

    return () => {
      const node = document.getElementById('ld-faq');
      if (node) node.remove();
    };
  }, [post.faqs, post.slug, isHi]);

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleExportGuidePdf = (pdfLang: Language) => {
    const useHi = pdfLang === 'hi';
    const payload = {
      title: useHi ? post.titleHi : post.titleEn,
      subtitle: `${post.officialRef} · ShalaSahayak.in`,
      metaRows: [
        { label: useHi ? 'श्रेणी' : 'Category', value: useHi ? catMeta.labelHi : catMeta.labelEn },
        { label: useHi ? 'अद्यतन तिथि' : 'Last Verified', value: post.updatedISO },
        { label: useHi ? 'संपादकीय स्रोत' : 'Author', value: 'ShalaSahayak Editorial Desk' },
      ],
      columns: useHi ? post.referenceTable.headersHi : post.referenceTable.headersEn,
      rows: post.referenceTable.rows,
      notes: post.sections.map(
        (s) => `${useHi ? s.headingHi : s.headingEn}: ${useHi ? s.bodyHi : s.bodyEn}`
      ),
      signatures: [],
      orientation: 'landscape' as const,
      fileName: `${post.slug}-${pdfLang}.pdf`,
      lang: pdfLang,
    };

    if (useHi) {
      printBilingualPdfSheet(payload);
    } else {
      exportTablePdf(payload);
    }
  };

  // Build flat numbered workflow steps for Section 3 (preserves every section & bullet cleanly)
  const stepBlocks = post.sections.map((sec, idx) => ({
    stepNumber: idx + 1,
    heading: isHi ? sec.headingHi : sec.headingEn,
    paragraphs: splitShortParagraphs(isHi ? sec.bodyHi : sec.bodyEn),
    bullets: (isHi ? sec.bulletsHi : sec.bulletsEn) ?? [],
  }));

  const top5Tools = getFormatTools().slice(0, 5);
  const top5Calcs = getCalculatorTools().slice(0, 5);

  return (
    <div className="mx-auto w-full max-w-[1440px] px-4 py-5 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_320px] xl:grid-cols-[minmax(0,1fr)_344px]">
        <article
          lang={isHi ? 'hi' : 'en'}
          className={`ss-blog-article min-w-0 ${
            isHi ? 'lang-hi' : ''
          }`}
        >
      {/* Compact Breadcrumb & Bilingual PDF Print/Download */}
      <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-1.5">
          <a
            href="/"
            onClick={(e) => handleLink(e, '/')}
            className="hover:text-[var(--accent-primary)]"
          >
            {isHi ? 'होम' : 'Home'}
          </a>
          <span aria-hidden="true">/</span>
          <a
            href="/blogs"
            onClick={(e) => handleLink(e, '/blogs')}
            className="hover:text-[var(--accent-primary)]"
          >
            {isHi ? 'ब्लॉग्स' : 'Blogs'}
          </a>
          <span aria-hidden="true">/</span>
          <span className="font-semibold text-[var(--text-secondary)]">
            {isHi ? catMeta.labelHi : catMeta.labelEn}
          </span>
        </nav>

        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleExportGuidePdf('hi')}
            title={isHi ? 'प्रिंट-अनुकूल हिंदी PDF' : 'Print-friendly Hindi PDF'}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 shadow-2xs transition-colors hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/60"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>हिंदी PDF</span>
          </button>
          <button
            type="button"
            onClick={() => handleExportGuidePdf('en')}
            title={isHi ? 'अंग्रेजी PDF डाउनलोड' : 'Download English PDF'}
            className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>EN PDF</span>
          </button>
        </div>
      </div>

      {/* Bikaner Sandstone Dotted Hero with Sharing Strip Instilled on Top */}
      <header className="rj-hero-base rj-hero-bikaner rounded-3xl p-5 text-center sm:p-7">
        <p className="text-xs font-extrabold uppercase tracking-wider text-red-800 dark:text-rose-300">
          <span>{isHi ? 'बीकानेर · ' : 'Bikaner · '}</span>
          <span>{isHi ? catMeta.labelHi : catMeta.labelEn}</span>
          <span aria-hidden="true"> · </span>
          <span className="tabular-nums">
            {post.readMinutes} {isHi ? 'मिनट पढ़ें' : 'min read'}
          </span>
          <span aria-hidden="true"> · </span>
          <time dateTime={post.updatedISO} className="tabular-nums">
            {post.updatedISO}
          </time>
        </p>

        <h1 className="mx-auto mt-2 max-w-3xl text-[1.5rem] font-extrabold leading-tight tracking-tight text-[#1f1215] sm:text-[2rem] dark:text-rose-50">
          {isHi ? post.titleHi : post.titleEn}
        </h1>

        <p className="mx-auto mt-2.5 max-w-2xl text-[0.95em] text-[#4c2e34] dark:text-rose-100/85">
          {isHi ? post.metaDescriptionHi : post.metaDescriptionEn}
        </p>

        <div className="mt-3 flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-xs text-[#6b424b] dark:text-rose-200/80">
          <a
            rel="author"
            href="/about-us#editorial-desk"
            onClick={(e) => handleLink(e, '/about-us#editorial-desk')}
            className="font-bold text-[#1f1215] underline-offset-2 hover:underline dark:text-white"
          >
            {isHi ? 'शाला सहायक संपादकीय टीम' : 'ShalaSahayak Editorial Team'}
          </a>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
            <span>{post.officialRef}</span>
          </span>
        </div>

        {/* Sharing Strip Instilled INSIDE Hero Page */}
        <div className="mt-5 border-t border-rose-200/70 pt-4 dark:border-rose-800/50">
          <SocialShareBar
            title={isHi ? post.titleHi : post.titleEn}
            url={`${DEFAULT_SITE_ORIGIN}${isHi ? '/hi' : ''}/blog/${post.slug}`}
            lang={lang}
            compact
          />
        </div>
      </header>

      {/* =================================================================
          SECTION 1: Top TL;DR Box (3 Concise Bullets + Full-Width Primary CTA)
         ================================================================= */}
      <section
        aria-label={isHi ? 'मुख्य सारांश (TL;DR)' : 'TL;DR Quick Summary'}
        className="ss-blog-tldr my-5 p-4 sm:p-6"
      >
        <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wide text-amber-900 dark:text-amber-300">
          <Sparkles className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>{isHi ? 'मुख्य सारांश — एक नज़र में (TL;DR)' : 'Quick Summary — TL;DR'}</span>
        </div>

        <ul className="mt-3.5 space-y-2.5 text-[0.94em] text-[var(--text-primary)]">
          {tldrBullets.map((item, idx) => (
            <li key={idx} className="flex items-start gap-2.5">
              <CheckCircle2
                className="mt-1 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300"
                aria-hidden="true"
              />
              <span>
                <strong className="font-bold">{item.label}:</strong>{' '}
                <span className="text-[#1f2937] dark:text-slate-100">{item.value}</span>
              </span>
            </li>
          ))}
        </ul>

        <div className="mt-4">
          <a
            href={post.primaryTool.href}
            onClick={(e) => handleLink(e, post.primaryTool.href)}
            className="ss-blog-cta-btn"
          >
            <Calculator className="h-4.5 w-4.5 shrink-0" aria-hidden="true" />
            <span>{isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn}</span>
            <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </a>
        </div>
      </section>

      {/* Sharing strip moved into Hero banner above */}

      {/* Attached Official Government Circular PDF Viewer & Download */}
      {post.officialPdf && (
        <section
          aria-label={isHi ? 'आधिकारिक परिपत्र PDF' : 'Official Circular PDF'}
          className="my-5 overflow-hidden rounded-2xl border border-amber-300/80 bg-[var(--bg-surface)] shadow-[var(--tile-shadow)] dark:border-amber-500/35"
        >
          <div className="flex flex-col justify-between gap-3 bg-amber-50/80 p-4 sm:flex-row sm:items-center sm:px-5 dark:bg-amber-950/35">
            <div className="flex min-w-0 items-start gap-3">
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-500 text-white shadow-xs">
                <FileText className="h-5 w-5" aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <h2 className="text-sm font-bold text-[var(--text-primary)]">
                  {isHi ? post.officialPdf.titleHi : post.officialPdf.titleEn}
                </h2>
                <p className="mt-0.5 text-xs tabular-nums text-[var(--text-secondary)]">
                  {isHi ? post.officialPdf.metaHi : post.officialPdf.metaEn}
                </p>
              </div>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setPdfPreviewOpen((v) => !v)}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-300 bg-white px-3 text-xs font-bold text-amber-950 hover:bg-amber-100/70 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200"
              >
                {pdfPreviewOpen ? (
                  <ChevronUp className="h-3.5 w-3.5" />
                ) : (
                  <ChevronDown className="h-3.5 w-3.5" />
                )}
                <span>
                  {pdfPreviewOpen
                    ? isHi
                      ? 'प्रीव्यू बंद करें'
                      : 'Hide Preview'
                    : isHi
                      ? 'यहीं PDF देखें'
                      : 'Preview PDF'}
                </span>
              </button>
              <a
                href={post.officialPdf.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-white px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-indigo-400 dark:bg-slate-900"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>{isHi ? 'खोलें' : 'Open'}</span>
              </a>
              <a
                href={post.officialPdf.url}
                download
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl bg-[#111827] px-3.5 text-xs font-bold text-white hover:bg-[#1e293b] dark:bg-[#fde785] dark:text-[#111827]"
              >
                <FileDown className="h-3.5 w-3.5" />
                <span>{isHi ? 'PDF डाउनलोड' : 'Download PDF'}</span>
              </a>
            </div>
          </div>
          {pdfPreviewOpen && (
            <div className="border-t border-amber-200/80 bg-slate-100 p-2 sm:p-3 dark:border-amber-900/50 dark:bg-slate-950">
              <object
                data={`${post.officialPdf.url}#view=FitH`}
                type="application/pdf"
                aria-label={isHi ? post.officialPdf.titleHi : post.officialPdf.titleEn}
                className="h-[460px] w-full rounded-xl border border-[var(--border-subtle)] bg-white sm:h-[640px]"
              >
                <div className="flex flex-col items-center justify-center gap-3 p-6 text-center">
                  <p className="text-sm font-semibold text-[var(--text-primary)]">
                    {isHi
                      ? 'इस मोबाइल ब्राउज़र में इनलाइन प्रीव्यू उपलब्ध नहीं है।'
                      : 'Inline PDF preview is not supported in this browser.'}
                  </p>
                  <a
                    href={post.officialPdf.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="ss-blog-cta-btn max-w-xs"
                  >
                    <FileDown className="h-4 w-4" />
                    <span>{isHi ? 'आधिकारिक PDF खोलें' : 'Open Official PDF'}</span>
                  </a>
                </div>
              </object>
            </div>
          )}
        </section>
      )}

      {/* Optional Portal Login Launcher (for SSO / ShalaDarpan / RajKaj guides) */}
      {post.portalLauncher && (
        <PortalLoginDeck
          lang={lang}
          pagePath={`/blog/${post.slug}`}
          groupTitle={post.portalLauncher.groupTitle}
          items={post.portalLauncher.items}
          showServerChecker={post.portalLauncher.showServerChecker}
          onNavigatePath={onNavigatePath}
        />
      )}

      {/* =================================================================
          SECTION 2: Rule Comparison Table (Mobile-Scrollable, tabular-nums)
         ================================================================= */}
      <section
        aria-label={isHi ? 'नियम तुलना तालिका' : 'Rule Comparison Table'}
        className="my-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-6"
      >
        <div className="mb-3 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[1.125rem] font-bold text-[var(--text-primary)] sm:text-[1.25rem]">
            {isHi ? post.referenceTable.captionHi : post.referenceTable.captionEn}
          </h2>
          <span className="text-[11px] font-medium text-[var(--text-muted)] sm:hidden">
            {isHi ? '← दाएँ-बाएँ स्क्रॉल करें →' : '← Swipe table →'}
          </span>
        </div>

        <div className="ss-blog-table-wrap">
          <table className="ss-blog-table">
            <thead>
              <tr>
                {(isHi ? post.referenceTable.headersHi : post.referenceTable.headersEn).map((h, i) => (
                  <th key={i} scope="col">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {post.referenceTable.rows.map((row, rIdx) => (
                <tr key={rIdx}>
                  {row.map((cell, cIdx) => (
                    <td key={cIdx}>{cell}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      {/* =================================================================
          SECTION 3: Step-by-Step Workflow (Numbered, Bold Verbs, Short Copy)
         ================================================================= */}
      <section
        aria-label={isHi ? 'चरणबद्ध कार्यप्रणाली' : 'Step-by-Step Workflow'}
        className="my-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-7"
      >
        <h2 className="mb-4 text-[1.15rem] font-bold text-[var(--text-primary)] sm:text-[1.3rem]">
          {isHi ? 'चरणबद्ध प्रक्रिया एवं नियम (Step-by-Step)' : 'Step-by-Step Workflow & Rules'}
        </h2>

        <ol className="ss-blog-steps">
          {stepBlocks.map((block) => {
            const cleanHeading = block.heading.replace(/^\d+\.\s*/, '');
            return (
              <li key={block.stepNumber} className="ss-blog-step-item">
                <span className="ss-blog-step-num" aria-hidden="true">
                  {block.stepNumber}
                </span>
                <div className="ss-blog-prose min-w-0 flex-1">
                  <h3 className="text-[1.02em] font-bold text-[var(--text-primary)]">
                    <span className="text-[var(--accent-primary)]">
                      {isHi ? `चरण ${block.stepNumber}: ` : `Step ${block.stepNumber}: `}
                    </span>
                    {cleanHeading}
                  </h3>

                  <div className="mt-2 text-[0.94em] text-[var(--text-secondary)]">
                    {block.paragraphs.map((pText, pIdx) => (
                      <p key={pIdx}>{pText}</p>
                    ))}
                  </div>

                  {block.bullets.length > 0 && (
                    <ul className="mt-3 space-y-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-3.5 text-[0.9em] text-[var(--text-secondary)]">
                      {block.bullets.map((b, bIdx) => (
                        <li key={bIdx} className="flex items-start gap-2">
                          <CheckCircle2
                            className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-primary)]"
                            aria-hidden="true"
                          />
                          <span>{renderBoldActionBullet(b)}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </li>
            );
          })}
        </ol>

        <div className="mt-5 rounded-2xl border border-indigo-200/70 bg-indigo-50/55 p-4 text-[0.86em] text-[var(--text-secondary)] dark:border-indigo-500/25 dark:bg-indigo-950/30">
          <strong className="font-bold text-[var(--text-primary)]">
            {isHi ? 'कार्यालय एवं DDO नोट: ' : 'Staffroom & DDO Note: '}
          </strong>
          {isHi
            ? 'अंतिम बिल या सेवा प्रविष्टि से पूर्व संबंधित नवीनतम आधिकारिक परिपत्र की एक बार पुष्टि अवश्य कर लें।'
            : 'Always double-check the latest official Gazette or Finance Department circular before submitting a final bill or service entry.'}
        </div>
      </section>

      {/* =================================================================
          SECTION 4: Documents & Forms Checklist (Downloadable Templates/Links)
         ================================================================= */}
      <section
        aria-label={isHi ? 'आवश्यक दस्तावेज़ एवं प्रपत्र चेकलिस्ट' : 'Documents & Forms Checklist'}
        className="ss-blog-checklist my-6 p-4 sm:p-6"
      >
        <div className="mb-3.5 flex items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">
            <FileCheck2 className="h-4.5 w-4.5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="text-[1.1rem] font-bold text-[var(--text-primary)] sm:text-[1.2rem]">
              {isHi
                ? 'आवश्यक दस्तावेज़, आदेश एवं प्रपत्र चेकलिस्ट'
                : 'Documents & Forms Checklist'}
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {isHi
                ? 'सीधे डाउनलोड करने योग्य शाला सहायक टूल एवं प्रिंटेबल प्रपत्र'
                : 'Direct links to downloadable ShalaSahayak templates & tools'}
            </p>
          </div>
        </div>

        <ul className="space-y-2.5">
          {post.officialPdf && (
            <li>
              <a
                href={post.officialPdf.url}
                download
                className="group flex items-start justify-between gap-3 rounded-xl border border-amber-300/80 bg-amber-50/60 p-3.5 transition-colors hover:bg-amber-100/70 dark:border-amber-500/35 dark:bg-amber-950/30"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-amber-700 dark:text-amber-300"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[0.92em] font-bold text-[var(--text-primary)]">
                      {isHi ? post.officialPdf.titleHi : post.officialPdf.titleEn}
                    </p>
                    <p className="mt-0.5 text-xs tabular-nums text-[var(--text-secondary)]">
                      {isHi ? post.officialPdf.metaHi : post.officialPdf.metaEn}
                    </p>
                  </div>
                </div>
                <FileDown className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-300" />
              </a>
            </li>
          )}

          <li>
            <a
              href={post.primaryTool.href}
              onClick={(e) => handleLink(e, post.primaryTool.href)}
              className="group flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
            >
              <div className="flex items-start gap-2.5 min-w-0">
                <CheckCircle2
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="text-[0.92em] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                    {isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn}
                  </p>
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {isHi ? post.primaryTool.noteHi : post.primaryTool.noteEn}
                  </p>
                </div>
              </div>
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
            </a>
          </li>

          {post.relatedTools.map((tool) => (
            <li key={tool.href}>
              <a
                href={tool.href}
                onClick={(e) => handleLink(e, tool.href)}
                className="group flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-colors hover:border-[var(--accent-primary)] hover:bg-[var(--bg-surface)]"
              >
                <div className="flex items-start gap-2.5 min-w-0">
                  <CheckCircle2
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-emerald-600 dark:text-emerald-400"
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-[0.92em] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                      {isHi ? tool.titleHi : tool.titleEn}
                    </p>
                    <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                      {isHi ? tool.noteHi : tool.noteEn}
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* =================================================================
          SECTION 5: Collapsible Bilingual FAQ (<details> Accordions)
         ================================================================= */}
      <section
        aria-label={isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQs)' : 'Frequently Asked Questions'}
        className="my-6 rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] sm:p-6"
      >
        <h2 className="mb-1 text-[1.1rem] font-bold text-[var(--text-primary)] sm:text-[1.2rem]">
          {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQs)' : 'Frequently Asked Questions (FAQs)'}
        </h2>
        <p className="mb-3 text-xs text-[var(--text-muted)]">
          {isHi
            ? 'उत्तर देखने के लिए किसी भी प्रश्न पर टैप करें'
            : 'Tap any question to expand the answer'}
        </p>

        <div>
          {post.faqs.map((faq, idx) => (
            <details key={idx} className="ss-blog-faq-item">
              <summary className="ss-blog-faq-summary text-[0.95em]">
                <span>{isHi ? faq.qHi : faq.qEn}</span>
                <ChevronDown className="ss-blog-faq-chevron h-4.5 w-4.5" aria-hidden="true" />
              </summary>
              <div className="ss-blog-faq-answer text-[0.92em]">
                <p>{isHi ? faq.aHi : faq.aEn}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      {/* Bottom Navigation + Dual Language PDF Actions */}
      <div className="my-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-4 py-3.5 shadow-[var(--tile-shadow)] sm:px-5">
        <a
          href="/blogs"
          onClick={(e) => handleLink(e, '/blogs')}
          className="inline-flex min-h-[38px] items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isHi ? 'सभी ब्लॉग्स देखें' : 'All Articles'}
        </a>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExportGuidePdf('hi')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>हिंदी PDF</span>
          </button>
          <button
            type="button"
            onClick={() => handleExportGuidePdf('en')}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>EN PDF</span>
          </button>
        </div>
      </div>

      {/* Bottom 3D Share Bar (with Share-as-Image snapshot) */}
      <div className="my-5">
        <SocialShareBar
          title={isHi ? post.titleHi : post.titleEn}
          url={`${DEFAULT_SITE_ORIGIN}${isHi ? '/hi' : ''}/blog/${post.slug}`}
          lang={lang}
        />
      </div>

      {/* More Editorial Guides */}
      <section className="mt-7">
        <h2 className="mb-3.5 flex items-center gap-2 text-base font-bold text-[var(--text-primary)]">
          <BookOpen className="h-4.5 w-4.5 text-[var(--accent-primary)]" />
          {isHi ? 'आगे पढ़ने योग्य अन्य गाइड्स' : 'More Practical Teacher Guides'}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {morePosts.map((other) => (
            <a
              key={other.slug}
              href={`/blog/${other.slug}`}
              onClick={(e) => handleLink(e, `/blog/${other.slug}`)}
              className="group rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 shadow-[var(--tile-shadow)] transition-all hover:-translate-y-0.5 hover:border-indigo-300 dark:hover:border-indigo-500/45"
            >
              <p className="text-[11px] font-semibold text-indigo-600 dark:text-indigo-300">
                {isHi
                  ? getBlogCategoryMeta(other.category).labelHi
                  : getBlogCategoryMeta(other.category).labelEn}
              </p>
              <p className="mt-1 text-[0.88em] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                {isHi ? other.titleHi : other.titleEn}
              </p>
            </a>
          ))}
        </div>
      </section>
    </article>

    {/* RIGHT SIDEBAR: Top 5 Tools · Top 5 Calculators · Social Media Follow */}
    <aside
      aria-label={isHi ? 'टॉप 5 टूल्स, कैलकुलेटर व सोशल मीडिया' : 'Top 5 Tools, Calculators & Social Media'}
      className="space-y-5 lg:sticky lg:top-20 lg:self-start"
    >
      {/* Top 5 Tools */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 shadow-[var(--tile-shadow)]">
        <h2 className="mb-3 border-b border-[var(--border-subtle)] pb-2 text-center text-sm font-extrabold text-[var(--text-primary)]">
          {isHi ? 'टॉप 5 टूल्स व प्रपत्र' : 'Top 5 Tools & Formats'}
        </h2>
        <ul className="space-y-2">
          {top5Tools.map((tool) => (
            <li key={tool.key}>
              <a
                href={tool.href}
                onClick={(e) => handleLink(e, tool.href)}
                className="haptic-tap flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 transition-colors hover:border-[var(--accent-primary)]"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-white ring-1 ring-slate-200 dark:bg-slate-800 dark:ring-slate-700">
                  <RichTileSvg icon={tool.icon} className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold leading-snug text-[var(--text-primary)]">
                  {tool.title[lang]}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Top 5 Calculators */}
      <section className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4.5 shadow-[var(--tile-shadow)]">
        <h2 className="mb-3 border-b border-[var(--border-subtle)] pb-2 text-center text-sm font-extrabold text-[var(--text-primary)]">
          {isHi ? 'टॉप 5 कैलकुलेटर' : 'Top 5 Calculators'}
        </h2>
        <ul className="space-y-2">
          {top5Calcs.map((tool) => (
            <li key={tool.key}>
              <a
                href={tool.href}
                onClick={(e) => handleLink(e, tool.href)}
                className="haptic-tap flex items-center gap-2.5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 py-2.5 transition-colors hover:border-blue-500"
              >
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-blue-50 ring-1 ring-blue-200 dark:bg-blue-950/60 dark:ring-blue-800/60">
                  <RichTileSvg icon={tool.icon} className="h-5 w-5" />
                </span>
                <span className="text-xs font-bold leading-snug text-[var(--text-primary)]">
                  {tool.title[lang]}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </section>

      {/* Social Media Follow */}
      <SocialFollowPanel lang={lang} />
    </aside>
  </div>
</div>
  );
}
