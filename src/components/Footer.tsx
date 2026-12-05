import { ArrowUpRight, FileDown, Mail, Scale, School, ShieldAlert, ShieldCheck } from 'lucide-react';
import { UI_COPY } from '../data/i18n';
import { QUICK_PORTALS } from '../data/portalsAndTools';
import { SUBDOMAINS } from '../data/subdomains';
import type { Language, LegalSectionId, SubdomainId, WorkspaceToolId } from '../types/portal';
import { exportTablePdf } from '../utils/pdfExport';
import {
  getLegalHref,
  getSubdomainHref,
  getWorkspaceHref,
  isPlainLeftClick,
} from '../utils/routes';

interface FooterProps {
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
  onOpenWorkspace: (id: WorkspaceToolId) => void;
  onOpenLegal: (section: LegalSectionId) => void;
}

export function Footer({ lang, onSelectSubdomain, onOpenWorkspace, onOpenLegal }: FooterProps) {
  const copy = UI_COPY[lang];
  const officialPortals = QUICK_PORTALS.filter((p) => p.type === 'external' && p.url);

  const handleExportDirectoryPdf = () => {
    exportTablePdf({
      title: 'ShalaSahayak.in — Rajasthan School Portal & Subdomain Directory',
      subtitle: 'Quick Reference Sheet for Teachers, Principals & PEEO Offices',
      columns: ['Desk / Portal', 'URL / Host', 'Category'],
      rows: [
        ...officialPortals.map((p) => [p.name.en, p.url ?? p.hostDisplay, 'Official Govt Portal']),
        ...SUBDOMAINS.filter((s) => s.id !== 'main').map((s) => [s.title.en, s.host, 'ShalaSahayak Desk']),
      ],
      notes: [
        'Independent reference hub (not an official Rajasthan Government website). Verify submissions on official portals.',
      ],
      signatures: [],
      orientation: 'portrait',
      fileName: 'shalasahayak-portal-directory.pdf',
    });
  };

  return (
    <footer className="mt-10 border-t border-slate-800 bg-[#060d1a] text-slate-300">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-12">
          {/* Brand & Disclaimer */}
          <div className="md:col-span-4">
            <a
              href="/"
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onSelectSubdomain('main');
                }
              }}
              className="inline-flex items-center gap-2.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3.5 py-2 hover:border-emerald-500/40"
            >
              <School className="h-4.5 w-4.5 text-emerald-400" aria-hidden="true" />
              <span className="text-sm font-bold tracking-wide text-white">{copy.brandName}</span>
            </a>
            <p className="mt-3 text-xs leading-relaxed text-slate-400">{copy.disclaimerBody}</p>
          </div>

          {/* Core Modules & Subdomains */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-bold text-white">{copy.footerSubdomainsHeading}</h2>
            <ul className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 text-xs">
              {SUBDOMAINS.map((desk) => (
                <li key={desk.id}>
                  <a
                    href={getSubdomainHref(desk.id)}
                    onClick={(e) => {
                      if (isPlainLeftClick(e)) {
                        e.preventDefault();
                        onSelectSubdomain(desk.id);
                      }
                    }}
                    className="text-left text-slate-400 transition-colors hover:text-emerald-300"
                  >
                    {desk.navLabel[lang]}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Official Department Links */}
          <div className="md:col-span-3">
            <h2 className="text-xs font-bold text-white">{copy.quickPortalsHeading}</h2>
            <ul className="mt-3 space-y-2 text-xs">
              {officialPortals.slice(0, 4).map((p) => (
                <li key={p.id}>
                  <a
                    href={p.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-slate-400 transition-colors hover:text-amber-300"
                  >
                    <span>{p.name[lang]}</span>
                    <ArrowUpRight className="h-3 w-3" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick Utility Actions */}
          <div className="md:col-span-2">
            <h2 className="text-xs font-bold text-white">PDF &amp; Tools</h2>
            <div className="mt-3 flex flex-col gap-2">
              <button
                type="button"
                onClick={handleExportDirectoryPdf}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg bg-amber-400 px-3 text-xs font-bold text-slate-950 transition-opacity hover:opacity-90"
              >
                <FileDown className="h-3.5 w-3.5" aria-hidden="true" />
                <span>PDF</span>
              </button>
              <a
                href={getWorkspaceHref('fixation')}
                onClick={(e) => {
                  if (isPlainLeftClick(e)) {
                    e.preventDefault();
                    onOpenWorkspace('fixation');
                  }
                }}
                className="inline-flex h-9 items-center justify-center gap-1.5 rounded-lg border border-slate-700 bg-slate-900 px-3 text-xs font-semibold text-emerald-300 hover:border-emerald-500/50"
              >
                {lang === 'hi' ? 'एरियर शीट' : 'Arrear PDF'}
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Legal Bar with Crawlable .html Links */}
        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-slate-800/90 pt-5 text-xs text-slate-400 sm:flex-row sm:items-center">
          <p>{copy.copyrightLine}</p>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={getLegalHref('privacy')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('privacy');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.privacyLink}
            </a>
            <a
              href={getLegalHref('terms')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('terms');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <Scale className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.termsLink}
            </a>
            <a
              href={getLegalHref('disclaimer')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('disclaimer');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <ShieldAlert className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.disclaimerLink}
            </a>
            <a
              href={getLegalHref('contact')}
              onClick={(e) => {
                if (isPlainLeftClick(e)) {
                  e.preventDefault();
                  onOpenLegal('contact');
                }
              }}
              className="inline-flex items-center gap-1 hover:text-white"
            >
              <Mail className="h-3.5 w-3.5" aria-hidden="true" />
              {copy.contactLink}
            </a>
          </div>
        </div>
      </div>
    </footer>
  );
}
