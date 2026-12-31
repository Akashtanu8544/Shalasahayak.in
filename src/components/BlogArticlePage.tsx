import { useEffect } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Calculator,
  CheckCircle2,
  FileDown,
  Printer,
  ShieldCheck,
} from 'lucide-react';
import {
  BLOG_POSTS,
  getBlogCategoryMeta,
  getBlogPostBySlug,
  type BlogPostSlug,
} from '../data/blogPosts';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';
import { DEFAULT_SITE_ORIGIN } from '../utils/siteConstants';
import { PortalLoginDeck } from './PortalLoginDeck';
import { SocialShareBar } from './SocialShareBar';

interface BlogArticlePageProps {
  slug: BlogPostSlug;
  lang: Language;
  onNavigatePath: (path: string) => void;
}

export function BlogArticlePage({ slug, lang, onNavigatePath }: BlogArticlePageProps) {
  const isHi = lang === 'hi';
  const post = getBlogPostBySlug(slug) ?? BLOG_POSTS[0];
  const catMeta = getBlogCategoryMeta(post.category);
  const morePosts = BLOG_POSTS.filter((p) => p.slug !== post.slug).slice(0, 3);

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
      notes: post.sections.map((s) => `${useHi ? s.headingHi : s.headingEn}: ${useHi ? s.bodyHi : s.bodyEn}`),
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

  return (
    <article className="mx-auto w-full max-w-[920px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Breadcrumb & PDF Save */}
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--text-muted)]">
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5">
          <a href="/" onClick={(e) => handleLink(e, '/')} className="hover:text-[var(--accent-primary)]">
            {isHi ? 'होम' : 'Home'}
          </a>
          <span>/</span>
          <a href="/blogs" onClick={(e) => handleLink(e, '/blogs')} className="hover:text-[var(--accent-primary)]">
            {isHi ? 'ब्लॉग्स एवं गाइड्स' : 'Blogs & Guides'}
          </a>
          <span>/</span>
          <span className="font-semibold text-[var(--text-secondary)]">
            {isHi ? catMeta.labelHi : catMeta.labelEn}
          </span>
        </nav>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => handleExportGuidePdf('hi')}
            title={isHi ? 'प्रिंट-अनुकूल हिंदी PDF' : 'Print-friendly Hindi PDF'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3 py-1.5 text-xs font-bold text-amber-950 shadow-2xs transition-colors hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-900/60"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>हिंदी PDF</span>
          </button>
          <button
            type="button"
            onClick={() => handleExportGuidePdf('en')}
            title={isHi ? 'अंग्रेजी PDF डाउनलोड' : 'Download English PDF'}
            className="inline-flex items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] shadow-2xs transition-colors hover:border-[var(--accent-primary)] hover:text-[var(--accent-primary)]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>EN PDF</span>
          </button>
        </div>
      </div>

      {/* Unified Luminous Pastel Article Header */}
      <header className="welcome-pastel-card rounded-3xl p-6 sm:p-8">
        <p className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
          {isHi ? catMeta.labelHi : catMeta.labelEn} · {post.readMinutes}{' '}
          {isHi ? 'मिनट पढ़ें' : 'min read'} · {isHi ? 'अद्यतन:' : 'Updated'} {post.updatedISO}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {isHi ? post.titleHi : post.titleEn}
        </h1>
        <p className="mt-3 max-w-[70ch] text-[15px] leading-7 text-[var(--text-secondary)]">
          {isHi ? post.metaDescriptionHi : post.metaDescriptionEn}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-[var(--text-muted)]">
          <span>
            {isHi ? 'लिखा एवं सत्यापित:' : 'Written & reviewed by'}{' '}
            <a
              rel="author"
              href="/about-us#editorial-desk"
              onClick={(e) => handleLink(e, '/about-us#editorial-desk')}
              className="font-semibold text-[var(--text-primary)] underline-offset-2 hover:text-[var(--accent-primary)] hover:underline"
            >
              {isHi ? 'शाला सहायक संपादकीय टीम' : 'ShalaSahayak Editorial Team'}
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {post.officialRef}
          </span>
        </div>
      </header>

      {/* 3D Original Share Bar (Telegram, WhatsApp, X, Copy Link) */}
      <div className="my-4">
        <SocialShareBar
          title={isHi ? post.titleHi : post.titleEn}
          url={`${DEFAULT_SITE_ORIGIN}${isHi ? '/hi' : ''}/blog/${post.slug}`}
          lang={lang}
          compact
        />
      </div>

      {/* Minimalistic Icon-Based Login Launcher (for portal-login editorial blogs) */}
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

      {/* Companion Utility Action Bar */}
      <div className="my-6 flex flex-col justify-between gap-4 rounded-2xl border border-indigo-200/75 bg-white p-5 shadow-[var(--tile-shadow)] sm:flex-row sm:items-center dark:border-indigo-500/25 dark:bg-[#141c33]">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-300">
            {isHi ? 'साथ दिया गया उपयोगी टूल' : 'Companion Calculator / Tool'}
          </p>
          <h2 className="mt-0.5 text-base font-bold text-[var(--text-primary)]">
            {isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn}
          </h2>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--text-secondary)]">
            {isHi ? post.primaryTool.noteHi : post.primaryTool.noteEn}
          </p>
        </div>
        <a
          href={post.primaryTool.href}
          onClick={(e) => handleLink(e, post.primaryTool.href)}
          className="nav-pill-active inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-xl px-5 text-xs font-bold text-white transition-all hover:brightness-105"
        >
          <Calculator className="h-4 w-4" />
          {isHi ? 'टूल खोलें' : 'Open Tool'}
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Main Editorial Reading Card */}
      <div className="rounded-3xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-8">
        {/* Worked Official Reference Table */}
        <section className="mb-8">
          <h2 className="mb-3 text-base font-bold text-[var(--text-primary)]">
            {isHi ? post.referenceTable.captionHi : post.referenceTable.captionEn}
          </h2>
          <div className="overflow-x-auto rounded-2xl border border-[var(--border-subtle)]">
            <table className="w-full min-w-[540px] border-collapse text-left text-xs sm:text-[13px]">
              <thead>
                <tr className="bg-[var(--bg-canvas)] text-[var(--text-primary)]">
                  {(isHi ? post.referenceTable.headersHi : post.referenceTable.headersEn).map((h, i) => (
                    <th
                      key={i}
                      className={`border-b border-[var(--border-subtle)] px-3.5 py-2.5 font-bold ${
                        i > 0 ? 'tabular-nums' : ''
                      }`}
                    >
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-subtle)]">
                {post.referenceTable.rows.map((row, rIdx) => (
                  <tr key={rIdx} className={rIdx % 2 === 1 ? 'bg-[var(--bg-canvas)]/45' : ''}>
                    {row.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3.5 py-2.5 leading-snug ${
                          cIdx === 0
                            ? 'font-semibold text-[var(--text-primary)]'
                            : 'font-mono tabular-nums text-[var(--text-secondary)]'
                        }`}
                      >
                        {cell}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {/* Human-Readable Editorial Prose (comfortable 68–72ch measure) */}
        <div className="mx-auto max-w-[72ch] space-y-8">
          {post.sections.map((sec, idx) => (
            <section
              key={idx}
              className="border-t border-[var(--border-subtle)] pt-6 first:border-t-0 first:pt-0"
            >
              <h2 className="text-lg font-bold leading-snug text-[var(--text-primary)] sm:text-[19px]">
                {isHi ? sec.headingHi : sec.headingEn}
              </h2>
              <p className="mt-2.5 text-[15px] leading-[1.82] text-[var(--text-secondary)]">
                {isHi ? sec.bodyHi : sec.bodyEn}
              </p>
              {(isHi ? sec.bulletsHi : sec.bulletsEn) && (
                <ul className="mt-4 space-y-2.5 rounded-2xl bg-[var(--bg-canvas)]/80 p-4 text-[14px] leading-relaxed text-[var(--text-secondary)]">
                  {(isHi ? sec.bulletsHi : sec.bulletsEn)!.map((b, bIdx) => (
                    <li key={bIdx} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-1 h-4 w-4 shrink-0 text-[var(--accent-primary)]" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}

          {/* Practical Staffroom Note */}
          <div className="rounded-2xl border border-indigo-200/70 bg-indigo-50/55 p-4 text-[13px] leading-relaxed text-[var(--text-secondary)] dark:border-indigo-500/25 dark:bg-indigo-950/30">
            <strong className="font-bold text-[var(--text-primary)]">
              {isHi ? 'कार्यालय एवं स्टाफरूम नोट: ' : 'Staffroom & Office Note: '}
            </strong>
            {isHi
              ? 'यह लेख विद्यालय में कार्यरत शिक्षकों व DDO कार्यालयों के व्यावहारिक अनुभव और प्रकाशित विभागीय आदेशों के आधार पर लिखा गया है। किसी भी अंतिम बिल या सेवा आदेश से पूर्व संबंधित आधिकारिक परिपत्र की एक बार पुष्टि अवश्य कर लें।'
              : 'Written in plain language from everyday Rajasthan school and DDO office practice alongside published government orders. Always double-check the latest official Gazette or Finance Department circular before submitting a final bill or service entry.'}
          </div>
        </div>
      </div>

      {/* Related Tools in This Workflow */}
      <section className="my-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {isHi ? 'इस काम में मददगार अन्य टूल्स' : 'Related Tools for This Task'}
        </h2>
        <div className="mt-3.5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {post.relatedTools.map((tool) => (
            <a
              key={tool.href}
              href={tool.href}
              onClick={(e) => handleLink(e, tool.href)}
              className="group flex items-start justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)]/70 p-3.5 transition-all hover:border-indigo-300 hover:bg-white dark:hover:border-indigo-500/40 dark:hover:bg-slate-900"
            >
              <div>
                <p className="text-[13px] font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {isHi ? tool.titleHi : tool.titleEn}
                </p>
                <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                  {isHi ? tool.noteHi : tool.noteEn}
                </p>
              </div>
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] transition-transform group-hover:translate-x-0.5 group-hover:text-[var(--accent-primary)]" />
            </a>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="my-6 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5 shadow-[var(--tile-shadow)] sm:p-6">
        <h2 className="text-base font-bold text-[var(--text-primary)]">
          {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQs)' : 'Frequently Asked Questions'}
        </h2>
        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {post.faqs.map((faq, idx) => (
            <div key={idx} className="py-3.5 first:pt-1 last:pb-0">
              <h3 className="text-sm font-bold text-[var(--text-primary)]">
                {isHi ? faq.qHi : faq.qEn}
              </h3>
              <p className="mt-1.5 text-[13.5px] leading-relaxed text-[var(--text-secondary)]">
                {isHi ? faq.aHi : faq.aEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Tool CTA + Navigation */}
      <div className="my-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4 shadow-[var(--tile-shadow)]">
        <a
          href="/blogs"
          onClick={(e) => handleLink(e, '/blogs')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isHi ? 'सभी ब्लॉग्स देखें' : 'Back to All Articles'}
        </a>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => handleExportGuidePdf('hi')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-amber-300/80 bg-amber-50 px-3 text-xs font-bold text-amber-950 transition-colors hover:bg-amber-100 dark:border-amber-500/40 dark:bg-amber-950/50 dark:text-amber-200"
          >
            <Printer className="h-3.5 w-3.5" aria-hidden="true" />
            <span>हिंदी PDF</span>
          </button>
          <button
            type="button"
            onClick={() => handleExportGuidePdf('en')}
            className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-canvas)] px-3 text-xs font-semibold text-[var(--text-primary)] transition-colors hover:border-[var(--accent-primary)]"
          >
            <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
            <span>EN PDF</span>
          </button>
          <a
            href={post.primaryTool.href}
            onClick={(e) => handleLink(e, post.primaryTool.href)}
            className="nav-pill-active inline-flex h-9 items-center gap-1.5 rounded-xl px-4 text-xs font-bold text-white"
          >
            {isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn}
            <ArrowRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>

      {/* Bottom 3D Share Bar */}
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
        <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3">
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
              <p className="mt-1 text-[13px] font-bold leading-snug text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                {isHi ? other.titleHi : other.titleEn}
              </p>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
