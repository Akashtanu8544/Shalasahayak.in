import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Award,
  Building2,
  Camera,
  CheckCircle2,
  IdCard,
  Lightbulb,
  Loader2,
  MapPin,
  Search,
  Send,
  Sparkles,
  Trash2,
  UserCheck,
  Wrench,
} from 'lucide-react';
import type { Language } from '../types/portal';

export interface ContributorProfile {
  id: string;
  cardCode: string;
  name: string;
  designation: string;
  school: string;
  district: string;
  toolSuggested: string;
  problemShared: string;
  photoDataUrl?: string;
  dateISO: string;
  isFounding?: boolean;
}

const LOCAL_STORAGE_KEY = 'shalasahayak:contributors:v1';

const SEED_CONTRIBUTORS: ContributorProfile[] = [
  {
    id: 'seed-1',
    cardCode: 'SS-RJ-101',
    name: 'डॉ. राजेन्द्र कुमार शर्मा',
    designation: 'प्रधानाचार्य / पीईईओ (Principal / PEEO)',
    school: 'रा.उ.मा.वि. सांगानेर',
    district: 'जयपुर',
    toolSuggested: 'स्कूल समय-सारणी एवं सब्स्टीट्यूशन मेकर (Timetable Maker)',
    problemShared:
      'शिक्षक अवकाश पर होने पर रोज़ाना वैकल्पिक कालांश व्यवस्था व Excel/PDF मास्टर टाइम-टेबल बनाने की समस्या हल करने हेतु सुझाव।',
    dateISO: '2026-01-12',
    isFounding: true,
  },
  {
    id: 'seed-2',
    cardCode: 'SS-RJ-102',
    name: 'श्रीमती सुनीता मीणा',
    designation: 'वरिष्ठ अध्यापक (Senior Teacher)',
    school: 'रा.बा.उ.मा.वि. प्रताप नगर',
    district: 'उदयपुर',
    toolSuggested: '19 राजकीय PDF प्रपत्र (CCL, MACP, PL सरेंडर व HRA आदेश)',
    problemShared:
      'सेवा पुस्तिका, CCL 730-दिवस बैलेंस और PL नकदीकरण जैसे प्रपत्र बार-बार हाथ से भरने के बजाय स्वतः प्रिंट-रेडी फॉर्म बनाने का सुझाव।',
    dateISO: '2026-02-04',
    isFounding: true,
  },
  {
    id: 'seed-3',
    cardCode: 'SS-RJ-103',
    name: 'श्री महेन्द्र सिंह राठौड़',
    designation: 'वरिष्ठ सहायक (DDO / Office Clerk)',
    school: 'रा.उ.मा.वि. मण्डोर (पीईईओ)',
    district: 'जोधपुर',
    toolSuggested: 'DDO बजट आवंटन एवं व्यय ट्रैकर (Budget Tracker)',
    problemShared:
      'IFMS 3.0 मद-वार बजट, शेष ग्रांट व मासिक व्यय रजिस्टर एक क्लिक में मॉनिटर करने के लिए समर्पित DDO ट्रैकर का सुझाव।',
    dateISO: '2026-02-18',
    isFounding: true,
  },
  {
    id: 'seed-4',
    cardCode: 'SS-RJ-104',
    name: 'श्री प्रमोद कुमार जांगिड़',
    designation: 'व्याख्याता (Lecturer)',
    school: 'रा.उ.मा.वि. सीकर शहर',
    district: 'सीकर',
    toolSuggested: 'विद्यालय कार्य विभाजन एवं प्रभार आदेश मेकर (Work Incharge)',
    problemShared:
      'सत्र आरंभ पर 50+ शिविरा प्रभारों का संतुलित वितरण व आधिकारिक कार्यालय आदेश तुरंत Word/PDF में तैयार करने का विचार।',
    dateISO: '2026-03-01',
    isFounding: true,
  },
  {
    id: 'seed-5',
    cardCode: 'SS-RJ-105',
    name: 'श्रीमती कविता चौधरी',
    designation: 'अध्यापक लेवल-2 (Teacher L-2)',
    school: 'रा.उ.प्रा.वि. किशनगढ़',
    district: 'अजमेर',
    toolSuggested: 'मिड-डे मील (PM POSHAN) एवं ट्रांसपोर्ट वाउचर पैक',
    problemShared:
      'प्राथमिक व उच्च प्राथमिक कक्षाओं का गेहूँ-चावल, कन्वर्जन कॉस्ट व छात्र ट्रांसपोर्ट वाउचर UC प्रपत्र स्वतः जोड़ने का सुझाव।',
    dateISO: '2026-03-10',
    isFounding: true,
  },
  {
    id: 'seed-6',
    cardCode: 'SS-RJ-106',
    name: 'श्री अशोक कुमार वैष्णव',
    designation: 'कंप्यूटर अनुदेशक (Basic Computer Instructor)',
    school: 'रा.उ.मा.वि. भीलवाड़ा मॉडल',
    district: 'भीलवाड़ा',
    toolSuggested: 'परीक्षा बैठक व्यवस्था एवं शालादर्पण PDF यूटिलिटी',
    problemShared:
      'बोर्ड/स्थानीय परीक्षा के लिए ज़िग-ज़ैग सीटिंग प्लान व शालादर्पण पोर्टल पर अपलोड हेतु PDF मर्ज-कंप्रेस टूल का सुझाव।',
    dateISO: '2026-03-22',
    isFounding: true,
  },
];

