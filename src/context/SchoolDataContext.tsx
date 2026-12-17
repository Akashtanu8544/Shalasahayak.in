import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import type { ImportedEmployee, ImportedStudent, SchoolProfile } from '../types/portal';

const STORAGE_KEY = 'shalasahayak_local_db_v1';

interface LocalDatabaseState {
  schoolProfile: SchoolProfile;
  employees: ImportedEmployee[];
  students: ImportedStudent[];
  lastUpdated: string;
}

const DEFAULT_PROFILE: SchoolProfile = {
  schoolName: '',
  peeoName: '',
  udiseCode: '',
  block: '',
  district: '',
  session: '2026-27',
};

export const SAMPLE_EMPLOYEES: ImportedEmployee[] = [
  {
    id: 'emp-sample-1',
    empId: 'RJJAI2016100421',
    name: 'Sh. Ramesh Kumar Sharma',
    post: 'Lecturer',
    subject: 'Mathematics',
    payLevel: 'L-12',
    basicPay: '52000',
    joiningDate: '2016-07-12',
    dob: '1982-05-14',
    school: 'Govt. Sr. Sec. School, Sanganer',
    mobile: '',
    gpfPran: 'GPF-RJ-88412',
    status: 'Regular',
  },
  {
    id: 'emp-sample-2',
    empId: 'RJJAI2018104892',
    name: 'Smt. Sunita Meena',
    post: 'Sr. Teacher Gr-II',
    subject: 'Science',
    payLevel: 'L-11',
    basicPay: '43800',
    joiningDate: '2018-09-18',
    dob: '1987-11-22',
    school: 'Govt. Sr. Sec. School, Sanganer',
    mobile: '',
    gpfPran: 'GPF-RJ-91204',
    status: 'Regular',
  },
  {
    id: 'emp-sample-3',
    empId: 'RJJAI2020112345',
    name: 'Sh. Vikram Rathore',
    post: 'Teacher Gr-III (L2)',
    subject: 'English',
    payLevel: 'L-10',
    basicPay: '36900',
    joiningDate: '2020-08-05',
    dob: '1991-03-09',
    school: 'Govt. Sr. Sec. School, Sanganer',
    mobile: '',
    gpfPran: '',
    status: 'Regular',
  },
  {
    id: 'emp-sample-4',
    empId: 'RJJAI2021116780',
    name: 'Smt. Kavita Choudhary',
    post: 'Teacher Gr-III (L2)',
    subject: 'Hindi',
    payLevel: 'L-10',
    basicPay: '35800',
    joiningDate: '2021-07-19',
    dob: '1992-08-17',
    school: 'Govt. Sr. Sec. School, Sanganer',
    mobile: '',
    gpfPran: '',
    status: 'Regular',
  },
  {
    id: 'emp-sample-5',
    empId: 'RJJAI2019108874',
    name: 'Sh. Mahendra Bishnoi',
    post: 'Teacher Gr-III (L2)',
    subject: 'Social Science',
    payLevel: 'L-10',
    basicPay: '38000',
    joiningDate: '2019-07-10',
    dob: '1988-01-25',
    school: 'Govt. Sr. Sec. School, Sanganer',
    mobile: '',
    gpfPran: '',
    status: 'Regular',
  },
  {
    id: 'emp-sample-6',
    empId: 'RJJAI2025124401',
    name: 'Sh. Deepak Saini',
    post: 'Teacher Gr-III (L1)',
    subject: 'Sanskrit',
    payLevel: 'L-10',
    basicPay: '23700',
    joiningDate: '2025-10-14',
    dob: '1996-06-03',
    school: 'Govt. Sr. Sec. School, Sanganer',
    mobile: '',
    gpfPran: '',
    status: 'Probation',
  },
];

