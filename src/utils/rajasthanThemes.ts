/**
 * Rajasthani City-Based Heritage Themes
 * Each major section/page on ShalaSahayak.in carries a calm, dignified accent
 * inspired by an iconic Rajasthan city with subtle dotted bandhani texture.
 */

export type RajasthanCityId =
  | 'jaipur'
  | 'jodhpur'
  | 'udaipur'
  | 'jaisalmer'
  | 'bikaner'
  | 'ajmer';

export interface RajasthanCityTheme {
  id: RajasthanCityId;
  nameEn: string;
  nameHi: string;
  taglineEn: string;
  taglineHi: string;
  heroClass: string;
  dotColor: string;
  accentHex: string;
  accentSoftBg: string;
  accentBorder: string;
  accentText: string;
  ctaBg: string;
  ctaText: string;
}

export const RAJASTHAN_CITY_THEMES: Record<RajasthanCityId, RajasthanCityTheme> = {
  jaipur: {
    id: 'jaipur',
    nameEn: 'Jaipur',
    nameHi: 'जयपुर',
    taglineEn: 'Pink City Heritage',
    taglineHi: 'गुलाबी नगरी',
    heroClass: 'rj-hero-jaipur',
    dotColor: 'rgba(190, 24, 93, 0.16)',
    accentHex: '#be185d',
    accentSoftBg: 'bg-rose-50 dark:bg-rose-950/40',
    accentBorder: 'border-rose-200 dark:border-rose-800/60',
    accentText: 'text-rose-700 dark:text-rose-300',
    ctaBg: 'bg-[#fde68a] hover:bg-[#fcd34d]',
    ctaText: 'text-[#111827]',
  },
  jodhpur: {
    id: 'jodhpur',
    nameEn: 'Jodhpur',
    nameHi: 'जोधपुर',
    taglineEn: 'Blue City Heritage',
    taglineHi: 'नीली नगरी',
    heroClass: 'rj-hero-jodhpur',
    dotColor: 'rgba(29, 78, 216, 0.16)',
    accentHex: '#1d4ed8',
    accentSoftBg: 'bg-blue-50 dark:bg-blue-950/40',
    accentBorder: 'border-blue-200 dark:border-blue-800/60',
    accentText: 'text-blue-700 dark:text-blue-300',
    ctaBg: 'bg-[#fde68a] hover:bg-[#fcd34d]',
    ctaText: 'text-[#111827]',
  },
  udaipur: {
    id: 'udaipur',
    nameEn: 'Udaipur',
    nameHi: 'उदयपुर',
    taglineEn: 'City of Lakes',
    taglineHi: 'झीलों की नगरी',
    heroClass: 'rj-hero-udaipur',
    dotColor: 'rgba(15, 118, 110, 0.16)',
    accentHex: '#0f766e',
    accentSoftBg: 'bg-teal-50 dark:bg-teal-950/40',
    accentBorder: 'border-teal-200 dark:border-teal-800/60',
    accentText: 'text-teal-700 dark:text-teal-300',
    ctaBg: 'bg-[#fde68a] hover:bg-[#fcd34d]',
    ctaText: 'text-[#111827]',
  },
  jaisalmer: {
    id: 'jaisalmer',
    nameEn: 'Jaisalmer',
    nameHi: 'जैसलमेर',
    taglineEn: 'Golden City Heritage',
    taglineHi: 'स्वर्ण नगरी',
    heroClass: 'rj-hero-jaisalmer',
    dotColor: 'rgba(180, 83, 9, 0.18)',
    accentHex: '#b45309',
    accentSoftBg: 'bg-amber-50 dark:bg-amber-950/40',
    accentBorder: 'border-amber-200 dark:border-amber-800/60',
    accentText: 'text-amber-800 dark:text-amber-300',
    ctaBg: 'bg-[#111827] hover:bg-[#1e293b] dark:bg-[#fde68a] dark:hover:bg-[#fcd34d]',
    ctaText: 'text-white dark:text-[#111827]',
  },
  bikaner: {
    id: 'bikaner',
    nameEn: 'Bikaner',
    nameHi: 'बीकानेर',
    taglineEn: 'Red Sandstone Heritage',
    taglineHi: 'लालगढ़ नगरी',
    heroClass: 'rj-hero-bikaner',
    dotColor: 'rgba(159, 18, 57, 0.16)',
    accentHex: '#9f1239',
    accentSoftBg: 'bg-red-50 dark:bg-red-950/40',
    accentBorder: 'border-red-200 dark:border-red-800/60',
    accentText: 'text-red-800 dark:text-red-300',
    ctaBg: 'bg-[#fde68a] hover:bg-[#fcd34d]',
    ctaText: 'text-[#111827]',
  },
  ajmer: {
    id: 'ajmer',
    nameEn: 'Ajmer',
    nameHi: 'अजमेर',
    taglineEn: 'Aravalli Indigo',
    taglineHi: 'अरावली इंडिगो',
    heroClass: 'rj-hero-ajmer',
    dotColor: 'rgba(67, 56, 202, 0.16)',
    accentHex: '#4338ca',
    accentSoftBg: 'bg-indigo-50 dark:bg-indigo-950/40',
    accentBorder: 'border-indigo-200 dark:border-indigo-800/60',
    accentText: 'text-indigo-700 dark:text-indigo-300',
    ctaBg: 'bg-[#fde68a] hover:bg-[#fcd34d]',
    ctaText: 'text-[#111827]',
  },
};

export function pickCityThemeForPath(routePath: string): RajasthanCityTheme {
  const p = (routePath || '/').toLowerCase();
  if (p === '/' || p === '/hi' || p === '/en') return RAJASTHAN_CITY_THEMES.jaipur;
  if (/(portal|sso|shaladarpan|udise|paymanager|rbse|rajpsp|rajkaj|rghs)/.test(p)) {
    return RAJASTHAN_CITY_THEMES.jodhpur;
  }
  if (/(calc|macp|acp|salary|fixation|arrear|8th|cpc|tax|ga-55|form-10e|pension|gratuity|hra|da-)/.test(p)) {
    return RAJASTHAN_CITY_THEMES.jodhpur;
  }
  if (/(shivira|holiday|working-days|timetable|mdm|poshan|exam|seating|school|marksheet|student)/.test(p)) {
    return RAJASTHAN_CITY_THEMES.udaipur;
  }
  if (/(order|circular|format|form-|ga-90|ga-141|leave|ccl|certificate|prabhar|kit|uc-|notice)/.test(p)) {
    return RAJASTHAN_CITY_THEMES.jaisalmer;
  }
  if (/(blog|guide|pillar|compare|article|ipr)/.test(p)) {
    return RAJASTHAN_CITY_THEMES.bikaner;
  }
  if (/(profile|app|suggestion|contributor|setting)/.test(p)) {
    return RAJASTHAN_CITY_THEMES.ajmer;
  }
  return RAJASTHAN_CITY_THEMES.jaipur;
}
