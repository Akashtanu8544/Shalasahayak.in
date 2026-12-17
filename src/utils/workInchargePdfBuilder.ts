import type { Language } from '../types/portal';
import { escapeHtml, formatDateDMY, printOfficialDocumentHtml } from './officialFormPrint';
import { BRAND_LOGO_PATH } from './siteConstants';
import {
  getCategoryLabel,
  getChargeSubTasks,
  type WorkAllocationRow,
} from './workInchargeData';

export interface StaffWorkloadPdfEntry {
  id: string;
  name: string;
  post: string;
  subject?: string;
  empId?: string;
  primary: WorkAllocationRow[];
  co: WorkAllocationRow[];
}

export interface WorkInchargePdfConfig {
  lang: Language;
  schoolName: string;
  peeoName: string;
  udiseCode: string;
  blockDistrict: string;
  session: string;
  orderNo: string;
  orderDate: string;
  allocations: WorkAllocationRow[];
  staffWorkload: StaffWorkloadPdfEntry[];
  action?: 'preview' | 'print';
}

const WORK_INCHARGE_PDF_CSS = `
  .wi-letterhead {
    display: flex;
    align-items: center;
    gap: 12px;
    border-bottom: 2px solid #064e3b;
    padding-bottom: 8px;
    margin-bottom: 8px;
  }
  .wi-logo {
    width: 44px;
    height: 44px;
    border-radius: 6px;
    border: 1px solid #cbd5e1;
    padding: 2px;
    object-fit: contain;
    background: #ffffff;
    flex-shrink: 0;
  }
  .wi-head-text {
    flex: 1;
    text-align: center;
  }
  .wi-dept {
    font-size: 9.5px;
    font-weight: 700;
    color: #475569;
    letter-spacing: 0.03em;
    text-transform: uppercase;
  }
  .wi-school {
    font-size: 14.5px;
    font-weight: 700;
    color: #064e3b;
    margin: 2px 0;
  }
  .wi-sub {
    font-size: 10px;
    color: #334155;
  }
  .wi-order-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #f8fafc;
    border: 1px solid #cbd5e1;
    border-radius: 4px;
    padding: 5px 9px;
    margin-bottom: 8px;
    font-size: 10px;
    font-weight: 600;
    color: #0f172a;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .wi-order-title {
    text-align: center;
    font-size: 12px;
    font-weight: 700;
    color: #064e3b;
    text-decoration: underline;
    margin: 4px 0 6px;
  }
  .wi-intro {
    font-size: 10px;
    color: #1e293b;
    margin: 0 0 8px;
    text-align: justify;
  }
  table.wi-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 9.5px;
    table-layout: fixed;
  }
  table.wi-table th,
  table.wi-table td {
    border: 1px solid #475569;
    padding: 4.5px 6px;
    vertical-align: top;
    text-align: left;
    word-wrap: break-word;
  }
  table.wi-table th {
    background: #064e3b;
    color: #ffffff;
    font-weight: 700;
    text-align: center;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  table.wi-table tr {
    page-break-inside: avoid;
    break-inside: avoid;
  }
  table.wi-table tbody tr:nth-child(even) {
    background: #f8fafc;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .wi-teacher-name {
    font-weight: 700;
    font-size: 10px;
    color: #0f172a;
  }
  .wi-teacher-post {
    font-size: 8.8px;
    color: #475569;
    margin-top: 1px;
  }
  .wi-co-badge {
    margin-top: 4px;
    padding-top: 3px;
    border-top: 1px dashed #cbd5e1;
    font-size: 8.6px;
    color: #334155;
  }
  .wi-unassigned {
    color: #94a3b8;
    font-style: italic;
  }
  .wi-charge-title {
    font-weight: 700;
    font-size: 10px;
    color: #064e3b;
  }
  .wi-charge-meta {
    font-size: 8.5px;
    color: #475569;
    margin-top: 1px;
  }
  ul.wi-subtasks {
    margin: 3px 0 0;
    padding-left: 14px;
    font-size: 8.8px;
    color: #1e293b;
    line-height: 1.32;
  }
  ul.wi-subtasks li {
    margin-bottom: 1.5px;
  }
  .wi-sign-cell {
    height: 36px;
    text-align: center;
  }

  /* Employee-Wise Multi-Card Layout (2-3 employees per A4 page) */
  .emp-page-mast {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1.5px solid #064e3b;
    padding-bottom: 4px;
    margin-bottom: 8px;
    font-size: 9.2px;
    color: #1e293b;
  }
  .emp-page-mast strong {
    color: #064e3b;
    font-size: 10.5px;
  }
  .emp-card {
    border: 1.25px solid #334155;
    border-radius: 5px;
    padding: 7px 9px;
    margin-bottom: 10px;
    background: #ffffff;
    page-break-inside: avoid;
    break-inside: avoid;
  }
  .emp-card-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    background: #ecfdf5;
    border-bottom: 1px solid #a7f3d0;
    padding: 5px 8px;
    margin: -7px -9px 6px;
    border-radius: 4px 4px 0 0;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .emp-name {
    font-size: 11.5px;
    font-weight: 700;
    color: #064e3b;
  }
  .emp-post {
    font-size: 9.2px;
    color: #334155;
    font-weight: 600;
  }
  .emp-count-pill {
    font-size: 8.8px;
    font-weight: 700;
    background: #064e3b;
    color: #ffffff;
    padding: 2px 7px;
    border-radius: 4px;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  table.emp-table {
    width: 100%;
    border-collapse: collapse;
    font-size: 8.9px;
    table-layout: fixed;
  }
  table.emp-table th,
  table.emp-table td {
    border: 1px solid #94a3b8;
    padding: 3.5px 5px;
    vertical-align: top;
    text-align: left;
    word-wrap: break-word;
  }
  table.emp-table th {
    background: #f1f5f9;
    color: #0f172a;
    font-weight: 700;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .emp-role-tag {
    display: inline-block;
    font-size: 7.8px;
    font-weight: 700;
    padding: 1px 4px;
    border-radius: 3px;
    margin-top: 2px;
  }
  .emp-role-pri {
    background: #d1fae5;
    color: #065f46;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .emp-role-co {
    background: #fef3c7;
    color: #92400e;
    -webkit-print-color-adjust: exact;
    print-color-adjust: exact;
  }
  .emp-card-foot {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    margin-top: 14px;
    padding-top: 4px;
    font-size: 8.8px;
    font-weight: 700;
    color: #334155;
  }
  .emp-sig-slot {
    min-width: 145px;
    text-align: center;
    border-top: 1px dashed #64748b;
    padding-top: 2px;
  }
`;

