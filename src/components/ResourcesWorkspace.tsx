import { useMemo, useState } from 'react';
import {
  ArrowLeft,
  BookOpen,
  ExternalLink,
  FileDown,
  PlayCircle,
  Printer,
  Search,
  Youtube,
} from 'lucide-react';
import { GUIDES } from '../data/circularsAndGuides';
import type { Language } from '../types/portal';
import { exportTablePdf, printBilingualPdfSheet } from '../utils/pdfExport';

interface ResourcesWorkspaceProps {
  lang: Language;
  initialTab: 'blogs' | 'videos';
  onBack: () => void;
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

export function ResourcesWorkspace({ lang, initialTab, onBack }: ResourcesWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<'blogs' | 'videos'>(initialTab);
  const [search, setSearch] = useState('');
  const [selectedBlogId, setSelectedBlogId] = useState<string>(GUIDES[0]?.id ?? '');

  const filteredBlogs = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return GUIDES;
    return GUIDES.filter(
      (g) =>
        g.title.en.toLowerCase().includes(q) ||
        g.title.hi.toLowerCase().includes(q) ||
        g.summary.en.toLowerCase().includes(q) ||
        g.keywords.some((k) => k.toLowerCase().includes(q))
    );
  }, [search]);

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

  const exportResourcePdf = (mode: 'download' | 'print') => {
    if (activeTab === 'blogs' && activeBlog) {
      const payload = {
        title: activeBlog.title[lang],
        subtitle: `ShalaSahayak Helping Blog • Updated ${activeBlog.updatedISO}`,
        columns: ['#', lang === 'en' ? 'Step Heading' : 'चरण', lang === 'en' ? 'Detailed Guide' : 'विस्तृत विवरण'],
        rows: activeBlog.steps.map((st, idx) => [idx + 1, st.heading[lang], st.detail[lang]]),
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
                    ? 'Helping Blogs & Step-by-Step Guides'
                    : 'सहायक ब्लॉग एवं चरणबद्ध गाइड'
                  : lang === 'en'
                    ? 'YouTube Video Tutorials Section'
                    : 'यूट्यूब वीडियो ट्यूटोरियल अनुभाग'}
              </h1>
              <p className="text-xs text-emerald-100/90">
                {lang === 'en'
                  ? 'Verified Rajasthan School Portal Walkthroughs • Export any Blog or Video Notes to PDF'
                  : 'शालादर्पण, IFMS 3.0, UDISE+ एवं वेतन प्रक्रिया गाइड — PDF एक्सपोर्ट सहित'}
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
              <span>{lang === 'en' ? 'Blogs — Helping' : 'ब्लॉग — सहायता'}</span>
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

          <div className="relative w-full sm:w-64">
            <Search className="pointer-events-none absolute top-2.5 left-3 h-3.5 w-3.5 text-emerald-200" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={lang === 'en' ? 'Search articles or videos...' : 'खोजें...'}
              className="w-full rounded-xl bg-white/12 py-2 pr-3 pl-8 text-xs text-white placeholder:text-emerald-200/70 focus:bg-white/20 focus:outline-none"
            />
          </div>
        </div>
      </div>

      {/* BLOGS VIEW */}
      {activeTab === 'blogs' && (
        <div className="grid gap-5 lg:grid-cols-12">
          <div className="space-y-2.5 lg:col-span-4">
            {filteredBlogs.map((g) => (
              <button
                key={g.id}
                type="button"
                onClick={() => setSelectedBlogId(g.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  activeBlog?.id === g.id
                    ? 'border-[#0b453c] bg-white shadow-md ring-2 ring-[#0b453c]/10 dark:border-emerald-500 dark:bg-slate-900'
                    : 'border-slate-200 bg-white/90 hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900/70'
                }`}
              >
                <p className="text-[11px] font-bold text-emerald-700 uppercase dark:text-emerald-400">
                  {g.readMinutes} min • {g.updatedISO}
                </p>
                <h3 className="mt-1 text-xs font-bold text-slate-900 dark:text-white">
                  {g.title[lang]}
                </h3>
                <p className="mt-1 line-clamp-2 text-[11px] text-slate-500 dark:text-slate-400">
                  {g.summary[lang]}
                </p>
              </button>
            ))}
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm lg:col-span-8 dark:border-slate-800 dark:bg-slate-900">
            {activeBlog ? (
              <div className="space-y-4">
                <div>
                  <span className="font-mono-tabular text-[11px] font-semibold text-emerald-700 dark:text-emerald-400">
                    {activeBlog.updatedISO} • {activeBlog.readMinutes} min read
                  </span>
                  <h2 className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                    {activeBlog.title[lang]}
                  </h2>
                  <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                    {activeBlog.summary[lang]}
                  </p>
                </div>

                <div className="space-y-3">
                  {activeBlog.steps.map((st, idx) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-slate-100 bg-slate-50/70 p-3.5 dark:border-slate-800 dark:bg-slate-950/60"
                    >
                      <p className="text-xs font-bold text-[#0b453c] dark:text-emerald-400">
                        {idx + 1}. {st.heading[lang]}
                      </p>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {st.detail[lang]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="py-10 text-center text-xs text-slate-400">No articles found.</p>
            )}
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
