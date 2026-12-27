/**
 * Lightweight, zero-dependency bi-directional English ↔ Hindi (Devanagari)
 * name transliterator tailored for Rajasthan & Indian teacher names.
 *
 * Uses an exact dictionary for high-frequency first names & surnames first,
 * then falls back to phonetic syllable transliteration so any custom name
 * converts smoothly when the user switches site language.
 */

const EXACT_EN_TO_HI: Record<string, string> = {
  // Titles / Honorifics
  mr: 'श्री',
  shri: 'श्री',
  shree: 'श्री',
  mrs: 'श्रीमती',
  smt: 'श्रीमती',
  ms: 'सुश्री',
  dr: 'डॉ.',
  prof: 'प्रो.',
  ji: 'जी',
  // Common male first names
  aarav: 'आरव',
  abhishek: 'अभिषेक',
  aditya: 'आदित्य',
  ajay: 'अजय',
  akash: 'आकाश',
  akhilesh: 'अखिलेश',
  alok: 'आलोक',
  aman: 'अमन',
  amit: 'अमित',
  anand: 'आनंद',
  anil: 'अनिल',
  ankit: 'अंकित',
  ankur: 'अंकुर',
  arjun: 'अर्जुन',
  arun: 'अरुण',
  arvind: 'अरविंद',
  ashish: 'आशीष',
  ashok: 'अशोक',
  atul: 'अतुल',
  babulal: 'बाबूलाल',
  badri: 'बद्री',
  balram: 'बलराम',
  balveer: 'बलवीर',
  bhagwan: 'भगवान',
  bhanwar: 'भंवर',
  bhanwarlal: 'भंवरलाल',
  bharat: 'भारत',
  bhawani: 'भवानी',
  bhim: 'भीम',
  bhupendra: 'भूपेंद्र',
  brajesh: 'ब्रजेश',
  chand: 'चंद',
  chandra: 'चंद्र',
  chetan: 'चेतन',
  chhotelal: 'छोटेलाल',
  deepak: 'दीपक',
  dev: 'देव',
  devendra: 'देवेंद्र',
  dharmendra: 'धर्मेंद्र',
  dheeraj: 'धीरज',
  dilip: 'दिलीप',
  dinesh: 'दिनेश',
  durga: 'दुर्गा',
  gajendra: 'गजेंद्र',
  ganesh: 'गणेश',
  gaurav: 'गौरव',
  ghanshyam: 'घनश्याम',
  girish: 'गिरीश',
  girraj: 'गिरराज',
  gopal: 'गोपाल',
  govind: 'गोविंद',
  hanuman: 'हनुमान',
  hari: 'हरि',
  harish: 'हरीश',
  hemant: 'हेमंत',
  heera: 'हीरा',
  hitesh: 'हितेश',
  ishwar: 'ईश्वर',
  jagdish: 'जगदीश',
  jai: 'जय',
  jaiprakash: 'जयप्रकाश',
  jitendra: 'जितेंद्र',
  kailash: 'कैलाश',
  kamal: 'कमल',
  kamlesh: 'कमलेश',
  kanhaiya: 'कन्हैया',
  kapil: 'कपिल',
  karan: 'करण',
  keshav: 'केशव',
  kishore: 'किशोर',
  krishna: 'कृष्ण',
  kuldeep: 'कुलदीप',
  lal: 'लाल',
  laxman: 'लक्ष्मण',
  lokesh: 'लोकेश',
  madan: 'मदन',
  mahendra: 'महेंद्र',
  mahesh: 'महेश',
  manish: 'मनीष',
  manoj: 'मनोज',
  mohan: 'मोहन',
  mukesh: 'मुकेश',
  murlidhar: 'मुरलीधर',
  narendra: 'नरेंद्र',
  naresh: 'नरेश',
  narayan: 'नारायण',
  naveen: 'नवीन',
  neeraj: 'नीरज',
  nikhil: 'निखिल',
  nitin: 'नितिन',
  om: 'ओम',
  omprakash: 'ओमप्रकाश',
  pankaj: 'पंकज',
  pawan: 'पवन',
  pradeep: 'प्रदीप',
  prakash: 'प्रकाश',
  pramod: 'प्रमोद',
  prashant: 'प्रशांत',
  pratap: 'प्रताप',
  praveen: 'प्रवीण',
  prem: 'प्रेम',
  purushottam: 'पुरुषोत्तम',
  radheshyam: 'राधेश्याम',
  raghav: 'राघव',
  rahul: 'राहुल',
  raj: 'राज',
  rajendra: 'राजेंद्र',
  rajesh: 'राजेश',
  rajeshwar: 'राजेश्वर',
  rajeshwari: 'राजेश्वरी',
  rajkumar: 'राजकुमार',
  rakesh: 'राकेश',
  ram: 'राम',
  raman: 'रमन',
  ramesh: 'रमेश',
  ramkishan: 'रामकिशन',
  ramkumar: 'रामकुमार',
  ramlal: 'रामलाल',
  ramniwas: 'रामनिवास',
  ramprasad: 'रामप्रसाद',
  ravindra: 'रविंद्र',
  ravi: 'रवि',
  rohit: 'रोहित',
  sachin: 'सचिन',
  sandeep: 'संदीप',
  sanjay: 'संजय',
  satish: 'सतीश',
  satyanarayan: 'सत्यनारायण',
  saurabh: 'सौरभ',
  shankar: 'शंकर',
  sharad: 'शरद',
  shiv: 'शिव',
  shyam: 'श्याम',
  shyamlal: 'श्यामलाल',
  sitaram: 'सीताराम',
  sohan: 'सोहन',
  subhash: 'सुभाष',
  sudhir: 'सुधीर',
  sujit: 'सुजीत',
  sumit: 'सुमित',
  sunil: 'सुनील',
  surendra: 'सुरेंद्र',
  suresh: 'सुरेश',
  surya: 'सूर्य',
  tarun: 'तरुण',
  tej: 'तेज',
  umesh: 'उमेश',
  uttam: 'उत्तम',
  ved: 'वेद',
  vijay: 'विजय',
  vikas: 'विकास',
  vikram: 'विक्रम',
  vinod: 'विनोद',
  vipin: 'विपिन',
  vishal: 'विशाल',
  vishnu: 'विष्णु',
  vivek: 'विवेक',
  yogesh: 'योगेश',
  yogendra: 'योगेंद्र',
  // Common female first names
  anita: 'अनीता',
  anjali: 'अंजलि',
  anju: 'अंजू',
  archana: 'अर्चना',
  arti: 'आरती',
  asha: 'आशा',
  babita: 'बबीता',
  bharti: 'भारती',
  bhawna: 'भावना',
  chanda: 'चंदा',
  deepika: 'दीपिका',
  divya: 'दिव्या',
  ekta: 'एकता',
  geeta: 'गीता',
  gita: 'गीता',
  hema: 'हेमा',
  indu: 'इंदु',
  jyoti: 'ज्योति',
  kalpana: 'कल्पना',
  kamla: 'कमला',
  kanchan: 'कंचन',
  kavita: 'कविता',
  kiran: 'किरण',
  komal: 'कोमल',
  kusum: 'कुसुम',
  lata: 'लता',
  laxmi: 'लक्ष्मी',
  madhu: 'मधु',
  mamta: 'ममता',
  manisha: 'मनीषा',
  manju: 'मंजू',
  maya: 'माया',
  meena: 'मीणा',
  meenakshi: 'मीनाक्षी',
  meera: 'मीरा',
  monika: 'मोनिका',
  neelam: 'नीलम',
  neha: 'नेहा',
  nidhi: 'निधि',
  nirmala: 'निर्मला',
  nisha: 'निशा',
  padma: 'पद्मा',
  pinky: 'पिंकी',
  pooja: 'पूजा',
  poonam: 'पूनम',
  pratibha: 'प्रतिभा',
  preeti: 'प्रीति',
  priya: 'प्रिया',
  priyanka: 'प्रियंका',
  pushpa: 'पुष्पा',
  rachna: 'रचना',
  radha: 'राधा',
  rani: 'रानी',
  rashmi: 'रश्मि',
  reema: 'रीमा',
  rekha: 'रेखा',
  renu: 'रेणु',
  ritu: 'ऋतु',
  sangeeta: 'संगीता',
  santosh: 'संतोष',
  sapna: 'सपना',
  sarita: 'सरिता',
  sarla: 'सरला',
  saroj: 'सरोज',
  savita: 'सविता',
  seema: 'सीमा',
  shashi: 'शशि',
  shikha: 'शिखा',
  shilpa: 'शिल्पा',
  shobha: 'शोभा',
  sita: 'सीता',
  sneha: 'स्नेहा',
  sonia: 'सोनिया',
  sudha: 'सुधा',
  sujata: 'सुजाता',
  suman: 'सुमन',
  sunita: 'सुनीता',
  sushila: 'सुशीला',
  swati: 'स्वाति',
  tara: 'तारा',
  uma: 'उमा',
  usha: 'ऊषा',
  vandana: 'वंदना',
  varsha: 'वर्षा',
  veena: 'वीणा',
  vidya: 'विद्या',
  vimla: 'विमला',
  // Common Rajasthan & Indian surnames
  agarwal: 'अग्रवाल',
  aggarwal: 'अग्रवाल',
  ahir: 'अहीर',
  bairwa: 'बैरवा',
  balai: 'बलाई',
  bansal: 'बंसल',
  bhargava: 'भार्गव',
  bhati: 'भाटी',
  bhatt: 'भट्ट',
  bishnoi: 'बिश्नोई',
  chahar: 'चाहर',
  charan: 'चारण',
  chauhan: 'चौहान',
  choudhary: 'चौधरी',
  chaudhary: 'चौधरी',
  dadhich: 'दाधीच',
  dave: 'दवे',
  devi: 'देवी',
  dubey: 'दुबे',
  garg: 'गर्ग',
  gaur: 'गौड़',
  gehlot: 'गहलोत',
  goyal: 'गोयल',
  gupta: 'गुप्ता',
  gurjar: 'गुर्जर',
  gujjar: 'गुर्जर',
  jain: 'जैन',
  jangid: 'जांगिड़',
  jat: 'जाट',
  jhajharia: 'झाझड़िया',
  joshi: 'जोशी',
  kalal: 'कलाल',
  khandelwal: 'खंडेलवाल',
  khatik: 'खटीक',
  khatri: 'खत्री',
  kothari: 'कोठारी',
  kumar: 'कुमार',
  kumari: 'कुमारी',
  kumawat: 'कुमावत',
  maheshwari: 'माहेश्वरी',
  mali: 'माली',
  mathur: 'माथुर',
  meghwal: 'मेघवाल',
  mina: 'मीणा',
  mishra: 'मिश्रा',
  modi: 'मोदी',
  nagar: 'नागर',
  nair: 'नायर',
  paliwal: 'पालीवाल',
  panchal: 'पांचाल',
  pandey: 'पांडे',
  pareek: 'पारीक',
  parihar: 'परिहार',
  patel: 'पटेल',
  patidar: 'पाटीदार',
  prajapat: 'प्रजापत',
  prajapati: 'प्रजापति',
  purohit: 'पुरोहित',
  rajput: 'राजपूत',
  rathore: 'राठौड़',
  rawal: 'रावल',
  regar: 'रैगर',
  saini: 'सैनी',
  salvi: 'सालवी',
  sankhla: 'सांखला',
  saraswat: 'सारस्वत',
  saxena: 'सक्सेना',
  sen: 'सेन',
  sharma: 'शर्मा',
  shekhawat: 'शेखावत',
  shrimali: 'श्रीमाली',
  singh: 'सिंह',
  sisodia: 'सिसोदिया',
  solanki: 'सोलंकी',
  soni: 'सोनी',
  swami: 'स्वामी',
  tailor: 'टेलर',
  tak: 'टाक',
  tiwari: 'तिवारी',
  trivedi: 'त्रिवेदी',
  tyagi: 'त्यागी',
  upadhyay: 'उपाध्याय',
  vaishnav: 'वैष्णव',
  verma: 'वर्मा',
  vyas: 'व्यास',
  yadav: 'यादव',
};