function getLogoSrc(): string {
  if (typeof window !== 'undefined') {
    return `${window.location.origin}${BRAND_LOGO_PATH}`;
  }
  return BRAND_LOGO_PATH;
}

/**
 * Generates School-Wise Work Incharge Order PDF
 * Columns strictly follow: # | Teacher Name | Charges Name & Sub-Tasks | Sign
 */
export function exportSchoolWiseWorkInchargePdf(cfg: WorkInchargePdfConfig): void {
  const isHi = cfg.lang === 'hi';
  const school =
    cfg.schoolName.trim() ||
    (isHi ? 'राजकीय उच्च माध्यमिक विद्यालय, राजस्थान' : 'GOVT. SENIOR SECONDARY SCHOOL, RAJASTHAN');

  const metaItems = [
    cfg.peeoName.trim() ? `${isHi ? 'पीईईओ' : 'PEEO'}: ${cfg.peeoName.trim()}` : '',
    cfg.udiseCode.trim() ? `UDISE+: ${cfg.udiseCode.trim()}` : '',
    cfg.blockDistrict.trim(),
    `${isHi ? 'सत्र' : 'Session'}: ${cfg.session || '2026-27'}`,
  ].filter(Boolean);

  // Sort rows neatly so assigned rows grouped or in order cleanly, showing Teacher Name first!
  const rowsHtml = cfg.allocations
    .map((row, idx) => {
      const chargeTitle = isHi ? row.chargeTitleHi : row.chargeTitleEn;
      const schedule = isHi ? row.shiviraScheduleHi : row.shiviraScheduleEn;
      const catLabel = getCategoryLabel(row.category, cfg.lang);
      const subTasks = getChargeSubTasks(row, cfg.lang);

      const teacherCellHtml = row.inchargeName.trim()
        ? `<div class="wi-teacher-name">${escapeHtml(row.inchargeName.trim())}</div>
           ${row.inchargePost.trim() ? `<div class="wi-teacher-post">${escapeHtml(row.inchargePost.trim())}</div>` : ''}
           ${
             row.coInchargeName.trim()
               ? `<div class="wi-co-badge"><strong>${isHi ? 'सह-प्रभारी' : 'Co-Incharge'}:</strong> ${escapeHtml(row.coInchargeName.trim())}${
                   row.coInchargePost.trim() ? ` (${escapeHtml(row.coInchargePost.trim())})` : ''
                 }</div>`
               : ''
           }`
        : `<span class="wi-unassigned">${isHi ? 'अनावंटित (रिक्त)' : 'Unassigned'}</span>`;

      const subTasksHtml =
        subTasks.length > 0
          ? `<ul class="wi-subtasks">${subTasks
              .map((st) => `<li>${escapeHtml(st)}</li>`)
              .join('')}</ul>`
          : '';

      const chargeCellHtml = `
        <div class="wi-charge-title">${escapeHtml(chargeTitle)}</div>
        <div class="wi-charge-meta">${escapeHtml(catLabel)}${schedule ? ` · ${escapeHtml(schedule)}` : ''}</div>
        ${subTasksHtml}
        ${row.remarks.trim() ? `<div class="wi-charge-meta"><strong>${isHi ? 'टिप्पणी' : 'Note'}:</strong> ${escapeHtml(row.remarks.trim())}</div>` : ''}
      `;

      return `
        <tr>
          <td style="text-align:center;font-weight:700;">${idx + 1}</td>
          <td>${teacherCellHtml}</td>
          <td>${chargeCellHtml}</td>
          <td class="wi-sign-cell"></td>
        </tr>
      `;
    })
    .join('');

  const bodyHtml = `
    <div class="doc-page">
      <div class="wi-letterhead">
        <img class="wi-logo" src="${escapeHtml(getLogoSrc())}" alt="School Emblem" />
        <div class="wi-head-text">
          <div class="wi-dept">${isHi ? 'कार्यालय प्रधानाचार्य / संस्थाप्रधान · राजस्थान शिक्षा विभाग' : 'OFFICE OF THE PRINCIPAL / HEADMASTER · RAJASTHAN EDUCATION DEPT.'}</div>
          <div class="wi-school">${escapeHtml(school)}</div>
          <div class="wi-sub">${escapeHtml(metaItems.join('  |  '))}</div>
        </div>
      </div>

      <div class="wi-order-bar">
        <span>${isHi ? 'क्रमांक (Order No.)' : 'Order No.'}: ${escapeHtml(cfg.orderNo || '—')}</span>
        <span>${isHi ? 'दिनांक (Date)' : 'Date'}: ${escapeHtml(formatDateDMY(cfg.orderDate))}</span>
        <span>${isHi ? 'कुल प्रभार' : 'Total Charges'}: ${cfg.allocations.length}</span>
      </div>

      <div class="wi-order-title">
        ${isHi ? `विद्यालय कार्य विभाजन (प्रभारी) आदेश — सत्र ${escapeHtml(cfg.session)}` : `SCHOOL-WISE WORK INCHARGE ALLOCATION ORDER — SESSION ${escapeHtml(cfg.session)}`}
      </div>

      <p class="wi-intro">
        ${
          isHi
            ? `सत्र ${escapeHtml(cfg.session)} हेतु शिविरा पंचांग एवं विभागीय निर्देशों के क्रम में विद्यालय की शैक्षणिक, पोर्टल, छात्र कल्याण, सह-शैक्षणिक एवं प्रशासनिक व्यवस्थाओं के सुचारु संचालन हेतु निम्नांकित कार्मिकों को उनके नाम के सम्मुख अंकित प्रभार एवं उप-कार्य तत्काल प्रभाव से आवंटित किए जाते हैं:`
            : `In accordance with the Rajasthan Education Department Shivira Calendar for session ${escapeHtml(cfg.session)}, the following teachers and staff members are hereby allotted school charges and detailed sub-tasks with immediate effect:`
        }
      </p>

      <table class="wi-table">
        <thead>
          <tr>
            <th style="width:5%;">${isHi ? 'क्र.' : '#'}</th>
            <th style="width:23%;">${isHi ? 'शिक्षक / कार्मिक का नाम' : 'Teacher Name & Post'}</th>
            <th style="width:56%;">${isHi ? 'प्रभार का नाम एवं मुख्य उप-कार्य (Sub-Tasks)' : 'Charges Name & Sub-Tasks'}</th>
            <th style="width:16%;">${isHi ? 'हस्ताक्षर (Sign)' : 'Sign'}</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <div class="sig-row">
        <div class="sig-block">
          <div style="border-top:1px solid #334155;padding-top:3px;">
            <strong>${isHi ? 'तैयारकर्ता / संस्थापन प्रभारी' : 'Prepared By / Office Incharge'}</strong>
          </div>
        </div>
        <div class="sig-block">
          <div style="border-top:1px solid #334155;padding-top:3px;">
            <strong>${isHi ? 'प्रधानाचार्य / पीईईओ (PEEO)' : 'Principal / Headmaster / PEEO'}</strong>
            <span>${escapeHtml(school)}</span>
          </div>
        </div>
      </div>
    </div>
  `;

  printOfficialDocumentHtml(bodyHtml, {
    title: isHi
      ? `विद्यालय-वार कार्य विभाजन आदेश — ${cfg.session}`
      : `School-Wise Work Incharge Order — ${cfg.session}`,
    orientation: 'portrait',
    lang: cfg.lang,
    extraCss: WORK_INCHARGE_PDF_CSS,
    fileName: `school-wise-karybhar-${cfg.session}.pdf`,
    skipPreview: cfg.action === 'print',
  });
}