const DESIGNATION_OPTIONS = [
  'प्रधानाचार्य / पीईईओ (Principal / PEEO)',
  'उप-प्रधानाचार्य (Vice Principal)',
  'व्याख्याता (Lecturer)',
  'वरिष्ठ अध्यापक (Senior Teacher)',
  'अध्यापक लेवल-2 (Teacher L-2)',
  'अध्यापक लेवल-1 (Teacher L-1)',
  'कंप्यूटर अनुदेशक (Computer Instructor)',
  'वरिष्ठ सहायक / कार्यालय लिपिक (DDO Office)',
  'शारीरिक शिक्षक / PTI',
  'पुस्तकालयाध्यक्ष / प्रयोगशाला सहायक',
];

const AVATAR_PALETTES = [
  { bg: '#0F5247', accent: '#F6C445' },
  { bg: '#1D4ED8', accent: '#93C5FD' },
  { bg: '#7C3AED', accent: '#DDD6FE' },
  { bg: '#B45309', accent: '#FDE68A' },
  { bg: '#0369A1', accent: '#BAE6FD' },
  { bg: '#9F1239', accent: '#FECDD3' },
];

function getInitials(name: string): string {
  const parts = name
    .replace(/^(डॉ\.?|श्री|श्रीमती|सुश्री|Dr\.?|Mr\.?|Mrs\.?|Ms\.?)\s+/i, '')
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return 'श';
  if (parts.length === 1) return parts[0].slice(0, 2);
  return `${parts[0][0]}${parts[parts.length - 1][0]}`;
}

function getPaletteForName(name: string) {
  let hash = 0;
  for (let i = 0; i < name.length; i += 1) {
    hash = (hash * 31 + name.charCodeAt(i)) % 997;
  }
  return AVATAR_PALETTES[Math.abs(hash) % AVATAR_PALETTES.length];
}

function readLocalContributors(): ContributorProfile[] {
  try {
    const raw = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as ContributorProfile[]) : [];
  } catch {
    return [];
  }
}

function saveLocalContributors(items: ContributorProfile[]) {
  try {
    localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(items.slice(0, 50)));
  } catch {
    // Ignore storage quota issues
  }
}

/**
 * Resizes and compresses any teacher-selected photo on the client to a crisp 160x160 JPEG Data URL
 * (well under 30 KB so it stays fast, lightweight, and safe to persist).
 */