export const SAMPLE_STUDENTS: ImportedStudent[] = [
  { id: 'stu-1', srNo: '1041', rollNo: '601', name: 'Aarav Sharma', className: 'Class 6', section: 'A', fatherName: 'Sh. Mohan Sharma', motherName: 'Smt. Rekha', dob: '2015-04-12', gender: 'Male', category: 'GEN', penAadhaar: '21450988101', distanceKm: '1.5' },
  { id: 'stu-2', srNo: '1042', rollNo: '602', name: 'Ananya Meena', className: 'Class 6', section: 'A', fatherName: 'Sh. Hariom Meena', motherName: 'Smt. Kamla', dob: '2015-07-21', gender: 'Female', category: 'ST', penAadhaar: '21450988102', distanceKm: '3.2' },
  { id: 'stu-3', srNo: '1043', rollNo: '603', name: 'Devansh Choudhary', className: 'Class 6', section: 'A', fatherName: 'Sh. Suresh Choudhary', motherName: 'Smt. Geeta', dob: '2015-02-09', gender: 'Male', category: 'OBC', penAadhaar: '21450988103', distanceKm: '2.0' },
  { id: 'stu-4', srNo: '1044', rollNo: '604', name: 'Kavya Verma', className: 'Class 6', section: 'A', fatherName: 'Sh. Rajendra Verma', motherName: 'Smt. Suman', dob: '2015-09-14', gender: 'Female', category: 'SC', penAadhaar: '', distanceKm: '4.5' },
  { id: 'stu-5', srNo: '2011', rollNo: '801', name: 'Rohan Bishnoi', className: 'Class 8', section: 'A', fatherName: 'Sh. Omprakash', motherName: 'Smt. Bimla', dob: '2013-05-18', gender: 'Male', category: 'OBC', penAadhaar: '21450988201', distanceKm: '2.8' },
  { id: 'stu-6', srNo: '2012', rollNo: '802', name: 'Priyanka Gurjar', className: 'Class 8', section: 'A', fatherName: 'Sh. Ram Singh', motherName: 'Smt. Shanti', dob: '2013-08-29', gender: 'Female', category: 'MBC', penAadhaar: '21450988202', distanceKm: '5.1' },
  { id: 'stu-7', srNo: '2013', rollNo: '803', name: 'Yashwant Rathore', className: 'Class 8', section: 'A', fatherName: 'Sh. Mahendra Singh', motherName: 'Smt. Pushpa', dob: '2013-01-11', gender: 'Male', category: 'GEN', penAadhaar: '21450988203', distanceKm: '1.0' },
  { id: 'stu-8', srNo: '2014', rollNo: '804', name: 'Khushi Saini', className: 'Class 8', section: 'A', fatherName: 'Sh. Gopal Saini', motherName: 'Smt. Savita', dob: '2013-11-04', gender: 'Female', category: 'OBC', penAadhaar: '21450988204', distanceKm: '3.6' },
  { id: 'stu-9', srNo: '3001', rollNo: '1001', name: 'Nikhil Jangid', className: 'Class 10', section: 'A', fatherName: 'Sh. Satyanarayan', motherName: 'Smt. Saroj', dob: '2011-06-15', gender: 'Male', category: 'OBC', penAadhaar: '21450988301', distanceKm: '2.2' },
  { id: 'stu-10', srNo: '3002', rollNo: '1002', name: 'Divya Kumawat', className: 'Class 10', section: 'A', fatherName: 'Sh. Prakash Kumawat', motherName: 'Smt. Maya', dob: '2011-09-23', gender: 'Female', category: 'OBC', penAadhaar: '21450988302', distanceKm: '6.0' },
  { id: 'stu-11', srNo: '3003', rollNo: '1003', name: 'Aditya Bairwa', className: 'Class 10', section: 'A', fatherName: 'Sh. Kailash Bairwa', motherName: 'Smt. Santosh', dob: '2011-03-30', gender: 'Male', category: 'SC', penAadhaar: '', distanceKm: '5.5' },
  { id: 'stu-12', srNo: '3004', rollNo: '1004', name: 'Sakshi Rajput', className: 'Class 10', section: 'A', fatherName: 'Sh. Bhawani Singh', motherName: 'Smt. Kiran', dob: '2011-12-08', gender: 'Female', category: 'GEN', penAadhaar: '21450988304', distanceKm: '1.8' },
];

