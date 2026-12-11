import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ExternalLink,
  FileDown,
  Lightbulb,
  PlayCircle,
  Printer,
  Search,
  Youtube,
} from 'lucide-react';
import { GUIDES } from '../data/circularsAndGuides';
import type { GuideCategory, Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';
import { getGuideHref, isPlainLeftClick } from '../utils/routes';

interface ResourcesWorkspaceProps {
  lang: Language;
  initialTab: 'blogs' | 'videos';
  onBack: () => void;
  onNavigatePath?: (href: string) => void;
}

interface VideoTutorial {
  id: string;
  category: string;
  duration: string;
  title: { en: string; hi: string };
  summary: { en: string; hi: string };
  steps: { en: string[]; hi: string[] };
  youtubeUrl: string;
}

const BLOG_CATEGORIES: Array<{ id: 'all' | GuideCategory; label: { en: string; hi: string } }> = [
  { id: 'all', label: { en: 'All Guides', hi: 'सभी गाइड' } },
  { id: 'salary-da', label: { en: 'Salary, DA & 8th CPC', hi: 'वेतन, DA व 8th CPC' } },
  { id: 'ifms-ddo', label: { en: 'IFMS 3.0, Tax & GPF/SI', hi: 'IFMS 3.0, आयकर व GPF/SI' } },
  { id: 'shivira-mdm', label: { en: 'Shivira & MDM 2026', hi: 'शिविरा व MDM 2026' } },
  { id: 'shaladarpan-udise', label: { en: 'ShalaDarpan & UDISE+', hi: 'शाला दर्पण व UDISE+' } },
  { id: 'rsr-leave-exam', label: { en: 'RSR, Timetable & RBSE', hi: 'RSR, समय-सारणी व परीक्षा' } },
];

const YOUTUBE_TUTORIALS: VideoTutorial[] = [
  {
    id: 'vid-ifms-increment',
    category: 'PEEO / IFMS 3.0',
    duration: '11:40',
    title: {
      en: 'IFMS 3.0 Annual Increment Process & Bill Verification',
      hi: 'IFMS 3.0 पर 1 जुलाई वार्षिक वेतन वृद्धि प्रक्रिया एवं बिल सत्यापन',
    },
    summary: {
      en: 'Step-by-step walkthrough for DDO/PEEO staff verifying Pay Matrix cells and approving July 1st increment bills.',
      hi: 'पीईईओ/डीडीओ हेतु पे-मैट्रिक्स सेल मिलान एवं 1 जुलाई इंक्रीमेंट बिल अप्रूवल की पूरी प्रक्रिया।',
    },
    steps: {
      en: [
        'Login via SSO ID to IFMS 3.0 DDO Role',
        'Verify Probation status & 6-month eligibility cutoff',
        'Match next matrix cell & generate Sanction Order PDF',
      ],
      hi: [
        'SSO ID से IFMS 3.0 DDO रोल में लॉगिन करें',
        'परिवीक्षा स्थिति एवं 6 माह पात्रता की जांच करें',
        'अगला मैट्रिक्स सेल मिलान कर स्वीकृति आदेश PDF बनाएं',
      ],
    },
    youtubeUrl: 'https://www.youtube.com/results?search_query=IFMS+3.0+rajasthan+annual+increment+process',
  },
  {
    id: 'vid-sd-marks',
    category: 'ShalaDarpan',
    duration: '08:25',
    title: {
      en: 'ShalaDarpan Result & Marks Entry Without Error',
      hi: 'शालादर्पण पर परीक्षा अंक प्रविष्टि एवं परिणाम लॉक कैसे करें',
    },
    summary: {
      en: 'Learn fast marks upload, subject mapping verification, and green-sheet generation on RajShalaDarpan.',
      hi: 'राजशालादर्पण पर विषय मैपिंग, अंक प्रविष्टि एवं ग्रीन-शीट जनरेट करने का सरल तरीका।',
    },
    steps: {
      en: [
        'Verify Class-Subject & Third Language Mapping first',
        'Enter First/Second Test, Half-Yearly & Annual marks',
        'Preview Green Sheet before final Result Lock',
      ],
      hi: [
        'पहले कक्षा-विषय एवं तृतीय भाषा मैपिंग सत्यापित करें',
        'प्रथम/द्वितीय परख, अर्द्धवार्षिक व वार्षिक अंक भरें',
        'अंतिम लॉक से पूर्व ग्रीन शीट जांचें',
      ],
    },
    youtubeUrl: 'https://www.youtube.com/results?search_query=shaladarpan+marks+entry+result+lock+rajasthan',
  },
  {
    id: 'vid-udise-pen',
    category: 'UDISE+ / Incharge',
    duration: '14:15',
    title: {
      en: 'UDISE+ Student Progression, PEN & APAAR ID Generation',
      hi: 'UDISE+ विद्यार्थी प्रोग्रेशन, PEN एवं APAAR ID निर्माण प्रक्रिया',
    },
    summary: {
      en: 'Complete guide to resolving Dropbox transfers, validating Aadhaar/PEN, and certifying UDISE+ DCF.',
      hi: 'ड्रॉपबॉक्स इम्पोर्ट, आधार/PEN सत्यापन एवं UDISE+ प्रमाणन की संपूर्ण गाइड।',
    },
    steps: {
      en: [
        'Complete Progression Activity for all previous session classes',
        'Pull transfer students via National Code / PEN',
        'Download final School Profile & DCF Certification PDF',
      ],
      hi: [
        'पूर्व सत्र की सभी कक्षाओं की प्रोग्रेशन गतिविधि पूर्ण करें',
        'नेशनल कोड / PEN से नए प्रवेशित छात्र इम्पोर्ट करें',
        'अंतिम स्कूल प्रोफ़ाइल व DCF प्रमाण-पत्र PDF डाउनलोड करें',
      ],
    },
    youtubeUrl: 'https://www.youtube.com/results?search_query=udise+plus+student+progression+apaar+id+rajasthan',
  },
  {
    id: 'vid-fixation-arrear',
    category: 'Teacher / Salary',
    duration: '10:50',
    title: {
      en: 'ACP & Probation Pay Fixation Arrear Sheet Preparation',
      hi: 'एसीपी एवं परिवीक्षा वेतन स्थिरीकरण एरियर शीट कैसे बनाएं',
    },
    summary: {
      en: 'Understand due-drawn calculation, pro-rata days, historical Rajasthan DA% slabs, and PayManager/IFMS arrear billing.',
      hi: 'ड्यू-ड्रॉन गणना, आनुपातिक दिवस, राजस्थान डीए% स्लैब एवं एरियर बिल तैयार करने की विधि।',
    },
    steps: {
      en: [
        'Check fixation effective date & notional increment rule',
        'Apply exact historical Rajasthan DA% month by month',
        'Attach signed Due-Drawn Arrear PDF with Fixation Order',
      ],
      hi: [
        'स्थिरीकरण दिनांक एवं नोशनल इंक्रीमेंट नियम जांचें',
        'माह-वार राजस्थान डीए% दर लागू करें',
        'हस्ताक्षरित ड्यू-ड्रॉन एरियर PDF आदेश के साथ संलग्न करें',
      ],
    },
    youtubeUrl: 'https://www.youtube.com/results?search_query=rajasthan+pay+fixation+arrear+sheet+calculation',
  },
];

function inferGuideCategory(guide: (typeof GUIDES)[number]): GuideCategory {
  if (guide.category) return guide.category;
  if (guide.subdomainId === 'shivira' || guide.subdomainId === 'mdm') return 'shivira-mdm';
  if (guide.subdomainId === 'office') return 'ifms-ddo';
  if (guide.subdomainId === 'exam') return 'rsr-leave-exam';
  return 'shaladarpan-udise';
}

export function ResourcesWorkspace({
  lang,
  initialTab,
  onBack,
  onNavigatePath,
}: ResourcesWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'blogs' | 'videos'>(initialTab);
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<'all' | GuideCategory>('all');
  const [selectedBlogId, setSelectedBlogId] = useState<string>(GUIDES[0]?.id ?? '');

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return GUIDES.filter((g) => {
      if (selectedCategory !== 'all' && inferGuideCategory(g) !== selectedCategory) {
        return false;
      }
      if (!q) return true;
      return (
        g.title.en.toLowerCase().includes(q) ||
        g.title.hi.toLowerCase().includes(q) ||
        g.summary.en.toLowerCase().includes(q) ||
        g.summary.hi.toLowerCase().includes(q) ||
        g.keywords.some((k) => k.toLowerCase().includes(q))
      );
    });
  }, [search, selectedCategory]);

  const activeBlog = useMemo(
    () => filteredBlogs.find((g) => g.id === selectedBlogId) ?? filteredBlogs[0] ?? null,
    [filteredBlogs, selectedBlogId]
  );

  const filteredVideos = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return YOUTUBE_TUTORIALS;
    return YOUTUBE_TUTORIALS.filter(
      (v) =>
        v.title.en.toLowerCase().includes(q) ||
        v.title.hi.toLowerCase().includes(q) ||
        v.category.toLowerCase().includes(q)
    );
  }, [search]);

  const handleInternalLink = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    if (onNavigatePath && isPlainLeftClick(e)) {
      e.preventDefault();
      onNavigatePath(href);
    }
  };

  const exportResourcePdf = (mode: 'download' | 'print') => {
    if (activeTab === 'blogs' && activeBlog) {
      const sectionRows = (activeBlog.sections ?? []).map((sec, idx) => [
        `S${idx + 1}`,
        sec.heading[lang],
        sec.paragraphs[lang].join(' '),
      ]);
      const payload = {
        title: activeBlog.title[lang],
        subtitle: `ShalaSahayak Editorial Guide • Updated ${activeBlog.updatedISO}`,
        columns: ['#', lang === 'en' ? 'Section / Step' : 'खंड / चरण', lang === 'en' ? 'Detailed Guide' : 'विस्तृत विवरण'],
        rows: [
          ...sectionRows,
          ...activeBlog.steps.map((st, idx) => [idx + 1, st.heading[lang], st.detail[lang]]),
        ],
        notes: activeBlog.checklist[lang],
        signatures: ['ShalaSahayak.in Reference Guide'],
        orientation: 'portrait' as const,
      };
      if (mode === 'print') printBilingualPdfSheet(payload);
      else exportTablePdf({ ...payload, fileName: `blog-${activeBlog.slug}.pdf` });
      return;
    }

    const payload = {
      title: lang === 'en' ? 'SHALASAHAYAK YOUTUBE VIDEO TUTORIAL NOTES' : 'शाला सहायक यूट्यूब वीडियो गाइड नोट्स',
      subtitle: 'Curated Rajasthan Education Portal Tutorials',
      columns: ['#', 'Category', lang === 'en' ? 'Video Topic' : 'वीडियो विषय', lang === 'en' ? 'Key Steps' : 'मुख्य बिंदु'],
      rows: filteredVideos.map((v, i) => [
        i + 1,
        v.category,
        v.title[lang],
        v.steps[lang].join(' | '),
      ]),
      signatures: ['ShalaSahayak.in'],
      orientation: 'landscape' as const,
    };
    if (mode === 'print') printBilingualPdfSheet(payload);
    else exportTablePdf({ ...payload, fileName: 'shalasahayak-video-tutorials.pdf' });
  };

  return (
    <div className="mx-auto w-full max-w-[1440px] space-y-5 px-4 py-6 sm:px-7 lg:px-10">
      <div className="desk-banner rounded-2xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <button
              type="button"
              onClick={onBack}
              className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-[#f6c445] sm:text-xl">
                {activeTab === 'blogs'
                  ? lang === 'en'
                    ? `Rajasthan Teacher Blogs & Deep Official Guides (${GUIDES.length})`
                    : `राजस्थान शिक्षक ब्लॉग एवं संपूर्ण विभागीय गाइड (${GUIDES.length})`
                  : lang === 'en'
                    ? 'YouTube Video Tutorials Section'
                    : 'यूट्यूब वीडियो ट्यूटोरियल अनुभाग'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Original long-form handbooks on DA 60–63%, IFMS 3.0, 8th CPC, RGHS, GPF/SI, GA-55, MACP, Shivira 2026-27, MDM & RSR 1951'
                  : 'DA 60–63%, IFMS 3.0, 8th CPC, RGHS, GPF/SI, GA-55, MACP, शिविरा 2026-27, MDM व RSR 1951 पर विस्तृत मौलिक लेख'}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => exportResourcePdf('download')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-[#f6c445] px-3.5 py-2 text-xs font-bold text-slate-950 hover:bg-[#eab308]"
            >
              <FileDown className="h-4 w-4" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => exportResourcePdf('print')}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white/12 px-3 py-2 text-xs font-semibold text-white hover:bg-white/20"
            >
              <Printer className="h-4 w-4" />
              <span>{lang === 'en' ? 'Print' : 'प्रिंट'}</span>
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => setActiveTab('blogs')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'blogs'
                  ? 'bg-[#f6c445] text-slate-950'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>{lang === 'en' ? `Deep Guides (${GUIDES.length})` : `विस्तृत ब्लॉग (${GUIDES.length})`}</span>
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('videos')}
              className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-bold transition ${
                activeTab === 'videos'
                  ? 'bg-[#f6c445] text-slate-950'
                  : 'bg-white/10 text-white hover:bg-white/20'
              }`}
            >
              <Youtube className="h-4 w-4" />
              <span>{lang === 'en' ? 'YouTube Videos' : 'यूट्यूब वीडियो'}</span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-emerald-200" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                lang === 'en'
                  ? 'Search DA, IFMS, RGHS, Shivira, MACP...'
                  : 'DA, IFMS, RGHS, शिविरा, MACP खोजें...'
              }
              className="w-full rounded-xl bg-white/12 py-2 pr-3 pl-8 text-xs text-white placeholder:text-emerald-200/70 focus:bg-white/20 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* BLOGS VIEW */}
      {activeTab === 'blogs' && (
        <div className="space-y-4">
          {/* Category Filter Bar */}
          <div className="flex flex-wrap gap-2">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`rounded-xl border px-3 py-1.5 text-xs font-semibold transition ${
                  selectedCategory === cat.id
                    ? 'border-[#0b453c] bg-[#0b453c] text-white dark:border-emerald-500 dark:bg-emerald-600'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                }`}
              >
                {cat.label[lang]}
              </button>
            ))}
          </div>

          <div className="grid gap-5 lg:grid-cols-12">
            {/* Guide List Sidebar */}
            <div className="space-y-2.5 lg:col-span-4 lg:max-h-[1100px] lg:overflow-y-auto lg:pr-1">
              {filteredBlogs.map((g) => {
                const guideHref = getGuideHref(g.slug);
                const isSelected = activeBlog?.id === g.id;
                return (
                  <div
                    key={g.id}
                    className={`rounded-2xl border p-4 transition ${
                      isSelected
                        ? 'border-[#0b453c] bg-white shadow-md ring-2 ring-[#0b453c]/10 dark:border-emerald-500 dark:bg-slate-900'
                        : 'border-slate-200 bg-white/90 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70'
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setSelectedBlogId(g.id)}
                      className="w-full text-left"
                    >
                      <div className="flex items-center justify-between gap-2 text-[11px] font-bold text-emerald-700 dark:text-emerald-400">
                        <span>
                          {g.readMinutes} {lang === 'hi' ? 'मिनट पठन' : 'min read'} • {g.updatedISO}
                        </span>
                        {g.sections && g.sections.length > 0 && (
                          <span className="font-semibold text-amber-700 dark:text-amber-400">
                            {lang === 'hi' ? 'विस्तृत गाइड' : 'In-Depth'}
                          </span>
                        )}
                      </div>
                      <h3 className="mt-1 text-xs font-bold leading-snug text-slate-900 dark:text-white">
                        {g.title[lang]}
                      </h3>
                      <p className="mt-1 line-clamp-2 text-[11px] leading-relaxed text-slate-500 dark:text-slate-400">
                        {g.summary[lang]}
                      </p>
                    </button>
                    <div className="mt-2.5 flex items-center justify-end border-t border-slate-100 pt-2 dark:border-slate-800">
                      <a
                        href={guideHref}
                        onClick={(e) => handleInternalLink(e, guideHref)}
                        className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0b453c] hover:underline dark:text-emerald-400"
                      >
                        <span>{lang === 'hi' ? 'पृथक पृष्ठ पर पढ़ें' : 'Open Full Article'}</span>
                        <ArrowRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Rich Article Reading Pane */}
            <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7 lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
              {activeBlog ? (
                <div className="space-y-6">
                  <div className="border-b border-slate-100 pb-4 dark:border-slate-800">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                        {activeBlog.updatedISO} • {activeBlog.readMinutes}{' '}
                        {lang === 'hi' ? 'मिनट पठन' : 'min read'}
                      </span>
                      <a
                        href={getGuideHref(activeBlog.slug)}
                        onClick={(e) => handleInternalLink(e, getGuideHref(activeBlog.slug))}
                        className="inline-flex items-center gap-1.5 rounded-xl bg-[#0b453c] px-3 py-1.5 text-xs font-bold text-white hover:opacity-90 dark:bg-emerald-600"
                      >
                        <span>{lang === 'hi' ? 'पूर्ण गाइड पेज खोलें' : 'Open Dedicated Guide Page'}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <h2 className="mt-2 text-lg font-bold leading-snug text-slate-900 sm:text-xl dark:text-white">
                      {activeBlog.title[lang]}
                    </h2>
                    {activeBlog.statutoryRef && (
                      <p className="mt-1.5 text-xs font-medium text-emerald-800 dark:text-emerald-300">
                        {lang === 'hi' ? 'संदर्भ: ' : 'Reference: '}
                        {activeBlog.statutoryRef[lang]}
                      </p>
                    )}
                    {activeBlog.introParagraphs ? (
                      <div className="mt-3 space-y-3">
                        {activeBlog.introParagraphs[lang].map((para, idx) => (
                          <p key={idx} className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                            {para}
                          </p>
                        ))}
                      </div>
                    ) : (
                      <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                        {activeBlog.summary[lang]}
                      </p>
                    )}
                  </div>

                  {/* Full Editorial Sections */}
                  {activeBlog.sections && activeBlog.sections.length > 0 && (
                    <div className="space-y-6">
                      {activeBlog.sections.map((sec) => (
                        <section key={sec.id} className="space-y-2.5">
                          <h3 className="text-base font-bold text-slate-900 dark:text-white">
                            {sec.heading[lang]}
                          </h3>
                          {sec.paragraphs[lang].map((p, idx) => (
                            <p key={idx} className="text-sm leading-relaxed text-slate-700 dark:text-slate-300">
                              {p}
                            </p>
                          ))}
                          {sec.bullets && sec.bullets[lang].length > 0 && (
                            <ul className="space-y-1.5 rounded-xl border border-slate-100 bg-slate-50/80 p-3.5 text-xs leading-relaxed text-slate-700 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300">
                              {sec.bullets[lang].map((b, bIdx) => (
                                <li key={bIdx} className="flex items-start gap-2">
                                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600 dark:text-emerald-400" />
                                  <span>{b}</span>
                                </li>
                              ))}
                            </ul>
                          )}
                          {sec.tip && (
                            <div className="flex items-start gap-2.5 rounded-xl border border-amber-200/80 bg-amber-50/70 p-3 text-xs leading-relaxed text-amber-950 dark:border-amber-800/50 dark:bg-amber-950/30 dark:text-amber-100">
                              <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
                              <span>{sec.tip[lang]}</span>
                            </div>
                          )}
                        </section>
                      ))}
                    </div>
                  )}

                  {/* Reference Table */}
                  {activeBlog.referenceTable && (
                    <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {activeBlog.referenceTable.caption[lang]}
                      </h3>
                      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
                        <table className="w-full min-w-[520px] border-collapse text-left text-xs">
                          <thead className="bg-slate-50 text-slate-900 dark:bg-slate-950 dark:text-slate-100">
                            <tr>
                              {activeBlog.referenceTable.headers[lang].map((h, i) => (
                                <th
                                  key={i}
                                  className="border-b border-slate-200 px-3 py-2 font-bold dark:border-slate-800"
                                >
                                  {h}
                                </th>
                              ))}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
                            {activeBlog.referenceTable.rows[lang].map((row, rIdx) => (
                              <tr key={rIdx}>
                                {row.map((cell, cIdx) => (
                                  <td
                                    key={cIdx}
                                    className={`px-3 py-2 ${cIdx === 0 ? 'font-semibold text-slate-900 dark:text-white' : ''}`}
                                  >
                                    {cell}
                                  </td>
                                ))}
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}

                  {/* Step-by-Step Summary */}
                  <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {lang === 'hi' ? 'चरणबद्ध क्रियान्वयन प्रक्रिया' : 'Step-by-Step Action Plan'}
                    </h3>
                    {activeBlog.steps.map((st, idx) => (
                      <div
                        key={idx}
                        className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                      >
                        <p className="text-xs font-bold text-[#0b453c] dark:text-emerald-400">
                          {st.heading[lang]}
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                          {st.detail[lang]}
                        </p>
                      </div>
                    ))}
                  </div>

                  {/* Paired Tool Links */}
                  {activeBlog.pairedLinks && activeBlog.pairedLinks.length > 0 && (
                    <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {lang === 'hi' ? 'संबंधित शाला सहायक टूल्स' : 'Paired ShalaSahayak Tools'}
                      </h3>
                      <div className="grid gap-2.5 sm:grid-cols-3">
                        {activeBlog.pairedLinks.map((pl) => (
                          <a
                            key={pl.href}
                            href={pl.href}
                            onClick={(e) => handleInternalLink(e, pl.href)}
                            className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 text-xs font-bold text-slate-900 transition hover:border-[#0b453c] dark:border-slate-800 dark:bg-slate-950 dark:text-white"
                          >
                            <span className="leading-snug">{pl.label[lang]}</span>
                            <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-700 dark:text-emerald-400" />
                          </a>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* FAQs */}
                  {activeBlog.faqs && activeBlog.faqs.length > 0 && (
                    <div className="space-y-2.5 border-t border-slate-100 pt-5 dark:border-slate-800">
                      <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                        {lang === 'hi' ? 'प्रमुख प्रश्नोत्तर (FAQs)' : 'Frequently Asked Questions'}
                      </h3>
                      <div className="space-y-2.5">
                        {activeBlog.faqs.map((f, idx) => (
                          <div
                            key={idx}
                            className="rounded-xl border border-slate-100 bg-slate-50/60 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                          >
                            <p className="text-xs font-bold text-slate-900 dark:text-white">
                              {f.question[lang]}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                              {f.answer[lang]}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ) : (
                <p className="py-10 text-center text-xs text-slate-400">
                  {lang === 'hi' ? 'कोई लेख नहीं मिला।' : 'No articles found.'}
                </p>
              )}
            </article>
          </div>
        </div>
      )}

      {/* YOUTUBE VIDEOS VIEW */}
      {activeTab === 'videos' && (
        <div className="grid gap-4 md:grid-cols-2">
          {filteredVideos.map((v) => (
            <div
              key={v.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-rose-300 dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 dark:bg-rose-950/50 dark:text-rose-300">
                    <Youtube className="h-3.5 w-3.5" />
                    {v.category}
                  </span>
                  <span className="font-mono-tabular text-[11px] font-semibold text-slate-500">
                    {v.duration}
                  </span>
                </div>

                <h3 className="mt-3 text-sm font-bold text-slate-900 dark:text-white">
                  {v.title[lang]}
                </h3>
                <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                  {v.summary[lang]}
                </p>

                <ul className="mt-3 space-y-1.5 border-t border-slate-100 pt-3 text-xs text-slate-700 dark:border-slate-800 dark:text-slate-300">
                  {v.steps[lang].map((step, i) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="font-mono-tabular font-bold text-emerald-700 dark:text-emerald-400">
                        {i + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-4 flex items-center justify-end border-t border-slate-100 pt-3 dark:border-slate-800">
                <a
                  href={v.youtubeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-bold text-white transition hover:bg-rose-700"
                >
                  <PlayCircle className="h-4 w-4" />
                  <span>{lang === 'en' ? 'Watch on YouTube' : 'YouTube पर देखें'}</span>
                  <ExternalLink className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
