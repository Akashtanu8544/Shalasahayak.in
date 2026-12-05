import * as XLSX from 'xlsx';
import type { ImportedEmployee, ImportedStudent } from '../types/portal';

function cleanCell(value: unknown): string {
  if (value === null || value === undefined) return '';
  return String(value).trim();
}

function pickField(row: Record<string, unknown>, patterns: string[]): string {
  const keys = Object.keys(row);
  const foundKey = keys.find((k) => {
    const normalized = k.toLowerCase().replace(/[\s_.-]+/g, '');
    return patterns.some((p) => normalized.includes(p.toLowerCase().replace(/[\s_.-]+/g, '')));
  });
  return foundKey ? cleanCell(row[foundKey]) : '';
}

function normalizeLevelIfPresent(raw: string): string {
  if (!raw) return '';
  const upper = raw.toUpperCase();
  const match = upper.match(/L-?\d+/);
  if (match) return `L-${match[0].replace(/[^0-9]/g, '')}`;
  if (/^\d{1,2}$/.test(upper)) return `L-${upper}`;
  return raw;
}

function normalizeNumericIfPresent(raw: string): string {
  if (!raw) return '';
  const cleaned = raw.replace(/[^0-9.]/g, '');
  return cleaned || '';
}

async function readRowsFromFile(file: File): Promise<Record<string, unknown>[]> {
  if (file.name.toLowerCase().endsWith('.json')) {
    const text = await file.text();
    const parsed = JSON.parse(text);
    if (Array.isArray(parsed)) return parsed as Record<string, unknown>[];
    if (parsed && typeof parsed === 'object') {
      const firstArr = Object.values(parsed).find((v) => Array.isArray(v));
      if (Array.isArray(firstArr)) return firstArr as Record<string, unknown>[];
    }
    return [];
  }

  const buffer = await file.arrayBuffer();
  const workbook = XLSX.read(buffer, { type: 'array' });
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  return XLSX.utils.sheet_to_json<Record<string, unknown>>(sheet, { defval: '' });
}

/**
 * Smart Employee File Parser (.xlsx, .xls, .csv, .tsv, .json)
 * STRICT RULE: Any field absent from the uploaded file stays strictly '' (blank).
 */
export async function parseEmployeeFile(file: File): Promise<ImportedEmployee[]> {
  const rows = await readRowsFromFile(file);
  const ts = Date.now();

  return rows
    .map((row, idx): ImportedEmployee | null => {
      const name = pickField(row, ['employeename', 'staffname', 'teachername', 'name', 'कार्मिक', 'शिक्षक', 'नाम']);
      const empId = pickField(row, ['empid', 'employeeid', 'nicid', 'staffid', 'id', 'आईडी']);
      if (!name && !empId) return null;

      return {
        id: `emp-${ts}-${idx}`,
        empId,
        name,
        post: pickField(row, ['designation', 'post', 'cadre', 'पद']),
        subject: pickField(row, ['subject', 'विषय']),
        payLevel: normalizeLevelIfPresent(pickField(row, ['paylevel', 'level', 'matrix', 'लेवल'])),
        basicPay: normalizeNumericIfPresent(pickField(row, ['currentbasic', 'basicpay', 'basic', 'मूलवेतन'])),
        joiningDate: pickField(row, ['joiningdate', 'doj', 'dateofjoining', 'कार्यग्रहण']),
        dob: pickField(row, ['dob', 'dateofbirth', 'birth', 'जन्मतिथि']),
        school: pickField(row, ['school', 'office', 'posting', 'विद्यालय']),
        mobile: pickField(row, ['mobile', 'phone', 'contact', 'मोबाइल']),
        gpfPran: pickField(row, ['gpf', 'pran', 'sipf', 'जीपीएफ']),
        status: pickField(row, ['status', 'probation', 'remark', 'स्थिति']),
      };
    })
    .filter((item): item is ImportedEmployee => item !== null);
}

/**
 * Smart Student File Parser (.xlsx, .xls, .csv, .tsv, .json)
 * STRICT RULE: Any field absent from the uploaded file stays strictly '' (blank).
 */
export async function parseStudentFile(file: File): Promise<ImportedStudent[]> {
  const rows = await readRowsFromFile(file);
  const ts = Date.now();

  return rows
    .map((row, idx): ImportedStudent | null => {
      const name = pickField(row, ['studentname', 'name', 'विद्यार्थी', 'छात्र', 'नाम']);
      const srNo = pickField(row, ['srno', 'admissionno', 'scholarno', 'sr', 'एसआर']);
      const rollNo = pickField(row, ['rollno', 'roll', 'रोल']);
      if (!name && !srNo && !rollNo) return null;

      return {
        id: `stu-${ts}-${idx}`,
        srNo,
        rollNo,
        name,
        className: pickField(row, ['class', 'grade', 'std', 'कक्षा']),
        section: pickField(row, ['section', 'वर्ग']),
        fatherName: pickField(row, ['father', 'पिता']),
        motherName: pickField(row, ['mother', 'माता']),
        dob: pickField(row, ['dob', 'dateofbirth', 'birth', 'जन्मतिथि']),
        gender: pickField(row, ['gender', 'sex', 'लिंग']),
        category: pickField(row, ['category', 'caste', 'श्रेणी']),
        penAadhaar: pickField(row, ['pen', 'apaar', 'aadhaar', 'janadhar', 'पेन', 'आधार']),
        distanceKm: normalizeNumericIfPresent(pickField(row, ['distance', 'km', 'transport', 'दूरी'])),
      };
    })
    .filter((item): item is ImportedStudent => item !== null);
}