interface SchoolDataContextValue {
  schoolProfile: SchoolProfile;
  employees: ImportedEmployee[];
  students: ImportedStudent[];
  lastUpdated: string;
  updateSchoolProfile: (patch: Partial<SchoolProfile>) => void;
  setEmployees: (list: ImportedEmployee[], merge?: boolean) => void;
  setStudents: (list: ImportedStudent[], merge?: boolean) => void;
  removeEmployee: (id: string) => void;
  removeStudent: (id: string) => void;
  loadSampleData: () => void;
  clearAllData: () => void;
}

const SchoolDataContext = createContext<SchoolDataContextValue | null>(null);

function readPersistedDb(): LocalDatabaseState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalDatabaseState>;
      return {
        schoolProfile: { ...DEFAULT_PROFILE, ...(parsed.schoolProfile ?? {}) },
        employees: Array.isArray(parsed.employees) ? parsed.employees : [],
        students: Array.isArray(parsed.students) ? parsed.students : [],
        lastUpdated: parsed.lastUpdated ?? '',
      };
    }
  } catch {
    // Ignore storage read errors
  }
  return {
    schoolProfile: DEFAULT_PROFILE,
    employees: [],
    students: [],
    lastUpdated: '',
  };
}

export function SchoolDataProvider({ children }: { children: ReactNode }) {
  const [db, setDb] = useState<LocalDatabaseState>(readPersistedDb);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(db));
    } catch {
      // Ignore quota errors
    }
  }, [db]);

  useEffect(() => {
    const handleRestored = () => {
      setDb(readPersistedDb());
    };
    window.addEventListener('shalasahayak:data-restored', handleRestored);
    return () => window.removeEventListener('shalasahayak:data-restored', handleRestored);
  }, []);

  const updateSchoolProfile = (patch: Partial<SchoolProfile>) => {
    setDb((prev) => ({
      ...prev,
      schoolProfile: { ...prev.schoolProfile, ...patch },
      lastUpdated: new Date().toISOString(),
    }));
  };

  const setEmployees = (list: ImportedEmployee[], merge = false) => {
    setDb((prev) => ({
      ...prev,
      employees: merge ? [...prev.employees, ...list] : list,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const setStudents = (list: ImportedStudent[], merge = false) => {
    setDb((prev) => ({
      ...prev,
      students: merge ? [...prev.students, ...list] : list,
      lastUpdated: new Date().toISOString(),
    }));
  };

  const removeEmployee = (id: string) => {
    setDb((prev) => ({
      ...prev,
      employees: prev.employees.filter((e) => e.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const removeStudent = (id: string) => {
    setDb((prev) => ({
      ...prev,
      students: prev.students.filter((s) => s.id !== id),
      lastUpdated: new Date().toISOString(),
    }));
  };

  const loadSampleData = () => {
    setDb({
      schoolProfile: {
        schoolName: 'Govt. Sr. Sec. School, Sanganer',
        peeoName: 'PEEO Sanganer, Jaipur',
        udiseCode: '08120504201',
        block: 'Sanganer',
        district: 'Jaipur',
        session: '2026-27',
      },
      employees: SAMPLE_EMPLOYEES,
      students: SAMPLE_STUDENTS,
      lastUpdated: new Date().toISOString(),
    });
  };

  const clearAllData = () => {
    setDb({
      schoolProfile: DEFAULT_PROFILE,
      employees: [],
      students: [],
      lastUpdated: '',
    });
  };

  return (
    <SchoolDataContext.Provider
      value={{
        schoolProfile: db.schoolProfile,
        employees: db.employees,
        students: db.students,
        lastUpdated: db.lastUpdated,
        updateSchoolProfile,
        setEmployees,
        setStudents,
        removeEmployee,
        removeStudent,
        loadSampleData,
        clearAllData,
      }}
    >
      {children}
    </SchoolDataContext.Provider>
  );
}

export function useSchoolData(): SchoolDataContextValue {
  const ctx = useContext(SchoolDataContext);
  if (!ctx) {
    throw new Error('useSchoolData must be used inside SchoolDataProvider');
  }
  return ctx;
}
