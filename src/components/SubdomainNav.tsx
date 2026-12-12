import {
  Award,
  BookOpen,
  Briefcase,
  CalendarDays,
  Cpu,
  GraduationCap,
  Home,
  Landmark,
  School,
  Utensils,
  Wrench,
  Youtube,
} from 'lucide-react';
import { SUBDOMAINS } from '../data/subdomains';
import type { Language, SubdomainId } from '../types/portal';
import { getSubdomainHref, isPlainLeftClick } from '../utils/routes';

interface SubdomainNavProps {
  activeSubdomain: SubdomainId;
  lang: Language;
  onSelectSubdomain: (id: SubdomainId) => void;
}

function renderNavIcon(id: SubdomainId) {
  const cls = 'h-3.5 w-3.5 shrink-0';
  switch (id) {
    case 'main':
      return <Home className={cls} aria-hidden="true" />;
    case 'peeo':
      return <School className={cls} aria-hidden="true" />;
    case 'office':
      return <Landmark className={cls} aria-hidden="true" />;
    case 'teacher':
      return <GraduationCap className={cls} aria-hidden="true" />;
    case 'exam':
      return <Award className={cls} aria-hidden="true" />;
    case 'shivira':
      return <CalendarDays className={cls} aria-hidden="true" />;
    case 'tools':
      return <Cpu className={cls} aria-hidden="true" />;
    case 'useful':
      return <Wrench className={cls} aria-hidden="true" />;
    case 'incharge':
      return <Briefcase className={cls} aria-hidden="true" />;
    case 'mdm':
      return <Utensils className={cls} aria-hidden="true" />;
    case 'blogs':
      return <BookOpen className={cls} aria-hidden="true" />;
    case 'videos':
      return <Youtube className={cls} aria-hidden="true" />;
  }
}

export function SubdomainNav({ activeSubdomain, lang, onSelectSubdomain }: SubdomainNavProps) {
  return (
    <nav
      aria-label={lang === 'hi' ? 'सबडोमेन नेविगेशन' : 'Subdomain navigation'}
      className="border-b border-[var(--border-subtle)] bg-[var(--bg-surface)]/95"
    >
      <div className="mx-auto w-full max-w-[1440px] px-3 sm:px-7 lg:px-10">
        <ul className="no-scrollbar flex items-center gap-0.5 overflow-x-auto sm:gap-2">
          {SUBDOMAINS.map((desk) => {
            const isActive = desk.id === activeSubdomain;
            const href = getSubdomainHref(desk.id);
            return (
              <li key={desk.id} className="shrink-0">
                <a
                  href={href}
                  onClick={(e) => {
                    if (isPlainLeftClick(e)) {
                      e.preventDefault();
                      onSelectSubdomain(desk.id);
                    }
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`relative flex h-9 items-center gap-1.5 px-2 text-xs whitespace-nowrap shrink-0 transition-colors duration-150 sm:h-11 sm:px-3 sm:text-[13px] ${
                    isActive
                      ? 'font-semibold text-[var(--accent-primary)]'
                      : 'font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                  }`}
                >
                  {renderNavIcon(desk.id)}
                  <span>{desk.navLabel[lang]}</span>
                  {isActive && (
                    <span
                      aria-hidden="true"
                      className="absolute bottom-0 left-2 right-2 h-[2px] bg-[var(--accent-primary)]"
                    />
                  )}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
