import type { GuideItem } from '../types/portal';

/**
 * Deep Original Bilingual Editorial Guides — Part 1:
 * DA Orders (60%–63%), IFMS 3.0 Salary Slip & Bill Status, 8th CPC Rajasthan Teacher Salary, and RGHS 2026 Slabs/OPD Limits.
 * Independently written for Rajasthan Government school teachers, Principals, PEEOs, and DDOs.
 */
export const DEEP_GUIDES_PAY_FINANCE: GuideItem[] = [
  {
    id: 'guide-da-order-60-to-63-arrear',
    slug: 'da-order-60-to-63-rajasthan-arrear-calculation-guide',
    subdomainId: 'office',
    category: 'salary-da',
    readMinutes: 9,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'Rajasthan Finance Department (Rules Division) — RCS (Revised Pay) Rules, 2017 DA Notifications',
      hi: 'राजस्थान वित्त विभाग (नियम प्रभाग) — आरसीएस (पुनरीक्षित वेतन) नियम, 2017 महंगाई भत्ता अधिसूचनाएँ',
    },
    title: {
      en: 'Rajasthan DA Order 60% to 63% & 58% to 60%: Complete Due–Drawn Arrear, GPF-2004 Credit & IFMS 3.0 Bill Guide',
      hi: 'राजस्थान महंगाई भत्ता (DA) आदेश 60% से 63% व 58% से 60%: संपूर्ण देय-आहरित एरियर, GPF-2004 जमा एवं IFMS 3.0 बिल गाइड',
    },
    summary: {
      en: 'Learn exactly how Rajasthan Finance Department Dearness Allowance (DA) revisions from 58% to 60% and 60% to 63% work, how to calculate monthly Due–Drawn arrears with 1st July increment splits, how GPF-2004 vs Cash disbursement is applied, and how DDOs process arrear bills on IFMS 3.0 without treasury objections.',
      hi: 'राजस्थान वित्त विभाग द्वारा महंगाई भत्ता (DA) 58% से 60% तथा 60% से 63% वृद्धि की सटीक गणना, 1 जुलाई वार्षिक वेतन वृद्धि सहित देय-आहरित (Due-Drawn) एरियर शीट निर्माण, GPF-2004 बनाम नकद भुगतान नियम एवं IFMS 3.0 पर त्रुटिरहित एरियर बिल प्रक्रिया की संपूर्ण मार्गदर्शिका।',
    },
    introParagraphs: {
      en: [
        'Every time the Rajasthan Finance Department (Rules Division) issues a Dearness Allowance (DA) enhancement order under the Rajasthan Civil Services (Revised Pay) Rules, 2017—whether moving from 55% to 58%, 58% to 60%, or 60% to 63%—two separate tasks immediately arrive at every PEEO and Principal desk. First, monthly regular payroll on IFMS 3.0 must reflect the revised DA percentage from the notified cash-payment month. Second, a multi-month Due–Drawn DA Arrear bill must be audited and disbursed for the retrospective gap months between the effective date (1st January or 1st July) and the actual month of implementation.',
        'Because DA revisions in Rajasthan frequently straddle major payroll events—such as the 1st July annual increment, probation confirmation pay fitting, MACP 9/18/27 financial upgradation, or 15-day PL Surrender encashment—even a minor error in Basic Pay or rounding can cause a Treasury objection on IFMS 3.0. This comprehensive handbook walks Rajasthan teachers, junior assistants, and DDOs through the exact mathematical formula, worked Pay Matrix examples across Levels L-10, L-11, L-12, and L-16, GPF-2004 credit mechanics, and pre-submission treasury verification steps.',
      ],
      hi: [
        'जब भी राजस्थान वित्त विभाग (नियम प्रभाग) द्वारा राजस्थान सिविल सेवा (पुनरीक्षित वेतन) नियम, 2017 के अंतर्गत महंगाई भत्ते (DA) में वृद्धि का आदेश जारी होता है—चाहे वह 55% से 58%, 58% से 60% अथवा 60% से 63% हो—तो प्रत्येक पीईईओ (PEEO) एवं प्रधानाचार्य कार्यालय में दो महत्वपूर्ण कार्य प्रारंभ हो जाते हैं। प्रथम, आगामी नियमित मासिक वेतन बिल में IFMS 3.0 पर नवीन DA दर लागू करना, तथा द्वितीय, प्रभावी तिथि (1 जनवरी या 1 जुलाई) से नकद भुगतान प्रारंभ होने वाले माह के बीच की अवधि हेतु देय-आहरित (Due-Drawn) डीए एरियर बिल तैयार कर कोषागार से पारित करवाना।',
        'राजस्थान में डीए वृद्धि की अवधि प्रायः 1 जुलाई वार्षिक वेतन वृद्धि, परिवीक्षा स्थायीकरण वेतन निर्धारण, MACP 9/18/27 चयनित वेतनमान अथवा 15 दिवसीय उपार्जित अवकाश समर्पण (PL Surrender) के साथ टकराती है। ऐसे में मूल वेतन (Basic Pay) या पूर्णांकन (Rounding) की एक छोटी सी त्रुटि भी IFMS 3.0 पर कोषागार आपत्ति (Treasury Objection) का कारण बन सकती है। इस विस्तृत मार्गदर्शिका में शिक्षकों, कनिष्ठ सहायकों एवं आहरण-वितरण अधिकारियों (DDO) के लिए सटीक गणना सूत्र, पे-मैट्रिक्स L-10 से L-16 के वास्तविक उदाहरण, GPF-2004 जमा नियम और बिल सत्यापन की पूरी प्रक्रिया दी गई है।',
      ],
    },
    sections: [
      {
        id: 'formula-and-effective-dates',
        heading: {
          en: '1. Exact DA Arrear Formula & Effective Date Rules in Rajasthan',
          hi: '1. राजस्थान में DA एरियर का सटीक गणना सूत्र एवं प्रभावी तिथि के नियम',
        },
        paragraphs: {
          en: [
            'Under RCS (RP) Rules, 2017, Dearness Allowance is calculated strictly on Basic Pay (Pay Matrix Cell value) and Non-Practicing Allowance where applicable—never on House Rent Allowance (HRA), Hard Duty Allowance, or Special Pay. When DA rises from 60% to 63%, the incremental differential is 3% of Basic Pay for each full calendar month of duty or full-pay leave (CL, PL, Maternity Leave, CCL). If an employee remained on Half Pay Leave (HPL) or Extra Ordinary Leave (EOL / Leave Without Pay) during any part of the arrear window, the DA differential must be computed pro-rata strictly on the actual Leave Salary drawn for that month.',
            'Rounding plays a subtle but decisive role in Rajasthan treasury accounting. Each month’s Due DA and Drawn DA are individually rounded to the nearest whole rupee (50 paise and above rounded up to the next rupee; below 50 paise ignored) before subtracting Drawn from Due. Doing the subtraction first and rounding only on the grand total can create a ₹1–₹3 mismatch against the IFMS 3.0 auto-arrear engine.',
          ],
          hi: [
            'आरसीएस (पुनरीक्षित वेतन) नियम, 2017 के अनुसार महंगाई भत्ता केवल मूल वेतन (Pay Matrix Cell Basic Pay) पर गणना किया जाता है—मकान किराया भत्ता (HRA), दुर्गम भत्ता अथवा विशेष वेतन पर नहीं। जब DA 60% से बढ़कर 63% होता है, तो अंतर दर 3% होती है। प्रत्येक पूर्ण कार्य-माह अथवा पूर्ण वेतन अवकाश (CL, PL, मातृत्व अवकाश, CCL) के लिए एरियर = (उस माह का मूल वेतन × अंतर DA%) होता है। यदि किसी कार्मिक ने एरियर अवधि में अर्द्ध-वेतन अवकाश (HPL) या अवैतनिक अवकाश (EOL/LWP) लिया है, तो उस माह में केवल वास्तव में आहरित अवकाश वेतन पर ही आनुपातिक DA अंतर देय होगा।',
            'राजस्थान कोषागार लेखांकन में पूर्णांकन (Rounding) अत्यंत महत्वपूर्ण है। प्रत्येक माह का देय (Due) DA और पूर्व में आहरित (Drawn) DA अलग-अलग निकटतम पूर्ण रुपये में पूर्णांकित (50 पैसे या अधिक को अगला रुपया, 50 पैसे से कम को छोड़ते हुए) किए जाते हैं और फिर अंतर (Due − Drawn) निकाला जाता है। यदि सीधे कुल योग पर पूर्णांकन किया जाए, तो IFMS 3.0 ऑटो-एरियर इंजन से ₹1 से ₹3 तक का अंतर आ सकता है।',
          ],
        },
        bullets: {
          en: [
            'Standard Formula: Monthly DA Arrear = Round(Basic Pay × New DA%) − Round(Basic Pay × Old DA%).',
            'Probation Trainees: Fixed-remuneration probationers under RCS (RP) Rules 2017 are NOT entitled to Dearness Allowance during the 2-year probation period; DA begins only from the date of regular pay-matrix fixation upon confirmation.',
            '1st July Increment Impact: If the DA order is effective from 1st July (for example, 60% to 63% from July), use the NEW incremented Basic Pay for July onwards; never apply the old June Basic Pay.',
            'PL Surrender Arrear Link: If an employee already encashed 15-day PL Surrender during the arrear period at the old DA% (say 60%), a separate Surrender DA Difference Bill (3% × Basic Pay × 15/30) is also admissible.',
          ],
          hi: [
            'मानक सूत्र: मासिक DA एरियर = पूर्णांक(मूल वेतन × नई DA%) − पूर्णांक(मूल वेतन × पुरानी DA%)।',
            'परिवीक्षाधीन कार्मिक (Probationer): फिक्स वेतन प्राप्त करने वाले 2-वर्षीय परिवीक्षाधीन कार्मिकों को परिवीक्षा अवधि में DA देय नहीं होता; स्थायीकरण पर नियमित पे-मैट्रिक्स वेतन निर्धारण की तिथि से ही DA प्रारंभ होता है।',
            '1 जुलाई वेतन वृद्धि का प्रभाव: यदि DA आदेश 1 जुलाई से प्रभावी है, तो जुलाई और उसके बाद के माहों में बढ़ा हुआ नया मूल वेतन ही आधार बनेगा, जून का पुराना मूल वेतन नहीं।',
            'PL सरेंडर एरियर अंतर: यदि किसी कार्मिक ने एरियर अवधि के भीतर पुरानी DA दर (जैसे 60%) पर 15 दिवस PL समर्पण उठाया है, तो उसे पृथक से सरेंडर DA अंतर बिल (मूल वेतन × 3% × 15/30) भी देय होगा।',
          ],
        },
        tip: {
          en: 'Always cross-verify the July Basic Pay cell against the sanctioned 1st July Annual Increment Order before running DA arrear generation on IFMS 3.0.',
          hi: 'IFMS 3.0 पर DA एरियर बिल बनाने से पूर्व प्रत्येक कार्मिक का जुलाई माह का मूल वेतन 1 जुलाई वार्षिक वेतन वृद्धि आदेश से अवश्य मिलान करें।',
        },
      },
      {
        id: 'gpf-2004-vs-cash-credit',
        heading: {
          en: '2. GPF / GPF-2004 Credit vs Cash Disbursement Rules',
          hi: '2. GPF / GPF-2004 खाते में जमा बनाम नकद भुगतान के नियम',
        },
        paragraphs: {
          en: [
            'Rajasthan Finance Department DA orders explicitly specify the mode of arrear payment in Clause 3 or Clause 4 of the notification. Historically, for state government employees appointed prior to 01.01.2004 (regular GPF holders) as well as employees appointed on or after 01.01.2004 who are covered under Rajasthan’s Old Pension Scheme (GPF-2004 account holders), arrears for the initial retrospective months are credited directly into their respective GPF / GPF-2004 accounts, while the increased DA starts flowing in cash into bank accounts from the notified cutoff month.',
            'Employees who retired, superannuated, or passed away during the retrospective arrear window are exempted from GPF deposit and receive 100% of their admissible DA arrear in cash directly into their bank account. Similarly, employees whose GPF account is closed prior to retirement receive cash payment upon DDO verification.',
          ],
          hi: [
            'राजस्थान वित्त विभाग के DA आदेश की कंडिका 3 या 4 में एरियर भुगतान की विधि स्पष्ट रूप से अंकित होती है। राजस्थान में 01.01.2004 से पूर्व नियुक्त नियमित GPF खाताधारकों तथा 01.01.2004 के पश्चात् नियुक्त पुरानी पेंशन योजना (OPS) के अंतर्गत GPF-2004 खाताधारक कार्मिकों के लिए पूर्ववर्ती माहों की एरियर राशि प्रायः सीधे उनके GPF / GPF-2004 खाते में जमा (Credit) की जाती है, जबकि आदेश में निर्धारित माह से बढ़ा हुआ DA नकद वेतन में जुड़कर बैंक खाते में आने लगता है।',
            'जो कार्मिक एरियर अवधि के दौरान सेवानिवृत्त (Retired) हो चुके हैं अथवा जिनका GPF खाता सेवानिवृत्ति के कारण बंद हो चुका है, उन्हें संपूर्ण DA एरियर राशि का भुगतान GPF में जमा करने के बजाय सीधे नकद बैंक खाते में किया जाता है।',
          ],
        },
        bullets: {
          en: [
            'Check SIPF / GPF-2004 Account Number accuracy in IFMS 3.0 Employee Master before passing the arrear bill.',
            'Verify the Budget Head & Object Head (01-Salaries / 03-Dearness Allowance) matches the employee’s regular pay bill.',
            'For Income Tax (GA-55) purposes, DA Arrear credited to GPF-2004 is still part of Gross Taxable Salary in the year of receipt, while the GPF deposit simultaneously qualifies under Section 80C (Old Tax Regime only, up to ₹1.50 lakh overall ceiling).',
          ],
          hi: [
            'एरियर बिल पास करने से पूर्व IFMS 3.0 Employee Master में कार्मिक का SIPF / GPF-2004 खाता नंबर अवश्य सत्यापित करें।',
            'सुनिश्चित करें कि एरियर बिल का बजट हेड व ऑब्जेक्ट हेड (01-वेतन / 03-महंगाई भत्ता) नियमित वेतन बिल के अनुरूप हो।',
            'आयकर (GA-55) की दृष्टि से GPF-2004 में जमा DA एरियर भी उस वित्तीय वर्ष की सकल करयोग्य आय (Gross Salary) में जुड़ता है, जबकि पुरानी कर व्यवस्था (Old Regime) में GPF जमा राशि धारा 80C की ₹1.50 लाख सीमा के अंतर्गत छूट हेतु पात्र रहती है।',
          ],
        },
      },
      {
        id: 'ifms-3-bill-processing',
        heading: {
          en: '3. Processing & Auditing DA Arrear Bills on IFMS 3.0 (DDO Workflow)',
          hi: '3. IFMS 3.0 पर DA एरियर बिल प्रोसेस एवं ऑडिट करने की DDO प्रक्रिया',
        },
        paragraphs: {
          en: [
            'On IFMS 3.0 (ifms.rajasthan.gov.in via Rajasthan SSO), DA Arrear bills are generated under Disbursement Engine → Bills → Salary Bills → DA Arrear Bill (or Auto DA Arrear Process). DDOs should avoid blindly forwarding auto-generated batches without downloading the Inner Sheet, Outer Sheet, and GPF Schedule first. Transferred teachers who joined mid-period frequently have partial months drawn by their previous DDO; unless the Last Pay Certificate (LPC) drawn figures are verified, IFMS 3.0 may either skip those months or double-claim an already paid month.',
            'Equally important is matching the Sanction Order reference number and Finance Department order date in the supporting PDF attachment. Treasuries routinely return bills with objections such as "FD Order copy / Due-Drawn statement not signed by DDO" or "GPF deduction schedule mismatch with inner sheet".',
          ],
          hi: [
            'IFMS 3.0 पोर्टल (SSO लॉगिन के माध्यम से) पर डीए एरियर बिल Disbursement Engine → Bills → Salary Bills → DA Arrear Bill मॉड्यूल से जनरेट किए जाते हैं। पीईईओ व डीडीओ को बिना Inner Sheet, Outer Sheet एवं GPF Schedule की जाँच किए ऑटो-जनरेटेड बिल सीधे कोषागार को फॉरवर्ड नहीं करने चाहिए। विशेष रूप से जिन शिक्षकों का स्थानांतरण (Transfer) या कार्यग्रहण एरियर अवधि के मध्य हुआ है, उनके पूर्व कार्यालय से आहरित वेतन का मिलान LPC (Last Pay Certificate) से करना अनिवार्य है, अन्यथा माह छूटने या दोहरे आहरण की त्रुटि हो सकती है।',
            'बिल के साथ अपलोड होने वाले संलग्नकों (Attachments) में वित्त विभाग का DA आदेश, डीडीओ द्वारा हस्ताक्षरित देय-आहरित विवरण-पत्रक (Due-Drawn Statement) और स्वीकृति आदेश क्रमांक स्पष्ट रूप से होना चाहिए ताकि कोषागार से अनावश्यक आपत्ति न लगे।',
          ],
        },
        bullets: {
          en: [
            'Verify employee group mapping (State Budget vs Samagra Shiksha / CSS head) before selecting employees.',
            'Cross-check newly transferred-in staff LPC months to ensure zero overlap with the relieving DDO’s arrear bill.',
            'Attach a clean PDF Due-Drawn Sheet (downloadable from ShalaSahayak DA Arrear Calculator) stamped by the DDO.',
            'Track Treasury Token Number & ECS status under IFMS 3.0 → Bill Status until the voucher number is generated.',
          ],
          hi: [
            'कार्मिक चयन से पहले बजट ग्रुप (राज्य निधि बनाम समग्र शिक्षा / CSS मद) की शुद्धता जाँचें।',
            'नव-स्थानांतरित कार्मिकों के पूर्व डीडीओ से आहरित माहों का LPC से मिलान कर दोहरे दावे से बचें।',
            'शाला सहायक DA एरियर कैलकुलेटर से जनरेट हस्ताक्षरित देय-आहरित शीट PDF बिल के साथ संलग्न करें।',
            'IFMS 3.0 → Bill Status से टोकन नंबर, वाउचर नंबर एवं ECS/GPF क्रेडिट की अंतिम स्थिति सत्यापित करें।',
          ],
        },
      },
      {
        id: 'worked-examples-rajasthan-teachers',
        heading: {
          en: '4. Worked Calculation Examples Across Rajasthan Teaching Cadres',
          hi: '4. राजस्थान के विभिन्न शिक्षक संवर्गों हेतु वास्तविक एरियर गणना उदाहरण',
        },
        paragraphs: {
          en: [
            'To make verification effortless for school clerks and teachers, the reference table below demonstrates exact monthly and 3-month / 4-month DA differential amounts for a 3% jump (60% to 63%) as well as a 2% jump (58% to 60%) across representative Rajasthan Education Department posts—including 3rd Grade Teacher (Level L-10), 2nd Grade Senior Teacher (Level L-11), School Lecturer (Level L-12), Vice Principal (Level L-14), and Government Senior Secondary Principal (Level L-16).',
            'Notice that for an employee in Level L-10 Cell 5 (Basic Pay ₹38,100), 60% DA equals ₹22,860 and 63% DA equals ₹24,003—producing an exact monthly rise of ₹1,143. Over a 4-month arrear period (July to October), the total DA arrear comes to ₹4,572, plus an additional ₹572 if 15-day PL Surrender was encashed during that period.',
          ],
          hi: [
            'विद्यालय लिपिकों व शिक्षकों के त्वरित सत्यापन हेतु नीचे दी गई तालिका में राजस्थान शिक्षा विभाग के प्रमुख संवर्गों—तृतीय श्रेणी शिक्षक (L-10), द्वितीय श्रेणी वरिष्ठ अध्यापक (L-11), व्याख्याता (L-12), उप-प्रधानाचार्य (L-14) एवं प्रधानाचार्य (L-16)—के लिए 2% वृद्धि (58% से 60%) तथा 3% वृद्धि (60% से 63%) का सटीक मासिक व 4-माह का एरियर दर्शाया गया है।',
            'उदाहरण के लिए, L-10 सेल 5 (मूल वेतन ₹38,100) पर कार्यरत शिक्षक का 60% DA ₹22,860 तथा 63% DA ₹24,003 होता है, जिससे प्रति माह ₹1,143 की वृद्धि होती है। 4 माह (जुलाई से अक्टूबर) की अवधि के लिए कुल एरियर ₹4,572 बनेगा, और यदि इसी अवधि में 15-दिवस PL सरेंडर उठाया गया है तो ₹572 का अतिरिक्त सरेंडर एरियर भी देय होगा।',
          ],
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'Sample Rajasthan Teacher DA Arrear Reference Matrix (58%→60% & 60%→63% on RCS RP Rules 2017)',
        hi: 'राजस्थान शिक्षक DA एरियर संदर्भ तालिका (58%→60% एवं 60%→63%, आरसीएस आरपी नियम 2017)',
      },
      headers: {
        en: ['Post & Pay Level', 'Sample Basic Pay', 'Monthly Diff (+2%: 58→60%)', 'Monthly Diff (+3%: 60→63%)', '4-Month Arrear (+3%)', '15-Day PL Surrender Diff (+3%)'],
        hi: ['पद एवं पे-लेवल', 'उदाहरण मूल वेतन', 'मासिक अंतर (+2%: 58→60%)', 'मासिक अंतर (+3%: 60→63%)', '4 माह एरियर (+3%)', '15-दिवस PL सरेंडर अंतर (+3%)'],
      },
      rows: {
        en: [
          ['3rd Grade Teacher (L-10, Cell 1)', '₹33,800', '₹676', '₹1,014', '₹4,056', '₹507'],
          ['3rd Grade Teacher (L-10, Cell 5)', '₹38,100', '₹762', '₹1,143', '₹4,572', '₹572'],
          ['2nd Grade Sr. Teacher (L-11, Cell 4)', '₹41,300', '₹826', '₹1,239', '₹4,956', '₹620'],
          ['School Lecturer (L-12, Cell 5)', '₹50,000', '₹1,000', '₹1,500', '₹6,000', '₹750'],
          ['Vice Principal (L-14, Cell 5)', '₹63,300', '₹1,266', '₹1,899', '₹7,596', '₹950'],
          ['Principal GSSS (L-16, Cell 4)', '₹73,400', '₹1,468', '₹2,202', '₹8,808', '₹1,101'],
        ],
        hi: [
          ['तृतीय श्रेणी शिक्षक (L-10, सेल 1)', '₹33,800', '₹676', '₹1,014', '₹4,056', '₹507'],
          ['तृतीय श्रेणी शिक्षक (L-10, सेल 5)', '₹38,100', '₹762', '₹1,143', '₹4,572', '₹572'],
          ['वरिष्ठ अध्यापक (L-11, सेल 4)', '₹41,300', '₹826', '₹1,239', '₹4,956', '₹620'],
          ['स्कूल व्याख्याता (L-12, सेल 5)', '₹50,000', '₹1,000', '₹1,500', '₹6,000', '₹750'],
          ['उप-प्रधानाचार्य (L-14, सेल 5)', '₹63,300', '₹1,266', '₹1,899', '₹7,596', '₹950'],
          ['प्रधानाचार्य (L-16, सेल 4)', '₹73,400', '₹1,468', '₹2,202', '₹8,808', '₹1,101'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Verify Finance Department DA Order & Effective Cutoff', hi: '1. वित्त विभाग DA आदेश व प्रभावी तिथि सत्यापित करें' },
        detail: {
          en: 'Check the exact FD notification number, effective date (1st Jan or 1st July), and the cutoff month separating GPF-2004 deposit from cash salary payout.',
          hi: 'वित्त विभाग अधिसूचना क्रमांक, प्रभावी तिथि (1 जनवरी/1 जुलाई) तथा GPF-2004 जमा बनाम नकद भुगतान माह की पुष्टि करें।',
        },
      },
      {
        heading: { en: '2. Confirm Month-Wise Basic Pay & Leave Exceptions', hi: '2. माह-वार मूल वेतन व अवकाश अपवाद जाँचें' },
        detail: {
          en: 'Verify 1st July increment, MACP fixation, probation confirmation, or HPL/EOL days for every staff member before computing arrears.',
          hi: 'प्रत्येक कार्मिक की 1 जुलाई वेतन वृद्धि, MACP स्थिरीकरण, परिवीक्षा स्थायीकरण अथवा HPL/EOL दिवसों की जाँच करें।',
        },
      },
      {
        heading: { en: '3. Generate Due–Drawn Sheet & Cross-Check Rounding', hi: '3. देय-आहरित शीट जनरेट कर पूर्णांकन मिलान करें' },
        detail: {
          en: 'Use ShalaSahayak DA Arrear Calculator (60% to 63%) to export a clean month-wise PDF/XLSX Due–Drawn sheet and reconcile against IFMS 3.0 inner sheets.',
          hi: 'शाला सहायक DA एरियर कैलकुलेटर से माह-वार PDF/Excel देय-आहरित शीट बनाकर IFMS 3.0 इनर शीट से मिलान करें।',
        },
      },
      {
        heading: { en: '4. Forward on IFMS 3.0 & Track Treasury Token / GPF Ledger', hi: '4. IFMS 3.0 पर फॉरवर्ड कर टोकन व GPF लेजर सत्यापित करें' },
        detail: {
          en: 'Attach the DDO-signed Due–Drawn sheet, forward the bill to Treasury via DSC/e-Sign, and verify post-payment credit in SIPF / GPF-2004 ledger.',
          hi: 'डीडीओ हस्ताक्षरित देय-आहरित शीट संलग्न कर ई-साइन से बिल कोषागार भेजें तथा भुगतान उपरांत SIPF/GPF लेजर में जमा राशि जाँचें।',
        },
      },
    ],
    checklist: {
      en: [
        'Rajasthan FD DA Notification copy downloaded and order date noted.',
        '1st July Annual Increment / MACP Basic Pay verified for all arrear months.',
        'Transferred-in teachers verified against LPC to prevent duplicate billing.',
        'Probationers excluded from DA arrear until regular confirmation date.',
        'Separate 15-day PL Surrender DA Difference sheet checked for eligible staff.',
        'SIPF / GPF-2004 account numbers verified prior to IFMS 3.0 submission.',
      ],
      hi: [
        'राजस्थान वित्त विभाग DA अधिसूचना प्रति डाउनलोड एवं दिनांक अंकित।',
        'सभी एरियर माहों के लिए 1 जुलाई वेतन वृद्धि / MACP मूल वेतन सत्यापित।',
        'नव-स्थानांतरित शिक्षकों के पूर्व आहरित माहों का LPC से मिलान पूर्ण।',
        'परिवीक्षाधीन कार्मिकों को स्थायीकरण तिथि से पूर्व DA एरियर से पृथक रखा गया।',
        'पात्र कार्मिकों हेतु 15-दिवसीय PL सरेंडर DA अंतर बिल की जाँच पूर्ण।',
        'IFMS 3.0 सबमिशन से पूर्व SIPF / GPF-2004 खाता संख्या सत्यापित।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'Is DA Arrear from 60% to 63% credited to GPF-2004 or paid in cash in Rajasthan?',
          hi: 'राजस्थान में 60% से 63% DA एरियर GPF-2004 खाते में जमा होता है या नकद मिलता है?',
        },
        answer: {
          en: 'As per standard Rajasthan Finance Department DA notifications, arrears for retrospective months prior to the cash-effect month are deposited into the employee’s GPF / GPF-2004 account, while retired employees receive 100% in cash. Always confirm Clause 3 of the specific FD order.',
          hi: 'राजस्थान वित्त विभाग के सामान्य DA आदेशों के अनुसार नकद प्रभावी माह से पूर्व के माहों का एरियर कार्मिक के GPF / GPF-2004 खाते में जमा किया जाता है, जबकि सेवानिवृत्त कार्मिकों को संपूर्ण राशि नकद मिलती है। अंतिम पुष्टि हेतु संबंधित वित्त विभाग आदेश की कंडिका 3 देखें।',
        },
      },
      {
        question: {
          en: 'Do probation trainee teachers receive DA or DA Arrears in Rajasthan?',
          hi: 'क्या राजस्थान में परिवीक्षाधीन (Probation Trainee) शिक्षकों को DA या DA एरियर मिलता है?',
        },
        answer: {
          en: 'No. Under RCS (RP) Rules 2017, probation trainees draw fixed monthly remuneration without DA or HRA. They become eligible for DA only from the exact date their 2-year probation ends and regular pay-level fixation takes effect.',
          hi: 'नहीं। आरसीएस (पुनरीक्षित वेतन) नियम 2017 के अनुसार परिवीक्षाधीन कार्मिकों को केवल फिक्स पारिश्रमिक मिलता है, DA व HRA नहीं। 2 वर्ष की परिवीक्षा पूर्ण कर नियमित वेतन निर्धारण की तिथि से ही उन्हें DA देय होता है।',
        },
      },
      {
        question: {
          en: 'Can I claim DA difference arrear on 15-day PL Surrender already drawn at 60%?',
          hi: 'यदि मैंने 60% DA पर 15-दिवस PL सरेंडर उठा लिया है, तो क्या 63% होने पर अंतर एरियर मिलेगा?',
        },
        answer: {
          en: 'Yes. If your PL Surrender sanction date falls on or after the effective date of the revised DA order (e.g., 1st July), you are eligible for the Surrender DA Arrear Difference bill equal to (Basic Pay × ΔDA% × 15 / 30).',
          hi: 'हाँ। यदि आपकी PL सरेंडर स्वीकृति तिथि नए DA आदेश की प्रभावी तिथि (जैसे 1 जुलाई) को या उसके बाद की है, तो आपको (मूल वेतन × अंतर DA% × 15 / 30) के बराबर सरेंडर DA अंतर एरियर बिल देय होता है।',
        },
      },
      {
        question: {
          en: 'Is DA Arrear deposited in GPF-2004 taxable in GA-55 Income Tax calculation?',
          hi: 'क्या GPF-2004 में जमा DA एरियर पर GA-55 आयकर गणना में टैक्स लगता है?',
        },
        answer: {
          en: 'Yes, it is included in Gross Salary of the financial year in which it is credited. Under the Old Tax Regime, the GPF deposit simultaneously qualifies for Section 80C deduction (within the ₹1.5 lakh limit), whereas under the New Tax Regime Section 80C is not available.',
          hi: 'हाँ, जिस वित्तीय वर्ष में एरियर जमा होता है, वह सकल वेतन आय में जुड़ता है। पुरानी आयकर व्यवस्था (Old Regime) में यही GPF जमा राशि धारा 80C की ₹1.50 लाख सीमा में कटौती योग्य होती है, जबकि नई व्यवस्था (New Regime) में 80C छूट उपलब्ध नहीं है।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: 'DA Arrear Calculator 60% to 63% (Auto Due-Drawn PDF)', hi: 'DA एरियर कैलकुलेटर 60% से 63% (ऑटो देय-आहरित PDF)' }, href: '/utility/da-arrear-calculator-60-to-63' },
      { label: { en: 'Surrender DA Arrear Difference Sheet Maker', hi: 'सरेंडर DA एरियर अंतर शीट मेकर' }, href: '/surrender-arrear-difference-sheet' },
      { label: { en: 'IFMS 3.0 & DA Orders Hub', hi: 'IFMS 3.0 व DA आदेश केंद्र' }, href: '/da-order-rajasthan-ifms-salary-slip' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://finance.rajasthan.gov.in/',
    officialPortalName: { en: 'Finance Department Rajasthan', hi: 'वित्त विभाग राजस्थान' },
    keywords: [
      'da order 60 to 63 rajasthan pdf',
      'da order 58 to 60 rajasthan pdf',
      'da 63 percent order rajasthan government',
      'da arrear calculation sheet rajasthan',
      'gpf 2004 da arrear credit rules',
      'राजस्थान महंगाई भत्ता एरियर गणना',
    ],
  },

  {
    id: 'guide-ifms-3-salary-slip-bill-status',
    slug: 'ifms-3-rajasthan-salary-slip-bill-status-guide',
    subdomainId: 'office',
    category: 'ifms-ddo',
    readMinutes: 9,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'Directorate of Treasuries & Accounts (DTA), Rajasthan — IFMS 3.0 Payroll & ESS SOP',
      hi: 'कोष एवं लेखा निदेशालय (DTA), राजस्थान — IFMS 3.0 पेरोल एवं ESS मानक संचालन प्रक्रिया',
    },
    title: {
      en: 'IFMS 3.0 Rajasthan Complete Guide: Download Salary Slip PDF, Check Treasury Bill Status & Resolve Common DDO Objections',
      hi: 'IFMS 3.0 राजस्थान संपूर्ण गाइड: सैलरी स्लिप PDF डाउनलोड, ट्रेजरी बिल स्टेटस चेक एवं सामान्य DDO आपत्ति समाधान',
    },
    summary: {
      en: 'Step-by-step handbook for Rajasthan Government teachers and PEEO/DDO offices on using IFMS 3.0 via SSO: downloading official monthly salary slips and GA-55 from ESS, checking live treasury bill and ECS payment status, managing employee master modifications, and preventing the top 6 treasury bill objections.',
      hi: 'राजस्थान राज्य शिक्षकों एवं पीईईओ/डीडीओ कार्यालयों हेतु SSO से IFMS 3.0 संचालन की विस्तृत मार्गदर्शिका: ESS से आधिकारिक मासिक वेतन पर्ची व GA-55 PDF डाउनलोड, लाइव ट्रेजरी बिल व ECS भुगतान स्थिति जाँच, कार्मिक प्रोफ़ाइल अपडेट एवं प्रमुख कोषागार आपत्तियों का समाधान।',
    },
    introParagraphs: {
      en: [
        'Since the Directorate of Treasuries & Accounts (DTA), Rajasthan transitioned state payroll from legacy PayManager to the integrated IFMS 3.0 platform (Integrated Financial Management System 3.0), both individual employees and school DDOs/PEEOs handle almost every financial workflow through a single Rajasthan SSO login. Whether a teacher needs an official monthly salary slip PDF for a housing loan, an annual GA-55 statement for Income Tax filing, or a Principal needs to verify why the school’s monthly salary or arrear bill is still pending at Treasury, knowing the exact IFMS 3.0 navigation path saves hours of guesswork.',
        'Unlike PayManager—where DDOs manually pulled individual bills and uploaded multiple separate forms—IFMS 3.0 uses an automated Disbursement Engine paired with Employee Self Service (ESS) and Maker–Checker–Approver role hierarchy. This guide explains both sides clearly: how teachers download their verified documents in under two minutes, and how PEEOs, Principals, and office clerks track budget heads, clear treasury objections, and keep monthly payroll running smoothly before the 1st of every month.',
      ],
      hi: [
        'कोष एवं लेखा निदेशालय (DTA), राजस्थान द्वारा राज्य पेरोल प्रणाली को पुराने पे-मैनेजर (PayManager) से एकीकृत IFMS 3.0 (Integrated Financial Management System 3.0) पर स्थानांतरित किए जाने के बाद से प्रत्येक शिक्षक व पीईईओ/डीडीओ के लगभग सभी वित्तीय कार्य एक ही राजस्थान SSO लॉगिन से संचालित होते हैं। चाहे किसी शिक्षक को गृह ऋण हेतु आधिकारिक मासिक वेतन पर्ची (Salary Slip PDF) चाहिए, आयकर गणना हेतु वार्षिक GA-55 चाहिए, या प्रधानाचार्य को कोषागार में लंबित वेतन/एरियर बिल का स्टेटस देखना हो—IFMS 3.0 के सटीक मेनू पथ की जानकारी घंटों का समय बचाती है।',
        'पे-मैनेजर की तुलना में IFMS 3.0 में स्वचालित डिसबर्समेंट इंजन (Disbursement Engine), एम्प्लॉयी सेल्फ सर्विस (ESS) तथा Maker–Checker–Approver की त्रि-स्तरीय स्वीकृति व्यवस्था कार्य करती है। इस मार्गदर्शिका में दोनों पक्षों को सरल भाषा में समझाया गया है—शिक्षक 2 मिनट में अपनी सैलरी स्लिप व बिल स्टेटस कैसे देखें, तथा पीईईओ/डीडीओ बजट मद मिलान व कोषागार आपत्तियों का त्वरित निस्तारण कैसे करें।',
      ],
    },
    sections: [
      {
        id: 'ess-salary-slip-download',
        heading: {
          en: '1. How Teachers Download Monthly Salary Slip PDF & GA-55 via IFMS 3.0 ESS',
          hi: '1. IFMS 3.0 ESS से मासिक सैलरी स्लिप PDF व GA-55 कैसे डाउनलोड करें',
        },
        paragraphs: {
          en: [
            'Every regular and probationer Rajasthan government teacher automatically has Employee Self Service (ESS) access mapped to their RJ-series Employee ID on Rajasthan SSO (sso.rajasthan.gov.in). After logging into SSO using your Government Employee SSO ID and password, click the IFMS 3.0 application icon under G2G Apps. On the workspace selection screen, choose "ESS (Employee Self Service)" rather than DDO/Desk role.',
            'Inside the ESS dashboard, expand Employee Reports from the left sidebar. Select "Salary Slip", pick the Financial Year and Month, and click Generate / Download PDF. The generated slip carries the official Treasury Voucher Number, Bill Number, Pay Matrix Level & Cell, Gross Allowances (Basic, DA, HRA, CCA/Hard Duty), and statutory deductions (GPF/GPF-2004, SI, RGHS, Income Tax TDS, RPMF/GIS). For annual tax filing, choose "GA-55 (Annual Salary Statement)" from the same Reports tab—note that GA-55 combines all regular salary bills and arrear bills paid during March-to-February financial year accounting.',
          ],
          hi: [
            'राजस्थान के प्रत्येक नियमित व परिवीक्षाधीन शिक्षक को अपने RJ-सीरीज़ एम्प्लॉयी आईडी के माध्यम से राजस्थान SSO (sso.rajasthan.gov.in) पर Employee Self Service (ESS) की सुविधा स्वतः उपलब्ध होती है। अपनी सरकारी SSO ID से लॉगिन कर G2G ऐप्स में IFMS 3.0 आइकन चुनें तथा वर्कस्पेस चयन स्क्रीन पर "ESS (Employee Self Service)" विकल्प चुनें।',
            'ESS डैशबोर्ड के बाएँ मेनू में Employee Reports पर क्लिक करें और "Salary Slip" चुनकर वित्तीय वर्ष व माह का चयन करें। डाउनलोड होने वाली PDF पर्ची में कोषागार वाउचर नंबर, बिल नंबर, पे-मैट्रिक्स लेवल व सेल, सकल वेतन (मूल वेतन, DA, HRA, दुर्गम भत्ता) तथा सभी कटौतियाँ (GPF/GPF-2004, SI, RGHS, आयकर TDS) स्पष्ट रूप से अंकित होती हैं। वार्षिक आयकर हेतु उसी रिपोर्ट मेनू से "GA-55 (Annual Salary Statement)" डाउनलोड किया जा सकता है।',
          ],
        },
        bullets: {
          en: [
            'If Salary Slip shows "No Record Found", check whether the previous month’s bill has achieved TV (Treasury Voucher) status—slips only appear after treasury passing.',
            'Verify Bank Account IFSC, PAN Number, and GPF/SI Policy Number displayed on your slip every quarter.',
            'For months paid prior to IFMS 3.0 migration (historical financial years), older GA-55 and slips remain retrievable via PayManager Employee Login.',
          ],
          hi: [
            'यदि सैलरी स्लिप में "No Record Found" आए, तो जाँचें कि संबंधित माह के बिल को कोषागार वाउचर नंबर (TV Number) आवंटित हुआ है या नहीं—पर्ची बिल पारित होने के बाद ही दिखती है।',
            'प्रत्येक तिमाही में अपनी पर्ची पर बैंक खाता, IFSC, PAN तथा GPF/SI पॉलिसी नंबर की शुद्धता जाँचें।',
            'IFMS 3.0 लागू होने से पूर्व के पुराने वित्तीय वर्षों की पर्ची व GA-55 पुराने पे-मैनेजर एम्प्लॉयी लॉगिन से प्राप्त किए जा सकते हैं।',
          ],
        },
      },
      {
        id: 'treasury-bill-status-stages',
        heading: {
          en: '2. Understanding Every IFMS 3.0 Salary & Treasury Bill Status Stage',
          hi: '2. IFMS 3.0 सैलरी व ट्रेजरी बिल स्टेटस के प्रत्येक चरण का अर्थ समझें',
        },
        paragraphs: {
          en: [
            'Teachers frequently check IFMS 3.0 or ask their PEEO clerk why salary has not credited by the 1st of the month. Understanding the exact lifecycle status inside IFMS 3.0 eliminates confusion. An IFMS 3.0 bill moves through six distinct checkpoints: Auto-Initiated / Draft at Maker, Verified by Checker, DDO e-Sign Forwarded to Treasury, Treasury Token Allocated, Auditor/Accountant Passed (TV Generated), and RBI/e-Kuber ECS Credited.',
            'If a bill stays in "Pending at DDO" past the 22nd of the month, it usually means a newly joined employee’s bank details, probation end date, or leave/absentee entry (GA-90) has not been confirmed. If it shows "Objected by Treasury", the DDO must click the Objection Remark, correct the specific voucher/attachment, and re-forward rather than creating a duplicate bill.',
          ],
          hi: [
            'प्रायः माह की 1 तारीख को वेतन खाते में न आने पर शिक्षक व कार्मिक बिल स्टेटस को लेकर चिंतित हो जाते हैं। IFMS 3.0 में प्रत्येक बिल छह प्रमुख चरणों से गुजरता है: (1) Auto-Initiated / Maker स्तर पर ड्राफ्ट, (2) Checker सत्यापन, (3) DDO ई-साइन द्वारा कोषागार प्रेषित, (4) ट्रेजरी टोकन आवंटन, (5) कोषागार लेखाकार/ऑडिटर द्वारा पारित (TV Number जनरेट), तथा (6) RBI / e-Kuber के माध्यम से ECS बैंक भुगतान।',
            'यदि माह की 22 तारीख के बाद भी बिल "Pending at DDO" दिख रहा है, तो इसका अर्थ है कि किसी कार्मिक के बैंक विवरण, परिवीक्षा पूर्णता या अनुपस्थिति विवरण (GA-90) का सत्यापन शेष है। यदि "Objected by Treasury" दिखे, तो DDO को नया बिल बनाने के बजाय आपत्ति टिप्पणी पढ़कर उसी बिल में सुधार कर पुनः अग्रेषित (Revert/Resubmit) करना चाहिए।',
          ],
        },
      },
      {
        id: 'top-treasury-objections-and-fixes',
        heading: {
          en: '3. Top 6 IFMS 3.0 Treasury Objections & How School DDOs Prevent Them',
          hi: '3. IFMS 3.0 पर लगने वाली 6 प्रमुख कोषागार आपत्तियाँ एवं उनके त्वरित समाधान',
        },
        paragraphs: {
          en: [
            'Across Rajasthan Government Senior Secondary Schools and PEEO clusters, more than 80% of monthly salary delays stem from six avoidable clerical mismatches. First is insufficient Budget Allotment in the specific Object Head (such as 01-Salary or 07-Medical/Arrear)—solved by checking live IFMS 3.0 Budget Balance and tracking expenditure in a DDO Budget Allotment Tracker before bill forwarding. Second is continuing fixed probation pay after the 2-year probation completion date without uploading the Confirmation & Pay Fixation Order.',
            'Third is mismatched State Insurance (SI) or GPF-2004 slab after the 1st July increment pushes an employee into a higher Basic Pay slab. Fourth is submitting a New Joinee First Salary Bill without the complete 24-point attachment set (Joining Order, Medical Fitness Certificate, Police Verification, Educational Verification, Employee ID, PRAN/GPF, and Bank Mandate). Fifth is missing GA-90 Absentee Statement for partial-month HPL/EOL/suspension cases. Sixth is an expired Digital Signature Certificate (DSC) or unmapped DDO Aadhaar e-Sign.',
          ],
          hi: [
            'राजस्थान के राजकीय उच्च माध्यमिक विद्यालयों व पीईईओ संकुलों में 80% से अधिक वेतन विलंब छह सामान्य लिपिकीय त्रुटियों से होते हैं। प्रथम है संबंधित ऑब्जेक्ट हेड (जैसे 01-वेतन या एरियर मद) में पर्याप्त बजट आवंटन न होना—इसके लिए बिल अग्रेषित करने से पहले DDO बजट ट्रैकर में शेष बजट की जाँच आवश्यक है। द्वितीय, 2 वर्ष की परिवीक्षा पूर्ण होने के बाद भी स्थायीकरण व वेतन निर्धारण आदेश अपलोड न करना।',
            'तृतीय, 1 जुलाई वार्षिक वेतन वृद्धि से मूल वेतन अगले स्लैब में जाने पर राज्य बीमा (SI) या GPF-2004 कटौती स्लैब अपडेट न करना। चतुर्थ, नव-नियुक्त कार्मिक के प्रथम वेतन बिल में 24-बिंदु संलग्नक (नियुक्ति आदेश, मेडिकल फिटनेस, पुलिस सत्यापन, कार्यग्रहण रिपोर्ट आदि) अधूरे होना। पंचम, आंशिक माह के HPL/EOL प्रकरण में GA-90 अनुपस्थिति विवरण संलग्न न करना, और षष्ठ, डीडीओ का DSC टोकन समाप्त होना या आधार ई-साइन मैप न होना।',
          ],
        },
        tip: {
          en: 'Before the 18th of every month, run a 5-minute DDO Pre-Audit: check Budget Head balance, SI/GPF slabs, probation end dates, and retiring employees (age 60) for that month.',
          hi: 'प्रत्येक माह की 18 तारीख से पहले 5 मिनट का DDO प्री-ऑडिट करें: बजट शेष, SI/GPF स्लैब, परिवीक्षा पूर्णता तिथि व माह में सेवानिवृत्त (60 वर्ष) होने वाले कार्मिकों की जाँच अवश्य करें।',
        },
      },
      {
        id: 'ifms-3-vs-paymanager-difference',
        heading: {
          en: '4. IFMS 3.0 vs Legacy PayManager: What Actually Changed for Schools?',
          hi: '4. IFMS 3.0 बनाम पुराना पे-मैनेजर (PayManager): विद्यालयों के लिए क्या बदला?',
        },
        paragraphs: {
          en: [
            'Under PayManager, DDOs had to manually generate salary bills group-by-group, manually re-enter recurring allowances, and separately track Treasury portals for voucher verification. IFMS 3.0 replaces this fragmented chain with a unified SSO-authenticated ecosystem where regular salary bills auto-initiate around the 15th–20th of every month directly from verified Employee Master data and live Budget Control limits.',
            'Moreover, employee requests such as Bank Account change, Nominee update, GPF/SI voluntary deduction increase, and Tax deduction adjustments now originate digitally from the employee’s own ESS login and flow straight to the DDO Checker/Approver inbox—creating a transparent audit trail while sharply reducing paperwork at PEEO offices.',
          ],
          hi: [
            'पुराने पे-मैनेजर में डीडीओ को प्रत्येक माह ग्रुप-वार मैन्युअल बिल बनाना पड़ता था और वाउचर सत्यापन हेतु अलग ट्रेजरी पोर्टल देखना पड़ता था। IFMS 3.0 ने इस पूरी प्रक्रिया को एकल SSO प्लेटफॉर्म पर एकीकृत कर दिया है, जहाँ माह की 15–20 तारीख के बीच सत्यापित एम्प्लॉयी मास्टर व लाइव बजट सीमा के आधार पर वेतन बिल स्वतः जनरेट (Auto-Initiate) हो जाते हैं।',
            'इसके अतिरिक्त बैंक खाता परिवर्तन, नॉमिनी अपडेट, GPF/SI स्वैच्छिक कटौती वृद्धि और आयकर TDS समायोजन जैसे अनुरोध अब स्वयं कार्मिक के ESS लॉगिन से ऑनलाइन प्रारंभ होकर सीधे DDO के इनबॉक्स में पहुँचते हैं, जिससे पारदर्शिता बढ़ी है और कागजी कार्यवाही कम हुई है।',
          ],
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'IFMS 3.0 Bill Lifecycle Status Decoder & Recommended DDO / Employee Action',
        hi: 'IFMS 3.0 बिल स्टेटस कोड एवं अनुशंसित DDO / कार्मिक कार्यवाही तालिका',
      },
      headers: {
        en: ['IFMS 3.0 Status', 'Meaning', 'Responsible Desk', 'Immediate Action Required'],
        hi: ['IFMS 3.0 बिल स्टेटस', 'अर्थ', 'उत्तरदायी स्तर', 'त्वरित आवश्यक कार्यवाही'],
      },
      rows: {
        en: [
          ['Auto-Initiated / Draft', 'System generated monthly bill from Master Data', 'DDO Maker / Clerk', 'Verify Inner Sheet, DA%, HRA, SI/GPF & GA-90'],
          ['Pending at DDO Approver', 'Checked by clerk; awaiting Principal/PEEO e-Sign', 'Principal / PEEO', 'Review summary & forward via DSC / Aadhaar e-Sign'],
          ['Forwarded to Treasury', 'Reached District/Sub-Treasury queue', 'Treasury Office', 'Monitor Token Number generation within 24–48 hrs'],
          ['Objected by Treasury', 'Returned due to budget, slab, or attachment error', 'DDO Maker + Approver', 'Read exact objection remark, upload fix & resubmit'],
          ['TV Number Generated', 'Passed by Treasury Auditor & Accountant', 'RBI / e-Kuber', 'Salary Slip PDF becomes downloadable in ESS'],
          ['ECS / Bank Credited', 'Amount settled into employee bank account', 'Employee Bank', 'Download Slip PDF & match net credit in passbook'],
        ],
        hi: [
          ['Auto-Initiated / Draft', 'मास्टर डेटा से सिस्टम द्वारा स्वतः निर्मित बिल', 'DDO मेकर / लिपिक', 'इनर शीट, DA%, HRA, SI/GPF व GA-90 का मिलान करें'],
          ['Pending at DDO Approver', 'लिपिक सत्यापन पूर्ण; प्रधानाचार्य ई-साइन लंबित', 'प्रधानाचार्य / पीईईओ', 'सारांश जाँचें व DSC / आधार ई-साइन से कोषागार भेजें'],
          ['Forwarded to Treasury', 'जिला/उप-कोषागार कतार में बिल प्राप्त', 'कोषागार कार्यालय', '24–48 घंटे में टोकन नंबर आवंटन की निगरानी करें'],
          ['Objected by Treasury', 'बजट, स्लैब या दस्तावेज़ कमी से बिल वापस', 'DDO मेकर + अप्रूवर', 'आपत्ति टिप्पणी पढ़कर सुधार करें व पुनः सबमिट करें'],
          ['TV Number Generated', 'कोषागार ऑडिटर/लेखाकार द्वारा बिल पारित', 'RBI / e-Kuber', 'ESS में सैलरी स्लिप PDF डाउनलोड हेतु उपलब्ध'],
          ['ECS / Bank Credited', 'राशि कार्मिक के बैंक खाते में जमा', 'बैंक शाखा', 'सैलरी स्लिप डाउनलोड कर पासबुक से शुद्ध राशि मिलाएँ'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Sign in via Rajasthan SSO (G2G Employee ID)', hi: '1. राजस्थान SSO (सरकारी कर्मचारी आईडी) से लॉगिन करें' },
        detail: {
          en: 'Open sso.rajasthan.gov.in, enter your RJ-series SSO ID, password, and captcha, then launch the IFMS 3.0 tile.',
          hi: 'sso.rajasthan.gov.in खोलकर अपनी सरकारी SSO ID व पासवर्ड दर्ज करें तथा G2G ऐप्स से IFMS 3.0 खोलें।',
        },
      },
      {
        heading: { en: '2. Choose ESS (for Teachers) or DDO Workspace (for Principals)', hi: '2. शिक्षक हेतु ESS अथवा प्रधानाचार्य हेतु DDO वर्कस्पेस चुनें' },
        detail: {
          en: 'Teachers select ESS → Employee Reports for Salary Slip and GA-55; DDOs select Disbursement Engine → Bills for monthly audit.',
          hi: 'शिक्षक ESS → Employee Reports से सैलरी स्लिप व GA-55 निकालें; डीडीओ Disbursement Engine → Bills से बिल सत्यापन करें।',
        },
      },
      {
        heading: { en: '3. Audit Inner Sheet, Deductions & Budget Head Balance', hi: '3. इनर शीट, कटौती स्लैब एवं बजट मद शेष की जाँच करें' },
        detail: {
          en: 'Before forwarding any bill, verify live Budget Allotment, SI/GPF slabs, and attach signed GA-90 or sanction PDFs where applicable.',
          hi: 'बिल अग्रेषित करने से पूर्व लाइव बजट शेष, SI/GPF स्लैब व आवश्यक GA-90/स्वीकृति आदेश PDF संलग्न करें।',
        },
      },
      {
        heading: { en: '4. Track Token, TV Number & Save Official PDF Records', hi: '4. टोकन, वाउचर नंबर ट्रैक करें व आधिकारिक PDF सहेजें' },
        detail: {
          en: 'Check Bill Status until Treasury Voucher (TV) is issued, then archive the signed Outer Sheet and individual Salary Slips.',
          hi: 'ट्रेजरी वाउचर (TV) जनरेट होने तक बिल स्टेटस देखें तथा हस्ताक्षरित आउटर शीट व वेतन पर्ची सुरक्षित रखें।',
        },
      },
    ],
    checklist: {
      en: [
        'SSO ID properly mapped to active RJ Employee ID on IFMS 3.0.',
        'Budget Head balance confirmed sufficient before 20th of every month.',
        'All retiring staff (age 60) and probation completion dates checked.',
        'GA-90 Absentee Statement attached for any HPL/EOL/suspension period.',
        '24-point First Salary Bill Checklist verified for newly joined teachers.',
        'Signed Inner/Outer sheets archived with TV Number in school cash/bill register.',
      ],
      hi: [
        'IFMS 3.0 पर SSO ID सक्रिय RJ एम्प्लॉयी आईडी से मैप है।',
        'प्रत्येक माह की 20 तारीख से पूर्व बजट मद में पर्याप्त राशि सत्यापित।',
        'माह में सेवानिवृत्त (60 वर्ष) व परिवीक्षा पूर्ण होने वाले कार्मिकों की जाँच पूर्ण।',
        'किसी भी HPL/EOL/निलंबन प्रकरण हेतु GA-90 अनुपस्थिति विवरण संलग्न।',
        'नव-नियुक्त शिक्षकों हेतु 24-बिंदु प्रथम वेतन बिल चैक लिस्ट सत्यापित।',
        'वाउचर नंबर सहित हस्ताक्षरित इनर/आउटर शीट विद्यालय बिल पंजिका में संधारित।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'Can I download IFMS 3.0 salary slip without SSO login?',
          hi: 'क्या बिना SSO लॉगिन के IFMS 3.0 सैलरी स्लिप डाउनलोड की जा सकती है?',
        },
        answer: {
          en: 'No. For employee privacy and security, Rajasthan IFMS 3.0 requires authentication via your Government SSO ID (sso.rajasthan.gov.in) to access ESS Salary Slips and GA-55 statements.',
          hi: 'नहीं। कार्मिक डेटा सुरक्षा के लिए राजस्थान IFMS 3.0 पर ESS सैलरी स्लिप व GA-55 डाउनलोड करने हेतु आपकी सरकारी SSO ID से लॉगिन अनिवार्य है।',
        },
      },
      {
        question: {
          en: 'How can I check if my Rajasthan salary bill is passed by Treasury?',
          hi: 'यह कैसे पता करें कि मेरा राजस्थान वेतन बिल कोषागार से पास हो गया है या नहीं?',
        },
        answer: {
          en: 'Your PEEO/DDO clerk can view exact live status (Pending, Token Generated, TV Passed, or Objected) under IFMS 3.0 → Bills → Bill Status. Once TV Number is generated, your monthly Salary Slip immediately appears inside your ESS login.',
          hi: 'आपके पीईईओ/डीडीओ कार्यालय से IFMS 3.0 → Bills → Bill Status में बिल की सटीक स्थिति (टोकन/TV पास/आपत्ति) देखी जा सकती है। ट्रेजरी वाउचर (TV) बनते ही आपके ESS लॉगिन में उस माह की सैलरी स्लिप दिखने लगती है।',
        },
      },
      {
        question: {
          en: 'How do I update my Income Tax TDS deduction on IFMS 3.0?',
          hi: 'IFMS 3.0 पर मासिक आयकर (Income Tax TDS) कटौती कैसे बदलवाएँ?',
        },
        answer: {
          en: 'Log into IFMS 3.0 ESS → Employee Requests → Income Tax / Deduction Modification, enter the desired monthly TDS amount backed by your FY 2026-27 Income Tax Ganana Prapatra, and submit for DDO approval before the 15th of the month.',
          hi: 'IFMS 3.0 ESS → Employee Requests → Deduction Modification में जाकर अपने FY 2026-27 आयकर गणना प्रपत्र के अनुसार मासिक TDS राशि दर्ज करें और माह की 15 तारीख से पूर्व DDO स्वीकृति हेतु भेजें।',
        },
      },
      {
        question: {
          en: 'Why does IFMS 3.0 show a Budget Head shortage error during salary billing?',
          hi: 'वेतन बिल बनाते समय IFMS 3.0 पर बजट हेड शॉर्टेज त्रुटि क्यों आती है?',
        },
        answer: {
          en: 'Because IFMS 3.0 enforces real-time budget control per DDO and Object Head. If budget grant in Head 01-Salary or Samagra Shiksha is exhausted, the DDO must send an Additional Budget Demand to CBEO/DEO/Directorate before the bill can be forwarded.',
          hi: 'IFMS 3.0 प्रत्येक डीडीओ व ऑब्जेक्ट हेड पर रियल-टाइम बजट नियंत्रण लागू करता है। यदि 01-वेतन या समग्र शिक्षा मद में आवंटित बजट समाप्त हो गया है, तो डीडीओ को CBEO/DEO/निदेशालय से अतिरिक्त बजट मांगकर प्राप्त करना होता है।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: 'DDO Budget Allotment & Expenditure Tracker', hi: 'DDO बजट आवंटन एवं व्यय ट्रैकर' }, href: '/ddo-budget-allotment-tracker' },
      { label: { en: 'New Joinee First Salary Bill 24-Point Checklist', hi: 'प्रथम वेतन बिल 24-बिंदु चैक लिस्ट' }, href: '/new-joinee-first-bill-checklist' },
      { label: { en: 'IFMS 3.0 vs PayManager Complete Comparison', hi: 'IFMS 3.0 बनाम पे-मैनेजर तुलना गाइड' }, href: '/comparison/ifms-3-vs-paymanager-rajasthan' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://sso.rajasthan.gov.in/',
    officialPortalName: { en: 'Rajasthan SSO / IFMS 3.0', hi: 'राजस्थान SSO / IFMS 3.0' },
    keywords: [
      'ifms 3.0 rajasthan',
      'ifms 3.0 salary slip rajasthan pdf download',
      'ifms 3.0 salary status',
      'treasury bill status check rajasthan',
      'ifms 3.0 ddo objections',
      'IFMS 3.0 सैलरी स्लिप डाउनलोड',
    ],
  },

  {
    id: 'guide-8th-pay-commission-rajasthan-teachers',
    slug: '8th-pay-commission-rajasthan-teacher-salary-guide',
    subdomainId: 'teacher',
    category: 'salary-da',
    readMinutes: 10,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'RCS (Revised Pay) Rules 2017 Pay Matrix (L-1 to L-24) & Projected 8th CPC Fitment Analysis',
      hi: 'आरसीएस (पुनरीक्षित वेतन) नियम 2017 पे-मैट्रिक्स (L-1 से L-24) एवं 8वां वेतन आयोग संभावित फिटमेंट विश्लेषण',
    },
    title: {
      en: '8th Pay Commission Rajasthan Teacher Salary Guide: Expected 3rd Grade (L-10), 2nd Grade (L-11), Lecturer & Principal Pay Matrix',
      hi: '8वां वेतन आयोग राजस्थान शिक्षक वेतन गाइड: तृतीय श्रेणी (L-10), द्वितीय श्रेणी (L-11), व्याख्याता एवं प्रधानाचार्य संभावित वेतन व फिटमेंट मैट्रिक्स',
    },
    summary: {
      en: 'An objective, data-backed breakdown of how the 8th Pay Commission could revise Rajasthan Government teacher salaries across Levels L-10, L-11, L-12, L-14, and L-16: understanding fitment factor math (1.92x vs 2.08x vs 2.28x vs 2.86x), DA reset to 0%, HRA slab adjustment, and realistic net in-hand pay.',
      hi: 'राजस्थान में 8वें वेतन आयोग के संभावित लागू होने पर तृतीय श्रेणी शिक्षक (L-10), द्वितीय श्रेणी वरिष्ठ अध्यापक (L-11), व्याख्याता (L-12), उप-प्रधानाचार्य (L-14) व प्रधानाचार्य (L-16) के वेतन का तथ्यात्मक विश्लेषण: फिटमेंट फैक्टर गणित (1.92x से 2.86x), DA का 0% रीसेट, HRA संशोधन और वास्तविक इन-हैंड वेतन।',
    },
    introParagraphs: {
      en: [
        'Among Rajasthan Government school teachers—especially 3rd Grade Teachers (Level L-10), 2nd Grade Senior Teachers (Level L-11), School Lecturers (Level L-12), and Ministerial Staff (LDC L-5, UDC/Senior Assistant L-8, AAO-II L-11)—few topics generate as much curiosity and confusion as the 8th Pay Commission (8th CPC). Social media posts routinely circulate exaggerated salary charts multiplying existing Basic Pay by 2.86 without accounting for the fact that accumulated Dearness Allowance (currently 60%–63%) merges into the new Basic Pay and resets to 0% on the date of implementation.',
        'To give Rajasthan state employees a transparent, mathematically sound reference, this editorial guide explains how Central Pay Commission recommendations have historically been adapted by the Rajasthan Finance Department (as seen in the transition from 6th CPC to RCS RP Rules 2017), how fitment factors actually translate into net percentage take-home growth, and what realistic gross and in-hand salaries look like for Rajasthan teachers across multiple fitment scenarios.',
      ],
      hi: [
        'राजस्थान के राजकीय विद्यालयों के शिक्षकों—विशेष रूप से तृतीय श्रेणी अध्यापक (लेवल L-10), द्वितीय श्रेणी वरिष्ठ अध्यापक (लेवल L-11), स्कूल व्याख्याता (लेवल L-12) तथा मंत्रालयिक कर्मचारियों (कनिष्ठ सहायक L-5, वरिष्ठ सहायक L-8, AAO-II L-11)—के बीच 8वां वेतन आयोग (8th Pay Commission) सर्वाधिक चर्चा का विषय है। सोशल मीडिया पर प्रायः ऐसे भ्रामक चार्ट प्रसारित होते हैं जिनमें वर्तमान मूल वेतन को सीधे 2.86 से गुणा कर दिया जाता है, जबकि यह नहीं बताया जाता कि नए वेतन आयोग की प्रभावी तिथि पर वर्तमान महंगाई भत्ता (DA 60%–63%) मूल वेतन में विलय होकर 0% पर रीसेट हो जाता है।',
        'राजस्थान राज्य कर्मचारियों को एक पारदर्शी एवं गणितीय रूप से सटीक विश्लेषण उपलब्ध कराने के उद्देश्य से इस गाइड में समझाया गया है कि केंद्रीय वेतन आयोग की अनुशंसाओं को राजस्थान वित्त विभाग परंपरागत रूप से कैसे अपनाता है (जैसे 6वें से 7वें वेतन आयोग आरसीएस 2017 में हुआ), फिटमेंट फैक्टर से वास्तविक इन-हैंड वेतन कितने प्रतिशत बढ़ता है, तथा विभिन्न फिटमेंट विकल्पों में राजस्थान शिक्षकों का संभावित वेतन कितना होगा।',
      ],
    },
    sections: [
      {
        id: 'fitment-factor-myth-vs-math',
        heading: {
          en: '1. Fitment Factor Math Explained: Why 1.92x ≠ 92% Salary Hike',
          hi: '1. फिटमेंट फैक्टर का वास्तविक गणित: 1.92x का अर्थ 92% वेतन वृद्धि क्यों नहीं है?',
        },
        paragraphs: {
          en: [
            'During the 7th Pay Commission (effective 01.01.2016 centrally and adopted in Rajasthan via RCS RP Rules 2017), the fitment factor was 2.57. However, DA had already reached 125% under the 6th CPC—meaning an employee’s existing Basic + DA already totaled 2.25× of 6th CPC Basic Pay. Therefore, multiplying by 2.57 delivered a real basic-plus-DA jump of (2.57 ÷ 2.25) − 1 = 14.22%, not 157%!',
            'Applying the exact same economic logic to the 8th Pay Commission when 7th CPC DA stands near 60%–63% (total Basic + DA = 1.60× to 1.63× of current Basic): a conservative 1.92 fitment factor yields roughly an 18%–20% net rise in Basic + DA; a moderate 2.08 factor yields ~28%–30%; and a 2.28 factor yields ~40%. Understanding this distinction helps teachers plan housing loans, GPF contributions, and retirement projections accurately instead of relying on clickbait numbers.',
          ],
          hi: [
            '7वें वेतन आयोग (केंद्र में 01.01.2016 से प्रभावी तथा राजस्थान में आरसीएस आरपी नियम 2017 द्वारा अंगीकृत) में फिटमेंट फैक्टर 2.57 था। परंतु उस समय 6ठे वेतन आयोग का DA पहले ही 125% पहुँच चुका था—अर्थात् कार्मिक को पहले से ही मूल वेतन का 2.25 गुना (100% Basic + 125% DA) मिल रहा था। इसलिए 2.57 फिटमेंट से वास्तविक शुद्ध वृद्धि (2.57 ÷ 2.25) − 1 = 14.22% रही थी, न कि 157%।',
            'यही सटीक आर्थिक सिद्धांत 8वें वेतन आयोग पर लागू होता है। यदि लागू होने के समय 7वें वेतन आयोग का DA लगभग 60%–63% (अर्थात् Basic + DA = 1.60x से 1.63x) रहता है, तो 1.92 फिटमेंट फैक्टर से वास्तविक मूल वेतन+DA वृद्धि लगभग 18%–20%, 2.08 फिटमेंट से ~28%–30%, तथा 2.28 फिटमेंट से ~40% होगी। इस वास्तविकता को समझने से शिक्षक अपने गृह ऋण, GPF बचत और आयकर की सटीक योजना बना सकते हैं।',
          ],
        },
        bullets: {
          en: [
            'DA Merger Principle: On Day 1 of a new Pay Commission, DA resets to 0% and restarts half-yearly increments (Jan/July) on the higher new Basic Pay.',
            'HRA Rate Reset: Just as 7th CPC reset Rajasthan HRA from 10%/20% back to 8%/16% initially (and later stepped it up to 9%/18% at 25% DA and 10%/20% at 50% DA), 8th CPC HRA percentages may initially reset while the absolute rupee HRA still rises significantly due to the higher Basic Pay.',
            'Rajasthan State Adoption: Historically, Rajasthan constitutes a State Pay Anomaly / Implementation Committee after Central Cabinet notification before publishing Rajasthan Civil Services (Revised Pay) Rules.',
          ],
          hi: [
            'DA विलय सिद्धांत: नए वेतन आयोग के प्रथम दिन DA 0% पर रीसेट हो जाता है और उसके बाद नए बढ़े हुए मूल वेतन पर प्रति छमाही (जनवरी/जुलाई) पुनः बढ़ता है।',
            'HRA दर समायोजन: जैसे 7वें वेतन आयोग में प्रारंभ में राजस्थान HRA 8%/16% रहा था (और 25% DA पर 9%/18% तथा 50% DA पर 10%/20% हुआ), वैसे ही 8वें आयोग में प्रतिशत दर रीसेट हो सकती है, किंतु मूल वेतन बढ़ने से रुपये में HRA राशि फिर भी अधिक मिलेगी।',
            'राजस्थान राज्य अंगीकरण: परंपरागत रूप से केंद्रीय मंत्रिमंडल की अधिसूचना के बाद राजस्थान सरकार राज्य स्तरीय वेतन समिति की अनुशंसा पर अपने आरसीएस (पुनरीक्षित वेतन) नियम जारी करती है।',
          ],
        },
      },
      {
        id: 'rajasthan-cadre-mapping',
        heading: {
          en: '2. Current Rajasthan Education Cadre Pay Levels (7th CPC Baseline)',
          hi: '2. राजस्थान शिक्षा विभाग के वर्तमान संवर्ग पे-लेवल (7वां वेतन आयोग आधार)',
        },
        paragraphs: {
          en: [
            'A frequent point of confusion on national websites is assuming Rajasthan teachers match Central KVS/NVS Grade Pay levels. In Rajasthan, pay levels under RCS (RP) Rules 2017 follow the State Pay Matrix (L-1 to L-24) with Rajasthan-specific entry pay cells. For example, a Rajasthan 3rd Grade Teacher (Level-1 and Level-2) is placed in Level L-10 (Grade Pay ₹3,600, entry Basic Pay ₹33,800 after 2-year probation), whereas a 2nd Grade Senior Teacher is in Level L-11 (Grade Pay ₹4,200, entry Basic ₹37,800).',
            'Similarly, a School Lecturer (1st Grade) enters Level L-12 (Grade Pay ₹4,800, Basic ₹44,300), Vice Principal enters Level L-14 (Grade Pay ₹5,400, Basic ₹56,100), and a Government Senior Secondary School Principal / PEEO enters Level L-16 (Grade Pay ₹6,600, Basic ₹67,300). Among non-teaching school staff, Junior Assistant (LDC) is in L-5 (₹20,800), Senior Assistant (UDC) in L-8 (₹26,300), and AAO-II in L-11 (₹37,800).',
          ],
          hi: [
            'अनेक राष्ट्रीय वेबसाइटें भूलवश केंद्रीय विद्यालय (KVS) के ग्रेड-पे को राजस्थान के शिक्षकों पर लागू दिखा देती हैं। वास्तव में राजस्थान में आरसीएस (पुनरीक्षित वेतन) नियम 2017 के अंतर्गत राज्य विशिष्ट पे-मैट्रिक्स (L-1 से L-24) लागू है। राजस्थान में तृतीय श्रेणी शिक्षक (L1 व L2) पे-लेवल L-10 (ग्रेड पे ₹3,600, परिवीक्षा उपरांत प्रारंभिक मूल वेतन ₹33,800) तथा द्वितीय श्रेणी वरिष्ठ अध्यापक L-11 (ग्रेड पे ₹4,200, प्रारंभिक मूल वेतन ₹37,800) में आते हैं।',
            'इसी प्रकार स्कूल व्याख्याता (प्रथम श्रेणी) L-12 (ग्रेड पे ₹4,800, मूल वेतन ₹44,300), उप-प्रधानाचार्य L-14 (₹56,100) और प्रधानाचार्य/पीईईओ L-16 (ग्रेड पे ₹6,600, मूल वेतन ₹67,300) में आते हैं। मंत्रालयिक संवर्ग में कनिष्ठ सहायक (LDC) L-5 (₹20,800), वरिष्ठ सहायक (UDC) L-8 (₹26,300) तथा सहायक प्रशासनिक अधिकारी (AAO-II) L-11 (₹37,800) में स्थित हैं।',
          ],
        },
      },
      {
        id: 'deductions-and-probation-impact',
        heading: {
          en: '3. Impact on GPF-2004, State Insurance (SI), RGHS & Probation Fixed Pay',
          hi: '3. GPF-2004, राज्य बीमा (SI), RGHS एवं परिवीक्षा फिक्स वेतन पर संभावित प्रभाव',
        },
        paragraphs: {
          en: [
            'Whenever Basic Pay slabs jump under a new Pay Commission, statutory deduction slabs in Rajasthan (GPF-2004, State Insurance, and RGHS) are subsequently revised by the Finance Department and SIPF Department to keep retirement corpus and health insurance funding aligned with revised salaries. Teachers should remember that while gross salary increases noticeably, higher Basic Pay can also push middle- and senior-cadre teachers into higher Income Tax brackets under both Old and New Regimes.',
            'For Probation Trainees (who currently receive fixed monthly remuneration—₹23,700 for L-10 3rd Grade Teacher, ₹26,500 for L-11 2nd Grade Teacher, and ₹31,100 for L-12 Lecturer), Schedule IV of Rajasthan’s Revised Pay Rules also gets updated upwards proportionally once the state implements revised pay scales.',
          ],
          hi: [
            'जब भी नए वेतन आयोग से मूल वेतन स्लैब बढ़ते हैं, तो राजस्थान वित्त विभाग व SIPF विभाग द्वारा GPF-2004, राज्य बीमा (SI) तथा RGHS के मासिक कटौती स्लैब भी क्रमिक रूप से संशोधित किए जाते हैं। शिक्षकों को यह भी ध्यान रखना चाहिए कि सकल वेतन बढ़ने के साथ-साथ मध्य व वरिष्ठ स्तर के कार्मिक उच्च आयकर (Income Tax) स्लैब में प्रवेश कर सकते हैं।',
            'परिवीक्षाधीन कार्मिकों (वर्तमान में L-10 तृतीय श्रेणी हेतु ₹23,700, L-11 वरिष्ठ अध्यापक हेतु ₹26,500 और L-12 व्याख्याता हेतु ₹31,100 फिक्स पारिश्रमिक) के लिए भी राज्य के नए वेतन नियमों की अनुसूची-IV में आनुपातिक वृद्धि होती है।',
          ],
        },
        tip: {
          en: 'Use ShalaSahayak’s interactive 8th Pay Commission Calculator to test your exact current Pay Matrix Cell across 1.92x, 2.08x, 2.28x, and 2.57x fitment factors side-by-side with your existing 7th CPC net pay.',
          hi: 'अपने वर्तमान पे-मैट्रिक्स सेल की 7वें वेतन आयोग से सटीक तुलना करने के लिए शाला सहायक के 8th Pay Commission कैलकुलेटर में 1.92x, 2.08x व 2.28x फिटमेंट फैक्टर स्वयं जाँचें।',
        },
      },
      {
        id: 'editorial-disclaimer-official-status',
        heading: {
          en: '4. Important Verification Note on Official Implementation',
          hi: '4. आधिकारिक लागू होने संबंधी आवश्यक स्पष्टीकरण',
        },
        paragraphs: {
          en: [
            'All 8th Pay Commission figures presented below are strictly analytical projections derived from Rajasthan’s published 7th CPC Pay Matrix cells and commonly discussed fitment multiples (1.92x and 2.08x). Official revised Basic Pay, cell rounding rules, effective date, arrears, and Rajasthan state adoption terms will become binding only after formal Gazette notifications by the Government of India and the Finance Department, Government of Rajasthan.',
          ],
          hi: [
            'नीचे दी गई 8वें वेतन आयोग की सभी तालिकाएँ राजस्थान के प्रकाशित 7वें वेतन आयोग पे-मैट्रिक्स तथा प्रचलित संभावित फिटमेंट गुणकों (1.92x एवं 2.08x) पर आधारित विश्लेषणात्मक अनुमान हैं। अंतिम व बाध्यकारी मूल वेतन, प्रभावी तिथि, एरियर एवं राज्य अंगीकरण नियम भारत सरकार व राजस्थान वित्त विभाग की आधिकारिक राजपत्र अधिसूचना जारी होने पर ही लागू होंगे।',
          ],
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'Projected 8th CPC Basic Pay Comparison for Rajasthan School Cadres (Entry Level Post-Probation)',
        hi: 'राजस्थान विद्यालय संवर्गों हेतु 8वां वेतन आयोग संभावित मूल वेतन तुलना (परिवीक्षा उपरांत प्रारंभिक सेल)',
      },
      headers: {
        en: ['Rajasthan Cadre (7th CPC)', 'Current Basic (7th CPC)', 'Current Basic + 60% DA', 'Projected Basic @ 1.92x (0% DA)', 'Projected Basic @ 2.08x (0% DA)', 'Projected Basic @ 2.28x (0% DA)'],
        hi: ['राजस्थान संवर्ग (7वां आयोग)', 'वर्तमान मूल वेतन', 'वर्तमान मूल + 60% DA', 'संभावित मूल @ 1.92x', 'संभावित मूल @ 2.08x', 'संभावित मूल @ 2.28x'],
      },
      rows: {
        en: [
          ['Junior Assistant / LDC (L-5)', '₹20,800', '₹33,280', '₹39,936', '₹43,264', '₹47,424'],
          ['Senior Assistant / UDC (L-8)', '₹26,300', '₹42,080', '₹50,496', '₹54,704', '₹59,964'],
          ['3rd Grade Teacher (L-10)', '₹33,800', '₹54,080', '₹64,896', '₹70,304', '₹77,064'],
          ['2nd Grade Sr. Teacher (L-11)', '₹37,800', '₹60,480', '₹72,576', '₹78,624', '₹86,184'],
          ['School Lecturer (L-12)', '₹44,300', '₹70,880', '₹85,056', '₹92,144', '₹1,01,004'],
          ['Vice Principal (L-14)', '₹56,100', '₹89,760', '₹1,07,712', '₹1,16,688', '₹1,27,908'],
          ['Principal GSSS (L-16)', '₹67,300', '₹1,07,680', '₹1,29,216', '₹1,39,984', '₹1,53,444'],
        ],
        hi: [
          ['कनिष्ठ सहायक / LDC (L-5)', '₹20,800', '₹33,280', '₹39,936', '₹43,264', '₹47,424'],
          ['वरिष्ठ सहायक / UDC (L-8)', '₹26,300', '₹42,080', '₹50,496', '₹54,704', '₹59,964'],
          ['तृतीय श्रेणी शिक्षक (L-10)', '₹33,800', '₹54,080', '₹64,896', '₹70,304', '₹77,064'],
          ['द्वितीय श्रेणी वरिष्ठ अध्यापक (L-11)', '₹37,800', '₹60,480', '₹72,576', '₹78,624', '₹86,184'],
          ['स्कूल व्याख्याता (L-12)', '₹44,300', '₹70,880', '₹85,056', '₹92,144', '₹1,01,004'],
          ['उप-प्रधानाचार्य (L-14)', '₹56,100', '₹89,760', '₹1,07,712', '₹1,16,688', '₹1,27,908'],
          ['प्रधानाचार्य (L-16)', '₹67,300', '₹1,07,680', '₹1,29,216', '₹1,39,984', '₹1,53,444'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Identify Your Exact 7th CPC Level & Cell from IFMS 3.0', hi: '1. IFMS 3.0 से अपना सटीक 7th CPC लेवल व सेल देखें' },
        detail: {
          en: 'Check your latest IFMS 3.0 Salary Slip to confirm your current Pay Level (e.g., L-10, L-11, L-12) and exact Basic Pay cell.',
          hi: 'अपनी नवीनतम IFMS 3.0 सैलरी स्लिप से वर्तमान पे-लेवल (L-10, L-11, L-12 आदि) व मूल वेतन सेल सत्यापित करें।',
        },
      },
      {
        heading: { en: '2. Compare Existing Gross (Basic + 60%/63% DA + HRA) First', hi: '2. पहले वर्तमान सकल वेतन (मूल + 60%/63% DA + HRA) नोट करें' },
        detail: {
          en: 'Always benchmark projected 8th CPC pay against current Basic + DA + HRA—not Basic Pay alone—to see real take-home gain.',
          hi: 'वास्तविक शुद्ध लाभ जानने हेतु अनुमानित 8वें वेतन की तुलना केवल मूल वेतन से नहीं, बल्कि वर्तमान मूल वेतन + DA + HRA से करें।',
        },
      },
      {
        heading: { en: '3. Test Conservative & Moderate Fitment Scenarios', hi: '3. संतुलित व मध्यम फिटमेंट विकल्पों की तुलना करें' },
        detail: {
          en: 'Open ShalaSahayak 8th CPC Calculator and test 1.92x, 2.08x, and 2.28x with Rajasthan Y/Z city HRA (8%/16% or 10%/20%) and deductions.',
          hi: 'शाला सहायक 8th CPC कैलकुलेटर में 1.92x, 2.08x व 2.28x फिटमेंट के साथ राजस्थान Y/Z शहर HRA व कटौतियों की गणना करें।',
        },
      },
      {
        heading: { en: '4. Track Official Rajasthan FD Notification for Fixation Option', hi: '4. स्थिरीकरण विकल्प हेतु राजस्थान वित्त विभाग अधिसूचना पर नजर रखें' },
        detail: {
          en: 'Once officially notified, verify whether opting from effective date or next 1st July increment date gives higher long-term pay.',
          hi: 'आधिकारिक अधिसूचना जारी होने पर जाँचें कि प्रभावी तिथि से या आगामी 1 जुलाई वेतन वृद्धि तिथि से विकल्प चुनना अधिक लाभदायक है।',
        },
      },
    ],
    checklist: {
      en: [
        'Current Pay Matrix Level & Cell verified from IFMS 3.0 Salary Slip.',
        'Current Basic + DA (60%–63%) + HRA baseline calculated accurately.',
        'DA reset to 0% accounted for in projected 8th CPC calculations.',
        'Expected Income Tax slab impact reviewed for FY 2026-27 onwards.',
        'Official Finance Department Rajasthan website bookmarked for authentic orders.',
      ],
      hi: [
        'IFMS 3.0 सैलरी स्लिप से वर्तमान पे-मैट्रिक्स लेवल व सेल सत्यापित।',
        'वर्तमान मूल वेतन + DA (60%–63%) + HRA का सटीक आधार निकाला गया।',
        'अनुमानित 8th CPC गणना में DA का 0% रीसेट शामिल किया गया।',
        'आगामी आयकर स्लैब पर संभावित प्रभाव की समीक्षा की गई।',
        'प्रामाणिक आदेशों हेतु राजस्थान वित्त विभाग की आधिकारिक वेबसाइट बुकमार्क।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'What could be a 3rd Grade Teacher (L-10) starting salary in Rajasthan after 8th Pay Commission?',
          hi: '8वें वेतन आयोग के बाद राजस्थान में तृतीय श्रेणी शिक्षक (L-10) का प्रारंभिक वेतन कितना हो सकता है?',
        },
        answer: {
          en: 'At entry L-10 Basic Pay of ₹33,800, a 1.92x fitment factor projects a revised Basic Pay around ₹64,900 (plus HRA), while a 2.08x factor projects roughly ₹70,300 (plus HRA) with DA starting at 0%.',
          hi: 'L-10 के प्रारंभिक मूल वेतन ₹33,800 पर 1.92x फिटमेंट से संभावित नया मूल वेतन लगभग ₹64,900 (+HRA) तथा 2.08x फिटमेंट से लगभग ₹70,300 (+HRA, 0% DA से प्रारंभ) अनुमानित है।',
        },
      },
      {
        question: {
          en: 'What is the current 7th CPC Grade Pay and Pay Level of Rajasthan 2nd Grade Teacher and Principal?',
          hi: 'राजस्थान में द्वितीय श्रेणी शिक्षक और प्रधानाचार्य का वर्तमान 7वां वेतन आयोग ग्रेड-पे व लेवल क्या है?',
        },
        answer: {
          en: 'In Rajasthan RCS RP Rules 2017, a 2nd Grade Senior Teacher is placed in Level L-11 (Grade Pay ₹4,200; entry Basic ₹37,800) and a Senior Secondary Principal / PEEO is placed in Level L-16 (Grade Pay ₹6,600; entry Basic ₹67,300).',
          hi: 'राजस्थान आरसीएस नियम 2017 में द्वितीय श्रेणी वरिष्ठ अध्यापक L-11 (ग्रेड-पे ₹4,200; प्रारंभिक मूल ₹37,800) तथा उच्च माध्यमिक प्रधानाचार्य/पीईईओ L-16 (ग्रेड-पे ₹6,600; प्रारंभिक मूल ₹67,300) में आते हैं।',
        },
      },
      {
        question: {
          en: 'Will 8th Pay Commission automatically apply to Rajasthan state employees on the same day as Central employees?',
          hi: 'क्या 8वां वेतन आयोग केंद्र के साथ ही उसी दिन स्वतः राजस्थान कर्मचारियों पर लागू हो जाएगा?',
        },
        answer: {
          en: 'No. Pay revision for state employees requires a formal notification by the Government of Rajasthan (Finance Department). Historically, Rajasthan reviews Central recommendations through a state committee before issuing RCS Revised Pay Rules.',
          hi: 'नहीं। राज्य कर्मचारियों पर वेतन पुनरीक्षण हेतु राजस्थान सरकार (वित्त विभाग) की औपचारिक अधिसूचना आवश्यक होती है। राज्य सरकार अपनी समिति की अनुशंसा उपरांत आरसीएस पुनरीक्षित वेतन नियम जारी करती है।',
        },
      },
      {
        question: {
          en: 'What happens to DA when a new Pay Commission is implemented?',
          hi: 'नया वेतन आयोग लागू होने पर वर्तमान महंगाई भत्ते (DA) का क्या होता है?',
        },
        answer: {
          en: 'Existing DA is merged into the new fitment factor and resets to 0% on the effective date of the new Pay Matrix. Subsequent half-yearly DA hikes are then calculated on the newly revised Basic Pay.',
          hi: 'मौजूदा DA नए फिटमेंट फैक्टर में समाहित होकर प्रभावी तिथि को 0% पर रीसेट हो जाता है और आगामी छमाही DA वृद्धियाँ नए बढ़े हुए मूल वेतन पर जुड़ती हैं।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: '8th Pay Commission Calculator Rajasthan', hi: '8वां वेतन आयोग कैलकुलेटर राजस्थान' }, href: '/8th-pay-commission-salary-calculator' },
      { label: { en: 'Rajasthan 7th Pay Salary Calculator', hi: 'राजस्थान 7वां वेतन कैलकुलेटर' }, href: '/rajasthan-7th-pay-salary-calculator' },
      { label: { en: '7th CPC Pay Matrix Table (L-1 to L-24)', hi: '7वां वेतन पे-मैट्रिक्स तालिका (L-1 से L-24)' }, href: '/utility/7th-cpc-pay-matrix-table-l1-to-l24' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://finance.rajasthan.gov.in/',
    officialPortalName: { en: 'Finance Department Rajasthan', hi: 'वित्त विभाग राजस्थान' },
    keywords: [
      '8th pay commission in rajasthan',
      '3rd grade teacher salary in rajasthan after 8th pay commission',
      '2nd grade teacher salary in rajasthan after 8th pay commission',
      'govt principal salary in rajasthan',
      '8th pay matrix fitment factor calculator',
      'राजस्थान 8वां वेतन आयोग शिक्षक वेतन',
    ],
  },

  {
    id: 'guide-rghs-slab-opd-ipd-limit-form',
    slug: 'rghs-slab-opd-ipd-limit-form-probation-rules-rajasthan',
    subdomainId: 'teacher',
    category: 'salary-da',
    readMinutes: 9,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'Rajasthan Government Health Scheme (RGHS) — Finance Department Contribution & OPD/IPD Limit Guidelines',
      hi: 'राजस्थान गवर्नमेंट हेल्थ स्कीम (RGHS) — वित्त विभाग मासिक कटौती स्लैब एवं OPD/IPD लिमिट दिशानिर्देश',
    },
    title: {
      en: 'RGHS Rajasthan 2026 Complete Rules: Monthly Deduction Slabs, OPD/IPD Card Limit Enhancement Form & Probation Guidelines',
      hi: 'RGHS राजस्थान 2026 संपूर्ण नियम: मासिक वेतन कटौती स्लैब, OPD/IPD कार्ड लिमिट बढ़ाने का फॉर्म एवं परिवीक्षा दिशानिर्देश',
    },
    summary: {
      en: 'Everything Rajasthan Government teachers, pensioners, and DDOs need to know about RGHS in 2026: exact Basic Pay monthly deduction slabs (₹265 to ₹875), cashless IPD and annual OPD wallet limits, how to submit the RGHS OPD Limit Enhancement Form PDF, Jan Aadhaar family mapping, and probation period RGHS rules.',
      hi: 'राजस्थान के राजकीय शिक्षकों, पेंशनरों व डीडीओ हेतु RGHS 2026 की संपूर्ण मार्गदर्शिका: मूल वेतन अनुसार सटीक मासिक कटौती स्लैब (₹265 से ₹875), कैशलेस IPD व वार्षिक OPD वॉलेट सीमा, RGHS OPD लिमिट बढ़ाने का फॉर्म भरने की प्रक्रिया, जन-आधार सदस्य मैपिंग एवं परिवीक्षा अवधि के नियम।',
    },
    introParagraphs: {
      en: [
        'The Rajasthan Government Health Scheme (RGHS) is the primary cashless healthcare safety net for serving Rajasthan Government teachers, ministerial staff, probation trainees, and state pensioners along with their eligible dependent family members. Because RGHS operates through a direct link between Rajasthan SSO, Jan Aadhaar, and IFMS 3.0 salary deductions, staying compliant with the correct monthly contribution slab and understanding OPD/IPD wallet rules prevents sudden card deactivation or rejection at empanelled hospitals and pharmacies.',
        'One of the highest-volume pain points faced by teachers—especially those managing chronic conditions like diabetes, hypertension, thyroid, cardiac care, or senior dependent parents—is exhausting the standard annual ₹20,000 OPD limit before the financial year ends. This guide explains the exact 2026 RGHS deduction slabs, how to expand your RGHS OPD limit using the official Limit Enhancement Form, how to search verified RGHS empanelled hospitals, and how probationer teachers activate their RGHS e-Card cleanly.',
      ],
      hi: [
        'राजस्थान गवर्नमेंट हेल्थ स्कीम (RGHS) राजस्थान के राजकीय शिक्षकों, मंत्रालयिक कर्मियों, परिवीक्षाधीन कार्मिकों एवं राज्य पेंशनरों तथा उनके पात्र आश्रित परिवारजनों के लिए प्रमुख कैशलेस स्वास्थ्य सुरक्षा योजना है। चूँकि RGHS सीधे राजस्थान SSO, जन-आधार तथा IFMS 3.0 वेतन कटौती से जुड़ा है, इसलिए सही मासिक कटौती स्लैब और OPD/IPD वॉलेट नियमों की जानकारी होना आवश्यक है ताकि अनुबंधित अस्पतालों व मेडिकल स्टोर पर कार्ड अस्वीकृति से बचा जा सके।',
        'शिक्षकों के सामने आने वाली सबसे बड़ी व्यावहारिक समस्या—विशेष रूप से मधुमेह, रक्तचाप, हृदय रोग या बुजुर्ग आश्रित माता-पिता के नियमित उपचार के समय—वित्तीय वर्ष समाप्त होने से पूर्व वार्षिक ₹20,000 की मानक OPD लिमिट का समाप्त हो जाना है। इस विस्तृत गाइड में 2026 के सटीक RGHS कटौती स्लैब, RGHS OPD लिमिट बढ़ाने का फॉर्म (Limit Enhancement Form), अनुबंधित अस्पताल खोजने की विधि और परिवीक्षा काल में RGHS नियमों की संपूर्ण जानकारी दी गई है।',
      ],
    },
    sections: [
      {
        id: 'rghs-monthly-deduction-slabs',
        heading: {
          en: '1. RGHS Monthly Salary Deduction Slabs (IFMS 3.0 Auto-Deduction)',
          hi: '1. RGHS मासिक वेतन कटौती स्लैब (IFMS 3.0 ऑटो-डिडक्शन)',
        },
        paragraphs: {
          en: [
            'Monthly RGHS subscription is deducted directly at source from the employee’s salary bill on IFMS 3.0 based strictly on Basic Pay (or Fixed Probation Remuneration for probation trainees). For employees appointed on or after 01.01.2004 (covered under Rajasthan OPS/RGHS), the standard four-tier slab structure applies: ₹265/month for Basic Pay up to ₹18,000; ₹440/month for ₹18,001 to ₹33,500; ₹658/month for ₹33,501 to ₹54,000; and ₹875/month for Basic Pay above ₹54,000.',
            'DDOs and teachers must review this slab every July after the Annual Increment or after MACP/Promotion pay fixation. For instance, if a 3rd Grade Teacher’s Basic Pay crosses ₹54,000 (or a Probationer gets confirmed and jumps from ₹23,700 fixed pay to ₹33,800 L-10 Basic Pay), the RGHS deduction must step up from ₹440 to ₹658 (or ₹658 to ₹875) immediately to stay compliant with Finance Department audit rules.',
          ],
          hi: [
            'RGHS का मासिक अंशदान IFMS 3.0 पर कार्मिक के मूल वेतन (अथवा परिवीक्षाधीन कार्मिक के फिक्स पारिश्रमिक) के अनुसार स्वतः वेतन बिल से काटा जाता है। 01.01.2004 के पश्चात् नियुक्त कार्मिकों हेतु प्रचलित चार स्लैब हैं: ₹18,000 तक मूल वेतन पर ₹265/माह; ₹18,001 से ₹33,500 तक ₹440/माह; ₹33,501 से ₹54,000 तक ₹658/माह; तथा ₹54,000 से अधिक मूल वेतन पर ₹875/माह।',
            'प्रत्येक 1 जुलाई वार्षिक वेतन वृद्धि, परिवीक्षा स्थायीकरण या MACP/पदोन्नति के समय डीडीओ व शिक्षक को स्लैब परिवर्तन अवश्य जाँचना चाहिए। उदाहरणार्थ, तृतीय श्रेणी शिक्षक परिवीक्षा में ₹23,700 फिक्स वेतन पर ₹440 स्लैब में रहता है, परंतु स्थायीकरण पर ₹33,800 (L-10) मूल वेतन होते ही उसका स्लैब ₹658/माह हो जाता है।',
          ],
        },
        bullets: {
          en: [
            'If BOTH husband and wife are Rajasthan Government employees, RGHS subscription is deducted from the salary of ONLY ONE spouse (whichever has the higher Basic Pay slab), and the other spouse must submit a declaration to their DDO to stop duplicate deduction.',
            'Pre-2004 appointees follow the Rajasthan Finance Department’s corresponding pre-2004 RGHS contribution notification (with unlimited IPD/OPD benefits per statutory order).',
            'Never let RGHS deduction drop below your Basic Pay slab—Treasury audit recovers short deductions with arrears.',
          ],
          hi: [
            'यदि पति एवं पत्नी दोनों राजस्थान राज्य कर्मचारी हैं, तो RGHS कटौती केवल एक ही (अधिक मूल वेतन वाले) कार्मिक के वेतन से होगी; दूसरे कार्मिक को दोहरी कटौती बंद करवाने हेतु अपने डीडीओ को घोषणा-पत्र देना होता है।',
            '01.01.2004 से पूर्व नियुक्त कार्मिकों पर वित्त विभाग की पूर्व-2004 RGHS अंशदान अधिसूचना लागू होती है।',
            'मूल वेतन बढ़ने पर कम स्लैब में कटौती जारी न रहने दें, अन्यथा कोषागार ऑडिट में वसूली (Recovery) निकलती है।',
          ],
        },
      },
      {
        id: 'opd-ipd-limits-and-enhancement',
        heading: {
          en: '2. RGHS Card Limit: Cashless IPD, Annual ₹20,000 OPD & Limit Enhancement Form',
          hi: '2. RGHS कार्ड लिमिट: कैशलेस IPD, वार्षिक ₹20,000 OPD एवं लिमिट बढ़ाने का फॉर्म',
        },
        paragraphs: {
          en: [
            'Under RGHS, serving state employees and pensioners receive comprehensive cashless In-Patient Department (IPD) hospitalization cover (₹5 lakh base + additional critical care / unlimited coverage as per appointment category and notified package rates) at Government hospitals and RGHS-empanelled private hospitals across Rajasthan. For routine consultations, diagnostic tests, and pharmacy medicines, post-2004 employees receive an annual cashless OPD wallet limit of ₹20,000 per family per financial year (resetting every April 1).',
            'If a family’s genuine medical expenditure—especially for chronic illnesses, prolonged specialist consultations, or costly prescribed medicines—exhausts the ₹20,000 OPD limit mid-year, employees can apply for OPD Limit Enhancement. The official workflow requires filling the RGHS OPD Limit Enhancement Application Form along with specialist prescriptions, diagnostic reports, and RGHS Transaction/TID history, then uploading the request via SSO → RGHS Portal → OPD Limit Enhancement Request (or through the DDO/District Nodal Officer channel where applicable).',
          ],
          hi: [
            'RGHS के अंतर्गत सेवारत राज्य कर्मचारियों एवं पेंशनरों को राजकीय चिकित्सालयों तथा राजस्थान के अनुबंधित निजी अस्पतालों में कैशलेस IPD (भर्ती) उपचार की व्यापक सुविधा (नियुक्ति श्रेणी व निर्धारित पैकेज दरों के अनुसार) मिलती है। सामान्य परामर्श, जाँचों व दवाइयों के लिए 01.01.2004 के बाद नियुक्त कार्मिकों के परिवार को प्रति वित्तीय वर्ष (1 अप्रैल से 31 मार्च) ₹20,000 की वार्षिक कैशलेस OPD लिमिट मिलती है।',
            'यदि गंभीर या दीर्घकालिक बीमारी (Chronic Disease), विशेषज्ञ परामर्श या नियमित दवाइयों के कारण वित्तीय वर्ष के मध्य में ₹20,000 की OPD लिमिट समाप्त हो जाए, तो कार्मिक RGHS OPD लिमिट बढ़ाने (Enhancement) हेतु आवेदन कर सकता है। इसके लिए आधिकारिक RGHS लिमिट एन्हांसमेंट फॉर्म, विशेषज्ञ चिकित्सक की पर्ची, जाँच रिपोर्ट व पूर्व TID विवरण सहित SSO → RGHS पोर्टल से ऑनलाइन अनुरोध प्रस्तुत किया जाता है।',
          ],
        },
        bullets: {
          en: [
            'Always carry your printed or digital RGHS e-Card and verify the TID (Transaction ID) SMS OTP before approving pharmacy or lab billing.',
            'Keep copies of specialist OPD slips showing chronic diagnosis (e.g., Diabetes, Cardiac, Oncology, Dialysis) — these speed up OPD limit enhancement approval.',
            'Check your remaining OPD/IPD wallet balance anytime inside SSO → RGHS → RGHS Card Limit / Wallet Tracker.',
          ],
          hi: [
            'अस्पताल व मेडिकल स्टोर पर सदैव RGHS ई-कार्ड रखें और बिलिंग से पूर्व प्राप्त TID SMS/OTP में राशि की जाँच अवश्य करें।',
            'दीर्घकालिक रोग (मधुमेह, हृदय, किडनी आदि) की विशेषज्ञ पर्ची सुरक्षित रखें—इससे OPD लिमिट वृद्धि शीघ्र स्वीकृत होती है।',
            'SSO → RGHS → Card Limit / Wallet Tracker से आप कभी भी अपनी शेष OPD व IPD लिमिट देख सकते हैं।',
          ],
        },
      },
      {
        id: 'jan-aadhaar-and-probation-rules',
        heading: {
          en: '3. Jan Aadhaar Family Verification, Dependent Rules & Probationer Registration',
          hi: '3. जन-आधार परिवार सत्यापन, आश्रित नियम एवं परिवीक्षाधीन कार्मिक पंजीकरण',
        },
        paragraphs: {
          en: [
            'Every RGHS e-Card fetches family member names, ages, relationships, and photographs directly from the Rajasthan Jan Aadhaar database. Before registering on RGHS, newly joined teachers (probation trainees) must ensure their own name, spouse, dependent children, and dependent parents (meeting the notified monthly income ceiling criteria) are cleanly updated in one Jan Aadhaar family card with identical spelling matching their service book.',
            'Probation trainees are eligible for RGHS from the very beginning of their service once their RJ Employee ID is created and monthly RGHS deduction starts on IFMS 3.0. During registration on SSO → RGHS → Register as Serving Employee, select the correct Employee Category (Probationer / Regular Post-2004), verify dependent checkboxes carefully (never tick non-dependent earning siblings or parents above the income limit), and download the activated RGHS e-Card immediately.',
          ],
          hi: [
            'प्रत्येक RGHS ई-कार्ड परिवार के सदस्यों के नाम, आयु, संबंध व फोटो सीधे राजस्थान जन-आधार डेटाबेस से प्राप्त करता है। नव-नियुक्त (परिवीक्षाधीन) शिक्षकों को RGHS पंजीकरण से पूर्व यह सुनिश्चित करना चाहिए कि उनका स्वयं का नाम, पति/पत्नी, आश्रित बच्चे एवं पात्र आश्रित माता-पिता (निर्धारित मासिक आय सीमा के भीतर) एक ही जन-आधार कार्ड में सेवा पुस्तिका के अनुरूप शुद्ध वर्तनी के साथ दर्ज हों।',
            'परिवीक्षाधीन कार्मिक भी सेवा प्रारंभ होते ही RJ एम्प्लॉयी आईडी बनने और IFMS 3.0 पर मासिक RGHS कटौती शुरू होने पर RGHS का पूर्ण लाभ ले सकते हैं। SSO → RGHS → Register as Serving Employee में पंजीकरण करते समय केवल वास्तविक पात्र आश्रित सदस्यों का ही चयन करें (आय सीमा से अधिक आय वाले या गैर-आश्रित सदस्यों को टिक न करें) और तुरंत अपना ई-कार्ड डाउनलोड करें।',
          ],
        },
        tip: {
          en: 'Never share your RGHS Card OTP blindly at private pharmacies—misuse or unverified billing can trigger an RGHS Vigilance audit freeze on your card.',
          hi: 'किसी भी निजी मेडिकल स्टोर पर बिना पक्का बिल देखे RGHS OTP साझा न करें—असत्यापित बिलिंग से आपके कार्ड पर विजिलेंस लॉक लग सकता है।',
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'Rajasthan RGHS Monthly Salary Deduction Slab Chart (Post-01.01.2004 Employees & Probationers)',
        hi: 'राजस्थान RGHS मासिक वेतन कटौती स्लैब तालिका (01.01.2004 पश्चात् नियुक्त एवं परिवीक्षाधीन कार्मिक)',
      },
      headers: {
        en: ['Slab Tier', 'Basic Pay / Fixed Probation Pay Range', 'Monthly RGHS Deduction', 'Typical School Cadre Examples'],
        hi: ['स्लैब स्तर', 'मूल वेतन / परिवीक्षा फिक्स वेतन सीमा', 'मासिक RGHS कटौती', 'प्रमुख विद्यालय संवर्ग उदाहरण'],
      },
      rows: {
        en: [
          ['Slab 1', 'Up to ₹18,000', '₹265 / month', 'Class-IV / Peon (L-1 Probation & Initial Cells)'],
          ['Slab 2', '₹18,001 to ₹33,500', '₹440 / month', 'LDC (L-5), UDC (L-8), 3rd/2nd/1st Grade Probationers'],
          ['Slab 3', '₹33,501 to ₹54,000', '₹658 / month', 'Confirmed 3rd Grade (L-10), 2nd Grade (L-11), Lecturer (L-12)'],
          ['Slab 4', 'Above ₹54,000', '₹875 / month', 'Senior Lecturer, Vice Principal (L-14), Principal / PEEO (L-16)'],
        ],
        hi: [
          ['स्लैब 1', '₹18,000 तक', '₹265 / माह', 'चतुर्थ श्रेणी कर्मचारी (L-1 परिवीक्षा व प्रारंभिक सेल)'],
          ['स्लैब 2', '₹18,001 से ₹33,500 तक', '₹440 / माह', 'कनिष्ठ सहायक (L-5), वरिष्ठ सहायक (L-8), सभी शिक्षक परिवीक्षा काल'],
          ['स्लैब 3', '₹33,501 से ₹54,000 तक', '₹658 / माह', 'स्थायी तृतीय श्रेणी (L-10), वरिष्ठ अध्यापक (L-11), व्याख्याता (L-12)'],
          ['स्लैब 4', '₹54,000 से अधिक', '₹875 / माह', 'वरिष्ठ व्याख्याता, उप-प्रधानाचार्य (L-14), प्रधानाचार्य / पीईईओ (L-16)'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Verify Jan Aadhaar & Dependent Eligibility First', hi: '1. पहले जन-आधार व आश्रित पात्रता सत्यापित करें' },
        detail: {
          en: 'Ensure employee, spouse, children, and eligible dependent parents appear accurately in your Rajasthan Jan Aadhaar card.',
          hi: 'सुनिश्चित करें कि कार्मिक, जीवनसाथी, बच्चे व पात्र आश्रित माता-पिता जन-आधार में शुद्ध विवरण सहित दर्ज हैं।',
        },
      },
      {
        heading: { en: '2. Register / Check Wallet via SSO → RGHS Portal', hi: '2. SSO → RGHS पोर्टल पर पंजीकरण व वॉलेट जाँचें' },
        detail: {
          en: 'Log into sso.rajasthan.gov.in, open RGHS, complete Serving Employee registration with RJ Employee ID, and download your e-Card.',
          hi: 'sso.rajasthan.gov.in से RGHS खोलें, RJ एम्प्लॉयी आईडी से पंजीकरण पूर्ण करें तथा RGHS ई-कार्ड डाउनलोड करें।',
        },
      },
      {
        heading: { en: '3. Match Monthly IFMS 3.0 RGHS Deduction with Basic Pay', hi: '3. IFMS 3.0 पर मूल वेतन के अनुसार RGHS कटौती मिलान करें' },
        detail: {
          en: 'Confirm your monthly salary slip deducts ₹265 / ₹440 / ₹658 / ₹875 accurately, especially after probation confirmation or 1st July increment.',
          hi: 'परिवीक्षा स्थायीकरण या 1 जुलाई वेतन वृद्धि के बाद सैलरी स्लिप में ₹265 / ₹440 / ₹658 / ₹875 स्लैब का मिलान करें।',
        },
      },
      {
        heading: { en: '4. Submit OPD Limit Enhancement Form Early if Needed', hi: '4. आवश्यकता पर समय रहते OPD लिमिट वृद्धि फॉर्म भरें' },
        detail: {
          en: 'When remaining OPD balance drops below ₹3,000 for ongoing medical treatment, upload specialist prescriptions with the RGHS Limit Enhancement Form.',
          hi: 'नियमित उपचार के दौरान शेष OPD लिमिट ₹3,000 से कम होने पर विशेषज्ञ पर्ची सहित RGHS लिमिट वृद्धि फॉर्म ऑनलाइन अपलोड करें।',
        },
      },
    ],
    checklist: {
      en: [
        'Jan Aadhaar member names, DOB, and relationships updated cleanly.',
        'RGHS e-Card downloaded and saved on mobile phone for emergencies.',
        'IFMS 3.0 monthly RGHS slab verified against current Basic Pay.',
        'Spouse dual-employment declaration submitted if both are Rajasthan Govt employees.',
        'Empanelled hospital list verified before planned IPD admission.',
      ],
      hi: [
        'जन-आधार में सदस्यों के नाम, जन्मतिथि व संबंध शुद्ध रूप से अपडेट।',
        'आपातकाल हेतु RGHS ई-कार्ड डाउनलोड कर मोबाइल में सुरक्षित।',
        'वर्तमान मूल वेतन के अनुसार IFMS 3.0 RGHS स्लैब सत्यापित।',
        'पति-पत्नी दोनों राज्य कर्मचारी होने पर एकल कटौती घोषणा-पत्र प्रस्तुत।',
        'नियोजित IPD भर्ती से पूर्व RGHS अनुबंधित अस्पताल सूची सत्यापित।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'What is the annual RGHS OPD card limit for post-2004 Rajasthan teachers?',
          hi: '01.01.2004 के बाद नियुक्त राजस्थान शिक्षकों के लिए वार्षिक RGHS OPD कार्ड लिमिट कितनी है?',
        },
        answer: {
          en: 'The standard annual cashless OPD limit is ₹20,000 per family per financial year (April–March). For genuine chronic or ongoing specialist medical needs, employees can apply online to enhance this OPD limit using the official RGHS Limit Enhancement Form.',
          hi: 'मानक वार्षिक कैशलेस OPD सीमा प्रति परिवार ₹20,000 प्रति वित्तीय वर्ष (अप्रैल–मार्च) है। गंभीर या नियमित चिकित्सकीय आवश्यकता होने पर आधिकारिक RGHS लिमिट एन्हांसमेंट फॉर्म से इसे बढ़वाया जा सकता है।',
        },
      },
      {
        question: {
          en: 'How much RGHS is deducted during the 2-year probation period for a 3rd Grade Teacher?',
          hi: 'तृतीय श्रेणी शिक्षक के 2 वर्षीय प्रोबेशन काल में मासिक RGHS कटौती कितनी होती है?',
        },
        answer: {
          en: 'A 3rd Grade Teacher receives ₹23,700 fixed pay during probation (falling in the ₹18,001–₹33,500 bracket), so the monthly RGHS deduction is ₹440. Upon confirmation to L-10 (₹33,800), it steps up to ₹658/month.',
          hi: 'प्रोबेशन में तृतीय श्रेणी शिक्षक का फिक्स वेतन ₹23,700 होता है (₹18,001–₹33,500 स्लैब), अतः मासिक RGHS कटौती ₹440 होती है। स्थायीकरण पर L-10 (₹33,800) होने पर यह ₹658/माह हो जाती है।',
        },
      },
      {
        question: {
          en: 'How can I check the official RGHS empanelled hospital list near my district?',
          hi: 'अपने जिले के नजदीकी RGHS अनुबंधित अस्पतालों की आधिकारिक सूची कैसे देखें?',
        },
        answer: {
          en: 'Visit rghs.rajasthan.gov.in and open "Empanelled Hospitals / Pharmacies" where you can filter live active private and government hospitals by District, Specialty, and Hospital Name without even logging into SSO.',
          hi: 'rghs.rajasthan.gov.in पर जाकर "Empanelled Hospitals / Pharmacies" विकल्प खोलें—बिना SSO लॉगिन किए आप जिले व विशेषज्ञता के अनुसार सक्रिय अस्पतालों की लाइव सूची देख सकते हैं।',
        },
      },
      {
        question: {
          en: 'What if both husband and wife are Rajasthan Government teachers?',
          hi: 'यदि पति और पत्नी दोनों राजस्थान सरकारी शिक्षक हैं तो RGHS कटौती किसकी होगी?',
        },
        answer: {
          en: 'RGHS contribution is deducted from only one spouse (the higher pay slab earner), while the entire family shares one Jan Aadhaar-linked RGHS e-Card. The second spouse must submit a written declaration to their DDO to stop duplicate IFMS 3.0 deduction.',
          hi: 'RGHS कटौती केवल एक (अधिक वेतन स्लैब वाले) जीवनसाथी के वेतन से होगी और संपूर्ण परिवार एक ही जन-आधार लिंक RGHS कार्ड का लाभ लेगा। दूसरे कार्मिक को दोहरी कटौती रोकने हेतु अपने DDO को लिखित घोषणा देनी होगी।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: 'RGHS OPD/IPD Limits & Hospitals Guide Tool', hi: 'RGHS OPD/IPD लिमिट व अस्पताल गाइड टूल' }, href: '/utility/rghs-opd-ipd-limits-empanelled-hospitals-guide' },
      { label: { en: 'RGHS, GPF 2004, SI & GPA Slab Chart 2026 PDF', hi: 'RGHS, GPF 2004, SI व GPA स्लैब चार्ट 2026 PDF' }, href: '/utility/pdf-rghs-gpf-si-gpa-deduction-slabs-compendium' },
      { label: { en: 'Rajasthan 7th Pay Salary Calculator (Auto RGHS)', hi: 'राजस्थान 7वां वेतन कैलकुलेटर (ऑटो RGHS)' }, href: '/rajasthan-7th-pay-salary-calculator' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://rghs.rajasthan.gov.in/',
    officialPortalName: { en: 'Official RGHS Rajasthan Portal', hi: 'आधिकारिक RGHS राजस्थान पोर्टल' },
    keywords: [
      'rghs slab rajasthan 2026',
      'rghs limit form pdf download',
      'rghs opd limit in hindi pdf',
      'rghs card limit for government employees',
      'rghs empanelled hospitals rajasthan',
      'RGHS कटौती स्लैब राजस्थान',
    ],
  },
];