const EXACT_HI_TO_EN: Record<string, string> = Object.fromEntries(
  Object.entries(EXACT_EN_TO_HI).map(([en, hi]) => [
    hi,
    en.charAt(0).toUpperCase() + en.slice(1),
  ])
);

const DEVANAGARI_REGEX = /[\u0900-\u097F]/;

// Phonetic fallback maps for Devanagari -> Latin
const HI_VOWELS: Record<string, string> = {
  अ: 'a',
  आ: 'aa',
  इ: 'i',
  ई: 'ee',
  उ: 'u',
  ऊ: 'oo',
  ऋ: 'ri',
  ए: 'e',
  ऐ: 'ai',
  ओ: 'o',
  औ: 'au',
  अं: 'an',
  अः: 'ah',
};

const HI_MATRAS: Record<string, string> = {
  'ा': 'a',
  'ि': 'i',
  'ी': 'i',
  'ु': 'u',
  'ू': 'oo',
  'ृ': 'ri',
  'े': 'e',
  'ै': 'ai',
  'ो': 'o',
  'ौ': 'au',
  'ं': 'n',
  'ँ': 'n',
  'ः': 'h',
  '्': '',
};

const HI_CONSONANTS: Record<string, string> = {
  क: 'k',
  ख: 'kh',
  ग: 'g',
  घ: 'gh',
  ङ: 'n',
  च: 'ch',
  छ: 'chh',
  ज: 'j',
  झ: 'jh',
  ञ: 'n',
  ट: 't',
  ठ: 'th',
  ड: 'd',
  ढ: 'dh',
  ण: 'n',
  त: 't',
  थ: 'th',
  द: 'd',
  ध: 'dh',
  न: 'n',
  प: 'p',
  फ: 'ph',
  ब: 'b',
  भ: 'bh',
  म: 'm',
  य: 'y',
  र: 'r',
  ल: 'l',
  व: 'v',
  श: 'sh',
  ष: 'sh',
  स: 's',
  ह: 'h',
  ळ: 'l',
  ड़: 'd',
  ढ़: 'dh',
  क्ष: 'ksh',
  त्र: 'tr',
  ज्ञ: 'gy',
};

