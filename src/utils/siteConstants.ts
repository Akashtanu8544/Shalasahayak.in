export const DEFAULT_SITE_ORIGIN = 'https://shalasahayak.in';
export const BRAND_LOGO_PATH = '/assets/aistudio/images_ed79f2c5.jpeg';
export const OG_IMAGE_PATH = '/assets/og-shalasahayak-1200x630.jpg';
export const ADSENSE_CLIENT_ID = 'ca-pub-9282190735069880';
export const ADSENSE_PUBLISHER_ID = 'pub-9282190735069880';
export const TELEGRAM_GROUP_URL = 'https://t.me/shalasahayakin';

export const TEACHER_WELCOME_IMAGE = '/src/assets/images/rajasthani_teacher_3d_1798738327328.jpg';
export const TOOLS_BANNER_IMAGE = '/src/assets/images/tools_ecosystem_banner_1798738328196.jpg';
export const WRITER_TELEGRAM_BANNER_IMAGE = '/src/assets/images/writer_telegram_banner_1798814842591.jpg';

export interface SocialProfileItem {
  id: 'youtube' | 'x' | 'facebook' | 'substack' | 'reddit' | 'instagram' | 'telegram';
  name: string;
  handle: string;
  url: string;
  actionEn: string;
  actionHi: string;
  subtitleEn: string;
  subtitleHi: string;
  accentHex: string;
}

export const SOCIAL_PROFILES: SocialProfileItem[] = [
  {
    id: 'youtube',
    name: 'YouTube',
    handle: '@ShalaSahayak_in',
    url: 'https://www.youtube.com/@ShalaSahayak_in',
    actionEn: 'Subscribe',
    actionHi: 'सब्सक्राइब',
    subtitleEn: 'Video Guides & Tutorials',
    subtitleHi: 'वीडियो गाइड व ट्यूटोरियल',
    accentHex: '#dc2626',
  },
  {
    id: 'x',
    name: 'X (Twitter)',
    handle: '@shalasahayak',
    url: 'https://x.com/shalasahayak',
    actionEn: 'Follow',
    actionHi: 'फॉलो करें',
    subtitleEn: 'DA & Order Alerts',
    subtitleHi: 'DA व आदेश अलर्ट',
    accentHex: '#0f172a',
  },
  {
    id: 'facebook',
    name: 'Facebook',
    handle: 'ShalaSahayak',
    url: 'https://www.facebook.com/profile.php?id=61592405834954',
    actionEn: 'Follow Page',
    actionHi: 'पेज फॉलो करें',
    subtitleEn: 'Teacher Community Page',
    subtitleHi: 'शिक्षक कम्युनिटी पेज',
    accentHex: '#1877f2',
  },
  {
    id: 'substack',
    name: 'Substack',
    handle: 'shalasahayak.substack.com',
    url: 'https://shalasahayak.substack.com',
    actionEn: 'Subscribe',
    actionHi: 'सब्सक्राइब',
    subtitleEn: 'Weekly Education Brief',
    subtitleHi: 'साप्ताहिक शिक्षा बुलेटिन',
    accentHex: '#ff6719',
  },
  {
    id: 'reddit',
    name: 'Reddit',
    handle: 'r/ShalaSahayak',
    url: 'https://www.reddit.com/r/ShalaSahayak/',
    actionEn: 'Join',
    actionHi: 'जुड़ें',
    subtitleEn: 'Rules & Q&A Forum',
    subtitleHi: 'नियम व प्रश्नोत्तर मंच',
    accentHex: '#ff4500',
  },
  {
    id: 'instagram',
    name: 'Instagram',
    handle: '@shalasahayak.in',
    url: 'https://www.instagram.com/shalasahayak.in/',
    actionEn: 'Follow',
    actionHi: 'फॉलो करें',
    subtitleEn: 'Visual Infographics & Reels',
    subtitleHi: 'इन्फोग्राफिक व रील्स',
    accentHex: '#e1306c',
  },
  {
    id: 'telegram',
    name: 'Telegram',
    handle: 't.me/shalasahayakin',
    url: TELEGRAM_GROUP_URL,
    actionEn: 'Join Channel',
    actionHi: 'चैनल जुड़ें',
    subtitleEn: 'Instant PDF Orders & Help',
    subtitleHi: 'तुरंत आदेश PDF व सहायता',
    accentHex: '#0088cc',
  },
];
