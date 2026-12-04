import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface PdfMetaItem {
  label: string;
  value: string;
}

export interface PdfTableOptions {
  title: string;
  subtitle?: string;
  metaRows?: PdfMetaItem[];
  columns: string[];
  rows: (string | number)[][];
  summaryRow?: (string | number)[];
  notes?: string[];
  signatures?: string[];
  orientation?: 'portrait' | 'landscape';
  fileName: string;
}

function sanitizePdfText(value: string | number): string {
  return String(value ?? '').replace(/₹/g, 'Rs. ');
}

/**
 * Direct vector A4 PDF download using jsPDF + jspdf-autotable.
 * Works reliably inside sandboxed iframes without popup blockers.
 */
export function exportTablePdf({
  title,
  subtitle,
  metaRows = [],
  columns,
  rows,
  summaryRow,
  notes = [],
  signatures = ['Prepared By', 'Verified By / DDO', 'Principal / PEEO'],
  orientation = 'portrait',
  fileName,
}: PdfTableOptions): void {
  const doc = new jsPDF({
    orientation,
    unit: 'mm',
    format: 'a4',
  });

  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 12;

  // Dark Emerald-Navy Header Banner
  doc.setFillColor(11, 65, 57);
  doc.roundedRect(margin, 10, pageWidth - margin * 2, 18, 2.5, 2.5, 'F');

  doc.setTextColor(246, 196, 69);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(13);
  doc.text(sanitizePdfText(title), margin + 4, 17.5);

  if (subtitle) {
    doc.setTextColor(200, 239, 229);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.text(sanitizePdfText(subtitle), margin + 4, 23.5);
  }

  let cursorY = 33;

  // Compact Metadata Grid
  if (metaRows.length > 0) {
    doc.setDrawColor(220, 228, 236);
    doc.setFillColor(247, 250, 252);
    const colsPerRow = orientation === 'landscape' ? 3 : 2;
    const rowCount = Math.ceil(metaRows.length / colsPerRow);
    const boxHeight = rowCount * 6.5 + 4;
    doc.roundedRect(margin, cursorY - 3, pageWidth - margin * 2, boxHeight, 2, 2, 'FD');

    const colWidth = (pageWidth - margin * 2 - 8) / colsPerRow;
    metaRows.forEach((item, idx) => {
      const r = Math.floor(idx / colsPerRow);
      const c = idx % colsPerRow;
      const x = margin + 4 + c * colWidth;
      const y = cursorY + 2 + r * 6.5;

      doc.setFont('helvetica', 'bold');
      doc.setFontSize(8);
      doc.setTextColor(71, 85, 105);
      doc.text(`${sanitizePdfText(item.label)}: `, x, y);
      const labelW = doc.getTextWidth(`${sanitizePdfText(item.label)}: `);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(15, 23, 42);
      doc.text(sanitizePdfText(item.value), x + labelW, y);
    });

    cursorY += boxHeight + 3;
  }

  // Main Table
  const bodyRows = rows.map((row) => row.map(sanitizePdfText));
  const footRows = summaryRow ? [summaryRow.map(sanitizePdfText)] : undefined;

  autoTable(doc, {
    startY: cursorY,
    head: [columns.map(sanitizePdfText)],
    body: bodyRows,
    foot: footRows,
    margin: { left: margin, right: margin },
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: orientation === 'landscape' ? 7.5 : 8.5,
      cellPadding: orientation === 'landscape' ? 2 : 2.6,
      lineColor: [215, 224, 233],
      lineWidth: 0.2,
      textColor: [15, 23, 42],
      valign: 'middle',
    },
    headStyles: {
      fillColor: [15, 82, 71],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },
    alternateRowStyles: {
      fillColor: [248, 250, 252],
    },
    footStyles: {
      fillColor: [233, 245, 242],
      textColor: [11, 65, 57],
      fontStyle: 'bold',
    },
    didDrawPage: () => {
      const pageCount = doc.getNumberOfPages();
      const currentPage = doc.getCurrentPageInfo().pageNumber;
      doc.setFontSize(7.5);
      doc.setTextColor(100, 116, 139);
      doc.text(
        `ShalaSahayak.in  |  Generated ${new Date().toLocaleDateString('en-IN')}`,
        margin,
        pageHeight - 6
      );
      doc.text(`Page ${currentPage} of ${pageCount}`, pageWidth - margin, pageHeight - 6, {
        align: 'right',
      });
    },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? cursorY + 20;
  let afterTableY = finalY + 6;

  if (notes.length > 0) {
    if (afterTableY > pageHeight - 36) {
      doc.addPage();
      afterTableY = 18;
    }
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(71, 85, 105);
    notes.forEach((note) => {
      const lines = doc.splitTextToSize(`* ${sanitizePdfText(note)}`, pageWidth - margin * 2);
      doc.text(lines, margin, afterTableY);
      afterTableY += lines.length * 4 + 1;
    });
  }

  if (signatures.length > 0) {
    if (afterTableY > pageHeight - 28) {
      doc.addPage();
      afterTableY = 24;
    } else {
      afterTableY = Math.max(afterTableY + 12, pageHeight - 24);
    }
    const sigWidth = (pageWidth - margin * 2) / signatures.length;
    doc.setDrawColor(148, 163, 184);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8.5);
    doc.setTextColor(30, 41, 59);

    signatures.forEach((sig, idx) => {
      const centerX = margin + sigWidth * idx + sigWidth / 2;
      doc.line(centerX - 22, afterTableY - 4, centerX + 22, afterTableY - 4);
      doc.text(sanitizePdfText(sig), centerX, afterTableY, { align: 'center' });
    });
  }

  const safeName = fileName.endsWith('.pdf') ? fileName : `${fileName}.pdf`;
  doc.save(safeName);
}