const HI_NUKTA_MAP: Record<string, string> = {
  'क\u093C': 'q',
  'ख\u093C': 'kh',
  'ग\u093C': 'g',
  'ज\u093C': 'z',
  'ड\u093C': 'd',
  'ढ\u093C': 'dh',
  'फ\u093C': 'f',
};

function devanagariWordToLatin(word: string): string {
  const exact = EXACT_HI_TO_EN[word];
  if (exact) return exact;

  const chars = Array.from(word);
  let out = '';
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    const next = chars[i + 1];

    // Check nukta combo
    if (next === '\u093C' && HI_NUKTA_MAP[ch + next]) {
      const lat = HI_NUKTA_MAP[ch + next];
      const after = chars[i + 2];
      out += lat;
      if (after && !HI_MATRAS[after] && !HI_VOWELS[after] && i + 2 < chars.length) {
        out += 'a';
      }
      i += 1;
      continue;
    }

    if (HI_VOWELS[ch]) {
      out += HI_VOWELS[ch];
      continue;
    }

    if (HI_CONSONANTS[ch]) {
      out += HI_CONSONANTS[ch];
      if (next === '्') {
        i += 1; // conjunct — no inherent 'a'
      } else if (next && next in HI_MATRAS) {
        out += HI_MATRAS[next];
        i += 1;
      } else if (next && next !== ' ' && i < chars.length - 1) {
        out += 'a';
      }
      continue;
    }

    if (ch in HI_MATRAS) {
      out += HI_MATRAS[ch];
      continue;
    }

    out += ch;
  }

  if (!out) return word;
  return out.charAt(0).toUpperCase() + out.slice(1);
}

