import type { GuideItem } from '../types/portal';

/**
 * Deep Original Bilingual Editorial Guides — Part 2:
 * GPF 2004 & SI Slabs/Probation, GA-55 & Income Tax FY 2026-27, MACP 9-18-27 Rules, and HRA / PL Surrender / 1st July Increment.
 */
export const DEEP_GUIDES_RULES_TAX: GuideItem[] = [
  {
    id: 'guide-gpf-2004-si-probation-slabs',
    slug: 'gpf-2004-si-deduction-slab-probation-rules-rajasthan',
    subdomainId: 'office',
    category: 'ifms-ddo',
    readMinutes: 9,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'SIPF Department Rajasthan — GPF-2004 Rules, Rajasthan Government Servants Insurance Rules 1998 & GPA Order',
      hi: 'राज्य बीमा एवं प्रावधायी निधि (SIPF) विभाग राजस्थान — GPF-2004 नियम, राज्य बीमा (SI) एवं सामूहिक दुर्घटना बीमा (GPA) आदेश',
    },
    title: {
      en: 'GPF 2004, State Insurance (SI) & GPA Slabs 2026 in Rajasthan: Probation Deductions, March First Declaration & Loan Rules',
      hi: 'राजस्थान GPF 2004, राज्य बीमा (SI) एवं GPA कटौती स्लैब 2026: परिवीक्षा नियम, मार्च प्रथम घोषणा-पत्र एवं GPF लोन/आहरण गाइड',
    },
    summary: {
      en: 'Complete Rajasthan SIPF deduction manual covering mandatory GPF-2004 slabs, State Insurance (SI) minimum and voluntary higher slabs, April Group Personal Accident (GPA) deduction, exact probation-period deduction rules, and how to submit First / Further SI Declarations on SIPF New Portal.',
      hi: 'राजस्थान SIPF कटौती की संपूर्ण मार्गदर्शिका: अनिवार्य GPF-2004 स्लैब, राज्य बीमा (SI) न्यूनतम व स्वैच्छिक उच्च स्लैब, अप्रैल माह में GPA कटौती, 2-वर्षीय परिवीक्षा काल के सटीक कटौती नियम तथा SIPF न्यू पोर्टल पर प्रथम/अधिक घोषणा-पत्र प्रक्रिया।',
    },
    introParagraphs: {
      en: [
        'For every Rajasthan Government teacher and school DDO, three statutory deductions managed by the State Insurance & Provident Fund (SIPF) Department govern long-term financial security: General Provident Fund (GPF / GPF-2004), State Insurance (SI), and annual Group Personal Accident (GPA) Insurance. Since Rajasthan restored the Old Pension Scheme (OPS) for post-01.01.2004 appointees and opened dedicated GPF-2004 accounts, tracking exact monthly slab transitions on IFMS 3.0 has become an essential annual responsibility.',
        'Confusion most commonly arises at two career milestones: during the 2-year Probation Trainee period (when new teachers ask whether SI is deducted during probation—it is NOT—and which GPF-2004 slab applies to their fixed remuneration), and every March/April when confirmed employees must file their SI First Declaration or Further Contract and verify their annual GPA proposal on Rajasthan SSO → SIPF (New). This handbook brings every 2026 slab and rule together in one clean, audit-ready reference.',
      ],
      hi: [
        'राजस्थान के प्रत्येक राजकीय शिक्षक एवं विद्यालय डीडीओ के लिए राज्य बीमा एवं प्रावधायी निधि (SIPF) विभाग द्वारा संचालित तीन प्रमुख कटौतियाँ—सामान्य प्रावधायी निधि (GPF / GPF-2004), राज्य बीमा (SI) तथा वार्षिक सामूहिक व्यक्तिगत दुर्घटना बीमा (GPA)—भविष्य की आर्थिक सुरक्षा का मुख्य आधार हैं। राजस्थान में 01.01.2004 के पश्चात् नियुक्त कार्मिकों हेतु पुरानी पेंशन योजना (OPS) व GPF-2004 खाते प्रारंभ होने के बाद से IFMS 3.0 पर सटीक स्लैब मिलान प्रत्येक डीडीओ की अनिवार्य जिम्मेदारी बन गई है।',
        'सबसे अधिक भ्रम दो अवसरों पर होता है: प्रथम, 2 वर्ष की परिवीक्षा अवधि (Probation) के दौरान—जहाँ नव-नियुक्त शिक्षक जानना चाहते हैं कि क्या प्रोबेशन में राज्य बीमा (SI) कटता है (नहीं कटता) और फिक्स वेतन पर GPF-2004 स्लैब कितना होता है; तथा द्वितीय, प्रत्येक मार्च/अप्रैल माह में जब स्थायी कार्मिकों को SIPF (New) पोर्टल पर प्रथम/अधिक घोषणा-पत्र व वार्षिक GPA प्रस्ताव भरना होता है। यह गाइड सभी 2026 स्लैब व नियमों का संपूर्ण विवरण प्रस्तुत करती है।',
      ],
    },
    sections: [
      {
        id: 'gpf-2004-slabs-and-interest',
        heading: {
          en: '1. GPF / GPF-2004 Mandatory Monthly Deduction Slabs & Probation Rules',
          hi: '1. GPF / GPF-2004 अनिवार्य मासिक कटौती स्लैब एवं परिवीक्षा नियम',
        },
        paragraphs: {
          en: [
            'Under Rajasthan Finance Department notifications, GPF / GPF-2004 monthly subscription is tiered strictly by Basic Pay (or Fixed Probation Remuneration). The statutory minimum slabs are: ₹1,450/month for Basic Pay up to ₹23,100; ₹1,625/month for ₹23,101–₹28,500; ₹2,100/month for ₹28,501–₹38,500; ₹2,850/month for ₹38,501–₹51,500; ₹3,575/month for ₹51,501–₹62,000; ₹4,150/month for ₹62,001–₹72,000; ₹5,100/month for ₹72,001–₹80,000; ₹6,350/month for ₹80,001–₹1,16,000; and ₹7,550/month above ₹1,16,000.',
            'During the 2-year probation period, GPF-2004 IS mandatory right from the first salary bill (based on fixed pay—for example, a 3rd Grade Teacher on ₹23,700 fixed pay falls in the ₹23,101–₹28,500 bracket, so ₹1,625/month is deducted; a Lecturer on ₹31,100 falls in ₹2,100/month). Employees who wish to build a larger tax-free retirement corpus can voluntarily enhance their monthly GPF deduction via IFMS 3.0 ESS up to the notified ceiling, keeping in mind the ₹5 lakh annual interest-taxability threshold under Section 10(11) of the Income Tax Act.',
          ],
          hi: [
            'राजस्थान वित्त विभाग की अधिसूचनाओं के अनुसार GPF / GPF-2004 की मासिक न्यूनतम कटौती मूल वेतन (या परिवीक्षा फिक्स वेतन) के अनुसार निर्धारित है: ₹23,100 तक ₹1,450; ₹23,101–₹28,500 तक ₹1,625; ₹28,501–₹38,500 तक ₹2,100; ₹38,501–₹51,500 तक ₹2,850; ₹51,501–₹62,000 तक ₹3,575; ₹62,001–₹72,000 तक ₹4,150; ₹72,001–₹80,000 तक ₹5,100; ₹80,001–₹1,16,000 तक ₹6,350; तथा ₹1,16,000 से अधिक पर ₹7,550 प्रति माह।',
            '2 वर्ष की परिवीक्षा अवधि में प्रथम वेतन बिल से ही GPF-2004 कटौती अनिवार्य होती है (जैसे ₹23,700 फिक्स वेतन पर तृतीय श्रेणी शिक्षक की ₹1,625/माह तथा ₹31,100 फिक्स वेतन पर व्याख्याता की ₹2,100/माह)। जो कार्मिक अधिक बचत चाहते हैं वे IFMS 3.0 ESS से स्वैच्छिक रूप से कटौती बढ़वा सकते हैं (ध्यान रहे कि एक वित्तीय वर्ष में ₹5 लाख से अधिक GPF जमा पर अतिरिक्त ब्याज आयकर नियम के अंतर्गत करयोग्य होता है)।',
          ],
        },
      },
      {
        id: 'state-insurance-si-slabs-march',
        heading: {
          en: '2. State Insurance (SI) Slabs, Confirmation Rule & March First/Further Declaration',
          hi: '2. राज्य बीमा (SI) स्लैब, स्थायीकरण नियम एवं मार्च माह का प्रथम/अधिक घोषणा-पत्र',
        },
        paragraphs: {
          en: [
            'State Insurance (SI) is an exceptionally valuable sovereign life-cover and maturity-bonus policy exclusively for permanent Rajasthan state employees. Crucially, NO State Insurance deduction takes place during the 2-year probation period. Instead, SI begins strictly from the March salary (paid in April) immediately following confirmation into regular Pay Matrix scale—provided the employee submits their online SI First Declaration via SSO → SIPF (New) Portal and obtains DDO verification.',
            'The mandatory SI monthly premium slabs are: ₹800 (Basic up to ₹22,000), ₹1,200 (₹22,001–₹28,500), ₹2,200 (₹28,501–₹46,500), ₹3,000 (₹46,501–₹72,000), and ₹5,000 (above ₹72,000). Employees may opt voluntarily for up to two slabs higher (maximum ₹7,000/month) by filing an online SI Further Contract strictly in the month of March—never mid-year—and provided the employee is below 55 years of age and medically fit.',
          ],
          hi: [
            'राज्य बीमा (SI) राजस्थान के स्थायी राज्य कर्मचारियों के लिए उच्च बोनस व जीवन सुरक्षा प्रदान करने वाली उत्कृष्ट सरकारी बीमा योजना है। महत्वपूर्ण नियम यह है कि 2 वर्ष के परिवीक्षा काल में राज्य बीमा (SI) की कोई कटौती नहीं होती। स्थायीकरण होकर नियमित पे-मैट्रिक्स में आने के पश्चात् आगामी मार्च माह के वेतन (अप्रैल में देय) से SI कटौती प्रारंभ होती है, जिसके लिए SSO → SIPF (New) पोर्टल पर ऑनलाइन SI प्रथम घोषणा-पत्र (First Declaration) भरकर डीडीओ से सत्यापित करवाना अनिवार्य है।',
            'राज्य बीमा के अनिवार्य मासिक स्लैब हैं: ₹22,000 तक ₹800; ₹22,001–₹28,500 तक ₹1,200; ₹28,501–₹46,500 तक ₹2,200; ₹46,501–₹72,000 तक ₹3,000; तथा ₹72,000 से अधिक पर ₹5,000 प्रति माह। 55 वर्ष से कम आयु के स्वस्थ कार्मिक केवल मार्च माह में ही ऑनलाइन "अधिक घोषणा-पत्र (Further Contract)" भरकर स्वैच्छिक रूप से आगामी एक या दो उच्च स्लैब (अधिकतम ₹7,000/माह) का चयन कर सकते हैं।',
          ],
        },
        bullets: {
          en: [
            'SI Deduction Stop Rule: SI deductions cease in the financial year of retirement (specifically from March of the retirement financial year as per SIPF maturity norms) so the policy matures smoothly on 1st April.',
            'GPA (Group Personal Accident) Insurance: Deducted once annually from April salary (paid in May)—default ₹700 for ₹10 lakh cover, with optional higher slabs (₹1,400 for ₹20 lakh / ₹2,100 for ₹30 lakh) selected via SSO → SIPF GPA Proposal before April 30.',
            'SI Loan Facility: Confirmed employees with active SI policies can apply online on SIPF New for an SI Loan against surrender value with rapid ECS disbursement.',
          ],
          hi: [
            'SI कटौती समाप्ति नियम: सेवानिवृत्ति के वित्तीय वर्ष में SIPF परिपक्वता नियमों के अनुसार अंतिम मार्च माह से SI कटौती बंद हो जाती है ताकि 1 अप्रैल को पॉलिसी परिपक्वता भुगतान सुगमता से मिल सके।',
            'सामूहिक दुर्घटना बीमा (GPA): वर्ष में एक बार अप्रैल माह के वेतन (मई में देय) से काटा जाता है—न्यूनतम ₹700 (₹10 लाख कवर), तथा अप्रैल माह में ऑनलाइन GPA प्रस्ताव भरकर ₹1,400 (₹20 लाख) या ₹2,100 (₹30 लाख) का उच्च विकल्प चुना जा सकता है।',
            'SI ऋण सुविधा: सक्रिय राज्य बीमा पॉलिसी पर कार्मिक SIPF पोर्टल से ऑनलाइन SI लोन प्राप्त कर सकते हैं।',
          ],
        },
      },
      {
        id: 'gpf-2004-withdrawal-and-ledger',
        heading: {
          en: '3. GPF-2004 Advance / Partial Withdrawal & SIPF Ledger Audit Tips',
          hi: '3. GPF-2004 ऋण / आंशिक आहरण एवं SIPF लेजर मिलान के नियम',
        },
        paragraphs: {
          en: [
            'Under Rajasthan GPF Rules, employees can apply online via SSO → SIPF (New) for non-refundable partial withdrawals (for house construction/purchase, children’s higher education or marriage, or medical emergencies) after completing the notified service length, subject to the permissible percentage of their verified GPF ledger balance. Because every monthly deduction and DA arrear deposit must reflect cleanly in the SIPF Passbook before a withdrawal or retirement claim is sanctioned, teachers should download their GPF-2004 & SI Ledger once every April and report any missing TV Number months via the SIPF "Update Ledger / Missing Credit" desk.',
          ],
          hi: [
            'राजस्थान GPF नियमों के अंतर्गत निर्धारित सेवा अवधि पूर्ण होने पर कार्मिक गृह निर्माण/क्रय, बच्चों की उच्च शिक्षा, विवाह अथवा गंभीर चिकित्सा व्यय हेतु SSO → SIPF (New) पोर्टल से ऑनलाइन आंशिक आहरण (Withdrawal) का आवेदन कर सकते हैं। चूँकि किसी भी आहरण या सेवानिवृत्ति दावे के समय SIPF पासबुक में सभी माहों की कटौतियाँ व DA एरियर जमा होना आवश्यक है, अतः प्रत्येक शिक्षक को हर वर्ष अप्रैल में अपना GPF-2004 व SI लेजर डाउनलोड कर छूटे हुए माह (Missing Credits) को TV नंबर सहित समय रहते अपडेट करवा लेना चाहिए।',
          ],
        },
        tip: {
          en: 'Never alter an employee’s State Insurance (SI) deduction mid-year (between April and February) on IFMS 3.0—SI premium changes are valid strictly in the March salary bill accompanied by an SIPF Further Contract.',
          hi: 'IFMS 3.0 पर वर्ष के मध्य (अप्रैल से फरवरी के बीच) कभी भी राज्य बीमा (SI) कटौती न बदलें—SI स्लैब परिवर्तन केवल मार्च माह के वेतन बिल में SIPF Further Contract के साथ ही वैध है।',
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'Unified 2026 Rajasthan GPF-2004, State Insurance (SI) & Probation Deduction Quick Matrix',
        hi: 'एकीकृत 2026 राजस्थान GPF-2004, राज्य बीमा (SI) एवं परिवीक्षा कटौती संदर्भ तालिका',
      },
      headers: {
        en: ['Basic Pay / Fixed Pay Bracket', 'Min. GPF / GPF-2004 (Monthly)', 'Min. State Insurance SI (Regular Only)', 'Probation Applicability'],
        hi: ['मूल वेतन / फिक्स वेतन सीमा', 'न्यूनतम GPF / GPF-2004 (मासिक)', 'न्यूनतम राज्य बीमा SI (केवल स्थायी)', 'परिवीक्षा काल में लागू स्थिति'],
      },
      rows: {
        en: [
          ['Up to ₹22,000', '₹1,450', '₹800', 'GPF Yes | SI No | RGHS Yes'],
          ['₹22,001 to ₹23,100', '₹1,450', '₹1,200', 'GPF Yes | SI No | RGHS Yes'],
          ['₹23,101 to ₹28,500', '₹1,625', '₹1,200', 'GPF ₹1,625 (3rd/2nd Gr Prob.) | SI No'],
          ['₹28,501 to ₹38,500', '₹2,100', '₹2,200', 'GPF ₹2,100 (Lect. Prob.) | SI after confirm'],
          ['₹38,501 to ₹46,500', '₹2,850', '₹2,200', 'Regular Confirmed Cadres'],
          ['₹46,501 to ₹51,500', '₹2,850', '₹3,000', 'Regular Confirmed Cadres'],
          ['₹51,501 to ₹62,000', '₹3,575', '₹3,000', 'Regular Confirmed Cadres'],
          ['₹62,001 to ₹72,000', '₹4,150', '₹3,000', 'Regular Confirmed Cadres'],
          ['Above ₹72,000 (up to ₹80,000)', '₹5,100', '₹5,000', 'Principal / Sr. Gazetted Cadres'],
        ],
        hi: [
          ['₹22,000 तक', '₹1,450', '₹800', 'GPF हाँ | SI नहीं | RGHS हाँ'],
          ['₹22,001 से ₹23,100', '₹1,450', '₹1,200', 'GPF हाँ | SI नहीं | RGHS हाँ'],
          ['₹23,101 से ₹28,500', '₹1,625', '₹1,200', 'GPF ₹1,625 (3rd/2nd Gr परिवीक्षा) | SI नहीं'],
          ['₹28,501 से ₹38,500', '₹2,100', '₹2,200', 'GPF ₹2,100 (व्याख्याता परिवीक्षा) | SI स्थायी बाद'],
          ['₹38,501 से ₹46,500', '₹2,850', '₹2,200', 'नियमित स्थायी संवर्ग'],
          ['₹46,501 से ₹51,500', '₹2,850', '₹3,000', 'नियमित स्थायी संवर्ग'],
          ['₹51,501 से ₹62,000', '₹3,575', '₹3,000', 'नियमित स्थायी संवर्ग'],
          ['₹62,001 से ₹72,000', '₹4,150', '₹3,000', 'नियमित स्थायी संवर्ग'],
          ['₹72,001 से ₹80,000', '₹5,100', '₹5,000', 'प्रधानाचार्य / वरिष्ठ राजपत्रित'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Verify Current Basic Pay After 1st July Increment', hi: '1. 1 जुलाई वेतन वृद्धि उपरांत वर्तमान मूल वेतन जाँचें' },
        detail: {
          en: 'Match your latest IFMS 3.0 Basic Pay against the GPF-2004 and SI tables above to spot any mandatory slab jump.',
          hi: 'अपनी नवीनतम IFMS 3.0 स्लिप के मूल वेतन का ऊपर दी गई GPF-2004 व SI तालिका से मिलान करें।',
        },
      },
      {
        heading: { en: '2. Submit SI First / Further Declaration in March Only', hi: '2. केवल मार्च माह में SI प्रथम/अधिक घोषणा-पत्र भरें' },
        detail: {
          en: 'Open SSO → SIPF (New) → SI → First/Further Declaration, verify nominee & health declaration, and submit the signed copy to your DDO.',
          hi: 'SSO → SIPF (New) → SI → First/Further Declaration भरकर नॉमिनी सत्यापित करें व हस्ताक्षरित प्रति डीडीओ को दें।',
        },
      },
      {
        heading: { en: '3. Submit Annual GPA Proposal in April', hi: '3. अप्रैल माह में वार्षिक GPA प्रस्ताव सबमिट करें' },
        detail: {
          en: 'Log into SIPF (New) before April 30 to nominate beneficiaries and choose ₹700, ₹1,400, or ₹2,100 GPA coverage.',
          hi: '30 अप्रैल से पूर्व SIPF (New) पर नॉमिनी अपडेट कर ₹700, ₹1,400 या ₹2,100 GPA विकल्प चुनें।',
        },
      },
      {
        heading: { en: '4. Audit Annual GPF-2004 & SI Passbook Ledger', hi: '4. वार्षिक GPF-2004 व SI लेजर पासबुक का मिलान करें' },
        detail: {
          en: 'Download your annual SIPF ledger every April and verify all 12 monthly deductions plus DA Arrear credits.',
          hi: 'प्रत्येक अप्रैल में SIPF लेजर डाउनलोड कर सभी 12 माह की कटौतियाँ व DA एरियर जमा की पुष्टि करें।',
        },
      },
    ],
    checklist: {
      en: [
        'Probationers enrolled in GPF-2004 & RGHS (SI excluded until confirmation).',
        'Newly confirmed teachers submitted SI First Declaration in upcoming March.',
        'Annual GPA proposal submitted on SIPF (New) before April salary billing.',
        'Nominee details updated identically across GPF-2004, SI, and GPA.',
        'SIPF GPF-2004 ledger reconciled against IFMS 3.0 GA-55 annual statement.',
      ],
      hi: [
        'परिवीक्षाधीन कार्मिकों की GPF-2004 व RGHS कटौती चालू (स्थायीकरण तक SI नहीं)।',
        'नव-स्थायी शिक्षकों द्वारा आगामी मार्च में SI प्रथम घोषणा-पत्र प्रस्तुत।',
        'अप्रैल वेतन बिल से पूर्व SIPF (New) पर वार्षिक GPA प्रस्ताव सबमिट।',
        'GPF-2004, SI व GPA तीनों में नॉमिनी विवरण एक समान व अद्यतन।',
        'IFMS 3.0 GA-55 वार्षिक विवरण से SIPF GPF-2004 लेजर का मिलान पूर्ण।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'Is State Insurance (SI) deducted during the 2-year probation period in Rajasthan?',
          hi: 'क्या राजस्थान में 2 वर्ष के प्रोबेशन पीरियड में राज्य बीमा (SI) की कटौती होती है?',
        },
        answer: {
          en: 'No. State Insurance (SI) does NOT apply during the 2-year probation period. It starts only from the next March salary bill after regular confirmation, once the employee submits the SI First Declaration.',
          hi: 'नहीं। 2 वर्ष की परिवीक्षा अवधि में राज्य बीमा (SI) कटौती लागू नहीं होती। स्थायीकरण के पश्चात् आगामी मार्च माह के वेतन से प्रथम घोषणा-पत्र भरने पर SI प्रारंभ होता है।',
        },
      },
      {
        question: {
          en: 'What is the GPF-2004 deduction for a probationer 3rd Grade Teacher in Rajasthan?',
          hi: 'राजस्थान में परिवीक्षाधीन तृतीय श्रेणी शिक्षक की मासिक GPF-2004 कटौती कितनी होती है?',
        },
        answer: {
          en: 'A 3rd Grade Teacher receives ₹23,700 fixed remuneration during probation, which falls in the ₹23,101–₹28,500 slab, making the mandatory GPF-2004 deduction ₹1,625 per month.',
          hi: 'परिवीक्षाधीन तृतीय श्रेणी शिक्षक का फिक्स वेतन ₹23,700 होता है (₹23,101–₹28,500 स्लैब), इसलिए अनिवार्य मासिक GPF-2004 कटौती ₹1,625 होती है।',
        },
      },
      {
        question: {
          en: 'Can I increase my SI deduction in July after receiving annual increment?',
          hi: 'क्या मैं 1 जुलाई वार्षिक वेतन वृद्धि के बाद जुलाई में अपनी SI कटौती बढ़वा सकता हूँ?',
        },
        answer: {
          en: 'No. Under Rajasthan Government Servants Insurance Rules, SI slab upgrades (mandatory or voluntary up to 2 higher slabs) take effect strictly in the March salary bill (paid in April) every year.',
          hi: 'नहीं। राजस्थान राज्य बीमा नियमों के अनुसार SI स्लैब में वृद्धि (अनिवार्य या स्वैच्छिक) प्रत्येक वर्ष केवल मार्च माह के वेतन बिल (अप्रैल में देय) से ही प्रभावी होती है।',
        },
      },
      {
        question: {
          en: 'What is the standard GPA deduction amount in April salary in Rajasthan?',
          hi: 'राजस्थान में अप्रैल माह के वेतन से GPA की सामान्य कटौती कितनी होती है?',
        },
        answer: {
          en: 'The baseline annual GPA premium deducted from April salary is ₹700 (providing ₹10 lakh accidental cover). Employees can voluntarily opt for ₹1,400 (₹20 lakh) or ₹2,100 (₹30 lakh) on SIPF New Portal.',
          hi: 'अप्रैल वेतन से न्यूनतम वार्षिक GPA कटौती ₹700 (₹10 लाख दुर्घटना बीमा) होती है। कार्मिक SIPF न्यू पोर्टल पर प्रस्ताव भरकर ₹1,400 (₹20 लाख) या ₹2,100 (₹30 लाख) का विकल्प भी चुन सकते हैं।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: 'RGHS, GPF 2004, SI & GPA Deduction Slabs PDF', hi: 'RGHS, GPF 2004, SI व GPA कटौती स्लैब PDF' }, href: '/utility/pdf-rghs-gpf-si-gpa-deduction-slabs-compendium' },
      { label: { en: 'Probation Fixed Remuneration L-1 to L-24 Chart', hi: 'परिवीक्षा फिक्स वेतन L-1 से L-24 तालिका' }, href: '/utility/fixed-remuneration-probation-trainee-l1-l24' },
      { label: { en: 'OPS GPF Advance & Withdrawal Rules Guide', hi: 'OPS GPF ऋण व आहरण नियम गाइड' }, href: '/utility/ops-gpf-deduction-advance-withdrawal-rules' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://sipfportal.rajasthan.gov.in/',
    officialPortalName: { en: 'SIPF Rajasthan Official Portal', hi: 'SIPF राजस्थान आधिकारिक पोर्टल' },
    keywords: [
      'gpf 2004 slab rajasthan',
      'si deduction slab in rajasthan 2026 pdf',
      'probation gpf deduction rajasthan',
      'si deduction in probation period in rajasthan',
      'gpa deduction in salary rajasthan',
      'राजस्थान GPF 2004 व राज्य बीमा स्लैब',
    ],
  },

  {
    id: 'guide-ga55-income-tax-fy-2026-27',
    slug: 'ga-55-download-income-tax-fy-2026-27-old-vs-new-regime',
    subdomainId: 'office',
    category: 'ifms-ddo',
    readMinutes: 10,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'Income Tax Act (FY 2026-27 / AY 2027-28) & Rajasthan Treasury General Account Form GA-55',
      hi: 'आयकर अधिनियम (वित्तीय वर्ष 2026-27 / निर्धारण वर्ष 2027-28) एवं राजस्थान कोषागार प्रपत्र GA-55',
    },
    title: {
      en: 'GA-55 Annual Salary Statement & Income Tax Ganana Prapatra FY 2026-27: Old vs New Tax Regime Complete Guide for Rajasthan Teachers',
      hi: 'GA-55 वार्षिक वेतन विवरण एवं आयकर गणना प्रपत्र FY 2026-27: राजस्थान शिक्षकों हेतु पुरानी बनाम नई आयकर व्यवस्था संपूर्ण गाइड',
    },
    summary: {
      en: 'Understand what GA-55 stands for, how to download GA-55 from IFMS 3.0, how March-to-February salary accounting works for Rajasthan employees, and a clear numerical breakeven comparison of the New Tax Regime (with ₹75,000 Standard Deduction & Section 87A rebate) versus the Old Tax Regime (HRA, 80C GPF/SI, 80D RGHS, 24b Home Loan).',
      hi: 'GA-55 का पूर्ण अर्थ, IFMS 3.0 से डाउनलोड प्रक्रिया, राजस्थान कर्मचारियों के लिए मार्च-से-फरवरी वेतन वर्ष लेखांकन तथा नई आयकर व्यवस्था (₹75,000 मानक कटौती व धारा 87A छूट) बनाम पुरानी व्यवस्था (HRA, 80C GPF/SI, 80D RGHS, गृह ऋण ब्याज) की सटीक तुलना।',
    },
    introParagraphs: {
      en: [
        'Every January and February, staff rooms across Rajasthan fill with folders of monthly IFMS 3.0 salary slips, GPF/SI schedules, LIC receipts, home loan certificates, and the all-important GA-55 statement (General Account Form 55). Under Rajasthan Treasury rules, every DDO/PEEO is statutorily obligated under Section 192 of the Income Tax Act to verify each teacher’s annual taxable income, deduct exact remaining TDS from the January and February salary bills, and issue Form 16 before June.',
        'With the New Tax Regime now serving as the default regime—featuring an enhanced ₹75,000 Standard Deduction and expanded Section 87A rebate—hundreds of thousands of Rajasthan 3rd Grade, 2nd Grade, and 1st Grade teachers wonder whether continuing with the Old Tax Regime (claiming Section 80C GPF/SI, HRA rent exemption, Section 80D RGHS, and ₹2 lakh Home Loan interest) still saves money or costs them extra tax. This guide answers that exact question with crisp Rajasthan teacher numbers and a step-by-step GA-55 preparation checklist.',
      ],
      hi: [
        'प्रत्येक वर्ष जनवरी और फरवरी में राजस्थान के प्रत्येक विद्यालय में मासिक IFMS 3.0 वेतन पर्चियाँ, GPF/SI रसीदें, गृह ऋण प्रमाण-पत्र तथा अत्यंत महत्वपूर्ण प्रपत्र GA-55 (General Account Form 55) के मिलान का कार्य चलता है। आयकर अधिनियम की धारा 192 के तहत प्रत्येक डीडीओ/पीईईओ का यह वैधानिक दायित्व है कि वह प्रत्येक शिक्षक की वार्षिक करयोग्य आय की गणना कर जनवरी व फरवरी के वेतन बिलों से शेष आयकर (TDS) की सटीक कटौती करे और समय पर फॉर्म-16 जारी करे।',
        'नई आयकर व्यवस्था (New Tax Regime) के डिफ़ॉल्ट बनने—जिसमें ₹75,000 मानक कटौती (Standard Deduction) व विस्तारित धारा 87A रिबेट शामिल है—के बाद राजस्थान के अधिकांश तृतीय, द्वितीय व प्रथम श्रेणी शिक्षकों के सामने यह बड़ा प्रश्न रहता है कि उनके लिए पुरानी कर व्यवस्था (HRA, 80C GPF/SI, 80D RGHS, गृह ऋण ब्याज छूट) अधिक लाभदायक है या नई व्यवस्था। इस गाइड में सटीक ब्रेक-ईवन गणित व GA-55 बनाने की पूरी प्रक्रिया समझाई गई है।',
      ],
    },
    sections: [
      {
        id: 'what-is-ga-55-march-feb',
        heading: {
          en: '1. GA-55 Full Form & Rajasthan’s March-to-February Salary Accounting Cycle',
          hi: '1. GA-55 का पूरा नाम एवं राजस्थान का मार्च-से-फरवरी वेतन वर्ष लेखांकन नियम',
        },
        paragraphs: {
          en: [
            'GA-55 stands for General Account Form 55—the official Rajasthan State Treasury annual salary, allowance, and deduction register printed per employee for a financial year. A critical detail that trips up newly appointed teachers is the accounting period: because Rajasthan Government salary for March is disbursed in April, Financial Year 2026-27 (Assessment Year 2027-28) includes 12 regular monthly salaries from March 2026 (paid in April 2026) through February 2027 (paid in March 2027)—NOT April 2026 to March 2027.',
            'In addition to those 12 regular monthly bills, your GA-55 must include EVERY supplementary bill paid during April 1, 2026 to March 31, 2027: DA Arrears (even if deposited into GPF-2004), 15-day PL Surrender encashment, Diwali Ad-hoc Bonus, MACP/Probation Fixation arrears, and Surrender DA Difference bills. Missing a single arrear voucher in your Ganana Prapatra causes an AIS / Form 26AS mismatch notice from the Income Tax Department.',
          ],
          hi: [
            'GA-55 का पूरा नाम General Account Form 55 है—यह राजस्थान कोषागार का आधिकारिक वार्षिक वेतन, भत्ता एवं कटौती विवरण-पत्रक है। नव-नियुक्त शिक्षकों के लिए सबसे महत्वपूर्ण बिंदु वेतन-वर्ष की अवधि है: चूँकि राजस्थान में मार्च माह का वेतन अप्रैल में मिलता है, इसलिए वित्तीय वर्ष 2026-27 (निर्धारण वर्ष 2027-28) में मार्च 2026 (अप्रैल 2026 में आहरित) से लेकर फरवरी 2027 (मार्च 2027 में आहरित) तक के 12 नियमित माह शामिल होते हैं।',
            'इन 12 नियमित माहों के साथ-साथ 1 अप्रैल 2026 से 31 मार्च 2027 के मध्य पारित होने वाले सभी पूरक बिल—जैसे DA एरियर (चाहे GPF-2004 में जमा हुआ हो), 15-दिवसीय PL सरेंडर, दीपावली तदर्थ बोनस, MACP/परिवीक्षा एरियर व सरेंडर अंतर बिल—भी GA-55 में जोड़ना अनिवार्य है। किसी भी एरियर को छोड़ने पर आयकर विभाग के AIS / Form 26AS में अंतर (Mismatch) आ सकता है।',
          ],
        },
      },
      {
        id: 'old-vs-new-tax-regime-breakeven',
        heading: {
          en: '2. Old vs New Tax Regime for Rajasthan Teachers (FY 2026-27 Breakeven Rule)',
          hi: '2. राजस्थान शिक्षकों हेतु पुरानी बनाम नई आयकर व्यवस्था (FY 2026-27 निर्णय सूत्र)',
        },
        paragraphs: {
          en: [
            'Under the New Tax Regime (Section 115BAC), salaried Rajasthan teachers automatically receive a ₹75,000 Standard Deduction with zero investment proof paperwork, simplified lower slab rates, and zero tax liability under Section 87A rebate for net taxable salary up to the notified rebate ceiling (after ₹75,000 Standard Deduction, teachers with Gross Salary up to ₹12.75 lakh under the latest Finance Act slab structure enjoy zero regular tax!).',
            'When does the Old Tax Regime still beat the New Regime? Only when a senior teacher (Lecturer, Vice Principal, or Principal earning well above the rebate threshold) can legitimately document very high deductions exceeding ₹4.25–₹4.50 lakh—typically combining ₹50,000 Standard Deduction + ₹1,50,000 Section 80C (GPF-2004 + SI + Tuition Fee + LIC) + ₹2,00,000 Section 24(b) Home Loan Interest + Section 80D (RGHS + Medical Insurance) + genuine rent receipts for Section 10(13A) HRA exemption. Never submit fabricated rent receipts—AIS and PAN cross-verification flag fake HRA claims immediately.',
          ],
          hi: [
            'नई आयकर व्यवस्था (धारा 115BAC) में वेतनभोगी राजस्थान शिक्षकों को बिना किसी निवेश प्रमाण-पत्र के स्वतः ₹75,000 की मानक कटौती (Standard Deduction), कम कर दरें और धारा 87A रिबेट का बड़ा लाभ मिलता है (नवीनतम वित्त अधिनियम स्लैब के अंतर्गत ₹75,000 मानक कटौती सहित ₹12.75 लाख तक की सकल वेतन आय पर सामान्य आयकर शून्य हो जाता है)।',
            'पुरानी आयकर व्यवस्था (Old Regime) केवल तभी लाभदायक सिद्ध होती है जब किसी वरिष्ठ शिक्षक, व्याख्याता या प्रधानाचार्य की आय रिबेट सीमा से काफी अधिक हो और उनके पास ₹4.25 से ₹4.50 लाख से अधिक की वैध कटौतियाँ—जैसे ₹50,000 मानक कटौती + ₹1.50 लाख धारा 80C (GPF-2004, SI, बच्चों की ट्यूशन फीस) + ₹2.00 लाख धारा 24(b) गृह ऋण ब्याज + 80D (RGHS) + वैध मकान किराया रसीद (HRA)—उपलब्ध हों। कभी भी फर्जी किराया रसीद प्रस्तुत न करें।',
          ],
        },
        bullets: {
          en: [
            'Section 80C Eligible Rajasthan Deductions (Old Regime Only): GPF / GPF-2004 (including DA arrear credited to GPF), State Insurance (SI), LIC/PLI, Children’s Tuition Fee (up to 2 children), PPF, ELSS, and Home Loan Principal—capped at ₹1,50,000 combined.',
            'Section 80D Eligible Rajasthan Deductions (Old Regime Only): Annual RGHS salary deductions qualify under Section 80D (within ₹25,000 / ₹50,000 senior citizen parent limit).',
            'Relief Under Section 89(1): If multi-year arrears (e.g., delayed MACP or fixation arrears) push you into a higher slab, file Form 10E on the Income Tax e-Filing portal to claim Section 89(1) relief.',
          ],
          hi: [
            'धारा 80C (केवल पुरानी व्यवस्था): GPF / GPF-2004 (GPF में जमा DA एरियर सहित), राज्य बीमा (SI), LIC/PLI, 2 बच्चों की ट्यूशन फीस, PPF व होम लोन मूलधन—संयुक्त अधिकतम सीमा ₹1,50,000।',
            'धारा 80D (केवल पुरानी व्यवस्था): वेतन से काटी गई वार्षिक RGHS राशि धारा 80D (₹25,000 / वरिष्ठ अभिभावक ₹50,000 सीमा) के अंतर्गत छूट योग्य है।',
            'धारा 89(1) राहत: यदि पिछले वर्षों के बड़े MACP/स्थिरीकरण एरियर के कारण कर स्लैब बढ़ता है, तो ई-फाइलिंग पोर्टल पर फॉर्म 10E भरकर धारा 89(1) राहत प्राप्त करें।',
          ],
        },
      },
      {
        id: 'ddo-tds-quarterly-24q',
        heading: {
          en: '3. DDO Compliance: Monthly TDS Distribution, Form 24Q & Form 16 Part A/B',
          hi: '3. DDO अनुपालन: मासिक TDS विभाजन, फॉर्म 24Q एवं फॉर्म-16 भाग A/B',
        },
        paragraphs: {
          en: [
            'School DDOs/PEEOs should collect a signed Tax Regime Option Declaration from every staff member in April itself rather than waiting until February. Spreading estimated tax evenly across 11–12 monthly salary bills prevents a sudden ₹40,000–₹80,000 salary shock in February. Furthermore, DDOs must ensure quarterly Form 24Q e-TDS returns are filed cleanly against their school TAN Number and verify BIN (Book Identification Number) transfer entries from Treasury so teachers can seamlessly download TRACES-verified Form 16 Part A and Part B before filing ITR.',
          ],
          hi: [
            'विद्यालय डीडीओ/पीईईओ को फरवरी की प्रतीक्षा करने के बजाय अप्रैल माह में ही प्रत्येक कार्मिक से आयकर विकल्प घोषणा-पत्र (Old vs New Regime Option) प्राप्त कर लेना चाहिए और अनुमानित वार्षिक कर को 11–12 माहों में समान रूप से बाँटकर काटना चाहिए। इससे फरवरी वेतन में अचानक बड़ी कटौती से बचा जा सकता है। साथ ही डीडीओ को विद्यालय के TAN नंबर से त्रैमासिक फॉर्म 24Q रिटर्न व ट्रेजरी BIN मिलान समय पर पूर्ण करना चाहिए ताकि शिक्षकों को TRACES सत्यापित फॉर्म-16 मिल सके।',
          ],
        },
        tip: {
          en: 'Always cross-check your ShalaSahayak GA-55 total against your Income Tax Portal AIS/TIS before filing ITR in July—especially for bank savings interest and FD interest.',
          hi: 'जुलाई में ITR भरने से पूर्व अपने शाला सहायक GA-55 योग का आयकर पोर्टल के AIS/TIS (विशेषकर बैंक बचत व FD ब्याज) से अवश्य मिलान करें।',
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'Old Tax Regime vs New Tax Regime Key Differences for Rajasthan Teachers (FY 2026-27)',
        hi: 'राजस्थान शिक्षकों हेतु पुरानी बनाम नई आयकर व्यवस्था मुख्य तुलना (FY 2026-27)',
      },
      headers: {
        en: ['Tax Feature / Deduction', 'New Tax Regime (Default u/s 115BAC)', 'Old Tax Regime (Opt-In Declaration)'],
        hi: ['आयकर बिंदु / कटौती', 'नई व्यवस्था (डिफ़ॉल्ट धारा 115BAC)', 'पुरानी व्यवस्था (विकल्प चुनने पर)'],
      },
      rows: {
        en: [
          ['Standard Deduction (Salaried)', '₹75,000 automatic', '₹50,000 automatic'],
          ['GPF-2004, SI, LIC, Tuition (Sec 80C)', 'Not Allowed', 'Allowed up to ₹1,50,000'],
          ['RGHS Contribution (Sec 80D)', 'Not Allowed', 'Allowed (₹25k / ₹50k limit)'],
          ['HRA Rent Exemption (Sec 10(13A))', 'Not Allowed', 'Allowed with valid rent receipts & landlord PAN'],
          ['Self-Occupied Home Loan Interest (24b)', 'Not Allowed', 'Allowed up to ₹2,00,000'],
          ['Documentation Burden at School', 'Zero investment proofs required', 'Full receipts & proofs verified by DDO'],
          ['Best Suited For', 'Most 3rd/2nd Grade & Lecturers without huge Home Loan', 'Senior Lecturers / Principals with ₹4.5L+ valid deductions'],
        ],
        hi: [
          ['मानक कटौती (Standard Deduction)', '₹75,000 स्वतः देय', '₹50,000 स्वतः देय'],
          ['GPF-2004, SI, LIC, ट्यूशन फीस (80C)', 'मान्य नहीं', '₹1,50,000 तक मान्य'],
          ['RGHS मासिक कटौती (धारा 80D)', 'मान्य नहीं', '₹25,000 / ₹50,000 सीमा तक मान्य'],
          ['मकान किराया छूट (HRA 10(13A))', 'मान्य नहीं', 'वैध किराया रसीद व मकान मालिक PAN पर मान्य'],
          ['गृह ऋण ब्याज छूट (धारा 24b)', 'मान्य नहीं', '₹2,00,000 तक मान्य'],
          ['विद्यालय में दस्तावेज़ सत्यापन', 'किसी निवेश प्रमाण-पत्र की आवश्यकता नहीं', 'सभी रसीदों व प्रमाणों का DDO सत्यापन अनिवार्य'],
          ['किसके लिए सर्वाधिक उपयुक्त', 'अधिकांश तृतीय/द्वितीय श्रेणी शिक्षक व व्याख्याता', '₹4.5 लाख+ वैध कटौती वाले वरिष्ठ व्याख्याता/प्रधानाचार्य'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Download Annual GA-55 PDF from IFMS 3.0 ESS', hi: '1. IFMS 3.0 ESS से वार्षिक GA-55 PDF डाउनलोड करें' },
        detail: {
          en: 'Log into SSO → IFMS 3.0 → ESS → Employee Reports → GA-55 for March 2026 to February 2027 and include all arrear/surrender bills.',
          hi: 'SSO → IFMS 3.0 → ESS → Employee Reports → GA-55 (मार्च 2026 से फरवरी 2027) सभी एरियर/सरेंडर बिलों सहित डाउनलोड करें।',
        },
      },
      {
        heading: { en: '2. Enter Data into ShalaSahayak GA-55 Tax Calculator', hi: '2. शाला सहायक GA-55 आयकर कैलकुलेटर में विवरण भरें' },
        detail: {
          en: 'Input Gross Salary, DA/PL arrears, GPF-2004, SI, RGHS, Home Loan interest, and TDS already deducted to view instant Old vs New comparison.',
          hi: 'सकल वेतन, एरियर, GPF-2004, SI, RGHS, गृह ऋण ब्याज व पूर्व TDS दर्ज कर पुरानी व नई व्यवस्था की तुरंत तुलना देखें।',
        },
      },
      {
        heading: { en: '3. Submit Signed Ganana Prapatra & Regime Choice to DDO', hi: '3. हस्ताक्षरित गणना प्रपत्र व विकल्प डीडीओ को जमा करें' },
        detail: {
          en: 'Print the ready A4 Income Tax Ganana Prapatra PDF (along with 80C/24b proofs if choosing Old Regime) and hand it to your PEEO/DDO.',
          hi: 'A4 आयकर गणना प्रपत्र PDF प्रिंट कर (पुरानी व्यवस्था होने पर प्रमाणों सहित) अपने पीईईओ/डीडीओ को प्रस्तुत करें।',
        },
      },
      {
        heading: { en: '4. Reconcile February TDS, Form 16 & File ITR Before July 31', hi: '4. फरवरी TDS, फॉर्म-16 मिलान कर 31 जुलाई से पूर्व ITR भरें' },
        detail: {
          en: 'Verify final TDS on your February salary slip, collect TRACES Form 16 in June, and match with AIS/26AS before filing ITR-1.',
          hi: 'फरवरी सैलरी स्लिप में अंतिम TDS जाँचें, जून में फॉर्म-16 प्राप्त करें और AIS/26AS मिलान कर ITR-1 फाइल करें।',
        },
      },
    ],
    checklist: {
      en: [
        'All 12 monthly salaries (March to February) reconciled in GA-55.',
        'DA Arrear (including GPF-2004 credit), PL Surrender & Bonus added to Gross Salary.',
        'Both Old and New Tax Regimes compared mathematically before locking option.',
        'Valid proofs attached if opting for Old Regime (80C, 80D, 24b, HRA).',
        'Remaining TDS scheduled cleanly in January–February IFMS 3.0 bills.',
      ],
      hi: [
        'मार्च से फरवरी तक के सभी 12 माह का वेतन GA-55 में मिलान पूर्ण।',
        'DA एरियर (GPF-2004 जमा सहित), PL सरेंडर व बोनस सकल आय में शामिल।',
        'विकल्प चुनने से पूर्व पुरानी व नई दोनों आयकर व्यवस्थाओं की तुलना पूर्ण।',
        'पुरानी व्यवस्था चुनने पर वैध 80C, 80D, 24b व HRA प्रमाण संलग्न।',
        'जनवरी–फरवरी के IFMS 3.0 बिलों में शेष TDS का सटीक समायोजन।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'What is the full form of GA-55 in Rajasthan Government offices?',
          hi: 'राजस्थान सरकारी कार्यालयों में GA-55 का पूरा नाम क्या है?',
        },
        answer: {
          en: 'GA-55 stands for General Account Form 55—the official annual employee salary, allowance, and deduction ledger issued through IFMS 3.0 / PayManager for Income Tax calculation.',
          hi: 'GA-55 का पूरा नाम General Account Form 55 है, जो आयकर गणना हेतु IFMS 3.0 / पे-मैनेजर से प्राप्त राज्य कर्मचारी का वार्षिक वेतन व कटौती विवरण-पत्रक होता है।',
        },
      },
      {
        question: {
          en: 'Can a teacher switch between Old and New Tax Regime every financial year?',
          hi: 'क्या कोई सरकारी शिक्षक हर वित्तीय वर्ष में पुरानी और नई आयकर व्यवस्था बदल सकता है?',
        },
        answer: {
          en: 'Yes. Salaried employees with no business/professional income are legally allowed to choose whichever tax regime (Old or New) yields lower tax every single financial year at the time of filing their ITR.',
          hi: 'हाँ। वेतनभोगी कर्मचारी (जिनकी कोई व्यावसायिक आय न हो) प्रत्येक वित्तीय वर्ष में अपनी सुविधा व कम कर देयता के अनुसार पुरानी या नई आयकर व्यवस्था का चयन कर सकते हैं।',
        },
      },
      {
        question: {
          en: 'Is 15-day PL Surrender encashment taxable in Rajasthan?',
          hi: 'क्या राजस्थान में 15-दिवस PL सरेंडर की राशि आयकर योग्य (Taxable) है?',
        },
        answer: {
          en: 'Yes. Leave encashment received while in active service (such as annual 15-day PL Surrender) is fully taxable as salary income under both Old and New Tax Regimes. Only retirement PL encashment (up to 300 days) enjoys Section 10(10AA) exemption for government employees.',
          hi: 'हाँ। सेवाकाल के दौरान लिया जाने वाला 15-दिवसीय PL सरेंडर पूर्णतः करयोग्य वेतन आय है। केवल सेवानिवृत्ति के समय मिलने वाला 300 दिवस तक का PL नकदीकरण सरकारी कर्मचारियों हेतु धारा 10(10AA) के तहत करमुक्त होता है।',
        },
      },
      {
        question: {
          en: 'Is RGHS monthly deduction eligible for Income Tax exemption?',
          hi: 'क्या RGHS की मासिक वेतन कटौती पर आयकर छूट मिलती है?',
        },
        answer: {
          en: 'Under the Old Tax Regime, annual RGHS contributions deducted from salary qualify for deduction under Section 80D (within overall ₹25,000/₹50,000 limits). Under the New Tax Regime, Section 80D is not available.',
          hi: 'पुरानी आयकर व्यवस्था (Old Regime) में वेतन से काटी गई वार्षिक RGHS राशि धारा 80D की सीमा में छूट योग्य है। नई आयकर व्यवस्था में धारा 80D छूट लागू नहीं होती।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: 'GA-55 Income Tax Calculation Form FY 2026-27', hi: 'GA-55 आयकर गणना प्रपत्र FY 2026-27 मेकर' }, href: '/utility/ga-55-income-tax-calculation-form' },
      { label: { en: 'Old vs New Tax Regime Teacher Comparison', hi: 'पुरानी बनाम नई आयकर व्यवस्था तुलना' }, href: '/comparison/old-tax-regime-vs-new-tax-regime-rajasthan-teachers' },
      { label: { en: 'GA-55 Annual Salary Audit Tool', hi: 'GA-55 वार्षिक वेतन ऑडिट टूल' }, href: '/utility/salary-audit-ga-55' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://www.incometax.gov.in/',
    officialPortalName: { en: 'Income Tax e-Filing Portal', hi: 'आयकर ई-फाइलिंग पोर्टल' },
    keywords: [
      'ga 55 download',
      'ga 55 format pdf',
      'ga 55 full form',
      'आयकर गणना प्रपत्र 2026 27 pdf',
      'old vs new tax regime rajasthan teacher',
      'GA-55 आयकर गणना राजस्थान',
    ],
  },

  {
    id: 'guide-macp-9-18-27-pay-fixation-rules',
    slug: 'macp-9-18-27-pay-fixation-option-form-rajasthan-rules',
    subdomainId: 'teacher',
    category: 'salary-da',
    readMinutes: 9,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'Rajasthan Finance Department Notification No. F.15(1)FD/Rules/2017 dated 06.10.2023 (MACP Rules)',
      hi: 'राजस्थान वित्त विभाग अधिसूचना क्रमांक F.15(1)FD/Rules/2017 दिनांक 06.10.2023 (MACP नियम)',
    },
    title: {
      en: 'MACP 9-18-27 Years Financial Upgradation Rules Rajasthan (06.10.2023): Option Form, Notional Increment & Pay Fixation Guide',
      hi: 'राजस्थान MACP (9-18-27 वर्ष) चयनित वेतनमान नियम (06.10.2023): ऑप्शन फॉर्म, नोशनल इंक्रीमेंट एवं वेतन निर्धारण संपूर्ण गाइड',
    },
    summary: {
      en: 'Master the Rajasthan Finance Department Modified Assured Career Progression (MACP) scheme effective 01.04.2023: how 9, 18, and 27 years of regular service are counted, promotional post pay-level jump vs immediate next level, Rule 14 notional increment pay fitting, Form of Option & Undertaking, and the complete DDO proposal file checklist.',
      hi: 'राजस्थान वित्त विभाग की संशोधित सुनिश्चित कैरियर प्रगति (MACP — 01.04.2023 से प्रभावी) योजना की संपूर्ण जानकारी: 9, 18 व 27 वर्ष नियमित सेवा गणना, पदोन्नति पद पे-लेवल बनाम निकटतम उच्च लेवल, नोशनल इंक्रीमेंट वेतन निर्धारण, MACP ऑप्शन फॉर्म व अंडरटेकिंग तथा डीडीओ प्रस्ताव फाइल चेकलिस्ट।',
    },
    introParagraphs: {
      en: [
        'On 06 October 2023 (effective retrospectively from 01 April 2023), the Rajasthan Finance Department replaced the legacy Assured Career Progression (ACP) structure with the significantly improved Modified Assured Career Progression (MACP) scheme under RCS (Revised Pay) Rules, 2017. For Rajasthan Government teachers—3rd Grade (L-10), 2nd Grade (L-11), Lab Assistants, PTI, and Ministerial Staff (LDC/UDC)—MACP resolves a decades-old career stagnation grievance by granting financial upgradation to the actual pay level of the next promotional post (subject to service eligibility and Rule 14/15 conditions) upon completing 9, 18, and 27 years of satisfactory regular service.',
        'Yet, every month hundreds of MACP proposals forwarded from schools to CBEO/DEO/Joint Director offices are returned due to incorrect service-length counting, missing Children Declaration (post-01.06.2002 two-child norm), wrong Option Date selection (date of entitlement vs next 1st July increment), or omitted Undertaking forms. This authoritative guide demystifies the exact pay-fitting math and gives every teacher and PEEO clerk an objection-proof MACP filing blueprint.',
      ],
      hi: [
        'राजस्थान वित्त विभाग द्वारा 06 अक्टूबर 2023 को जारी अधिसूचना (दिनांक 01 अप्रैल 2023 से प्रभावी) के माध्यम से पुरानी एसीपी (ACP) व्यवस्था के स्थान पर अधिक लाभकारी संशोधित सुनिश्चित कैरियर प्रगति (MACP) योजना लागू की गई है। राजस्थान के राजकीय शिक्षकों (तृतीय श्रेणी L-10, द्वितीय श्रेणी L-11, प्रयोगशाला सहायक, पीटीआई) एवं मंत्रालयिक कर्मचारियों (कनिष्ठ/वरिष्ठ सहायक) के लिए MACP अत्यंत महत्वपूर्ण है, क्योंकि इसके अंतर्गत 9, 18 एवं 27 वर्ष की संतोषजनक नियमित सेवा पूर्ण करने पर कार्मिक को आगामी पदोन्नति पद का उच्च पे-लेवल प्राप्त होता है।',
        'इसके बावजूद प्रत्येक माह विद्यालयों से CBEO/DEO/संयुक्त निदेशक कार्यालय को भेजे जाने वाले अनेक MACP प्रस्ताव सेवा अवधि गणना त्रुटि, संतान संबंधी घोषणा-पत्र (01.06.2002 पश्चात् दो संतान नियम) के अभाव, गलत विकल्प तिथि (देय तिथि बनाम आगामी 1 जुलाई वेतन वृद्धि) या अंडरटेकिंग संलग्न न होने के कारण वापस लौट आते हैं। इस मार्गदर्शिका में सटीक वेतन निर्धारण गणित व त्रुटिरहित MACP प्रस्ताव तैयार करने की संपूर्ण विधि दी गई है।',
      ],
    },
    sections: [
      {
        id: 'eligibility-service-counting',
        heading: {
          en: '1. Counting 9, 18 & 27 Years Service: Probation Inclusion & Two-Child Rule',
          hi: '1. 9, 18 व 27 वर्ष सेवा गणना नियम: परिवीक्षा अवधि एवं संतान संबंधी नियम',
        },
        paragraphs: {
          en: [
            'Under Rajasthan MACP rules, the 9, 18, and 27-year service clock begins strictly from the date of regular appointment in the existing cadre—including the 2-year probation trainee period (provided probation was completed satisfactorily and confirmed without penal extension). However, any period of Extra Ordinary Leave (EOL / Leave Without Pay) not counting for increment, unauthorized absence, or dies-non pushes the MACP entitlement date forward by the exact number of non-qualifying days.',
            'Crucially, MACP requires an unblemished service record over the preceding 7 years (no pending departmental inquiry under CCA Rules 16/17 or major penalty) and strict compliance with the Rajasthan Services (Two-Child Norm) Notification dated 20.06.2001 (effective 01.06.2002): having a third child on or after 01.06.2002 defers MACP eligibility by the notified penalty period (unless exempted by state notification such as specially-abled child or remarriage clauses).',
          ],
          hi: [
            'राजस्थान MACP नियमों के अंतर्गत 9, 18 एवं 27 वर्ष की सेवा अवधि की गणना वर्तमान संवर्ग में नियमित नियुक्ति (कार्यग्रहण) की तिथि से की जाती है—इसमें संतोषजनक रूप से पूर्ण की गई 2 वर्ष की परिवीक्षा अवधि भी सम्मिलित रहती है। तथापि, यदि किसी कार्मिक ने असाधारण/अवैतनिक अवकाश (EOL/LWP जो वेतन वृद्धि हेतु अयोग्य हो) लिया है, तो उतने ही दिवसों से MACP देय तिथि आगे खिसक जाती है।',
            'MACP स्वीकृति हेतु विगत 7 वर्षों की संतोषजनक सेवा (कोई CCA 16/17 विभागीय जाँच या दंड लंबित न होना) तथा कार्मिक विभाग की अधिसूचना दिनांक 20.06.2001 (01.06.2002 से प्रभावी दो संतान नियम) का अनुपालन अनिवार्य है। 01.06.2002 के पश्चात् दो से अधिक संतान होने पर नियमानुसार MACP देय तिथि स्थगित होती है (अपवाद श्रेणियों को छोड़कर)।',
          ],
        },
      },
      {
        id: 'pay-fitting-notional-increment',
        heading: {
          en: '2. Exact MACP Pay Fixation Method (One Notional Increment + Next Higher Level Cell)',
          hi: '2. MACP वेतन निर्धारण की सटीक विधि (एक नोशनल इंक्रीमेंट + उच्च लेवल सेल)',
        },
        paragraphs: {
          en: [
            'Pay fixation on MACP follows the classic two-step RCS (RP) Rules 2017 promotional fitting method. Step A: Starting from the employee’s existing Basic Pay cell in the current Pay Level, move DOWN by ONE cell in the SAME level (this is the 1 Notional Increment, roughly +3%). Step B: Look for that exact rupee amount in the newly granted Higher Pay Level; if the exact figure exists, fix pay at that cell—otherwise, fix pay at the NEXT HIGHER cell in the new Pay Level.',
            'Take a concrete Rajasthan 3rd Grade Teacher example: suppose on completing 9 years of service, the teacher is in Level L-10 Cell 8 (Basic Pay ₹41,600) and receives 1st MACP into Level L-11 (2nd Grade promotional level). Step A adds one notional increment in L-10 → Cell 9 = ₹42,800. Step B locates ₹42,800 in Level L-11: Cell 5 is ₹42,500 (lower) and Cell 6 is ₹43,800 (next higher). Therefore, the teacher’s revised Basic Pay is fixed at L-11 Cell 6 = ₹43,800!',
          ],
          hi: [
            'MACP मिलने पर वेतन निर्धारण आरसीएस (पुनरीक्षित वेतन) नियम 2017 की दो-चरणीय पदोन्नति स्थिरीकरण विधि से होता है। चरण-1: कार्मिक के वर्तमान पे-लेवल में मौजूदा मूल वेतन सेल से एक सेल नीचे आएँ (यही एक नोशनल इंक्रीमेंट लगभग +3% है)। चरण-2: प्राप्त राशि को नए स्वीकृत उच्च पे-लेवल में खोजें; यदि ठीक वही राशि मिले तो उस सेल पर, अन्यथा उससे ठीक अगली बड़ी राशि (Next Higher Cell) पर वेतन निर्धारित किया जाता है।',
            'उदाहरण देखें: यदि कोई तृतीय श्रेणी शिक्षक 9 वर्ष पूर्ण होने पर L-10 सेल 8 (मूल वेतन ₹41,600) पर है और उसे प्रथम MACP में L-11 स्वीकृत होता है। चरण-1 में L-10 का अगला सेल 9 = ₹42,800 होगा। चरण-2 में L-11 में ₹42,800 से ठीक बड़ी राशि सेल 6 = ₹43,800 है (सेल 5 ₹42,500 कम है)। अतः नया मूल वेतन L-11 सेल 6 = ₹43,800 निर्धारित होगा।',
          ],
        },
        bullets: {
          en: [
            'Option-1 (Fixation from Entitlement Date): Pay is fixed immediately on the 9/18/27-year completion date; next regular increment falls on the upcoming 1st July (provided at least 6 months gap exists, or per FD Rule 13/14 clarification).',
            'Option-2 (Fixation from Next 1st July Increment Date): If your entitlement date falls between January and June, compare both options! Often opting from 1st July lets you draw your regular July increment first and THEN take the MACP notional jump—giving a permanently higher cell for the rest of your career!',
            'Mandatory Undertaking: Every employee opting for MACP under the 06.10.2023 notification must attach the signed Form of Option & Recovery Undertaking so any subsequent audit adjustment is covered.',
          ],
          hi: [
            'विकल्प-1 (देय तिथि से स्थिरीकरण): 9/18/27 वर्ष पूर्ण होने की तिथि से ही तुरंत उच्च लेवल में वेतन निर्धारण।',
            'विकल्प-2 (आगामी 1 जुलाई वेतन वृद्धि तिथि से): यदि आपकी MACP देय तिथि जनवरी से जून के बीच आती है, तो दोनों विकल्पों की तुलना अवश्य करें! कई बार 1 जुलाई को पहले वार्षिक वेतन वृद्धि लेकर उसी दिन MACP स्थिरीकरण लेने से संपूर्ण शेष सेवाकाल के लिए एक ऊँचा सेल मिल जाता है।',
            'अनिवार्य अंडरटेकिंग: 06.10.2023 अधिसूचना के तहत प्रत्येक कार्मिक को हस्ताक्षरित MACP ऑप्शन फॉर्म व वसूली अंडरटेकिंग संलग्न करना अनिवार्य है।',
          ],
        },
        tip: {
          en: 'Before signing your MACP Option Form, test BOTH "Date of Entitlement" and "Next 1st July Increment Date" in ShalaSahayak’s MACP Pay Matrix Calculator—once exercised, the option is generally final!',
          hi: 'MACP ऑप्शन फॉर्म पर हस्ताक्षर करने से पूर्व शाला सहायक MACP कैलकुलेटर में "देय तिथि" और "आगामी 1 जुलाई" दोनों विकल्पों की तुलना अवश्य करें—एक बार दिया गया विकल्प सामान्यतः अंतिम होता है।',
        },
      },
      {
        id: 'macp-proposal-file-checklist',
        heading: {
          en: '3. Complete MACP Proposal File Assembly for CBEO / DEO / Joint Director',
          hi: '3. CBEO / DEO / संयुक्त निदेशक हेतु संपूर्ण MACP प्रस्ताव पत्रावली दस्तावेज़',
        },
        paragraphs: {
          en: [
            'To obtain sanction in a single submission without clerical back-and-forth, the school DDO/PEEO must forward the MACP proposal file cleanly indexed with: (1) Covering letter & prescribed MACP Application Proforma, (2) Attested First Appointment Order & Joining Report, (3) Probation Confirmation & Regular Pay Fixation Order, (4) Last 7 Years Satisfactory Service & No-Departmental-Inquiry Certificate signed by Principal/PEEO, (5) Children Declaration Form (20.06.2001 format), (6) Signed MACP Form of Option & Undertaking (06.10.2023), and (7) Updated Original Service Book with verified leave account showing zero unregularized EOL.',
          ],
          hi: [
            'बिना आपत्ति के एक ही बार में MACP स्वीकृति प्राप्त करने के लिए विद्यालय डीडीओ/पीईईओ द्वारा प्रस्ताव पत्रावली में ये दस्तावेज़ क्रमानुसार लगाने चाहिए: (1) अग्रेषण पत्र एवं निर्धारित MACP आवेदन प्रपत्र, (2) प्रथम नियुक्ति आदेश व कार्यग्रहण रिपोर्ट की प्रमाणित प्रति, (3) परिवीक्षा स्थायीकरण व वेतन स्थिरीकरण आदेश, (4) प्रधानाचार्य द्वारा हस्ताक्षरित विगत 7 वर्ष संतोषजनक सेवा व अदेय/अजाँच प्रमाण-पत्र, (5) संतान संबंधी घोषणा-पत्र (20.06.2001 प्रारूप), (6) हस्ताक्षरित MACP ऑप्शन फॉर्म व अंडरटेकिंग (06.10.2023), तथा (7) अद्यतन मूल सेवा पुस्तिका (अवकाश लेखा सत्यापित)।',
          ],
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'Rajasthan Teacher MACP 9-18-27 Promotional Level Progression (Indicative RCS RP Rules 2017)',
        hi: 'राजस्थान शिक्षक MACP (9-18-27 वर्ष) पदोन्नति पे-लेवल प्रगति तालिका (संकेतात्मक)',
      },
      headers: {
        en: ['Initial Entry Post', 'Initial Pay Level', '1st MACP (9 Yrs)', '2nd MACP (18 Yrs)', '3rd MACP (27 Yrs)'],
        hi: ['प्रारंभिक नियुक्ति पद', 'प्रारंभिक पे-लेवल', 'प्रथम MACP (9 वर्ष)', 'द्वितीय MACP (18 वर्ष)', 'तृतीय MACP (27 वर्ष)'],
      },
      rows: {
        en: [
          ['3rd Grade Teacher (L1 / L2)', 'L-10 (GP 3600)', 'L-11 (GP 4200)', 'L-12 (GP 4800)', 'L-14 (GP 5400)'],
          ['2nd Grade Senior Teacher', 'L-11 (GP 4200)', 'L-12 (GP 4800)', 'L-14 (GP 5400)', 'L-16 (GP 6600)'],
          ['School Lecturer (1st Grade)', 'L-12 (GP 4800)', 'L-14 (GP 5400)', 'L-16 (GP 6600)', 'L-17 / Next Applicable'],
          ['Junior Assistant (LDC)', 'L-5 (GP 2400)', 'L-8 (GP 2800)', 'L-10 (GP 3600)', 'L-11 (GP 4200)'],
        ],
        hi: [
          ['तृतीय श्रेणी शिक्षक (L1 / L2)', 'L-10 (GP 3600)', 'L-11 (GP 4200)', 'L-12 (GP 4800)', 'L-14 (GP 5400)'],
          ['द्वितीय श्रेणी वरिष्ठ अध्यापक', 'L-11 (GP 4200)', 'L-12 (GP 4800)', 'L-14 (GP 5400)', 'L-16 (GP 6600)'],
          ['स्कूल व्याख्याता (प्रथम श्रेणी)', 'L-12 (GP 4800)', 'L-14 (GP 5400)', 'L-16 (GP 6600)', 'L-17 / नियमानुसार उच्च'],
          ['कनिष्ठ सहायक (LDC)', 'L-5 (GP 2400)', 'L-8 (GP 2800)', 'L-10 (GP 3600)', 'L-11 (GP 4200)'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Verify 9/18/27-Year Regular Service & Leave Account', hi: '1. 9/18/27 वर्ष नियमित सेवा व अवकाश लेखा सत्यापित करें' },
        detail: {
          en: 'Check exact first joining date and ensure no unregularized EOL/LWP delays the completion date.',
          hi: 'प्रथम कार्यग्रहण तिथि जाँचें और सुनिश्चित करें कि कोई अयोग्य EOL/LWP देय तिथि को प्रभावित नहीं करता।',
        },
      },
      {
        heading: { en: '2. Compare Entitlement Date vs 1st July Option Date', hi: '2. देय तिथि बनाम 1 जुलाई विकल्प तिथि की तुलना करें' },
        detail: {
          en: 'Run both scenarios in ShalaSahayak MACP Calculator to confirm which option delivers higher permanent Basic Pay.',
          hi: 'शाला सहायक MACP कैलकुलेटर में दोनों विकल्पों की गणना कर अधिक लाभदायक सेल का चयन करें।',
        },
      },
      {
        heading: { en: '3. Print MACP Option Form, Undertaking & Children Declaration', hi: '3. MACP ऑप्शन फॉर्म, अंडरटेकिंग व संतान घोषणा-पत्र प्रिंट करें' },
        detail: {
          en: 'Generate official bilingual PDFs using ShalaSahayak MACP Option Form Maker and Children Declaration Tool.',
          hi: 'शाला सहायक के MACP ऑप्शन फॉर्म मेकर व संतान घोषणा-पत्र टूल से आधिकारिक PDF तैयार करें।',
        },
      },
      {
        heading: { en: '4. Obtain Sanction Order & Process Fixation + Arrear on IFMS 3.0', hi: '4. स्वीकृति आदेश उपरांत वेतन निर्धारण व IFMS 3.0 एरियर बिल बनाएँ' },
        detail: {
          en: 'After competent authority sanction, issue the ACP/MACP Pay Fixation Order, update Service Book & IFMS 3.0 Master, and draw Due–Drawn Arrears.',
          hi: 'सक्षम अधिकारी की स्वीकृति उपरांत वेतन निर्धारण आदेश जारी कर सेवा पुस्तिका व IFMS 3.0 अपडेट करें तथा देय-आहरित एरियर बनाएँ।',
        },
      },
    ],
    checklist: {
      en: [
        'First appointment, joining & probation confirmation orders attached.',
        '7-Year Satisfactory Service & No-Inquiry Certificate signed by Principal/PEEO.',
        'Children Declaration Form (20.06.2001 notification) signed & verified.',
        'MACP Form of Option & Undertaking (06.10.2023) duly filled.',
        'Original Service Book updated through latest 1st July increment.',
      ],
      hi: [
        'प्रथम नियुक्ति, कार्यग्रहण एवं परिवीक्षा स्थायीकरण आदेश संलग्न।',
        'प्रधानाचार्य/पीईईओ द्वारा हस्ताक्षरित 7-वर्ष संतोषजनक सेवा व अजाँच प्रमाण-पत्र।',
        'संतान संबंधी घोषणा-पत्र (20.06.2001 प्रारूप) हस्ताक्षरित व सत्यापित।',
        'MACP ऑप्शन फॉर्म एवं अंडरटेकिंग (06.10.2023) विधिवत भरा हुआ।',
        'मूल सेवा पुस्तिका अंतिम 1 जुलाई वेतन वृद्धि तक पूर्ण व प्रमाणित।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'Is the 2-year probation period counted in 9-18-27 years for MACP in Rajasthan?',
          hi: 'क्या राजस्थान में MACP के 9-18-27 वर्षों में 2 वर्ष का प्रोबेशन पीरियड गिना जाता है?',
        },
        answer: {
          en: 'Yes. For employees regularly appointed against substantive posts who satisfactorily complete probation and are confirmed, the 9, 18, and 27-year service period counts from the initial date of regular joining (including the 2-year probation period).',
          hi: 'हाँ। नियमित पद पर नियुक्त होकर संतोषजनक परिवीक्षा पूर्ण कर स्थायी होने वाले कार्मिकों के लिए 9, 18 व 27 वर्ष की गणना प्रारंभिक नियमित कार्यग्रहण तिथि (2 वर्ष की परिवीक्षा अवधि सहित) से की जाती है।',
        },
      },
      {
        question: {
          en: 'What is the main difference between old ACP and Rajasthan MACP (06.10.2023)?',
          hi: 'पुरानी ACP और राजस्थान की नई MACP (06.10.2023) में मुख्य अंतर क्या है?',
        },
        answer: {
          en: 'Under legacy ACP, many state cadres only received the immediate next Pay Matrix level rather than the actual promotional post pay level. Under Rajasthan MACP (effective 01.04.2023), eligible employees receive the pay level of the promotional post hierarchy subject to qualification and FD notification rules.',
          hi: 'पुरानी ACP में अनेक संवर्गों को केवल निकटतम अगला पे-लेवल मिलता था, जबकि 01.04.2023 से प्रभावी राजस्थान MACP में पात्र कार्मिकों को पदोन्नति पद सोपान (Promotional Post) का उच्च पे-लेवल मिलता है।',
        },
      },
      {
        question: {
          en: 'Which option date is better in MACP: Entitlement Date or Next 1st July?',
          hi: 'MACP में कौन सी विकल्प तिथि बेहतर है: देय तिथि या आगामी 1 जुलाई?',
        },
        answer: {
          en: 'If your entitlement date falls between January and June, opting for fixation from 1st July often gives you your annual increment first followed by the MACP notional increment on the same day—resulting in a higher permanent cell. Always compare both dates using a Pay Matrix calculator before signing.',
          hi: 'यदि आपकी देय तिथि जनवरी से जून के मध्य है, तो प्रायः 1 जुलाई का विकल्प चुनने पर पहले वार्षिक वृद्धि और फिर MACP नोशनल वृद्धि मिलने से स्थायी रूप से उच्च सेल प्राप्त होता है। हस्ताक्षर से पूर्व कैलकुलेटर में दोनों की तुलना अवश्य करें।',
        },
      },
      {
        question: {
          en: 'What happens if an employee received a regular promotion before completing 9 years?',
          hi: 'यदि किसी शिक्षक को 9 वर्ष पूर्ण होने से पहले ही नियमित पदोन्नति मिल गई हो तो क्या होगा?',
        },
        answer: {
          en: 'A regular promotion counts as the 1st financial upgradation against the 9-year milestone. Subsequent upgradations (18 and 27 years) are evaluated based on total promotions already availed and qualifying service rules.',
          hi: 'नियमित पदोन्नति 9-वर्षीय प्रथम वित्तीय उन्नयन के विरुद्ध समायोजित मानी जाती है। आगामी 18 व 27 वर्ष के लाभ पूर्व में प्राप्त पदोन्नतियों व पात्रता नियमों के अनुसार निर्धारित होते हैं।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: 'MACP / ACP 9-18-27 Pay Matrix Calculator', hi: 'MACP / ACP 9-18-27 वेतन निर्धारण कैलकुलेटर' }, href: '/utility/macp-acp-9-18-27-pay-matrix-calculator' },
      { label: { en: 'MACP Option Form & Undertaking Maker PDF', hi: 'MACP ऑप्शन फॉर्म व अंडरटेकिंग मेकर PDF' }, href: '/macp-option-undertaking-form' },
      { label: { en: 'ACP / MACP Pay Fixation Office Order Maker', hi: 'ACP / MACP वेतन निर्धारण कार्यालय आदेश मेकर' }, href: '/acp-macp-pay-fixation-order-maker' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://finance.rajasthan.gov.in/',
    officialPortalName: { en: 'Finance Department Rajasthan', hi: 'वित्त विभाग राजस्थान' },
    keywords: [
      'macp rules rajasthan in hindi pdf',
      'macp option form rajasthan pdf download',
      '9 18 27 selection grade form rajasthan',
      'acp calculator rajasthan',
      'pay fixation order format pdf',
      'राजस्थान MACP 9 18 27 नियम',
    ],
  },

  {
    id: 'guide-hra-pl-surrender-increment',
    slug: 'hra-rates-pl-surrender-15-days-annual-increment-rajasthan',
    subdomainId: 'peeo',
    category: 'salary-da',
    readMinutes: 9,
    updatedISO: '2026-12-10',
    statutoryRef: {
      en: 'Rajasthan FD HRA Rules (DA > 50% Step-up), RSR Rule 91A (PL Surrender) & RCS RP Rules 2017 Rule 13 (1st July Increment)',
      hi: 'राजस्थान वित्त विभाग HRA नियम (DA > 50%), आरएसआर नियम 91A (PL समर्पण) एवं आरसीएस नियम 13 (1 जुलाई वेतन वृद्धि)',
    },
    title: {
      en: 'Rajasthan HRA Rates (Jaipur, Jodhpur, Bikaner, Udaipur 20% & 10%), 15-Day PL Surrender & 1st July Annual Increment Rules',
      hi: 'राजस्थान HRA दरें (जयपुर, जोधपुर, बीकानेर, उदयपुर 20% व 10%), 15-दिवस PL सरेंडर एवं 1 जुलाई वार्षिक वेतन वृद्धि नियम',
    },
    summary: {
      en: 'A practical PEEO & Teacher desk manual explaining three high-frequency Rajasthan allowances and office orders: city-wise Y (20%) vs Z (10%) HRA classification and sanction orders, 15-day annual PL Surrender calculation & block-year rules, and 1st July uniform Annual Increment (Varshik Vetan Vriddhi) eligibility including probationers.',
      hi: 'पीईईओ एवं शिक्षकों हेतु तीन प्रमुख भत्तों व कार्यालय आदेशों की व्यावहारिक गाइड: राजस्थान के शहरों की Y (20%) व Z (10%) श्रेणी HRA दरें व स्वीकृति आदेश, 15-दिवसीय वार्षिक उपार्जित अवकाश समर्पण (PL Surrender) गणना व ब्लॉक-वर्ष नियम, तथा 1 जुलाई सामयिक वार्षिक वेतन वृद्धि पात्रता।',
    },
    introParagraphs: {
      en: [
        'Three recurring financial queries arise in virtually every Rajasthan school office every financial year: First, what exact House Rent Allowance (HRA) percentage applies to postings in Jaipur, Jodhpur, Ajmer, Bikaner, Kota, Udaipur, and rural Gram Panchayats—and what documents are required before a DDO issues an HRA Sanction Order? Second, how is the annual 15-day Privilege Leave (PL) Surrender calculated once per financial year under RSR Rule 91A? Third, which staff members qualify for the uniform 1st July Annual Increment (Varshik Vetan Vriddhi) under Rule 13 of RCS (RP) Rules, 2017?',
        'Because all three workflows require formal DDO/PEEO Office Orders archived in Service Books and uploaded on IFMS 3.0 before treasury bills can clear, getting a single date, city classification, or 6-month service cutoff wrong leads to audit recoveries years later. This complete guide lays out the verified statutory rules, worked formulas, and order-drafting standards for each of these three pillars.',
      ],
      hi: [
        'राजस्थान के प्रत्येक विद्यालय कार्यालय में प्रति वर्ष तीन वित्तीय प्रश्न नियमित रूप से सामने आते हैं: प्रथम, जयपुर, जोधपुर, अजमेर, बीकानेर, कोटा, उदयपुर तथा ग्रामीण ग्राम पंचायतों में पदस्थापन पर सटीक मकान किराया भत्ता (HRA) दर कितनी है और HRA स्वीकृति आदेश के लिए किन प्रमाण-पत्रों की आवश्यकता होती है? द्वितीय, आरएसआर नियम 91A के अंतर्गत प्रति वित्तीय वर्ष 15 दिवस उपार्जित अवकाश समर्पण (PL Surrender) की गणना कैसे होती है? तथा तृतीय, आरसीएस (पुनरीक्षित वेतन) नियम 2017 के नियम 13 के अंतर्गत 1 जुलाई वार्षिक वेतन वृद्धि की पात्रता क्या है?',
        'चूँकि इन तीनों प्रकरणों में औपचारिक पीईईओ/डीडीओ कार्यालय आदेश जारी कर सेवा पुस्तिका में प्रविष्टि तथा IFMS 3.0 पर अपलोड करना अनिवार्य होता है, अतः शहर वर्गीकरण या 6 माह की सेवा अवधि की छोटी सी चूक भी वर्षों बाद ऑडिट वसूली (Recovery) का कारण बन सकती है। यह गाइड तीनों विषयों के प्रामाणिक नियम, सूत्र और आदेश प्रारूप स्पष्ट करती है।',
      ],
    },
    sections: [
      {
        id: 'rajasthan-hra-city-rates',
        heading: {
          en: '1. Rajasthan HRA Rates (Y-Class 20% vs Z-Class 10%) & Sanction Conditions',
          hi: '1. राजस्थान HRA दरें (Y-श्रेणी 20% बनाम Z-श्रेणी 10%) एवं स्वीकृति शर्तें',
        },
        paragraphs: {
          en: [
            'Under RCS (RP) Rules 2017 House Rent Allowance orders, HRA rates step up automatically when Dearness Allowance crosses 25% and 50%. Because Rajasthan DA is well above 50% (60%–63%), the active HRA percentages are 20% of Basic Pay for Y-Class cities and 10% of Basic Pay for Z-Class cities, towns, and rural areas. In Rajasthan, the five notified Y-Class cities (20% HRA) are Jaipur, Jodhpur, Ajmer, Bikaner, and Kota (within notified municipal limits). All other districts, towns, and rural postings—including Udaipur, Alwar, Bhilwara, Sikar, Sri Ganganagar, Bharatpur, and Pali—fall under Z-Class (10% HRA) unless specifically reclassified by a fresh Finance Department order.',
            'To draw HRA cleanly, an employee must NOT be occupying Government residential accommodation allotted in their own name or in the name of their spouse at the same headquarters. Furthermore, HRA depends strictly on the employee’s Place of Duty (Headquarters of the School), NOT where the teacher commutes from. A teacher posted in a rural Panchayat school outside Jaipur municipal limits draws 10% Z-Class HRA even if residing inside Jaipur city.',
          ],
          hi: [
            'आरसीएस (पुनरीक्षित वेतन) नियम 2017 के मकान किराया भत्ता आदेशों के अनुसार DA 50% से अधिक होने पर HRA दरें स्वतः उच्च स्तर पर आ जाती हैं। चूँकि राजस्थान में वर्तमान DA 50% से अधिक (60%–63%) है, अतः Y-श्रेणी के शहरों में मूल वेतन का 20% तथा Z-श्रेणी के शहरों, कस्बों व ग्रामीण क्षेत्रों में मूल वेतन का 10% HRA देय है। राजस्थान में पाँच अधिसूचित Y-श्रेणी शहर (20% HRA) हैं: जयपुर, जोधपुर, अजमेर, बीकानेर एवं कोटा (अधिसूचित नगरीय सीमा के भीतर)। उदयपुर, अलवर, भीलवाड़ा, सीकर, श्रीगंगानगर, भरतपुर सहित अन्य सभी शहर व ग्रामीण क्षेत्र Z-श्रेणी (10% HRA) में आते हैं।',
            'HRA प्राप्त करने की अनिवार्य शर्त यह है कि कार्मिक या उसके जीवनसाथी को उसी मुख्यालय पर राजकीय आवास आवंटित न हो। साथ ही HRA सदैव विद्यालय के पदस्थापन स्थान (Place of Posting) के अनुसार मिलता है, निवास स्थान के अनुसार नहीं—अर्थात् जयपुर शहर में रहकर ग्रामीण पंचायत विद्यालय में पढ़ाने वाले शिक्षक को 10% (Z-श्रेणी) HRA ही देय होगा।',
          ],
        },
      },
      {
        id: 'pl-surrender-15-days-rules',
        heading: {
          en: '2. 15-Day Annual PL Surrender Calculation & Financial Year Block Rules',
          hi: '2. 15-दिवसीय वार्षिक PL सरेंडर गणना सूत्र एवं वित्तीय वर्ष ब्लॉक नियम',
        },
        paragraphs: {
          en: [
            'Under Rajasthan Service Rules (RSR) Rule 91A, regular confirmed Rajasthan Government employees (including Vacation Department teaching staff who earn 15 days of Privilege Leave per calendar year as well as Non-Vacation Ministerial staff who earn 30 days/year) may surrender up to 15 days of accumulated Privilege Leave once in a financial year (April 1 to March 31) for cash encashment—provided at least 15 days of PL stand credited in their verified Service Book Leave Account on the date of application.',
            'The exact statutory encashment formula is: PL Surrender Amount = (Basic Pay + Dearness Allowance at current rate) × (15 ÷ 30)—effectively half of (Basic Pay + DA) for the month of sanction! Notice two crucial audit rules: first, HRA and other compensatory allowances are NEVER included in PL Surrender calculation; second, regardless of whether the sanction month has 28, 30, or 31 days, the denominator is ALWAYS fixed at 30 days under Rajasthan Finance Department rules.',
          ],
          hi: [
            'राजस्थान सेवा नियम (RSR) नियम 91A के अंतर्गत नियमित स्थायी राज्य कर्मचारी—अवकाशकालीन विभाग के शिक्षक (जिन्हें प्रति वर्ष 15 PL मिलते हैं) एवं गैर-अवकाशकालीन मंत्रालयिक कर्मी (जिन्हें प्रति वर्ष 30 PL मिलते हैं)—प्रत्येक वित्तीय वर्ष (1 अप्रैल से 31 मार्च) में एक बार अधिकतम 15 दिवस उपार्जित अवकाश समर्पण (PL Surrender) कर नकद भुगतान प्राप्त कर सकते हैं, बशर्ते आवेदन की तिथि को सेवा पुस्तिका अवकाश लेखे में न्यूनतम 15 PL शेष हों।',
            'सटीक वैधानिक गणना सूत्र है: PL सरेंडर राशि = (मूल वेतन + वर्तमान दर से महंगाई भत्ता DA) × (15 ÷ 30)। ध्यान रखने योग्य दो महत्वपूर्ण ऑडिट नियम हैं: प्रथम, PL सरेंडर में HRA या अन्य भत्ते कभी नहीं जोड़े जाते; तथा द्वितीय, स्वीकृति माह में 28, 30 या 31 दिन कितने भी हों, राजस्थान वित्त विभाग के नियमों के अनुसार हर स्थिति में भाजक (Denominator) सदैव 30 दिन ही रहता है।',
          ],
        },
        bullets: {
          en: [
            'Example (L-10 Basic ₹38,100 at 63% DA): Basic ₹38,100 + DA ₹24,003 = ₹62,103 × (15/30) = ₹31,052 gross PL Surrender payout.',
            'Probation Trainees: Probationers do NOT earn regular PL encashment rights during fixed-pay probation; PL Surrender starts only after confirmation and adequate PL balance accumulation.',
            'Retirement 300-Day PL Encashment (RSR Rule 244 / 91B): Upon superannuation at age 60, employees receive tax-free cash encashment for up to 300 days of unutilized PL at the formula (Last Basic + DA) × (Days ÷ 30).',
          ],
          hi: [
            'उदाहरण (L-10 मूल वेतन ₹38,100 व 63% DA पर): मूल ₹38,100 + DA ₹24,003 = ₹62,103 × (15/30) = ₹31,052 सकल PL सरेंडर भुगतान।',
            'परिवीक्षाधीन कार्मिक: फिक्स वेतन वाली परिवीक्षा अवधि में PL सरेंडर देय नहीं होता; स्थायीकरण व सेवा पुस्तिका में 15 PL जमा होने पर ही यह लाभ मिलता है।',
            'सेवानिवृत्ति 300-दिवस PL नकदीकरण (RSR 244): 60 वर्ष की आयु पर सेवानिवृत्ति के समय शेष अधिकतम 300 दिवस PL का पूर्णतः करमुक्त नकदीकरण (अंतिम मूल + DA) × (दिन ÷ 30) सूत्र से देय होता है।',
          ],
        },
      },
      {
        id: 'july-1-annual-increment-rules',
        heading: {
          en: '3. 1st July Uniform Annual Increment (Varshik Vetan Vriddhi) Rules',
          hi: '3. 1 जुलाई सामयिक वार्षिक वेतन वृद्धि (Varshik Vetan Vriddhi) नियम',
        },
        paragraphs: {
          en: [
            'Under Rule 13 of RCS (RP) Rules 2017, all regular Rajasthan Government employees receive one uniform annual increment on 1st July every year—moving exactly one cell vertically down in their existing Pay Matrix Level (roughly +3%). To qualify for the 1st July increment, an employee must have completed at least 6 months of qualifying regular duty in the Pay Matrix on or before 30th June (meaning probation confirmation or pay fixation must have occurred on or before 1st January of that calendar year).',
            'If a newly confirmed teacher completes probation on 15th January (less than 6 months before 1st July), their first regular annual increment will fall on 1st July of the NEXT calendar year rather than the immediate July. DDOs/PEEOs must issue the official Hindi Annual Increment Sanction Order (सामयिक वार्षिक वेतन वृद्धि आदेश) before July payroll locking, make Service Book entries, and cross-verify the auto-updated cells inside IFMS 3.0.',
          ],
          hi: [
            'आरसीएस (पुनरीक्षित वेतन) नियम 2017 के नियम 13 के अनुसार राजस्थान के सभी नियमित कर्मचारियों को प्रत्येक वर्ष 1 जुलाई को एक समान वार्षिक वेतन वृद्धि (अपने पे-मैट्रिक्स लेवल में ठीक एक सेल नीचे, लगभग +3%) देय होती है। 1 जुलाई की वेतन वृद्धि हेतु 30 जून तक नियमित पे-मैट्रिक्स में कम से कम 6 माह की अर्हक सेवा पूर्ण होना अनिवार्य है (अर्थात् परिवीक्षा स्थायीकरण या नियमित वेतन निर्धारण उस वर्ष की 1 जनवरी को या उससे पूर्व होना चाहिए)।',
            'यदि किसी नव-स्थायी शिक्षक की परिवीक्षा 15 जनवरी को पूर्ण होती है (1 जुलाई से 6 माह से कम), तो उसे प्रथम वार्षिक वेतन वृद्धि आगामी वर्ष की 1 जुलाई को देय होगी। पीईईओ/डीडीओ को जुलाई वेतन बिल लॉक होने से पूर्व हिंदी वार्षिक वेतन वृद्धि आदेश जारी कर सेवा पुस्तिका में प्रविष्टि तथा IFMS 3.0 पर सेल का मिलान करना चाहिए।',
          ],
        },
        tip: {
          en: 'Never skip checking Service Book EOL/LWP days before issuing the July 1st Increment Order—even 1 day of non-qualifying EOL can shift or defer the increment date under RSR rules.',
          hi: '1 जुलाई वेतन वृद्धि आदेश जारी करने से पहले सेवा पुस्तिका में EOL/अवैतनिक अवकाश की जाँच अवश्य करें—अयोग्य EOL दिवस वेतन वृद्धि तिथि को प्रभावित कर सकते हैं।',
        },
      },
    ],
    referenceTable: {
      caption: {
        en: 'Quick Reference: Rajasthan HRA Cities, PL Surrender Formula & 1st July Increment Cutoff',
        hi: 'त्वरित संदर्भ तालिका: राजस्थान HRA शहर, PL सरेंडर सूत्र एवं 1 जुलाई वेतन वृद्धि नियम',
      },
      headers: {
        en: ['Allowance / Order', 'Statutory Rule', 'Exact Rate / Formula', 'Key Eligibility Condition'],
        hi: ['भत्ता / कार्यालय आदेश', 'वैधानिक नियम', 'सटीक दर / गणना सूत्र', 'मुख्य पात्रता शर्त'],
      },
      rows: {
        en: [
          ['HRA — Y-Class Cities (Jaipur, Jodhpur, Ajmer, Bikaner, Kota)', 'RCS RP 2017 HRA Order', '20% of Basic Pay (since DA > 50%)', 'Posted inside municipal limit; no Govt quarter'],
          ['HRA — Z-Class Cities (Udaipur, Alwar, etc. & Rural)', 'RCS RP 2017 HRA Order', '10% of Basic Pay (since DA > 50%)', 'Based strictly on school duty location'],
          ['15-Day Annual PL Surrender', 'RSR Rule 91A', '(Basic Pay + DA) × (15 ÷ 30)', 'Confirmed staff; ≥15 PL balance; once per FY'],
          ['300-Day Retirement PL Encashment', 'RSR Rule 244 / 91B', '(Last Basic + DA) × (Days ÷ 30)', 'Superannuation/retirement; max 300 days; tax-free'],
          ['1st July Annual Increment', 'RCS RP 2017 Rule 13', 'Next vertical cell in same Level (~3%)', '≥6 months regular service on/before 30th June'],
        ],
        hi: [
          ['HRA — Y-श्रेणी शहर (जयपुर, जोधपुर, अजमेर, बीकानेर, कोटा)', 'आरसीएस 2017 HRA आदेश', 'मूल वेतन का 20% (DA > 50% होने पर)', 'नगरीय सीमा में पदस्थापन; सरकारी आवास न हो'],
          ['HRA — Z-श्रेणी (उदयपुर, अलवर आदि एवं ग्रामीण क्षेत्र)', 'आरसीएस 2017 HRA आदेश', 'मूल वेतन का 10% (DA > 50% होने पर)', 'केवल विद्यालय के पदस्थापन स्थान के आधार पर'],
          ['15-दिवस वार्षिक PL सरेंडर', 'आरएसआर नियम 91A', '(मूल वेतन + DA) × (15 ÷ 30)', 'स्थायी कार्मिक; न्यूनतम 15 PL शेष; वित्त वर्ष में एक बार'],
          ['300-दिवस सेवानिवृत्ति PL नकदीकरण', 'आरएसआर नियम 244 / 91B', '(अंतिम मूल + DA) × (दिन ÷ 30)', 'सेवानिवृत्ति पर अधिकतम 300 दिन; आयकर मुक्त'],
          ['1 जुलाई वार्षिक वेतन वृद्धि', 'आरसीएस 2017 नियम 13', 'उसी लेवल का अगला सेल (~3%)', '30 जून तक न्यूनतम 6 माह नियमित सेवा पूर्ण'],
        ],
      },
    },
    steps: [
      {
        heading: { en: '1. Verify School Posting Classification for HRA', hi: '1. HRA हेतु विद्यालय पदस्थापन क्षेत्र वर्गीकरण जाँचें' },
        detail: {
          en: 'Confirm whether your school falls within Y-Class (20%) or Z-Class (10%) municipal boundaries and collect non-allotment declaration.',
          hi: 'पुष्टि करें कि विद्यालय Y-श्रेणी (20%) या Z-श्रेणी (10%) सीमा में है तथा राजकीय आवास आवंटन न होने का घोषणा-पत्र लें।',
        },
      },
      {
        heading: { en: '2. Generate Formal Bilingual / Hindi Office Orders', hi: '2. आधिकारिक हिंदी कार्यालय आदेश तैयार करें' },
        detail: {
          en: 'Use ShalaSahayak HRA Sanction Order, PL Surrender Order, and Hindi Annual Increment Order Makers with dispatch numbers.',
          hi: 'शाला सहायक के HRA स्वीकृति, PL सरेंडर एवं हिंदी वार्षिक वेतन वृद्धि आदेश मेकर से पत्रांक सहित PDF तैयार करें।',
        },
      },
      {
        heading: { en: '3. Record Red-Ink / Verified Service Book Entries', hi: '3. सेवा पुस्तिका में सत्यापित प्रविष्टियाँ दर्ज करें' },
        detail: {
          en: 'Deduct 15 surrendered PL days from the Service Book Leave Account and record the new 1st July Basic Pay cell.',
          hi: 'सेवा पुस्तिका अवकाश लेखे से समर्पित 15 PL घटाएँ तथा नए 1 जुलाई मूल वेतन सेल की प्रमाणित प्रविष्टि करें।',
        },
      },
      {
        heading: { en: '4. Upload Signed Sanction PDFs on IFMS 3.0 & Verify Bill', hi: '4. हस्ताक्षरित आदेश IFMS 3.0 पर अपलोड कर बिल सत्यापित करें' },
        detail: {
          en: 'Attach the signed sanction PDF to the respective IFMS 3.0 salary/surrender bill and verify post-increment GPF/RGHS slabs.',
          hi: 'संबंधित IFMS 3.0 बिल के साथ हस्ताक्षरित स्वीकृति PDF अपलोड करें व वेतन वृद्धि उपरांत GPF/RGHS स्लैब जाँचें।',
        },
      },
    ],
    checklist: {
      en: [
        'HRA rate matched strictly with School Posting Place (20% Y-class / 10% Z-class).',
        'No-Government-Accommodation certificate filed before HRA sanction.',
        'Service Book PL balance ≥ 15 days verified before PL Surrender order.',
        '6-month regular qualifying service checked for every 1st July increment.',
        'Surrender DA Difference checked whenever DA rises retrospectively after surrender.',
      ],
      hi: [
        'HRA दर का विद्यालय पदस्थापन स्थान (20% Y / 10% Z) से सटीक मिलान।',
        'HRA स्वीकृति से पूर्व राजकीय आवास न होने का प्रमाण-पत्र संलग्न।',
        'PL सरेंडर आदेश से पूर्व सेवा पुस्तिका में न्यूनतम 15 PL शेष सत्यापित।',
        '1 जुलाई वेतन वृद्धि हेतु प्रत्येक कार्मिक की 6 माह नियमित सेवा जाँची गई।',
        'सरेंडर उपरांत भूतलक्षी DA वृद्धि होने पर सरेंडर DA अंतर बिल की जाँच।',
      ],
    },
    faqs: [
      {
        question: {
          en: 'What is the HRA rate in Udaipur vs Jaipur, Jodhpur, Bikaner, and Kota in Rajasthan?',
          hi: 'राजस्थान में उदयपुर बनाम जयपुर, जोधपुर, बीकानेर और कोटा की HRA दर कितनी है?',
        },
        answer: {
          en: 'Under Rajasthan 7th CPC orders (with DA above 50%), Jaipur, Jodhpur, Ajmer, Bikaner, and Kota are Y-Class cities drawing 20% HRA, whereas Udaipur and all other districts/rural areas draw 10% Z-Class HRA (unless reclassified by a new Finance Department notification).',
          hi: 'राजस्थान 7वें वेतन आयोग (DA > 50%) में जयपुर, जोधपुर, अजमेर, बीकानेर व कोटा Y-श्रेणी (20% HRA) में हैं, जबकि उदयपुर व अन्य सभी जिले/ग्रामीण क्षेत्र Z-श्रेणी (10% HRA) के अंतर्गत आते हैं।',
        },
      },
      {
        question: {
          en: 'Is PL Surrender calculated on 30 days or 31 days if sanctioned in July or October?',
          hi: 'यदि PL सरेंडर जुलाई या अक्टूबर में स्वीकृत हो तो गणना 30 दिन से होगी या 31 दिन से?',
        },
        answer: {
          en: 'Always 30 days! Under Rajasthan Finance Department rules, 15-day PL Surrender is uniformly calculated as (Basic Pay + DA) × (15 ÷ 30) regardless of whether the month has 28, 30, or 31 days.',
          hi: 'सदैव 30 दिन से! राजस्थान वित्त विभाग के नियम के अनुसार माह में 28, 30 या 31 दिन कितने भी हों, 15-दिवस PL सरेंडर की गणना सदैव (मूल वेतन + DA) × (15 ÷ 30) से ही होती है।',
        },
      },
      {
        question: {
          en: 'Who is eligible for the 1st July Annual Increment after completing probation?',
          hi: 'परिवीक्षा पूर्ण होने के बाद 1 जुलाई वार्षिक वेतन वृद्धि का पात्र कौन होता है?',
        },
        answer: {
          en: 'Employees who complete probation and enter the regular Pay Matrix on or before 1st January (completing at least 6 months of regular pay-matrix service by 30th June) receive their annual increment on 1st July of that same year.',
          hi: 'जिन कार्मिकों की परिवीक्षा 1 जनवरी को या उससे पूर्व पूर्ण होकर नियमित वेतन निर्धारण हो जाता है (30 जून तक 6 माह नियमित सेवा पूर्ण), उन्हें उसी वर्ष 1 जुलाई को वार्षिक वेतन वृद्धि मिलती है।',
        },
      },
      {
        question: {
          en: 'Can a school teacher claim 15-day PL Surrender twice in one financial year?',
          hi: 'क्या कोई शिक्षक एक वित्तीय वर्ष में दो बार 15-दिवस PL सरेंडर उठा सकता है?',
        },
        answer: {
          en: 'No. Under RSR Rule 91A, 15-day PL Surrender is strictly permitted only ONCE per financial year (1st April to 31st March block).',
          hi: 'नहीं। आरएसआर नियम 91A के अनुसार 15-दिवसीय PL सरेंडर एक वित्तीय वर्ष (1 अप्रैल से 31 मार्च ब्लॉक) में केवल एक बार ही अनुमत है।',
        },
      },
    ],
    pairedLinks: [
      { label: { en: 'HRA Sanction Order Maker (10% / 20% PDF)', hi: 'HRA स्वीकृति आदेश मेकर (10% / 20% PDF)' }, href: '/hra-sanction-order-maker' },
      { label: { en: '15-Day PL Surrender Order & Calculator', hi: '15-दिवस PL सरेंडर आदेश व कैलकुलेटर' }, href: '/pl-surrender-order-maker' },
      { label: { en: '1st July Hindi Annual Increment Order Maker', hi: '1 जुलाई हिंदी वार्षिक वेतन वृद्धि आदेश मेकर' }, href: '/hindi-annual-increment-order-maker' },
    ],
    relatedToolId: 'salary',
    officialPortalUrl: 'https://finance.rajasthan.gov.in/',
    officialPortalName: { en: 'Finance Department Rajasthan', hi: 'वित्त विभाग राजस्थान' },
    keywords: [
      'hra rates in rajasthan 7th pay commission',
      'jaipur jodhpur bikaner udaipur hra rate',
      'pl surrender calculation rajasthan',
      '15 pl surrender calculator',
      'varshik vetan vriddhi order rajasthan',
      'राजस्थान HRA दरें व PL सरेंडर नियम',
    ],
  },
];