/**
 * Native Bilingual (Hindi Devanagari + English) A4 Print / Save-as-PDF via hidden iframe.
 * Never calls window.open() so it stays fully compatible with sandboxed iframes.
 */
export function printBilingualPdfSheet({
  title,
  subtitle,
  metaRows = [],
  columns,
  rows,
  summaryRow,
  notes = [],
  signatures = [],
  orientation = 'portrait',
}: Omit<PdfTableOptions, 'fileName'>): void {
  const esc = (v: string | number) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

  const metaHtml = metaRows.length
    ? `<div class="meta-grid">${metaRows
        .map((m) => `<div><strong>${esc(m.label)}:</strong> ${esc(m.value)}</div>`)
        .join('')}</div>`
    : '';

  const headHtml = `<tr>${columns.map((c) => `<th>${esc(c)}</th>`).join('')}</tr>`;
  const bodyHtml = rows
    .map((r) => `<tr>${r.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr>`)
    .join('');
  const footHtml = summaryRow
    ? `<tfoot><tr>${summaryRow.map((cell) => `<td>${esc(cell)}</td>`).join('')}</tr></tfoot>`
    : '';

  const notesHtml = notes.length
    ? `<ul class="notes">${notes.map((n) => `<li>${esc(n)}</li>`).join('')}</ul>`
    : '';

  const sigHtml = signatures.length
    ? `<div class="sigs">${signatures
        .map((s) => `<div class="sig-box"><div class="sig-line"></div><div>${esc(s)}</div></div>`)
        .join('')}</div>`
    : '';

  const html = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${esc(title)}</title>
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Devanagari:wght@400;600;700&family=Plus+Jakarta+Sans:wght@400;600;700&display=swap" rel="stylesheet" />
  <style>
    @page { size: A4 ${orientation}; margin: 10mm; }
    body { font-family: "Plus Jakarta Sans", "Noto Sans Devanagari", sans-serif; color: #0f172a; margin: 0; font-size: 11px; }
    .banner { background: #0b4139; color: #ffffff; padding: 12px 16px; border-radius: 8px; margin-bottom: 12px; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .banner h1 { margin: 0; font-size: 16px; color: #f6c445; }
    .banner p { margin: 4px 0 0; font-size: 11px; color: #c8efe5; }
    .meta-grid { display: grid; grid-template-columns: repeat(${orientation === 'landscape' ? 3 : 2}, 1fr); gap: 6px 14px; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 6px; padding: 8px 12px; margin-bottom: 12px; font-size: 10.5px; }
    table { width: 100%; border-collapse: collapse; font-size: 10px; }
    th, td { border: 1px solid #cbd5e1; padding: 5px 6px; text-align: left; }
    thead th { background: #0f5247; color: #ffffff; font-weight: 600; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tbody tr:nth-child(even) { background: #f8fafc; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    tfoot td { background: #e9f5f2; color: #0b4139; font-weight: 700; -webkit-print-color-adjust: exact; print-color-adjust: exact; }
    .notes { margin: 12px 0 0; padding-left: 16px; color: #475569; font-size: 10px; }
    .sigs { display: flex; justify-content: space-between; margin-top: 34px; gap: 20px; }
    .sig-box { flex: 1; text-align: center; font-weight: 600; font-size: 10.5px; }
    .sig-line { border-top: 1px solid #64748b; width: 130px; margin: 0 auto 5px; }
  </style>
</head>
<body>
  <div class="banner">
    <h1>${esc(title)}</h1>
    ${subtitle ? `<p>${esc(subtitle)}</p>` : ''}
  </div>
  ${metaHtml}
  <table>
    <thead>${headHtml}</thead>
    <tbody>${bodyHtml}</tbody>
    ${footHtml}
  </table>
  ${notesHtml}
  ${sigHtml}
</body>
</html>`;

  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);

  const iframeDoc = iframe.contentWindow?.document;
  if (!iframeDoc) {
    document.body.removeChild(iframe);
    return;
  }

  iframeDoc.open();
  iframeDoc.write(html);
  iframeDoc.close();

  setTimeout(() => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => {
        if (iframe.parentNode) iframe.parentNode.removeChild(iframe);
      }, 1500);
    }
  }, 450);
}

/**
 * Exports clean UTF-8 BOM CSV file compatible with Microsoft Excel (supports Hindi + English).
 */
export function exportCsvFile(
  headers: string[],
  rows: (string | number)[][],
  fileName: string
): void {
  const escapeCsv = (val: string | number) => {
    const str = String(val ?? '');
    if (/[",\n]/.test(str)) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const csvContent =
    '\uFEFF' +
    [headers.map(escapeCsv).join(','), ...rows.map((r) => r.map(escapeCsv).join(','))].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName.endsWith('.csv') ? fileName : `${fileName}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