// Phonetic fallback for Latin -> Devanagari
const EN_CONSONANTS: Array<[string, string]> = [
  ['ksh', 'क्ष'],
  ['shh', 'ष'],
  ['chh', 'छ'],
  ['kh', 'ख'],
  ['gh', 'घ'],
  ['ch', 'च'],
  ['jh', 'झ'],
  ['th', 'थ'],
  ['dh', 'ध'],
  ['ph', 'फ'],
  ['bh', 'भ'],
  ['sh', 'श'],
  ['gn', 'ज्ञ'],
  ['gy', 'ज्ञ'],
  ['tr', 'त्र'],
  ['k', 'क'],
  ['q', 'क'],
  ['g', 'ग'],
  ['c', 'क'],
  ['j', 'ज'],
  ['z', 'ज़'],
  ['t', 'त'],
  ['d', 'द'],
  ['n', 'न'],
  ['p', 'प'],
  ['f', 'फ़'],
  ['b', 'ब'],
  ['m', 'म'],
  ['y', 'य'],
  ['r', 'र'],
  ['l', 'ल'],
  ['v', 'व'],
  ['w', 'व'],
  ['s', 'स'],
  ['h', 'ह'],
];

const EN_MATRAS: Array<[string, string]> = [
  ['aa', 'ा'],
  ['ai', 'ै'],
  ['au', 'ौ'],
  ['ee', 'ी'],
  ['oo', 'ू'],
  ['ou', 'ौ'],
  ['ei', 'े'],
  ['a', ''],
  ['i', 'ि'],
  ['e', 'े'],
  ['o', 'ो'],
  ['u', 'ु'],
];