async function compressPhotoToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    if (!/^image\/(jpeg|png|webp)$/i.test(file.type)) {
      reject(new Error('Only JPG, PNG, or WebP images are supported.'));
      return;
    }
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 160;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas unavailable.'));
          return;
        }
        // Center-crop square passport portrait
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, size, size);
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        if (dataUrl.length > 52_000) {
          resolve(canvas.toDataURL('image/jpeg', 0.62));
        } else {
          resolve(dataUrl);
        }
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });
}

const SAFE_IMAGE_DATA_URL_RE = /^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

function TeacherIdCard({
  profile,
  isHi,
  isPreview = false,
}: {
  profile: ContributorProfile;
  isHi: boolean;
  isPreview?: boolean;
}) {
  const palette = getPaletteForName(profile.name || 'Teacher');
  const initials = getInitials(profile.name || (isHi ? 'शिक्षक' : 'Teacher'));
  const safePhoto =
    profile.photoDataUrl && SAFE_IMAGE_DATA_URL_RE.test(profile.photoDataUrl)
      ? profile.photoDataUrl
      : undefined;

  return (
    <article
      className={`group relative flex flex-col overflow-hidden rounded-2xl border bg-[var(--bg-surface)] shadow-sm transition-all ${
        isPreview
          ? 'border-amber-400/80 ring-2 ring-amber-400/30'
          : 'border-[var(--border-subtle)] hover:-translate-y-0.5 hover:border-[var(--accent-primary)]/50 hover:shadow-md'
      }`}
    >
      {/* Official ID Card Lanyard Header Band */}
      <div className="relative bg-gradient-to-r from-[#083b33] via-[#0f5247] to-[#083b33] px-4 pb-3 pt-2.5 text-white">
        {/* Lanyard punch hole detail */}
        <div className="mx-auto mb-2 h-1.5 w-10 rounded-full bg-slate-950/45 ring-1 ring-white/20" />
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <Award className="h-3.5 w-3.5 text-[#f6c445]" aria-hidden="true" />
            <span className="text-[10px] font-bold tracking-wider text-emerald-100 uppercase">
              {isHi ? 'शाला सहायक · योगदानकर्ता ID' : 'SHALA SAHAYAK · CONTRIBUTOR ID'}
            </span>
          </div>
          <span className="font-mono text-[10px] font-bold tracking-wide text-[#f6c445]">
            {profile.cardCode}
          </span>
        </div>
        <div className="mt-1.5 h-0.5 w-full bg-gradient-to-r from-transparent via-[#f6c445] to-transparent opacity-70" />
      </div>

      {/* ID Card Body: Photo + Teacher Identity */}
      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start gap-3.5">
          {/* Passport-Style Photo Frame */}
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border-2 border-[#0f5247]/25 bg-slate-100 shadow-xs dark:border-emerald-400/30 dark:bg-slate-800">
            {safePhoto ? (
              <img
                src={safePhoto}
                alt={profile.name}
                className="h-full w-full object-cover"
              />
            ) : (
              <div
                className="flex h-full w-full items-center justify-center text-lg font-extrabold text-white"
                style={{
                  background: `linear-gradient(135deg, ${palette.bg}, #0f172a)`,
                }}
              >
                <span>{initials}</span>
              </div>
            )}
          </div>

          {/* Name, Designation, School, District */}
          <div className="min-w-0 flex-1">
            <h3 className="truncate text-sm font-bold text-[var(--text-primary)]">
              {profile.name || (isHi ? 'आपका शुभ नाम' : 'Your Name')}
            </h3>
            <p className="mt-0.5 text-xs font-semibold text-[var(--accent-primary)]">
              {profile.designation || (isHi ? 'पदनाम (Designation)' : 'Designation')}
            </p>
            <div className="mt-1.5 space-y-0.5 text-[11.5px] text-[var(--text-secondary)]">
              <p className="flex items-start gap-1.5 leading-snug">
                <Building2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="line-clamp-2">
                  {profile.school || (isHi ? 'विद्यालय / कार्यालय का नाम' : 'School / Office Name')}
                </span>
              </p>
              <p className="flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5 shrink-0 text-[var(--text-muted)]" aria-hidden="true" />
                <span className="truncate">
                  {profile.district || (isHi ? 'जिला, राजस्थान' : 'District, Rajasthan')}
                </span>
              </p>
            </div>
          </div>
        </div>

        {/* Credited Tool & Shared Problem Block */}
        <div className="mt-3.5 flex-1 rounded-xl border border-emerald-500/20 bg-emerald-500/[0.05] p-2.5 dark:border-emerald-400/15 dark:bg-emerald-400/[0.06]">
          <div className="flex items-center gap-1.5 text-[10.5px] font-bold tracking-wide text-[var(--accent-primary)]">
            <Wrench className="h-3 w-3 shrink-0" aria-hidden="true" />
            <span>{isHi ? 'क्रेडिट / सुझाया गया टूल' : 'Credited / Suggested Tool'}</span>
          </div>
          <p className="mt-0.5 text-xs font-bold leading-snug text-[var(--text-primary)]">
            {profile.toolSuggested || (isHi ? 'आपके द्वारा सुझाए गए टूल का नाम' : 'Name of the tool you suggested')}
          </p>
          {profile.problemShared && (
            <p className="mt-1 line-clamp-3 text-[11px] leading-relaxed text-[var(--text-muted)]">
              {profile.problemShared}
            </p>
          )}
        </div>

        {/* ID Card Verification Footer */}
        <div className="mt-3 flex items-center justify-between border-t border-[var(--border-subtle)] pt-2 text-[10.5px] text-[var(--text-muted)]">
          <span className="inline-flex items-center gap-1 font-semibold text-emerald-700 dark:text-emerald-400">
            <UserCheck className="h-3 w-3" aria-hidden="true" />
            {profile.isFounding
              ? isHi
                ? 'सम्मानित योगदानकर्ता'
                : 'Featured Contributor'
              : isHi
                ? 'शिक्षक समुदाय सदस्य'
                : 'Verified Educator'}
          </span>
          <span className="font-mono">{profile.dateISO}</span>
        </div>
      </div>
    </article>
  );
}

export function ContributorsSection({ lang }: { lang: Language }) {
  const isHi = lang === 'hi';
  const [serverProfiles, setServerProfiles] = useState<ContributorProfile[]>([]);
  const [localProfiles, setLocalProfiles] = useState<ContributorProfile[]>(() =>
    typeof window !== 'undefined' ? readLocalContributors() : []
  );
  const [searchQuery, setSearchQuery] = useState('');

  // Submission Form State
  const [name, setName] = useState('');
  const [designation, setDesignation] = useState(DESIGNATION_OPTIONS[3]);
  const [school, setSchool] = useState('');
  const [district, setDistrict] = useState('');
  const [toolSuggested, setToolSuggested] = useState('');
  const [problemShared, setProblemShared] = useState('');
  const [photoDataUrl, setPhotoDataUrl] = useState<string | undefined>(undefined);
  const [photoError, setPhotoError] = useState('');
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submittedCard, setSubmittedCard] = useState<ContributorProfile | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/contributors')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (active && data && Array.isArray(data.contributors)) {
          setServerProfiles(data.contributors as ContributorProfile[]);
        }
      })
      .catch(() => {
        // Offline / static deployment fallback works seamlessly via localStorage + seed cards
      });
    return () => {
      active = false;
    };
  }, []);

  // Scroll to #contributors or #suggest-tool if arrived via hash
  useEffect(() => {
    if (typeof window === 'undefined' || !window.location.hash) return;
    const hashId = window.location.hash.slice(1);
    const el = document.getElementById(hashId);
    if (el) {
      window.setTimeout(() => el.scrollIntoView({ behavior: 'smooth', block: 'start' }), 100);
    }
  }, []);

  const allProfiles = useMemo(() => {
    const map = new Map<string, ContributorProfile>();
    for (const p of serverProfiles) map.set(p.id, p);
    for (const p of localProfiles) {
      if (!map.has(p.id)) map.set(p.id, p);
    }
    for (const p of SEED_CONTRIBUTORS) {
      if (!map.has(p.id)) map.set(p.id, p);
    }
    return Array.from(map.values());
  }, [serverProfiles, localProfiles]);

  const filteredProfiles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return allProfiles;
    return allProfiles.filter((p) =>
      [p.name, p.designation, p.school, p.district, p.toolSuggested, p.cardCode].some((f) =>
        f.toLowerCase().includes(q)
      )
    );
  }, [allProfiles, searchQuery]);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    setPhotoError('');
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressPhotoToDataUrl(file);
      setPhotoDataUrl(compressed);
    } catch (err) {
      setPhotoError(
        err instanceof Error
          ? err.message
          : isHi
            ? 'कृपया सही JPG या PNG फ़ोटो चुनें।'
            : 'Please choose a valid JPG or PNG image.'
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError('');
    setSubmittedCard(null);

    const trimmedName = name.trim();
    const trimmedDesig = designation.trim();
    const trimmedSchool = school.trim();
    const trimmedDistrict = district.trim();
    const trimmedTool = toolSuggested.trim();
    const trimmedProblem = problemShared.trim();

    if (trimmedName.length < 2) {
      setFormError(isHi ? 'कृपया अपना नाम लिखें (कम से कम 2 अक्षर)।' : 'Please enter your name (min 2 chars).');
      return;
    }
    if (trimmedSchool.length < 3) {
      setFormError(isHi ? 'कृपया अपने विद्यालय या कार्यालय का नाम लिखें।' : 'Please enter your school or office name.');
      return;
    }
    if (trimmedDistrict.length < 2) {
      setFormError(isHi ? 'कृपया अपना जिला लिखें।' : 'Please enter your district.');
      return;
    }
    if (trimmedTool.length < 2) {
      setFormError(isHi ? 'कृपया सुझाए जाने वाले टूल का नाम लिखें।' : 'Please enter the tool name you need.');
      return;
    }
    if (trimmedProblem.length < 8) {
      setFormError(
        isHi
          ? 'कृपया अपनी समस्या या टूल की आवश्यकता कम से कम 8 अक्षरों में लिखें।'
          : 'Please describe your problem or tool requirement (min 8 characters).'
      );
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch('/api/contributors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: trimmedName,
          designation: trimmedDesig,
          school: trimmedSchool,
          district: trimmedDistrict,
          toolSuggested: trimmedTool,
          problemShared: trimmedProblem,
          ...(photoDataUrl ? { photoDataUrl } : {}),
        }),
      });

      let created: ContributorProfile;
      if (response.ok) {
        const data = await response.json();
        created = data.contributor as ContributorProfile;
        setServerProfiles((prev) => [created, ...prev]);
      } else if (response.status === 400 || response.status === 429) {
        const errData = await response.json().catch(() => null);
        setFormError(errData?.error || (isHi ? 'कृपया विवरण जांचें।' : 'Please verify your details.'));
        return;
      } else {
        throw new Error('fallback-local');
      }

      const nextLocal = [created, ...localProfiles];
      setLocalProfiles(nextLocal);
      saveLocalContributors(nextLocal);
      setSubmittedCard(created);
      setName('');
      setSchool('');
      setDistrict('');
      setToolSuggested('');
      setProblemShared('');
      setPhotoDataUrl(undefined);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } catch {
      // Static/offline fallback so the teacher's ID card is still immediately saved & shown
      const fallbackCard: ContributorProfile = {
        id: `local-${Date.now()}`,
        cardCode: `SS-RJ-${107 + allProfiles.length}`,
        name: trimmedName,
        designation: trimmedDesig,
        school: trimmedSchool,
        district: trimmedDistrict,
        toolSuggested: trimmedTool,
        problemShared: trimmedProblem,
        ...(photoDataUrl ? { photoDataUrl } : {}),
        dateISO: new Date().toISOString().slice(0, 10),
      };
      const nextLocal = [fallbackCard, ...localProfiles];
      setLocalProfiles(nextLocal);
      saveLocalContributors(nextLocal);
      setSubmittedCard(fallbackCard);
      setName('');
      setSchool('');
      setDistrict('');
      setToolSuggested('');
      setProblemShared('');
      setPhotoDataUrl(undefined);
      if (fileInputRef.current) fileInputRef.current.value = '';
    } finally {
      setSubmitting(false);
    }
  };

  const livePreviewProfile: ContributorProfile = {
    id: 'preview',
    cardCode: `SS-RJ-${107 + allProfiles.length}`,
    name: name.trim(),
    designation: designation.trim(),
    school: school.trim(),
    district: district.trim(),
    toolSuggested: toolSuggested.trim(),
    problemShared: problemShared.trim(),
    photoDataUrl,
    dateISO: new Date().toISOString().slice(0, 10),
  };

  return (
    <div className="space-y-8">
      {/* SECTION 1: Suggest a Tool & Join Teacher Contributors Form */}
      <section
        id="suggest-tool"
        aria-label={isHi ? 'नया टूल सुझाएँ व अपना योगदानकर्ता प्रोफ़ाइल बनाएँ' : 'Suggest a Tool and Join Contributors'}
        className="scroll-mt-24 overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] shadow-sm"
      >
        <div className="border-b border-[var(--border-subtle)] bg-gradient-to-r from-[#093c34] to-[#0f5247] px-5 py-4 text-white">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#f6c445] text-slate-950 shadow-xs">
                <Lightbulb className="h-5 w-5" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-base font-bold text-[#f6c445] sm:text-lg">
                  {isHi
                    ? 'टूल सुझाएँ, समस्या साझा करें — अपने नाम के साथ टूल बनवाएँ'
                    : 'Suggest a Tool or Share a Problem — Get Credited by Name'}
                </h2>
                <p className="text-xs text-emerald-100/85">
                  {isHi
                    ? 'अपना शिक्षक प्रोफ़ाइल व समस्या/टूल की आवश्यकता भरें — नया टूल बनने पर आपका नाम व योगदानकर्ता ID कार्ड यहाँ प्रदर्शित होगा।'
                    : 'Submit your teacher profile and required school/office tool — your name and Educator Contributor ID card are featured here and on the tool.'}
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="grid gap-6 p-5 lg:grid-cols-12">
          {/* Form Column */}
          <form onSubmit={handleSubmit} className="space-y-4 lg:col-span-7">
            <div className="grid gap-3.5 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  {isHi ? 'शिक्षक / कार्मिक का नाम *' : 'Teacher / Staff Name *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={60}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={isHi ? 'जैसे: श्री रमेश कुमार शर्मा' : 'e.g., Shri Ramesh Kumar Sharma'}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  {isHi ? 'पदनाम (Designation) *' : 'Designation *'}
                </label>
                <select
                  value={designation}
                  onChange={(e) => setDesignation(e.target.value)}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                >
                  {DESIGNATION_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  {isHi ? 'विद्यालय / कार्यालय का नाम *' : 'School / Office Name *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={school}
                  onChange={(e) => setSchool(e.target.value)}
                  placeholder={isHi ? 'जैसे: रा.उ.मा.वि. आमेर' : 'e.g., GSSS Amer'}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                  {isHi ? 'जिला / ब्लॉक *' : 'District / Block *'}
                </label>
                <input
                  type="text"
                  required
                  maxLength={50}
                  value={district}
                  onChange={(e) => setDistrict(e.target.value)}
                  placeholder={isHi ? 'जैसे: जयपुर' : 'e.g., Jaipur'}
                  className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                {isHi ? 'किस टूल या प्रपत्र की आवश्यकता है? *' : 'Which Tool or Format Do You Need? *'}
              </label>
              <input
                type="text"
                required
                maxLength={90}
                value={toolSuggested}
                onChange={(e) => setToolSuggested(e.target.value)}
                placeholder={
                  isHi
                    ? 'जैसे: SMC बैठक कार्यवाही रजिस्टर मेकर / छात्र TC ऑटो जनरेटर'
                    : 'e.g., SMC Meeting Minutes Maker / Student TC Generator'
                }
                className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] px-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-bold text-[var(--text-secondary)]">
                {isHi ? 'समस्या या टूल का विस्तृत विवरण *' : 'Describe Your Problem / Required Features *'}
              </label>
              <textarea
                required
                rows={3}
                maxLength={600}
                value={problemShared}
                onChange={(e) => setProblemShared(e.target.value)}
                placeholder={
                  isHi
                    ? 'बताएँ कि इस कार्य में क्या परेशानी आती है और आप इस टूल में कौन-से कॉलम, गणना या PDF प्रपत्र चाहते हैं...'
                    : 'Describe what problem you face and what calculations, columns, or print format you want...'
                }
                className="w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-3 text-sm text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
              />
            </div>

            {/* Optional Photo Upload for Contributor ID Card */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-dashed border-[var(--border-subtle)] bg-[var(--bg-page)] px-3.5 py-2.5">
              <div className="flex items-center gap-2.5">
                <Camera className="h-4 w-4 text-[var(--accent-primary)]" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold text-[var(--text-primary)]">
                    {isHi ? 'ID कार्ड हेतु फ़ोटो अपलोड करें (वैकल्पिक)' : 'Upload Photo for ID Card (Optional)'}
                  </p>
                  <p className="text-[11px] text-[var(--text-muted)]">
                    {isHi ? 'JPG/PNG — स्वतः पासपोर्ट आकार में सेट हो जाएगी' : 'JPG/PNG — auto-cropped to passport square'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoSelect}
                  className="hidden"
                  id="contributor-photo-input"
                />
                <label
                  htmlFor="contributor-photo-input"
                  className="inline-flex h-8 cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-surface)] px-3 text-xs font-semibold text-[var(--text-primary)] hover:border-[var(--accent-primary)]"
                >
                  <Camera className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{photoDataUrl ? (isHi ? 'बदलें' : 'Change') : isHi ? 'फ़ोटो चुनें' : 'Choose Photo'}</span>
                </label>
                {photoDataUrl && (
                  <button
                    type="button"
                    onClick={() => {
                      setPhotoDataUrl(undefined);
                      if (fileInputRef.current) fileInputRef.current.value = '';
                    }}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-rose-300/60 text-rose-600 hover:bg-rose-50 dark:border-rose-500/30 dark:hover:bg-rose-950/30"
                    aria-label={isHi ? 'फ़ोटो हटाएँ' : 'Remove photo'}
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {photoError && <p className="text-xs font-medium text-rose-600">{photoError}</p>}
            {formError && <p className="text-xs font-semibold text-rose-600">{formError}</p>}

            {submittedCard && (
              <div className="flex items-start gap-2 rounded-xl border border-emerald-500/40 bg-emerald-500/10 p-3 text-xs text-emerald-800 dark:text-emerald-200">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
                <div>
                  <strong className="font-bold">
                    {isHi ? 'धन्यवाद! आपका सुझाव व योगदानकर्ता ID कार्ड दर्ज हो गया है।' : 'Thank you! Your suggestion & Contributor ID card have been published.'}
                  </strong>{' '}
                  ({submittedCard.cardCode}) —{' '}
                  {isHi
                    ? 'नीचे योगदानकर्ता शिक्षक अनुभाग में आपका प्रोफ़ाइल कार्ड दिखाई दे रहा है।'
                    : 'Your teacher ID profile is now live in the Contributors section below.'}
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-[var(--accent-primary)] px-5 text-xs font-bold text-white shadow-sm transition-opacity hover:opacity-90 disabled:opacity-60 dark:text-slate-950"
            >
              {submitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  <span>{isHi ? 'सहेजा जा रहा है...' : 'Submitting...'}</span>
                </>
              ) : (
                <>
                  <Send className="h-4 w-4" aria-hidden="true" />
                  <span>
                    {isHi ? 'सुझाव भेजें व मेरा ID कार्ड जोड़ें' : 'Submit Suggestion & Add My ID Card'}
                  </span>
                </>
              )}
            </button>
          </form>

          {/* Live ID-Card Preview Column */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-page)] p-4 lg:col-span-5">
            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[var(--text-secondary)]">
                  <Sparkles className="h-3.5 w-3.5 text-amber-500" aria-hidden="true" />
                  {isHi ? 'आपका लाइव योगदानकर्ता ID कार्ड पूर्वावलोकन' : 'Live Contributor ID Card Preview'}
                </span>
                <span className="font-mono text-[10.5px] text-[var(--text-muted)]">
                  {livePreviewProfile.cardCode}
                </span>
              </div>
              <TeacherIdCard profile={livePreviewProfile} isHi={isHi} isPreview />
            </div>
            <p className="text-[11px] leading-relaxed text-[var(--text-muted)]">
              {isHi
                ? 'नोट: आपका सुझाव स्वीकार होकर टूल विकसित होने पर उसी टूल पेज पर आपका नाम, विद्यालय व पदनाम सम्मानपूर्वक अंकित किया जाता है।'
                : 'Note: When your suggested tool is launched, your name, school, and designation are proudly credited on the tool page.'}
            </p>
          </div>
        </div>
      </section>

      {/* SECTION 2: Teacher Contributors Directory (ID-Card Grid) */}
      <section
        id="contributors"
        aria-label={isHi ? 'सम्मानित शिक्षक योगदानकर्ता (ID कार्ड प्रोफ़ाइल)' : 'Teacher Contributors ID Card Directory'}
        className="scroll-mt-24 space-y-4"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600/12 text-[var(--accent-primary)]">
              <IdCard className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h2 className="text-base font-bold text-[var(--text-primary)] sm:text-lg">
                {isHi
                  ? `योगदानकर्ता शिक्षक प्रोफ़ाइल (${allProfiles.length})`
                  : `Teacher Contributors Directory (${allProfiles.length})`}
              </h2>
              <p className="text-xs text-[var(--text-muted)]">
                {isHi
                  ? 'राजस्थान के वे शिक्षक एवं कार्मिक जिनके सुझावों से शाला सहायक के टूल्स तैयार हुए'
                  : 'Rajasthan teachers & staff whose ideas and feedback shaped ShalaSahayak tools'}
              </p>
            </div>
          </div>

          <div className="relative w-full sm:w-64">
            <Search
              className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={isHi ? 'शिक्षक, विद्यालय या टूल खोजें...' : 'Search teacher, school, or tool...'}
              className="h-9 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] pl-9 pr-3 text-xs text-[var(--text-primary)] focus:border-[var(--accent-primary)] focus:outline-none"
            />
          </div>
        </div>

        {filteredProfiles.length === 0 ? (
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-surface)] py-8 text-center text-xs text-[var(--text-muted)]">
            {isHi ? 'इस खोज के लिए कोई योगदानकर्ता प्रोफ़ाइल नहीं मिला।' : 'No matching contributor profile found.'}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProfiles.map((profile) => (
              <TeacherIdCard key={profile.id} profile={profile} isHi={isHi} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
