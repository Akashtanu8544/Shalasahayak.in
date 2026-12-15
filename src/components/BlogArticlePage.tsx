import { ArrowLeft, ArrowRight, BookOpen, Calculator, CheckCircle2, FileDown, ShieldCheck } from 'lucide-react';
import {
  BLOG_POSTS,
  getBlogCategoryMeta,
  getBlogPostBySlug,
  type BlogPostSlug,
} from '../data/blogPosts';
import type { Language } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import { isPlainLeftClick } from '../utils/routes';
import { PortalLoginDeck } from './PortalLoginDeck';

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

  const handleLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const handleExportGuidePdf = () => {
    exportTablePdf({
      title: isHi ? post.titleHi : post.titleEn,
      subtitle: `${post.officialRef} · ShalaSahayak.in`,
      metaRows: [
        { label: isHi ? 'श्रेणी' : 'Category', value: isHi ? catMeta.labelHi : catMeta.labelEn },
        { label: isHi ? 'अद्यतन तिथि' : 'Last Verified', value: post.updatedISO },
        { label: isHi ? 'संपादकीय स्रोत' : 'Author', value: 'ShalaSahayak Editorial Desk' },
      ],
      columns: isHi ? post.referenceTable.headersHi : post.referenceTable.headersEn,
      rows: post.referenceTable.rows,
      notes: post.sections.map((s) => `${isHi ? s.headingHi : s.headingEn}: ${isHi ? s.bodyHi : s.bodyEn}`),
      signatures: [],
      orientation: 'landscape',
      fileName: `${post.slug}.pdf`,
      lang,
    });
  };

  return (
    <article className="mx-auto w-full max-w-[960px] px-4 py-6 sm:px-7 lg:px-10">
      {/* Breadcrumb & Back */}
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
        <button
          type="button"
          onClick={handleExportGuidePdf}
          className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 py-1.5 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
        >
          <FileDown className="h-3.5 w-3.5" />
          {isHi ? 'गाइड PDF' : 'Save Guide PDF'}
        </button>
      </div>

      {/* Article Header (Unboxed Typographic Metadata — Zero Pills) */}
      <header className="border-b border-[var(--border-subtle)] pb-5">
        <p className="text-xs font-semibold text-[var(--accent-primary)]">
          {isHi ? catMeta.labelHi : catMeta.labelEn} · {post.readMinutes} {isHi ? 'मिनट पठन' : 'min read'} ·{' '}
          {isHi ? 'अद्यतन:' : 'Updated'} {post.updatedISO}
        </p>
        <h1 className="mt-2 text-2xl font-extrabold leading-tight tracking-tight text-[var(--text-primary)] sm:text-3xl">
          {isHi ? post.titleHi : post.titleEn}
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-[var(--text-secondary)]">
          {isHi ? post.metaDescriptionHi : post.metaDescriptionEn}
        </p>
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-muted)]">
          <span>
            {isHi ? 'लेखक:' : 'By'}{' '}
            <a
              rel="author"
              href="/about-us#editorial-desk"
              onClick={(e) => handleLink(e, '/about-us')}
              className="font-semibold text-[var(--text-primary)] underline-offset-2 hover:underline"
            >
              ShalaSahayak Editorial Desk
            </a>
          </span>
          <span aria-hidden="true">·</span>
          <span className="inline-flex items-center gap-1">
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
            {post.officialRef}
          </span>
        </div>
      </header>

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

      {/* Above-the-Fold Primary Tool CTA Card */}
      <div className="my-6 flex flex-col justify-between gap-4 rounded-xl border border-[var(--accent-primary)]/35 bg-[var(--accent-primary)]/[0.06] p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[var(--accent-primary)]">
            {isHi ? 'त्वरित इंटरैक्टिव टूल · 100% निःशुल्क' : 'Interactive Rajasthan Utility · Free & Browser-Local'}
          </p>
          <h2 className="mt-1 text-base font-bold text-[var(--text-primary)]">
            {isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn}
          </h2>
          <p className="mt-0.5 text-xs text-[var(--text-secondary)]">
            {isHi ? post.primaryTool.noteHi : post.primaryTool.noteEn}
          </p>
        </div>
        <a
          href={post.primaryTool.href}
          onClick={(e) => handleLink(e, post.primaryTool.href)}
          className="inline-flex h-10 shrink-0 items-center justify-center gap-2 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-bold text-white transition-opacity hover:opacity-90 dark:text-slate-950"
        >
          <Calculator className="h-4 w-4" />
          {isHi ? 'टूल खोलें' : 'Launch Tool'}
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* Worked Official Reference Table */}
      <section className="my-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="mb-3 text-sm font-bold text-[var(--text-primary)]">
          {isHi ? post.referenceTable.captionHi : post.referenceTable.captionEn}
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[560px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[var(--border-subtle)] text-[var(--text-muted)]">
                {(isHi ? post.referenceTable.headersHi : post.referenceTable.headersEn).map((h, i) => (
                  <th key={i} className={`py-2 pr-3 font-semibold ${i > 0 ? 'tabular-nums' : ''}`}>
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-subtle)]">
              {post.referenceTable.rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[var(--bg-canvas)]/50">
                  {row.map((cell, cIdx) => (
                    <td
                      key={cIdx}
                      className={`py-2.5 pr-3 ${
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

      {/* Deep Rule-Cited Sections */}
      <div className="space-y-6">
        {post.sections.map((sec, idx) => (
          <section key={idx} className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
            <h2 className="text-base font-bold text-[var(--text-primary)]">
              {isHi ? sec.headingHi : sec.headingEn}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--text-secondary)]">
              {isHi ? sec.bodyHi : sec.bodyEn}
            </p>
            {(isHi ? sec.bulletsHi : sec.bulletsEn) && (
              <ul className="mt-3 space-y-2 text-xs leading-relaxed text-[var(--text-secondary)]">
                {(isHi ? sec.bulletsHi : sec.bulletsEn)!.map((b, bIdx) => (
                  <li key={bIdx} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--accent-primary)]" />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        ))}
      </div>

      {/* Related Tools in This Workflow (3-5 Contextual Internal Links) */}
      <section className="my-7 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">
          {isHi ? 'इस कार्यप्रणाली के संबंधित टूल्स (Related Tools in This Workflow)' : 'Related Tools in This Workflow'}
        </h2>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {post.relatedTools.map((tool) => (
            <a
              key={tool.href}
              href={tool.href}
              onClick={(e) => handleLink(e, tool.href)}
              className="group flex items-start justify-between gap-3 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-canvas)] p-3.5 transition-colors hover:border-[var(--accent-primary)]"
            >
              <div>
                <p className="text-xs font-bold text-[var(--text-primary)] group-hover:text-[var(--accent-primary)]">
                  {isHi ? tool.titleHi : tool.titleEn}
                </p>
                <p className="mt-0.5 text-[11px] text-[var(--text-muted)]">
                  {isHi ? tool.noteHi : tool.noteEn}
                </p>
              </div>
              <ArrowRight className="mt-0.5 h-4 w-4 shrink-0 text-[var(--text-muted)] group-hover:text-[var(--accent-primary)]" />
            </a>
          ))}
        </div>
      </section>

      {/* FAQs */}
      <section className="my-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-5">
        <h2 className="text-sm font-bold text-[var(--text-primary)]">
          {isHi ? 'अक्सर पूछे जाने वाले प्रश्न (FAQs)' : 'Frequently Asked Questions'}
        </h2>
        <div className="mt-3 divide-y divide-[var(--border-subtle)]">
          {post.faqs.map((faq, idx) => (
            <div key={idx} className="py-3 first:pt-1 last:pb-0">
              <h3 className="text-xs font-bold text-[var(--text-primary)]">
                {isHi ? faq.qHi : faq.qEn}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-[var(--text-secondary)]">
                {isHi ? faq.aHi : faq.aEn}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Bottom Tool CTA + More Articles */}
      <div className="my-6 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-5 py-4">
        <a
          href="/blogs"
          onClick={(e) => handleLink(e, '/blogs')}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--text-secondary)] hover:text-[var(--accent-primary)]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          {isHi ? 'सभी संपादकीय ब्लॉग्स देखें' : 'Back to All Editorial Blogs'}
        </a>
        <a
          href={post.primaryTool.href}
          onClick={(e) => handleLink(e, post.primaryTool.href)}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-[var(--accent-primary)] px-4 text-xs font-bold text-white dark:text-slate-950"
        >
          {isHi ? post.primaryTool.titleHi : post.primaryTool.titleEn}
          <ArrowRight className="h-3.5 w-3.5" />
        </a>
      </div>

      {/* More Editorial Guides */}
      <section className="mt-6">
        <h2 className="mb-3 flex items-center gap-2 text-sm font-bold text-[var(--text-primary)]">
          <BookOpen className="h-4 w-4 text-[var(--accent-primary)]" />
          {isHi ? 'अन्य उपयोगी राजस्थान शिक्षा गाइड्स' : 'More Rajasthan Education Guides'}
        </h2>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {morePosts.map((other) => (
            <a
              key={other.slug}
              href={`/blog/${other.slug}`}
              onClick={(e) => handleLink(e, `/blog/${other.slug}`)}
              className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] p-4 transition-colors hover:border-[var(--accent-primary)]"
            >
              <p className="text-[11px] font-semibold text-[var(--accent-primary)]">
                {isHi ? getBlogCategoryMeta(other.category).labelHi : getBlogCategoryMeta(other.category).labelEn}
              </p>
              <p className="mt-1 text-xs font-bold leading-snug text-[var(--text-primary)]">
                {isHi ? other.titleHi : other.titleEn}
              </p>
            </a>
          ))}
        </div>
      </section>
    </article>
  );
}