/**
 * Generates Individual Employee-Wise Work Incharge PDF
 * Packs 2 to 3 employees neatly per A4 page with full sub-task explanations & signature slots.
 */
export function exportEmployeeWiseWorkInchargePdf(cfg: WorkInchargePdfConfig): void {
  const isHi = cfg.lang === 'hi';
  const school =
    cfg.schoolName.trim() ||
    (isHi ? 'राजकीय उच्च माध्यमिक विद्यालय, राजस्थान' : 'GOVT. SENIOR SECONDARY SCHOOL, RAJASTHAN');

  // Include every staff member who holds at least 1 primary or co-incharge duty
  const activeStaff = cfg.staffWorkload.filter(
    (s) => s.primary.length > 0 || s.co.length > 0
  );

  // Estimate vertical weight of each employee card so every A4 page fits 2 to 3 employees cleanly
  const estimateWeight = (st: StaffWorkloadPdfEntry): number => {
    let weight = 10; // card header + signature footer
    for (const p of st.primary) {
      const subCount = Math.min(4, getChargeSubTasks(p, cfg.lang).length);
      weight += 5 + subCount * 2.2;
    }
    for (const c of st.co) {
      const subCount = Math.min(2, getChargeSubTasks(c, cfg.lang).length);
      weight += 4 + subCount * 1.6;
    }
    return weight;
  };

  // Pack strictly 2 or 3 employees per page (cap at 3; pack 2 if heavy, avoid single-card orphan page when possible)
  const pages: StaffWorkloadPdfEntry[][] = [];
  let currentGroup: StaffWorkloadPdfEntry[] = [];
  let currentWeight = 0;

  activeStaff.forEach((emp, idx) => {
    const w = estimateWeight(emp);
    const remaining = activeStaff.length - idx;
    const wouldExceedBudget = currentWeight + w > 82 && currentGroup.length >= 2;
    const maxThreeReached = currentGroup.length >= 3;

    if (currentGroup.length > 0 && (maxThreeReached || wouldExceedBudget)) {
      pages.push(currentGroup);
      currentGroup = [emp];
      currentWeight = w;
    } else if (
      currentGroup.length === 2 &&
      remaining === 2 &&
      currentWeight + w > 64
    ) {
      // If 2 remain and adding 3rd would leave the last employee alone, split 2 + 2
      pages.push(currentGroup);
      currentGroup = [emp];
      currentWeight = w;
    } else {
      currentGroup.push(emp);
      currentWeight += w;
    }
  });
  if (currentGroup.length > 0) {
    pages.push(currentGroup);
  }

  const renderEmployeeCard = (emp: StaffWorkloadPdfEntry, empNumber: number): string => {
    const combinedRows: Array<{ row: WorkAllocationRow; role: 'primary' | 'co' }> = [
      ...emp.primary.map((row) => ({ row, role: 'primary' as const })),
      ...emp.co.map((row) => ({ row, role: 'co' as const })),
    ];

    const tableRowsHtml = combinedRows
      .map(({ row, role }, i) => {
        const title = isHi ? row.chargeTitleHi : row.chargeTitleEn;
        const sched = isHi ? row.shiviraScheduleHi : row.shiviraScheduleEn;
        const subTasks = getChargeSubTasks(row, cfg.lang);
        const roleBadge =
          role === 'primary'
            ? `<span class="emp-role-tag emp-role-pri">${isHi ? 'मुख्य प्रभारी' : 'Primary Incharge'}</span>`
            : `<span class="emp-role-tag emp-role-co">${isHi ? 'सह-प्रभारी' : 'Co-Incharge'}</span>`;

        const subTasksHtml =
          subTasks.length > 0
            ? `<ul class="wi-subtasks">${subTasks
                .map((s) => `<li>${escapeHtml(s)}</li>`)
                .join('')}</ul>`
            : `<span style="color:#64748b;">—</span>`;

        return `
          <tr>
            <td style="text-align:center;font-weight:700;">${i + 1}</td>
            <td>
              <div style="font-weight:700;color:#0f172a;">${escapeHtml(title)}</div>
              ${roleBadge}
            </td>
            <td>${subTasksHtml}</td>
            <td style="font-size:8.3px;color:#334155;">${escapeHtml(sched || '—')}</td>
          </tr>
        `;
      })
      .join('');

    return `
      <div class="emp-card">
        <div class="emp-card-head">
          <div>
            <div class="emp-name">${empNumber}. ${escapeHtml(emp.name)}</div>
            <div class="emp-post">
              ${escapeHtml(emp.post || (isHi ? 'कार्मिक' : 'Staff'))}${
                emp.subject ? ` · ${escapeHtml(emp.subject)}` : ''
              }${emp.empId ? ` · ID: ${escapeHtml(emp.empId)}` : ''}
            </div>
          </div>
          <div class="emp-count-pill">
            ${
              isHi
                ? `मुख्य: ${emp.primary.length} · सह: ${emp.co.length}`
                : `Primary: ${emp.primary.length} · Co: ${emp.co.length}`
            }
          </div>
        </div>

        <table class="emp-table">
          <thead>
            <tr>
              <th style="width:6%;text-align:center;">#</th>
              <th style="width:28%;">${isHi ? 'प्रभार व भूमिका' : 'Charge & Role'}</th>
              <th style="width:48%;">${isHi ? 'प्रमुख उप-कार्य एवं दायित्व (Sub-Tasks)' : 'Sub-Tasks & Responsibilities'}</th>
              <th style="width:18%;">${isHi ? 'शिविरा समय' : 'Timeline'}</th>
            </tr>
          </thead>
          <tbody>
            ${tableRowsHtml}
          </tbody>
        </table>

        <div class="emp-card-foot">
          <div class="emp-sig-slot">
            ${isHi ? 'कार्मिक प्राप्ति हस्ताक्षर (Sign)' : 'Teacher Acknowledgement Sign'}
          </div>
          <div class="emp-sig-slot">
            ${isHi ? 'प्रधानाचार्य / पीईईओ हस्ताक्षर' : 'Principal / PEEO Sign'}
          </div>
        </div>
      </div>
    `;
  };

  let runningEmpNo = 1;
  const pagesHtml =
    pages.length === 0
      ? `<div class="doc-page">
          <div class="emp-card">
            <p style="margin:12px;text-align:center;color:#475569;">
              ${
                isHi
                  ? 'अभी किसी भी कार्मिक को प्रभार आवंटित नहीं किया गया है। कृपया तालिका में शिक्षक चुनें या "ऑटो-मैप" बटन दबाएँ।'
                  : 'No employees have been assigned charges yet. Please select teachers in the table or click Auto-Map Fairly first.'
              }
            </p>
          </div>
        </div>`
      : pages
          .map((group, pageIdx) => {
            const cardsHtml = group
              .map((emp) => renderEmployeeCard(emp, runningEmpNo++))
              .join('');
            return `
              <div class="doc-page">
                <div class="emp-page-mast">
                  <div>
                    <strong>${escapeHtml(school)}</strong>
                    ${cfg.peeoName.trim() ? ` · PEEO: ${escapeHtml(cfg.peeoName.trim())}` : ''}
                  </div>
                  <div>
                    ${isHi ? 'व्यक्तिगत कार्यभार आदेश' : 'Individual Work Allotment'} · ${escapeHtml(cfg.orderNo || '—')} · ${escapeHtml(formatDateDMY(cfg.orderDate))} · ${isHi ? 'पृष्ठ' : 'Page'} ${pageIdx + 1}/${pages.length}
                  </div>
                </div>
                ${cardsHtml}
              </div>
            `;
          })
          .join('');

  printOfficialDocumentHtml(pagesHtml, {
    title: isHi
      ? `व्यक्तिगत कर्मचारी-वार कार्यभार आदेश (${pages.length} पृष्ठ) — ${cfg.session}`
      : `Employee-Wise Work Allotment Orders (${pages.length} Pages) — ${cfg.session}`,
    orientation: 'portrait',
    lang: cfg.lang,
    extraCss: WORK_INCHARGE_PDF_CSS,
    fileName: `employee-wise-karybhar-${cfg.session}.pdf`,
    skipPreview: cfg.action === 'print',
  });
}