const EN_INDEPENDENT_VOWELS: Array<[string, string]> = [
  ['aa', 'आ'],
  ['ai', 'ऐ'],
  ['au', 'औ'],
  ['ee', 'ई'],
  ['oo', 'ऊ'],
  ['ou', 'औ'],
  ['a', 'अ'],
  ['i', 'इ'],
  ['e', 'ए'],
  ['o', 'ओ'],
  ['u', 'उ'],
];

function matchPrefix(str: string, pos: number, table: Array<[string, string]>): [string, string] | null {
  for (const [key, val] of table) {
    if (str.startsWith(key, pos)) return [key, val];
  }
  return null;
}

function latinWordToDevanagari(raw: string): string {
  const clean = raw.toLowerCase().replace(/\.$/, '');
  const exact = EXACT_EN_TO_HI[clean];
  if (exact) return exact;

  let i = 0;
  let out = '';
  let expectVowel = true;

  while (i < clean.length) {
    if (expectVowel) {
      const iv = matchPrefix(clean, i, EN_INDEPENDENT_VOWELS);
      if (iv) {
        out += iv[1];
        i += iv[0].length;
        expectVowel = false;
        continue;
      }
    }

    const cons = matchPrefix(clean, i, EN_CONSONANTS);
    if (cons) {
      const [key, dev] = cons;
      out += dev;
      i += key.length;

      // Check following vowel/matra
      const matra = matchPrefix(clean, i, EN_MATRAS);
      if (matra) {
        // Final single 'a' in Indian names usually represents long 'ा' (e.g., Sunita -> सुनीता, Sharma -> शर्मा)
        if (matra[0] === 'a' && i + 1 === clean.length && key !== 'y') {
          out += 'ा';
        } else {
          out += matra[1];
        }
        i += matra[0].length;
        expectVowel = false;
      } else if (i < clean.length) {
        // Next character is also a consonant -> conjunct virama
        if (key === 'n' && /[kgcjtdpb]/.test(clean[i] || '')) {
          out = out.slice(0, -1) + 'ं';
        } else if (clean[i] !== key) {
          out += '्';
        }
        expectVowel = false;
      }
      continue;
    }

    const matra = matchPrefix(clean, i, EN_MATRAS);
    if (matra) {
      out += matra[1] || '';
      i += matra[0].length;
      continue;
    }

    out += clean[i];
    i += 1;
  }

  return out || raw;
}

/**
 * Formats a saved teacher name into the active site language script.
 * - If user saved "Rajesh Sharma" and site lang is 'hi' -> "राजेश शर्मा"
 * - If user saved "राजेश शर्मा" and site lang is 'en' -> "Rajesh Sharma"
 */
export function formatTeacherNameForLang(rawName: string, targetLang: 'en' | 'hi'): string {
  const trimmed = rawName.trim().replace(/\s+/g, ' ');
  if (!trimmed) return '';

  const words = trimmed.split(' ');
  const isHindiInput = DEVANAGARI_REGEX.test(trimmed);

  if (targetLang === 'hi') {
    return words
      .map((w) => (DEVANAGARI_REGEX.test(w) ? w : latinWordToDevanagari(w)))
      .join(' ');
  }

  // targetLang === 'en'
  if (isHindiInput) {
    return words
      .map((w) => (DEVANAGARI_REGEX.test(w) ? devanagariWordToLatin(w) : w.charAt(0).toUpperCase() + w.slice(1)))
      .join(' ');
  }

  return words
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(' ');
}
