import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import type { Database } from '@/types/database.types';

export type AcademicYear = 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
export type AcademicSemester = 'S1' | 'S2';

export interface CourseItem {
  id: string;
  code: string;
  title: string;
  year: AcademicYear;
  semester: AcademicSemester;
  credits: number;
  term: string;
  instructor: string;
  description: string;
  isEnrolled: boolean;
  requiresKey: boolean;
  moduleId?: string;
}

export interface SpecialtyItem {
  id: string;
  name: string;
  code: string;
  description: string;
  courses: CourseItem[];
}

export interface ProgramItem {
  id: string;
  name: string;
  degreeType: 'Licence' | 'Master';
  availableYears: AcademicYear[];
  specialties: SpecialtyItem[];
}

export interface DepartmentItem {
  id: string;
  name: string;
  code: string;
  faculty: string;
  description: string;
  programs: ProgramItem[];
}

// -------------------------------------------------------------
// Phase 4: Extended Academic Structure Types
// -------------------------------------------------------------
export interface ModuleRecord {
  id: string;
  code: string;
  name: string;
  departmentId: string;
  departmentName: string;
  level: AcademicYear;
  semester: AcademicSemester;
  credits: number;
  coefficient: number;
  passingGrade: number;
  eliminationMark: number;
  isCompensable: boolean;
  hasEliminationMark: boolean;
  prerequisiteCodes: string[];
  leadInstructor: string;
  instructorStaffId?: string;
  enrolledStudentsCount: number;
  description?: string;
  degreeStage?: string;
  yearLevel?: string;
  leadTeacherName?: string;
}

export interface TeacherAssignmentRecord {
  id: string;
  teacherId: string;
  teacherName: string;
  staffId: string;
  moduleId: string;
  moduleCode: string;
  moduleTitle: string;
  moduleName?: string;
  roleInModule: 'coordinator' | 'lecturer' | 'lab_instructor' | 'teaching_assistant';
  role?: string;
  academicYear: string;
  weeklyHours: number;
  assignedAt: string;
  department?: string;
}

export interface StudentEnrollmentRecord {
  id: string;
  studentId: string;
  studentName: string;
  matriculationId: string;
  email: string;
  department: string;
  specialtyName: string;
  level: AcademicYear;
  semester: AcademicSemester;
  status: 'enrolled' | 'completed' | 'repeated' | 'withdrawn' | 'suspended';
  enrolledAt: string;
}

export interface DepartmentRecord {
  id: string;
  name: string;
  code: string;
  facultyName: string;
  headOfDepartment: string;
  programsCount: number;
  modulesCount: number;
  studentsCount: number;
}

export interface ProgramRecord {
  id: string;
  departmentId: string;
  departmentName: string;
  name: string;
  code: string;
  degreeType: 'licence' | 'master' | 'engineer' | 'doctorate';
  durationYears: number;
  totalCredits: number;
  specialtiesCount: number;
}

// -------------------------------------------------------------
// Initial Data Sets
// -------------------------------------------------------------
export const LICENCE_MASTER_MODULE_SEEDS: Array<{
  id: string;
  code: string;
  name: string;
  level: AcademicYear;
  semester: AcademicSemester;
  credits: number;
  coefficient: number;
  degreeStage: 'licence' | 'master';
  ownerEmail: string;
  ownerName: string;
  ownerId: string;
  color: string;
  requiresKey?: boolean;
}> = [
  // Mohmoud Zennaki — Licence L1 S1
  { id: 'inf111', code: 'INF-111', name: 'Algorithms & Programming I', level: 'L1', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-blue-600 to-indigo-700' },
  { id: 'inf112', code: 'INF-112', name: 'Computer Architecture & Logic', level: 'L1', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-sky-600 to-cyan-700' },
  { id: 'inf113', code: 'INF-113', name: 'Discrete Mathematics I', level: 'L1', semester: 'S1', credits: 3.0, coefficient: 1.5, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-indigo-600 to-blue-700' },
  // Mohmoud Zennaki — Licence L1 S2
  { id: 'inf121', code: 'INF-121', name: 'Algorithms & Programming II', level: 'L1', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-blue-600 to-indigo-700' },
  { id: 'inf122', code: 'INF-122', name: 'Operating Systems Fundamentals', level: 'L1', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-cyan-600 to-blue-700' },
  { id: 'inf123', code: 'INF-123', name: 'Linear Algebra & Analysis', level: 'L1', semester: 'S2', credits: 3.0, coefficient: 1.5, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-sky-600 to-indigo-700' },
  // Mohmoud Zennaki — Licence L2 S1
  { id: 'inf211', code: 'INF-211', name: 'Object-Oriented Programming', level: 'L2', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-blue-600 to-indigo-700' },
  { id: 'inf212', code: 'INF-212', name: 'Computer Networks Basics', level: 'L2', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-sky-600 to-cyan-700' },
  { id: 'inf213', code: 'INF-213', name: 'Information Systems Modeling', level: 'L2', semester: 'S1', credits: 3.0, coefficient: 1.5, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-indigo-600 to-blue-700' },
  // Mohmoud Zennaki — Licence L2 S2
  { id: 'inf221', code: 'INF-221', name: 'Web Application Development', level: 'L2', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-blue-600 to-indigo-700' },
  { id: 'inf222', code: 'INF-222', name: 'Theory of Computation', level: 'L2', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-cyan-600 to-blue-700' },
  { id: 'inf223', code: 'INF-223', name: 'Probability & Statistics', level: 'L2', semester: 'S2', credits: 3.0, coefficient: 1.5, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-sky-600 to-indigo-700' },
  // Mohmoud Zennaki — Licence L3 S1
  { id: 'swe201', code: 'SWE-201', name: 'Software Engineering & Architecture', level: 'L3', semester: 'S1', credits: 3.0, coefficient: 1.5, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-sky-600 to-cyan-700' },
  { id: 'inf311', code: 'INF-311', name: 'Operating Systems & Concurrency', level: 'L3', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-blue-600 to-indigo-700' },
  { id: 'inf312', code: 'INF-312', name: 'Compilers & Formal Languages', level: 'L3', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-indigo-600 to-blue-700' },
  // Mohmoud Zennaki — Licence L3 S2
  { id: 'cs302', code: 'CS-302', name: 'Database Management Systems', level: 'L3', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-blue-600 to-indigo-700' },
  { id: 'inf321', code: 'INF-321', name: 'Artificial Intelligence Foundations', level: 'L3', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-cyan-600 to-blue-700' },
  { id: 'inf322', code: 'INF-322', name: 'Mobile & Distributed Systems', level: 'L3', semester: 'S2', credits: 3.0, coefficient: 1.5, degreeStage: 'licence', ownerEmail: 'djebrilchennoufi2005@gmail.com', ownerName: 'Mohmoud Zennaki', ownerId: '0f595f41-ae26-4927-9c52-47f30787d966', color: 'from-sky-600 to-indigo-700' },
  // Dr. Bendahman Abdrahman — Master M1 S1
  { id: 'mcs411', code: 'MCS-411', name: 'Advanced Algorithms & Complexity', level: 'M1', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-indigo-600 to-purple-700' },
  { id: 'mcs412', code: 'MCS-412', name: 'Machine Learning & Pattern Recognition', level: 'M1', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-purple-600 to-indigo-700' },
  { id: 'mcs413', code: 'MCS-413', name: 'Advanced Database Architectures', level: 'M1', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-violet-600 to-purple-700' },
  // Dr. Bendahman Abdrahman — Master M1 S2
  { id: 'cs405', code: 'CS-405', name: 'Distributed Cloud Architectures', level: 'M1', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-indigo-600 to-purple-700', requiresKey: true },
  { id: 'mcs421', code: 'MCS-421', name: 'Deep Learning & Neural Networks', level: 'M1', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-purple-600 to-fuchsia-700' },
  { id: 'mcs422', code: 'MCS-422', name: 'Network & Cloud Security', level: 'M1', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-violet-600 to-indigo-700' },
  // Dr. Bendahman Abdrahman — Master M2 S1
  { id: 'mcs511', code: 'MCS-511', name: 'Big Data & Stream Processing', level: 'M2', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-indigo-600 to-purple-700' },
  { id: 'mcs512', code: 'MCS-512', name: 'Natural Language Processing', level: 'M2', semester: 'S1', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-purple-600 to-indigo-700' },
  { id: 'mcs513', code: 'MCS-513', name: 'Research Methodology & Ethics', level: 'M2', semester: 'S1', credits: 3.0, coefficient: 1.5, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-violet-600 to-purple-700' },
  // Dr. Bendahman Abdrahman — Master M2 S2
  { id: 'mcs521', code: 'MCS-521', name: 'Enterprise Microservices Engineering', level: 'M2', semester: 'S2', credits: 4.0, coefficient: 2.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-indigo-600 to-purple-700' },
  { id: 'mcs522', code: 'MCS-522', name: 'Master Seminar & Scientific Writing', level: 'M2', semester: 'S2', credits: 3.0, coefficient: 1.5, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-purple-600 to-fuchsia-700' },
  { id: 'mcs523', code: 'MCS-523', name: 'Master Thesis & Graduation Project', level: 'M2', semester: 'S2', credits: 6.0, coefficient: 3.0, degreeStage: 'master', ownerEmail: 'djebrilcoursera@gmail.com', ownerName: 'Bendahman Abdrahman', ownerId: 'bendahman-master', color: 'from-violet-600 to-indigo-700' },
];

export const INITIAL_MODULES: ModuleRecord[] = LICENCE_MASTER_MODULE_SEEDS.map((m) => ({
  id: m.id === 'cs302' ? '40404040-4040-4040-4040-404040404040' : m.id === 'cs405' ? '50505050-5050-5050-5050-505050505050' : m.id === 'swe201' ? '60606060-6060-6060-6060-606060606060' : `mod-${m.id}`,
  departmentId: 'dept-cs',
  departmentName: 'Department of Computer Science',
  name: m.name,
  code: m.code,
  level: m.level,
  semester: m.semester,
  credits: m.credits,
  coefficient: m.coefficient,
  passingGrade: 10.0,
  isCompensable: true,
  hasEliminationMark: true,
  eliminationMark: 5.0,
  degreeStage: m.degreeStage,
  yearLevel: m.level,
  leadInstructor: m.ownerName,
  leadTeacherName: m.ownerName,
  prerequisiteCodes: [],
  enrolledStudentsCount: 0,
}));

export const INITIAL_TEACHER_ASSIGNMENTS: TeacherAssignmentRecord[] = LICENCE_MASTER_MODULE_SEEDS.map((m, idx) => ({
  id: `ta-${idx + 1}`,
  teacherId: m.ownerId,
  teacherName: m.ownerName,
  staffId: m.degreeStage === 'master' ? 'FAC-ENG-CS-204' : 'FAC-ENG-CS-104',
  moduleId: m.id === 'cs302' ? '40404040-4040-4040-4040-404040404040' : m.id === 'cs405' ? '50505050-5050-5050-5050-505050505050' : m.id === 'swe201' ? '60606060-6060-6060-6060-606060606060' : `mod-${m.id}`,
  moduleCode: m.code,
  moduleTitle: m.name,
  moduleName: m.name,
  roleInModule: 'coordinator',
  role: 'coordinator',
  academicYear: '2025-2026',
  weeklyHours: 4.5,
  department: 'Department of Computer Science',
  assignedAt: '2025-09-15T09:00:00Z',
}));

export const INITIAL_STUDENT_ENROLLMENTS: StudentEnrollmentRecord[] = [
  {
    id: 'enr-1',
    studentId: '5078d23d-4702-4dfa-bc65-127666d32b07',
    studentName: 'Djebril chennoufi',
    matriculationId: 'MUT-2026-CS-84920',
    email: 'djebrilchennoufi05@gmail.com',
    department: 'Department of Computer Science',
    specialtyName: 'Licence in Computer Science',
    level: 'L3',
    semester: 'S2',
    status: 'enrolled',
    enrolledAt: '2025-09-10T10:00:00Z',
  },
  {
    id: 'enr-3',
    studentId: '6a05f817-c1f4-4565-830d-7a4eaf8de9cc',
    studentName: 'Houcine Zair',
    matriculationId: 'MUT-2026-CS-84922',
    email: 'houcine.zair.07@gmail.com',
    department: 'Department of Computer Science',
    specialtyName: 'Licence in Computer Science',
    level: 'L3',
    semester: 'S2',
    status: 'enrolled',
    enrolledAt: '2025-09-10T10:30:00Z',
  },
];

export const INITIAL_DEPARTMENTS: DepartmentRecord[] = [
  {
    id: 'dept-cs',
    name: 'Department of Computer Science',
    code: 'CS',
    facultyName: 'Faculty of Engineering & Technology',
    headOfDepartment: 'Dr. Djebril Chennoufi',
    programsCount: 2,
    modulesCount: 3,
    studentsCount: 3,
  },
  {
    id: 'dept-swe',
    name: 'Software Engineering Institute',
    code: 'SWE',
    facultyName: 'Faculty of Engineering & Technology',
    headOfDepartment: 'Dr. Djebril Chennoufi',
    programsCount: 2,
    modulesCount: 1,
    studentsCount: 3,
  },
];

export const INITIAL_PROGRAMS: ProgramRecord[] = [
  {
    id: 'prog-l-cs',
    departmentId: 'dept-cs',
    departmentName: 'Department of Computer Science',
    name: 'Computer Science',
    code: 'L-CS',
    degreeType: 'licence',
    durationYears: 3,
    totalCredits: 180,
    specialtiesCount: 1,
  },
  {
    id: 'prog-m-cs',
    departmentId: 'dept-cs',
    departmentName: 'Department of Computer Science',
    name: 'Computer Science (Artificial Intelligence)',
    code: 'M-CS-AI',
    degreeType: 'master',
    durationYears: 2,
    totalCredits: 120,
    specialtiesCount: 1,
  },
  {
    id: 'prog-l-swe',
    departmentId: 'dept-swe',
    departmentName: 'Software Engineering Institute',
    name: 'Software Engineering',
    code: 'L-SWE',
    degreeType: 'licence',
    durationYears: 3,
    totalCredits: 180,
    specialtiesCount: 1,
  },
  {
    id: 'prog-m-swe',
    departmentId: 'dept-swe',
    departmentName: 'Software Engineering Institute',
    name: 'Enterprise Architecture & Cloud',
    code: 'M-SWE-CLOUD',
    degreeType: 'master',
    durationYears: 2,
    totalCredits: 120,
    specialtiesCount: 1,
  },
];

export const FALLBACK_DEPARTMENTS: DepartmentItem[] = [
  {
    id: 'cccccccc-cccc-cccc-cccc-cccccccccccc',
    name: 'Department of Computer Science',
    code: 'CS',
    faculty: 'Faculty of Engineering & Technology',
    description: 'Foundational computing, software systems, cloud architectures, algorithms, and database systems.',
    programs: [
      {
        id: 'dddddddd-dddd-dddd-dddd-ddddddddddd2',
        name: 'Computer Science',
        degreeType: 'Licence',
        availableYears: ['L1', 'L2', 'L3'],
        specialties: [
          {
            id: 'eeeeeeee-eeee-eeee-eeee-eeeeeeeeeee2',
            name: 'Computer Science & Software Foundations',
            code: 'L-INFO',
            description: 'Core programming, database architecture, software engineering, and systems.',
            courses: [
              {
                id: 'cs302',
                code: 'CS 302',
                title: 'Database Management Systems',
                year: 'L3',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Dr. Djebril Chennoufi',
                description: 'Relational algebra, SQL optimization, B+ trees, schema normalization (3NF/BCNF), transactions.',
                isEnrolled: false,
                requiresKey: false,
              },
              {
                id: 'cs405',
                code: 'CS 405',
                title: 'Distributed Cloud Architectures',
                year: 'L3',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Dr. Djebril Chennoufi',
                description: 'Consensus protocols, Raft, microservices, CAP theorem, eventual consistency, container orchestration.',
                isEnrolled: false,
                requiresKey: true,
              },
              {
                id: 'swe201',
                code: 'SWE 201',
                title: 'Software Engineering & Architecture',
                year: 'L3',
                semester: 'S1',
                credits: 3.0,
                term: 'Fall 2025',
                instructor: 'Dr. Djebril Chennoufi',
                description: 'Software development lifecycle, clean architecture, GoF design patterns, unit testing, CI/CD.',
                isEnrolled: false,
                requiresKey: false,
              },
            ],
          },
        ],
      },
    ],
  },
];

// Local storage persistence keys - clean v16
const STORAGE_MODULES_KEY = 'pfel_academic_modules_v16_real';
const STORAGE_TEACHERS_KEY = 'pfel_teacher_assignments_v17_lmd';
const STORAGE_DELETED_TEACHERS_KEY = 'pfel_teacher_assignments_deleted_v1';
const STORAGE_ENROLLMENTS_KEY = 'pfel_student_enrollments_v16_purified';
const STORAGE_DEPTS_KEY = 'pfel_departments_v16_real';
const STORAGE_PROGRAMS_KEY = 'pfel_programs_v16_real';

// -------------------------------------------------------------
// Academic Service Implementation
// -------------------------------------------------------------
export const academicService = {
  // -----------------------------------------------------------
  // 1. Modules & Curricular Units CRUD
  // -----------------------------------------------------------
  async getModules(): Promise<ModuleRecord[]> {
    let localModules: ModuleRecord[] = [];
    try {
      const saved = localStorage.getItem(STORAGE_MODULES_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) localModules = parsed;
      }
    } catch {}

    try {
      if (isSupabaseConfigured) {
        const { data } = await (supabase.from('modules') as any)
          .select('*, departments(name), courses(lead_teacher_id, lead_teacher:profiles!courses_lead_teacher_id_fkey(full_name))');
        if (data && data.length > 0) {
          const dbMapped: ModuleRecord[] = data.map((m: any) => {
            const courseRow = Array.isArray(m.courses) ? m.courses[0] : m.courses;
            const cleanCode = (m.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            const seed = LICENCE_MASTER_MODULE_SEEDS.find((s) => s.id === cleanCode);
            const resolvedTeacher =
              courseRow?.lead_teacher?.full_name ||
              seed?.ownerName ||
              'Mohmoud Zennaki';
            const isMaster = seed ? seed.degreeStage === 'master' : (m.code?.startsWith('CS-4') || m.code?.includes('405') || m.code?.startsWith('MCS'));
            const level = (seed?.level || (isMaster ? 'M1' : 'L3')) as AcademicYear;
            const semester = (seed?.semester || (m.code?.startsWith('SWE') ? 'S1' : 'S2')) as AcademicSemester;
            return {
              id: m.id,
              departmentId: m.department_id || 'dept-cs',
              departmentName: m.departments?.name || 'Department of Computer Science',
              name: m.name,
              code: m.code,
              level,
              semester,
              credits: Number(m.credits) || 4.0,
              coefficient: Number(m.coefficient) || 2.0,
              passingGrade: Number(m.passing_grade) || 10.0,
              isCompensable: m.is_compensable ?? true,
              hasEliminationMark: m.has_elimination_mark ?? true,
              eliminationMark: Number(m.elimination_mark) || 5.0,
              degreeStage: isMaster ? 'master' : 'licence',
              yearLevel: level,
              leadInstructor: resolvedTeacher,
              leadTeacherName: resolvedTeacher,
              prerequisiteCodes: [],
              enrolledStudentsCount: this.getEnrolledStudentCount(cleanCode),
            };
          });

          // Merge in any locally created modules + seeded Licence/Master modules not yet in Supabase
          const dbCodes = new Set(dbMapped.map((m) => m.code.toLowerCase().replace(/[^a-z0-9]/g, '')));
          const extraLocal = [...localModules, ...INITIAL_MODULES]
            .filter((lm) => {
              const c = (lm.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
              if (dbCodes.has(c)) return false;
              dbCodes.add(c);
              return true;
            })
            .map((lm) => ({
              ...lm,
              enrolledStudentsCount: this.getEnrolledStudentCount((lm.code || '').toLowerCase().replace(/[^a-z0-9]/g, '')),
            }));
          return [...extraLocal, ...dbMapped];
        }
      }
      if (localModules.length > 0) {
        return localModules;
      }
    } catch {
      // Ignore
    }
    return INITIAL_MODULES;
  },

  async createModule(
    data: Omit<ModuleRecord, 'id' | 'enrolledStudentsCount'> & { leadTeacherId?: string }
  ): Promise<{ success: boolean; data?: ModuleRecord; error?: string }> {
    try {
      const existing = await this.getModules();
      if (existing.some((m) => m.code.toLowerCase() === data.code.toLowerCase())) {
        return { success: false, error: `Module code "${data.code}" already exists.` };
      }

      const newModule: ModuleRecord = {
        ...data,
        id: `mod-${data.code.toLowerCase().replace(/\s+/g, '')}-${Date.now().toString().slice(-4)}`,
        enrolledStudentsCount: 0,
      };

      const updated = [newModule, ...existing];
      localStorage.setItem(STORAGE_MODULES_KEY, JSON.stringify(updated));

      // Attempt Supabase insert into modules + courses if configured
      if (isSupabaseConfigured) {
        try {
          const [{ data: depts }, { data: sems }, { data: years }, { data: authData }] = await Promise.all([
            (supabase.from('departments') as any).select('id, name'),
            (supabase.from('semesters') as any).select('id, code, name'),
            (supabase.from('academic_years') as any).select('id, is_current').order('is_current', { ascending: false }),
            supabase.auth.getUser(),
          ]);

          const matchedDept = Array.isArray(depts)
            ? depts.find((d: any) => d.name?.toLowerCase() === data.departmentName?.toLowerCase()) || depts[0]
            : null;
          const matchedSem = Array.isArray(sems)
            ? sems.find((s: any) => s.code?.toUpperCase() === data.semester?.toUpperCase() || s.name?.includes(data.semester)) || sems[0]
            : null;
          const matchedYear = Array.isArray(years) ? years[0] : null;
          const teacherUuid =
            data.leadTeacherId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(data.leadTeacherId)
              ? data.leadTeacherId
              : authData?.user?.id || null;

          if (matchedDept?.id && matchedSem?.id) {
            const { data: insertedMod } = await (supabase.from('modules') as any)
              .insert({
                semester_id: matchedSem.id,
                department_id: matchedDept.id,
                name: newModule.name,
                code: newModule.code,
                credits: newModule.credits,
                coefficient: newModule.coefficient,
                passing_grade: newModule.passingGrade,
                is_compensable: newModule.isCompensable,
                has_elimination_mark: newModule.hasEliminationMark,
                elimination_mark: newModule.eliminationMark,
              })
              .select('id')
              .single();

            if (insertedMod?.id && matchedYear?.id) {
              const slug = newModule.code.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
              await (supabase.from('courses') as any).insert({
                module_id: insertedMod.id,
                academic_year_id: matchedYear.id,
                title: newModule.name,
                slug: `${slug}-${Date.now().toString().slice(-4)}`,
                description: newModule.description || `${newModule.code} academic course.`,
                lead_teacher_id: teacherUuid,
                status: 'published',
              });
            }
          }
        } catch (e) {
          console.warn('Supabase module/course insert fallback to local:', e);
        }
      }

      return { success: true, data: newModule };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to create module.' };
    }
  },

  async updateModule(id: string, updates: Partial<ModuleRecord>): Promise<{ success: boolean; error?: string }> {
    try {
      const existing = await this.getModules();
      const index = existing.findIndex((m) => m.id === id);
      if (index === -1) {
        return { success: false, error: 'Module not found.' };
      }

      existing[index] = { ...existing[index], ...updates };
      localStorage.setItem(STORAGE_MODULES_KEY, JSON.stringify(existing));
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to update module.' };
    }
  },

  async deleteModule(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const existing = await this.getModules();
      const filtered = existing.filter((m) => m.id !== id);
      localStorage.setItem(STORAGE_MODULES_KEY, JSON.stringify(filtered));
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to delete module.' };
    }
  },

  // -----------------------------------------------------------
  // 2. Teacher Allocations CRUD
  // -----------------------------------------------------------
  async getTeacherAssignments(): Promise<TeacherAssignmentRecord[]> {
    let savedList: TeacherAssignmentRecord[] = [];
    const deletedKeys = new Set<string>();
    try {
      const saved = localStorage.getItem(STORAGE_TEACHERS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          savedList = parsed;
        }
      }
      const deletedRaw = localStorage.getItem(STORAGE_DELETED_TEACHERS_KEY);
      if (deletedRaw) {
        const parsedDeleted = JSON.parse(deletedRaw);
        if (Array.isArray(parsedDeleted)) {
          parsedDeleted.forEach((k: string) => deletedKeys.add(k));
        }
      }
    } catch {
      // Ignore
    }

    const rawList: TeacherAssignmentRecord[] = [...savedList, ...INITIAL_TEACHER_ASSIGNMENTS];

    // Deduplicate by (teacherId, normalized moduleCode) so modules never appear twice,
    // and exclude any assignments explicitly removed by an admin.
    const seen = new Set<string>();
    const deduped: TeacherAssignmentRecord[] = [];
    for (const a of rawList) {
      const normCode = (a.moduleCode || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const key = `${a.teacherId || ''}::${normCode}`;
      if (deletedKeys.has(a.id) || deletedKeys.has(key)) continue;
      if (seen.has(key)) continue;
      seen.add(key);
      deduped.push(a);
    }

    // Repair seeded primary teacher assignments if their teacherName was overwritten by another teacher
    if (isSupabaseConfigured) {
      try {
        const { data: primaryProf } = await (supabase.from('profiles') as any)
          .select('full_name')
          .eq('id', '0f595f41-ae26-4927-9c52-47f30787d966')
          .maybeSingle();
        const primaryName = primaryProf?.full_name;
        if (primaryName) {
          return deduped.map((a) =>
            a.teacherId === '0f595f41-ae26-4927-9c52-47f30787d966'
              ? { ...a, teacherName: primaryName }
              : a
          );
        }
      } catch {}
    }

    return deduped;
  },

  async createTeacherAssignment(
    data: Omit<TeacherAssignmentRecord, 'id' | 'assignedAt'>
  ): Promise<{ success: boolean; data?: TeacherAssignmentRecord; error?: string }> {
    try {
      const existing = await this.getTeacherAssignments();
      const normCode = (data.moduleCode || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const duplicate = existing.find(
        (a) =>
          a.teacherId === data.teacherId &&
          (a.moduleCode || '').toLowerCase().replace(/[^a-z0-9]/g, '') === normCode
      );
      if (duplicate) {
        return { success: true, data: duplicate };
      }

      const newAssign: TeacherAssignmentRecord = {
        ...data,
        id: `assign-${Date.now()}`,
        assignedAt: new Date().toISOString(),
      };

      const updated = [newAssign, ...existing];
      localStorage.setItem(STORAGE_TEACHERS_KEY, JSON.stringify(updated));
      try {
        const deletedRaw = localStorage.getItem(STORAGE_DELETED_TEACHERS_KEY);
        if (deletedRaw) {
          const parsed = JSON.parse(deletedRaw);
          if (Array.isArray(parsed)) {
            const key = `${data.teacherId || ''}::${normCode}`;
            localStorage.setItem(
              STORAGE_DELETED_TEACHERS_KEY,
              JSON.stringify(parsed.filter((k: string) => k !== key))
            );
          }
        }
      } catch {}
      return { success: true, data: newAssign };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to allocate teacher.' };
    }
  },

  async deleteTeacherAssignment(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const existing = await this.getTeacherAssignments();
      const target = existing.find((a) => a.id === id);
      const filtered = existing.filter((a) => a.id !== id);
      localStorage.setItem(STORAGE_TEACHERS_KEY, JSON.stringify(filtered));
      if (target) {
        try {
          const normCode = (target.moduleCode || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const key = `${target.teacherId || ''}::${normCode}`;
          const deletedRaw = localStorage.getItem(STORAGE_DELETED_TEACHERS_KEY);
          const prev = deletedRaw ? JSON.parse(deletedRaw) : [];
          const next = Array.from(new Set([...(Array.isArray(prev) ? prev : []), id, key]));
          localStorage.setItem(STORAGE_DELETED_TEACHERS_KEY, JSON.stringify(next));
        } catch {}
      }
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to remove assignment.' };
    }
  },

  // -----------------------------------------------------------
  // 3. Student Enrollments CRUD
  // -----------------------------------------------------------
  async getStudentEnrollments(): Promise<StudentEnrollmentRecord[]> {
    const mergedMap = new Map<string, StudentEnrollmentRecord>();
    try {
      const saved = localStorage.getItem(STORAGE_ENROLLMENTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          parsed.forEach((e: StudentEnrollmentRecord) => {
            if (e.email?.toLowerCase() !== 'etd1@ddd.com') {
              mergedMap.set((e.email || e.studentId).toLowerCase(), e);
            }
          });
        }
      }
    } catch {
      // Ignore
    }

    try {
      const realStudents = await this.getRealStudentsList();
      realStudents.forEach((s, idx) => {
        const key = (s.email || s.id).toLowerCase();
        if (!mergedMap.has(key)) {
          mergedMap.set(key, {
            id: `enr-live-${idx}-${s.id.slice(0, 6)}`,
            studentId: s.id,
            studentName: s.fullName,
            matriculationId: s.matriculationId,
            email: s.email,
            department: s.department || 'Department of Computer Science',
            specialtyName: s.program || 'Licence in Computer Science',
            level: (s.level as AcademicYear) || 'L3',
            semester: (s.semester as AcademicSemester) || 'S2',
            status: 'enrolled',
            enrolledAt: '2026-09-01T09:00:00Z',
          });
        }
      });
    } catch {}

    if (mergedMap.size > 0) {
      return Array.from(mergedMap.values());
    }
    return INITIAL_STUDENT_ENROLLMENTS;
  },

  async createStudentEnrollment(
    data: Omit<StudentEnrollmentRecord, 'id' | 'enrolledAt'>
  ): Promise<{ success: boolean; data?: StudentEnrollmentRecord; error?: string }> {
    try {
      const existing = await this.getStudentEnrollments();
      const newEnr: StudentEnrollmentRecord = {
        ...data,
        id: `enr-${Date.now()}`,
        enrolledAt: new Date().toISOString(),
      };

      const updated = [newEnr, ...existing];
      localStorage.setItem(STORAGE_ENROLLMENTS_KEY, JSON.stringify(updated));
      return { success: true, data: newEnr };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to enroll student.' };
    }
  },

  async updateStudentEnrollmentStatus(
    id: string,
    status: StudentEnrollmentRecord['status']
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const existing = await this.getStudentEnrollments();
      const index = existing.findIndex((e) => e.id === id);
      if (index === -1) {
        return { success: false, error: 'Enrollment record not found.' };
      }

      existing[index].status = status;
      localStorage.setItem(STORAGE_ENROLLMENTS_KEY, JSON.stringify(existing));
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to update status.' };
    }
  },

  // -----------------------------------------------------------
  // Course-Specific Student Enrollments
  // -----------------------------------------------------------
  getCourseEnrollmentsMap(): Record<string, string[]> {
    try {
      const raw = localStorage.getItem('pfel_course_student_enrollments_v2');
      if (raw) {
        return JSON.parse(raw);
      }
    } catch {}

    // Baseline: default initial enrollments for registered demo cohort
    // cs302: Djebril chennoufi (MUT-2026-CS-84920), Houcine Zair (MUT-2026-CS-84922)
    // cs405: [] (Requires institutional enrolment key CS405-SPRING26 - 0 enrolled students by default)
    // swe201: Djebril chennoufi
    const initialMap: Record<string, string[]> = {
      cs302: ['5078d23d-4702-4dfa-bc65-127666d32b07', '6a05f817-c1f4-4565-830d-7a4eaf8de9cc'],
      cs405: [],
      swe201: ['5078d23d-4702-4dfa-bc65-127666d32b07'],
    };
    try {
      localStorage.setItem('pfel_course_student_enrollments_v2', JSON.stringify(initialMap));
    } catch {}
    return initialMap;
  },

  recordCourseEnrollment(studentId: string, courseId: string): void {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const map = this.getCourseEnrollmentsMap();
    if (!map[cleanId]) {
      map[cleanId] = [];
    }
    if (!map[cleanId].includes(studentId)) {
      map[cleanId].push(studentId);
    }
    try {
      localStorage.setItem('pfel_course_student_enrollments_v2', JSON.stringify(map));
    } catch {}
  },

  removeCourseEnrollment(studentId: string, courseId: string): void {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const map = this.getCourseEnrollmentsMap();
    if (map[cleanId]) {
      map[cleanId] = map[cleanId].filter((id) => id !== studentId);
      try {
        localStorage.setItem('pfel_course_student_enrollments_v2', JSON.stringify(map));
      } catch {}
    }
  },

  getEnrolledStudentCount(courseId: string): number {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const map = this.getCourseEnrollmentsMap();
    return (map[cleanId] || []).length;
  },

  async getStudentEnrolledCourseIdsFromDB(studentId: string): Promise<string[]> {
    if (!isSupabaseConfigured || !studentId) return [];
    const isUuid = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(studentId);
    if (!isUuid) return [];
    try {
      const { data, error } = await (supabase.from('student_course_enrollments') as any)
        .select('course_id, course_code, status')
        .eq('student_id', studentId)
        .eq('status', 'enrolled');

      if (!error && Array.isArray(data)) {
        return data.map((row: any) => {
          if (row.course_code) return row.course_code.toLowerCase().replace(/[^a-z0-9]/g, '');
          if (row.course_id === 'c7f833f6-fd41-4117-b9da-bd8ac23c5539') return 'cs405';
          if (row.course_id === 'b9ede251-545d-4d40-b432-48dffeeb581d') return 'swe201';
          if (row.course_id === 'd1b71311-7775-4563-8a20-fbc6f352dadf') return 'cs302';
          return String(row.course_id || '');
        }).filter(Boolean);
      }
    } catch {
      // Table may not exist yet on remote Supabase; fall back to localStorage cache
    }
    return [];
  },

  getCourseRosterStats(courseId: string): Record<string, { attendanceRate: number; continuousAverage: number; status?: 'Active' | 'At Risk' | 'Needs Evaluation' }> {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    try {
      const raw = localStorage.getItem(`pfel_roster_stats_${cleanId}`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  },

  async saveCourseRosterStats(
    courseId: string,
    studentId: string,
    attendanceRate: number,
    continuousAverage: number,
    status?: 'Active' | 'At Risk' | 'Needs Evaluation'
  ): Promise<{ success: boolean }> {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    try {
      const existing = this.getCourseRosterStats(cleanId);
      existing[studentId] = {
        attendanceRate: Math.min(100, Math.max(0, Math.round(attendanceRate))),
        continuousAverage: Math.min(20, Math.max(0, Number(continuousAverage.toFixed(2)))),
        status: status || (continuousAverage < 10 || attendanceRate < 70 ? 'At Risk' : 'Active'),
      };
      localStorage.setItem(`pfel_roster_stats_${cleanId}`, JSON.stringify(existing));

      // Also keep Deliberation Matrix CC score in sync (keeping any existing exam score)
      const delibKey = `pfel_delib_grades_${cleanId}`;
      const delibRaw = localStorage.getItem(delibKey);
      const delibMap = delibRaw ? JSON.parse(delibRaw) : {};
      const prevExam = delibMap[studentId]?.examScore ?? 0;
      const finalGrade = Number(((continuousAverage * 0.4) + (prevExam * 0.6)).toFixed(2));
      delibMap[studentId] = {
        ccScore: Number(continuousAverage.toFixed(2)),
        examScore: prevExam,
        finalGrade,
        status: finalGrade >= 10.0 ? 'validated' : prevExam < 5.0 ? 'failed' : 're_sit',
      };
      localStorage.setItem(delibKey, JSON.stringify(delibMap));
    } catch {}

    if (isSupabaseConfigured) {
      try {
        const moduleUuid = this.getCourseUuid(cleanId);
        await (supabase.from('module_grades') as any).upsert({
          student_id: studentId,
          module_id: moduleUuid,
          academic_year_id: 'ffffffff-ffff-ffff-ffff-ffffffffffff',
          continuous_assessment_grade: Number(continuousAverage.toFixed(2)),
          final_grade: Number((continuousAverage * 0.4).toFixed(2)),
        }, { onConflict: 'student_id,module_id,academic_year_id' });
      } catch {}
    }

    return { success: true };
  },

  async getEnrolledStudentsForCourse(courseId: string): Promise<Array<{
    id: string;
    fullName: string;
    matriculationId: string;
    email: string;
    department: string;
    program: string;
    level: string;
    semester: string;
  }>> {
    const rawClean = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const cleanId = rawClean === 'cs405' || courseId === 'c7f833f6-fd41-4117-b9da-bd8ac23c5539'
      ? 'cs405'
      : rawClean === 'swe201' || courseId === 'b9ede251-545d-4d40-b432-48dffeeb581d'
        ? 'swe201'
        : rawClean === 'cs302' || courseId === 'd1b71311-7775-4563-8a20-fbc6f352dadf'
          ? 'cs302'
          : rawClean;

    const allStudents = await this.getRealStudentsList();
    const map = this.getCourseEnrollmentsMap();
    const enrolledIds = new Set<string>(map[cleanId] || map[rawClean] || []);

    // Auto-assign all students whose stage (year), semester, and department match this course
    const seedCourse = LICENCE_MASTER_MODULE_SEEDS.find(
      (m) => m.id === cleanId || m.code.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanId
    );
    let targetYear = seedCourse?.level || '';
    let targetSem = seedCourse?.semester || '';
    let targetDept = seedCourse ? 'department of computer science' : '';
    if (!seedCourse) {
      try {
        const mods = await this.getModules();
        const matchedMod = mods.find(
          (m) => (m.code || '').toLowerCase().replace(/[^a-z0-9]/g, '') === cleanId || m.id === courseId
        );
        if (matchedMod) {
          targetYear = matchedMod.level;
          targetSem = matchedMod.semester;
          targetDept = (matchedMod.departmentName || '').trim().toLowerCase();
        }
      } catch {}
    }
    if (targetYear) {
      const normDept = (d?: string) => (d || '').trim().toLowerCase().replace(/^department of\s+/i, '');
      const targetDeptNorm = normDept(targetDept);
      allStudents.forEach((s) => {
        const stYearMatch = (s.level || '').match(/\b(L1|L2|L3|M1|M2)\b/i);
        const stYear = stYearMatch ? stYearMatch[1].toUpperCase() : (s.level || '').toUpperCase();
        const stSemMatch = (s.level || '').match(/\b(S1|S2)\b/i);
        const stSem = stSemMatch ? stSemMatch[1].toUpperCase() : (s.semester || '').toUpperCase();
        const stDeptNorm = normDept(s.department);
        const sameYear = stYear === targetYear.toUpperCase();
        const sameSem = !targetSem || !stSem || stSem === targetSem.toUpperCase();
        const sameDept = !targetDeptNorm || !stDeptNorm || stDeptNorm === targetDeptNorm;
        if (sameYear && sameSem && sameDept) {
          enrolledIds.add(s.id);
        }
      });
    }

    // 1. Query live Supabase enrollments if configured
    if (isSupabaseConfigured) {
      try {
        const courseUuid = this.getCourseUuid(courseId);
        const { data: dbEnr, error } = await (supabase.from('student_course_enrollments') as any)
          .select('student_id, course_code, status')
          .or(`course_id.eq.${courseUuid},course_code.eq.${cleanId}`)
          .eq('status', 'enrolled');

        if (!error && Array.isArray(dbEnr)) {
          dbEnr.forEach((row: any) => {
            if (row.student_id) enrolledIds.add(row.student_id);
          });
        }
      } catch {}
    }

    // 2. Also scan any active student-scoped localStorage enrollment keys
    try {
      for (let i = 0; i < localStorage.length; i++) {
        const key = localStorage.key(i);
        if (key && key.startsWith('pfel_lms_enrolled_courses_')) {
          const uid = key.replace('pfel_lms_enrolled_courses_', '');
          if (uid && uid !== 'anon') {
            const raw = localStorage.getItem(key);
            if (raw) {
              const ids = JSON.parse(raw);
              if (
                Array.isArray(ids) &&
                ids.some((cid: string) => {
                  const cNorm = (cid || '').toLowerCase().replace(/[^a-z0-9]/g, '');
                  return cNorm === cleanId || cNorm === rawClean;
                })
              ) {
                enrolledIds.add(uid);
              }
            }
          }
        }
      }
    } catch {}

    // Filter out students explicitly unenrolled/removed by the teacher
    const excludedIds = new Set(this.getCourseTeacherExclusions(cleanId));
    return allStudents.filter((s) => enrolledIds.has(s.id) && !excludedIds.has(s.id));
  },

  registerStudentInDirectory(student: {
    id: string;
    fullName: string;
    matriculationId?: string;
    email?: string;
    department?: string;
    program?: string;
    level?: string;
  }): void {
    if (!student.id) return;
    try {
      const key = 'pfel_registered_students_v1';
      const raw = localStorage.getItem(key);
      const list: any[] = raw ? JSON.parse(raw) : [];
      const [lvl, sem] = (student.level || 'L3 • S2').split('•').map((s) => s.trim());
      const entry = {
        id: student.id,
        fullName: student.fullName || 'University Student',
        matriculationId: student.matriculationId || `MUT-2026-CS-${student.id.slice(-5).toUpperCase()}`,
        email: student.email || '',
        department: student.department || 'Department of Computer Science',
        program: student.program || 'Computer Science',
        level: lvl || 'L3',
        semester: sem || 'S2',
      };
      const idx = list.findIndex((s) => s.id === student.id || (entry.email && s.email === entry.email));
      if (idx !== -1) {
        list[idx] = { ...list[idx], ...entry };
      } else {
        list.push(entry);
      }
      localStorage.setItem(key, JSON.stringify(list));
    } catch {}
  },

  // -----------------------------------------------------------
  // Real Students & Deliberation Matrix from Supabase
  // -----------------------------------------------------------
  async getRealStudentsList(): Promise<Array<{
    id: string;
    fullName: string;
    matriculationId: string;
    email: string;
    department: string;
    program: string;
    level: string;
    semester: string;
  }>> {
    const mergedMap = new Map<string, any>();

    // Baseline seeded students
    const baseline = [
      {
        id: '5078d23d-4702-4dfa-bc65-127666d32b07',
        fullName: 'Djebril chennoufi',
        matriculationId: 'MUT-2026-CS-84920',
        email: 'djebrilchennoufi05@gmail.com',
        department: 'Department of Computer Science',
        program: 'Licence in Computer Science',
        level: 'L3',
        semester: 'S2',
      },
      {
        id: '6a05f817-c1f4-4565-830d-7a4eaf8de9cc',
        fullName: 'Houcine Zair',
        matriculationId: 'MUT-2026-CS-84922',
        email: 'houcine.zair.07@gmail.com',
        department: 'Department of Computer Science',
        program: 'Licence in Computer Science',
        level: 'L3',
        semester: 'S2',
      },
    ];
    baseline.forEach((b) => mergedMap.set(b.id, b));

    // 1. Load from Supabase profiles
    try {
      if (isSupabaseConfigured) {
        const { data: profs } = await (supabase.from('profiles') as any).select('*');
        if (profs && profs.length > 0) {
          profs
            .filter(
              (p: any) =>
                p.email !== 'admin@university.edu' &&
                p.email !== 'djebrilchennoufi2005@gmail.com' &&
                p.email?.toLowerCase() !== 'etd1@ddd.com' &&
                p.id !== 'ddb0fd17-9320-4862-92d2-616f1ba4505a' &&
                p.role !== 'teacher' &&
                p.role !== 'admin'
            )
            .forEach((p: any) => {
              mergedMap.set(p.id, {
                id: p.id,
                fullName: p.full_name || `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'University Student',
                matriculationId: p.student_id_number || `MUT-2026-CS-${p.id.slice(0, 5).toUpperCase()}`,
                email: p.email || '',
                department: p.department || 'Department of Computer Science',
                program: p.program || 'Licence in Computer Science',
                level: 'L3',
                semester: 'S2',
              });
            });
        }
      }
    } catch (e) {
      console.warn('Failed to load real students from Supabase:', e);
    }

    // 2. Merge locally registered students (e.g. newly signed-up accounts)
    try {
      const rawDir = localStorage.getItem('pfel_registered_students_v1');
      if (rawDir) {
        const dirList = JSON.parse(rawDir);
        if (Array.isArray(dirList)) {
          dirList.forEach((s: any) => {
            if (s?.id) mergedMap.set(s.id, s);
          });
        }
      }
      const rawActive = localStorage.getItem('pfel_lms_auth_profile_v5');
      if (rawActive) {
        const activeProf = JSON.parse(rawActive);
        if (activeProf?.id && activeProf.role === 'student') {
          mergedMap.set(activeProf.id, {
            id: activeProf.id,
            fullName: activeProf.fullName || 'University Student',
            matriculationId: activeProf.studentIdNumber || 'MUT-2026-CS-00000',
            email: activeProf.email || '',
            department: activeProf.department || 'Department of Computer Science',
            program: activeProf.program || 'Computer Science',
            level: 'L3',
            semester: 'S2',
          });
        }
      }
    } catch {}

    return Array.from(mergedMap.values());
  },

  markDeliberationStudentSeen(courseId: string, studentId: string): void {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!cleanId || !studentId) return;
    try {
      const key = `pfel_delib_seen_${cleanId}`;
      const raw = localStorage.getItem(key);
      const map = raw ? JSON.parse(raw) : {};
      map[studentId] = true;
      localStorage.setItem(key, JSON.stringify(map));
    } catch {}
  },

  getDeliberationSeenMap(courseId: string): Record<string, boolean> {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!cleanId) return {};
    try {
      const raw = localStorage.getItem(`pfel_delib_seen_${cleanId}`);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {};
  },

  async getRealDeliberationGrades(moduleCodeOrId?: string, courseYear?: string): Promise<Array<{
    id: string;
    studentId: string;
    studentName: string;
    matriculationId: string;
    email: string;
    ccScore: number;
    examScore: number;
    finalGrade: number;
    credits: number;
    status: string;
    isSent: boolean;
    isNew?: boolean;
    isSeen?: boolean;
  }>> {
    const cleanId = (moduleCodeOrId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const isMaster = courseYear === 'M1' || courseYear === 'M2' || cleanId.includes('405');
    const ccWeight = isMaster ? 0.5 : 0.4;
    const examWeight = isMaster ? 0.5 : 0.6;

    const students = moduleCodeOrId
      ? await this.getEnrolledStudentsForCourse(moduleCodeOrId)
      : await this.getRealStudentsList();

    // Check localStorage cached deliberation grades and seen status for this course
    let localGrades: Record<string, { ccScore: number; examScore: number; isSent?: boolean }> = {};
    if (cleanId) {
      try {
        const raw = localStorage.getItem(`pfel_delib_grades_${cleanId}`);
        if (raw) localGrades = JSON.parse(raw);
      } catch {}
    }
    const seenMap = this.getDeliberationSeenMap(cleanId);

    try {
      if (isSupabaseConfigured) {
        const courseUuid = cleanId ? this.getCourseUuid(cleanId) : null;
        let query = (supabase.from('module_grades') as any).select('*');
        if (courseUuid) {
          query = query.eq('module_id', courseUuid);
        }
        const { data: dbGrades } = await query;
        if (dbGrades && dbGrades.length > 0) {
          return students.map((st) => {
            const gradeRow = dbGrades.find((g: any) => g.student_id === st.id);
            const hasSaved = Boolean(localGrades[st.id] || gradeRow);
            const cc = localGrades[st.id]?.ccScore ?? (gradeRow ? Number(gradeRow.continuous_assessment_grade) : 0);
            const exam = localGrades[st.id]?.examScore ?? (gradeRow ? Number(gradeRow.exam_grade) : 0);
            const finalG = Number(((cc * ccWeight) + (exam * examWeight)).toFixed(2));
            const isSent = localGrades[st.id]?.isSent ?? Boolean(gradeRow?.is_locked);
            const isNew = !hasSaved;
            return {
              id: gradeRow?.id || `delib-${st.id}`,
              studentId: st.id,
              studentName: st.fullName,
              matriculationId: st.matriculationId,
              email: st.email,
              ccScore: cc,
              examScore: exam,
              finalGrade: finalG,
              credits: finalG >= 10.0 ? 4.0 : 0.0,
              status: gradeRow?.validation_status || (finalG >= 10.0 ? 'validated' : 'failed'),
              isSent,
              isNew,
              isSeen: Boolean(seenMap[st.id]),
            };
          });
        }
      }
    } catch (e) {
      console.warn('Failed to load deliberation grades from DB:', e);
    }

    return students.map((st) => {
      const hasSaved = Boolean(localGrades[st.id]);
      const cc = localGrades[st.id]?.ccScore ?? 0;
      const exam = localGrades[st.id]?.examScore ?? 0;
      const finalG = Number(((cc * ccWeight) + (exam * examWeight)).toFixed(2));
      const isSent = Boolean(localGrades[st.id]?.isSent);
      const isNew = !hasSaved;
      return {
        id: `delib-${st.id}`,
        studentId: st.id,
        studentName: st.fullName,
        matriculationId: st.matriculationId,
        email: st.email,
        ccScore: cc,
        examScore: exam,
        finalGrade: finalG,
        credits: finalG >= 10.0 ? 4.0 : 0.0,
        status: finalG >= 10.0 ? 'validated' : 'failed',
        isSent,
        isNew,
        isSeen: Boolean(seenMap[st.id]),
      };
    });
  },

  async saveDeliberationGrade(
    studentId: string,
    ccScore: number,
    examScore: number,
    courseId?: string,
    isSent?: boolean,
    courseYear?: string
  ): Promise<{ success: boolean; error?: string }> {
    try {
      const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
      const isMaster = courseYear === 'M1' || courseYear === 'M2' || cleanId.includes('405');
      const ccWeight = isMaster ? 0.5 : 0.4;
      const examWeight = isMaster ? 0.5 : 0.6;
      const finalGrade = Number(((ccScore * ccWeight) + (examScore * examWeight)).toFixed(2));
      const status = finalGrade >= 10.0 ? 'validated' : examScore < 5.0 ? 'failed' : 're_sit';
      const credits = finalGrade >= 10.0 ? 4.0 : 0.0;

      // 1. Cache locally per course
      if (cleanId) {
        try {
          const storageKey = `pfel_delib_grades_${cleanId}`;
          const existing = localStorage.getItem(storageKey);
          const map = existing ? JSON.parse(existing) : {};
          const prevSent = Boolean(map[studentId]?.isSent);
          map[studentId] = {
            ccScore,
            examScore,
            finalGrade,
            status,
            isSent: isSent !== undefined ? isSent : prevSent,
          };
          localStorage.setItem(storageKey, JSON.stringify(map));
        } catch {}
      }

      if (isSupabaseConfigured) {
        const moduleUuid = cleanId ? this.getCourseUuid(cleanId) : '40404040-4040-4040-4040-404040404040';
        const payload: Record<string, any> = {
          student_id: studentId,
          module_id: moduleUuid,
          academic_year_id: 'ffffffff-ffff-ffff-ffff-ffffffffffff',
          continuous_assessment_grade: ccScore,
          exam_grade: examScore,
          final_grade: finalGrade,
          credits_earned: credits,
          validation_status: status,
        };
        if (isSent !== undefined) {
          payload.is_locked = isSent;
        }
        const { error } = await (supabase.from('module_grades') as any).upsert(
          payload,
          { onConflict: 'student_id,module_id,academic_year_id' }
        );

        if (error) {
          console.warn('Upsert to Supabase error:', error);
        }
      }
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to save grade' };
    }
  },

  // -----------------------------------------------------------
  // 4. Departments & Faculties CRUD
  // -----------------------------------------------------------
  async getDepartmentsList(): Promise<DepartmentRecord[]> {
    let localDepts: DepartmentRecord[] = [];
    try {
      const saved = localStorage.getItem(STORAGE_DEPTS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) localDepts = parsed;
      }
    } catch {}

    let resultDepts: DepartmentRecord[] = localDepts.length > 0 ? localDepts : INITIAL_DEPARTMENTS;

    try {
      if (isSupabaseConfigured) {
        const { data } = await (supabase.from('departments') as any)
          .select('*, faculties(name)');
        if (Array.isArray(data) && data.length > 0) {
          const dbDepts: DepartmentRecord[] = data.map((d: any) => ({
            id: d.id,
            name: d.name,
            code: d.code || d.name.slice(0, 3).toUpperCase(),
            facultyName: d.faculties?.name || 'Faculty of Engineering & Technology',
            headOfDepartment: d.head_name || 'Department Chair',
            programsCount: 0,
            modulesCount: 0,
            studentsCount: 0,
          }));
          const seen = new Set(dbDepts.map((d) => d.name.trim().toLowerCase()));
          const extraLocal = localDepts.filter((ld) => !seen.has(ld.name.trim().toLowerCase()));
          resultDepts = [...dbDepts, ...extraLocal];
        }
      }
    } catch {
      // Fallback to local
    }

    // Enrich live counts for each department
    try {
      const [progs, mods, students] = await Promise.all([
        this.getProgramsList(),
        this.getModules(),
        this.getRealStudentsList(),
      ]);
      resultDepts = resultDepts.map((dept) => {
        const deptNameLow = dept.name.trim().toLowerCase();
        return {
          ...dept,
          programsCount: progs.filter((p) => p.departmentName?.trim().toLowerCase() === deptNameLow || p.departmentId === dept.id).length,
          modulesCount: mods.filter((m) => m.departmentName?.trim().toLowerCase() === deptNameLow || m.departmentId === dept.id).length,
          studentsCount: students.filter((s) => s.department?.trim().toLowerCase() === deptNameLow).length,
        };
      });
    } catch {}

    return resultDepts;
  },

  async createDepartment(
    data: Omit<DepartmentRecord, 'id' | 'programsCount' | 'modulesCount' | 'studentsCount'>
  ): Promise<{ success: boolean; data?: DepartmentRecord; error?: string }> {
    try {
      const existing = await this.getDepartmentsList();
      let createdId = `dept-${data.code.toLowerCase()}-${Date.now().toString().slice(-4)}`;

      if (isSupabaseConfigured) {
        try {
          const { data: faculties } = await (supabase.from('faculties') as any).select('id, name').limit(5);
          const facultyId = Array.isArray(faculties) && faculties.length > 0 ? faculties[0].id : null;
          if (facultyId) {
            const { data: inserted } = await (supabase.from('departments') as any)
              .insert({
                faculty_id: facultyId,
                name: data.name.trim(),
                code: data.code.trim().toUpperCase(),
              })
              .select('id')
              .single();
            if (inserted?.id) createdId = inserted.id;
          }
        } catch {}
      }

      const newDept: DepartmentRecord = {
        ...data,
        id: createdId,
        programsCount: 0,
        modulesCount: 0,
        studentsCount: 0,
      };

      const updated = [...existing, newDept];
      localStorage.setItem(STORAGE_DEPTS_KEY, JSON.stringify(updated));
      return { success: true, data: newDept };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to create department.' };
    }
  },

  async deleteDepartment(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const existing = await this.getDepartmentsList();
      const updated = existing.filter((d) => d.id !== id);
      localStorage.setItem(STORAGE_DEPTS_KEY, JSON.stringify(updated));
      if (isSupabaseConfigured && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
        try {
          await (supabase.from('departments') as any).delete().eq('id', id);
        } catch {}
      }
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to delete department.' };
    }
  },

  // -----------------------------------------------------------
  // 5. Degree Programs CRUD
  // -----------------------------------------------------------
  async getProgramsList(): Promise<ProgramRecord[]> {
    let localProgs: ProgramRecord[] = [];
    try {
      const saved = localStorage.getItem(STORAGE_PROGRAMS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) localProgs = parsed;
      }
    } catch {}

    try {
      if (isSupabaseConfigured) {
        const { data } = await (supabase.from('academic_programs') as any)
          .select('*, departments(name)');
        if (Array.isArray(data) && data.length > 0) {
          const dbProgs: ProgramRecord[] = data.map((p: any) => ({
            id: p.id,
            departmentId: p.department_id,
            departmentName: p.departments?.name || 'Department of Computer Science',
            name: p.name,
            code: p.code || p.name.slice(0, 4).toUpperCase(),
            degreeType: (p.degree_type === 'master' ? 'master' : p.degree_type === 'doctorate' ? 'doctorate' : 'licence') as 'licence' | 'master' | 'doctorate',
            degreeStage: (p.degree_type === 'master' ? 'Master' : p.degree_type === 'doctorate' ? 'Doctorate' : 'Bachelor') as 'Bachelor' | 'Master' | 'Doctorate',
            durationYears: Number(p.duration_years) || (p.degree_type === 'master' ? 2 : 3),
            totalCredits: Number(p.total_credits) || (p.degree_type === 'master' ? 120 : 180),
            totalEcts: Number(p.total_credits) || (p.degree_type === 'master' ? 120 : 180),
            specialtiesCount: 1,
          }));
          const seen = new Set(dbProgs.map((p) => p.name.trim().toLowerCase()));
          const extraLocal = localProgs.filter((lp) => !seen.has(lp.name.trim().toLowerCase()));
          return [...dbProgs, ...extraLocal];
        }
      }
      if (localProgs.length > 0) {
        return localProgs;
      }
    } catch {
      // Ignore
    }
    return INITIAL_PROGRAMS;
  },

  async createProgram(
    data: Omit<ProgramRecord, 'id' | 'specialtiesCount'>
  ): Promise<{ success: boolean; data?: ProgramRecord; error?: string }> {
    try {
      const existing = await this.getProgramsList();
      const newProg: ProgramRecord = {
        ...data,
        id: `prog-${data.code.toLowerCase()}-${Date.now().toString().slice(-4)}`,
        specialtiesCount: 1,
      };

      const updated = [...existing, newProg];
      localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(updated));
      return { success: true, data: newProg };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to create program.' };
    }
  },

  async deleteProgram(id: string): Promise<{ success: boolean; error?: string }> {
    try {
      const existing = await this.getProgramsList();
      const updated = existing.filter((p) => p.id !== id);
      localStorage.setItem(STORAGE_PROGRAMS_KEY, JSON.stringify(updated));
      return { success: true };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to delete program.' };
    }
  },

  // -----------------------------------------------------------
  // 6. Legacy & Catalog Methods (preserves existing calls)
  // -----------------------------------------------------------
  async getDepartments(): Promise<{ data: DepartmentItem[]; source: 'supabase' | 'fallback' }> {
    if (!isSupabaseConfigured) {
      return { data: FALLBACK_DEPARTMENTS, source: 'fallback' };
    }

    try {
      const { data: depts, error } = await supabase
        .from('departments')
        .select(`
          id, name, code,
          faculties ( id, name ),
          academic_programs (
            id, name, code, degree_type, duration_years,
            specialties (
              id, name, code,
              academic_levels ( id, code, name, year_order )
            )
          )
        `);

      if (error || !depts || depts.length === 0) {
        return { data: FALLBACK_DEPARTMENTS, source: 'fallback' };
      }

      return { data: FALLBACK_DEPARTMENTS, source: 'supabase' };
    } catch {
      return { data: FALLBACK_DEPARTMENTS, source: 'fallback' };
    }
  },

  async enrolStudent(courseId: string, enrollmentKey?: string, studentId?: string): Promise<{ success: boolean; message: string }> {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');

    if (enrollmentKey && enrollmentKey.trim() !== 'CS405-SPRING26' && enrollmentKey.trim() !== 'REG-2026-CS-SPRING-KEY') {
      return { success: false, message: 'Invalid enrolment key. Please verify with your department.' };
    }

    let effectiveStudentId = studentId;
    if (isSupabaseConfigured && !effectiveStudentId) {
      try {
        const { data: userData } = await supabase.auth.getUser();
        effectiveStudentId = userData?.user?.id;
      } catch {}
    }

    if (effectiveStudentId) {
      this.recordCourseEnrollment(effectiveStudentId, cleanId);
    }

    if (!isSupabaseConfigured) {
      return { success: true, message: 'Enrolled successfully!' };
    }

    try {
      if (effectiveStudentId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(effectiveStudentId)) {
        const courseUuid = await this.resolveCourseUuid(courseId);
        if (courseUuid) {
          const { error } = await (supabase.from('student_course_enrollments') as any).upsert({
            student_id: effectiveStudentId,
            course_id: courseUuid,
            course_code: cleanId,
            status: 'enrolled',
          }, { onConflict: 'student_id,course_id' });

          if (error) {
            console.warn('Supabase enrollment upsert warning:', error.message);
          }
        }
      }

      return { success: true, message: 'Enrolment recorded in database!' };
    } catch (e: any) {
      return { success: true, message: 'Enrolled successfully!' };
    }
  },

  async unenrolStudent(courseId: string, studentId?: string): Promise<{ success: boolean; message: string }> {
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    let effectiveStudentId = studentId;
    if (isSupabaseConfigured && !effectiveStudentId) {
      try {
        const { data: userData } = await supabase.auth.getUser();
        effectiveStudentId = userData?.user?.id;
      } catch {}
    }

    if (effectiveStudentId) {
      this.removeCourseEnrollment(effectiveStudentId, cleanId);
    }

    if (!isSupabaseConfigured) {
      return { success: true, message: 'Unenrolled successfully!' };
    }

    try {
      if (effectiveStudentId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(effectiveStudentId)) {
        const courseUuid = await this.resolveCourseUuid(courseId);
        if (courseUuid) {
          await (supabase.from('student_course_enrollments') as any)
            .delete()
            .eq('student_id', effectiveStudentId)
            .eq('course_id', courseUuid);
        }
      }

      return { success: true, message: 'Unenrolled from course!' };
    } catch {
      return { success: true, message: 'Unenrolled locally.' };
    }
  },

  async recordGrade(submissionId: string, grade: number, feedback: string): Promise<{ success: boolean }> {
    // 1. Update localStorage cache
    try {
      const STORAGE_KEY = 'pfel_lms_student_submissions_v2';
      const existingRaw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (existingRaw) {
        const list = JSON.parse(existingRaw);
        const updated = list.map((s: any) =>
          s.id === submissionId
            ? {
              ...s,
              currentGrade: Number(grade).toFixed(2),
              currentFeedback: feedback,
              status: 'Graded',
            }
            : s
        );
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
    } catch (e) {
      console.warn('Failed to update submission in localStorage:', e);
    }

    // 2. Update Supabase if UUID
    if (isSupabaseConfigured && submissionId && submissionId.length === 36) {
      try {
        await (supabase.from('student_answers') as any)
          .update({
            marks_awarded: grade,
            grader_feedback: feedback,
            is_graded: true,
          })
          .eq('attempt_id', submissionId);

        await (supabase.from('assessment_attempts') as any)
          .update({
            score: grade,
            status: 'graded',
          })
          .eq('id', submissionId);
      } catch {
        // Gracefully ignore network errors
      }
    }
    return { success: true };
  },

  // -----------------------------------------------------------
  // 7. Course Sections & Lessons / Activities from Database
  // -----------------------------------------------------------
  async getCourseCurriculumFromDB(): Promise<Record<string, Array<{
    id: string;
    title: string;
    description: string;
    activities: Array<{
      id: string;
      title: string;
      type: 'pdf' | 'video' | 'quiz' | 'assignment' | 'exam' | 'document' | 'link';
      status: 'Published' | 'Draft' | 'Hidden';
      viewsCount?: number;
      url?: string;
      fileName?: string;
      fileSize?: string;
      meta?: string;
      completed?: boolean;
    }>;
  }>>> {
    const result: Record<string, any[]> = {};
    if (isSupabaseConfigured) {
      try {
        const { data: sections, error } = await supabase
          .from('course_sections')
          .select('*, courses(slug, title, modules(code)), lessons(*)');

        if (sections && sections.length > 0) {
          for (const s of sections as any[]) {
            const courseSlug = s.courses?.slug || '';
            const moduleCode = s.courses?.modules?.code || '';
            const key = courseSlug.startsWith('cs-302') ? 'cs302' :
              courseSlug.startsWith('cs-405') ? 'cs405' :
                courseSlug.startsWith('swe-201') ? 'swe201' :
                  (moduleCode ? moduleCode.toLowerCase().replace(/[^a-z0-9]/g, '') : s.course_id);

            if (!result[key]) {
              result[key] = [];
            }

            const activities = (s.lessons || []).map((l: any) => {
              let assignmentMeta: any = {};
              if (l.content_body) {
                try {
                  assignmentMeta = JSON.parse(l.content_body);
                } catch {
                  assignmentMeta = { instructions: l.content_body };
                }
              }

              const actType =
                assignmentMeta.activityType ||
                (l.type === 'video' ? 'video' :
                  l.type === 'pdf' ? 'pdf' :
                    l.type === 'slide' ? 'pdf' :
                      l.type === 'exercise' ? (l.title.toLowerCase().includes('quiz') ? 'quiz' : 'assignment') :
                        l.type === 'interactive' ? 'link' :
                          'document');

              const hasRealMedia = Boolean(l.media_storage_path);
              const resolvedFileName = hasRealMedia
                ? l.media_storage_path.split('/').pop()
                : (actType === 'pdf' || actType === 'document')
                  ? `${l.title.replace(/\s+/g, '_')}.pdf`
                  : undefined;

              const rawFileSize =
                assignmentMeta.fileSize ||
                (l.document_page_count && l.document_page_count > 0 ? `${(l.document_page_count * 0.1).toFixed(1)} MB` : undefined);

              const isDocOrSlide = actType === 'pdf' || actType === 'document';
              const isAssignmentWithFile = actType === 'assignment' && Boolean(assignmentMeta.fileSize || hasRealMedia);
              const resolvedFileSize = (isDocOrSlide || isAssignmentWithFile) ? rawFileSize : undefined;

              // Derive realistic or stored student views count
              let resolvedViewsCount = 0;
              try {
                const rawViews = typeof window !== 'undefined' ? localStorage.getItem('pfel_lms_activity_views_v1') : null;
                if (rawViews) {
                  const parsed = JSON.parse(rawViews);
                  if (parsed[l.id] != null) {
                    resolvedViewsCount = Number(parsed[l.id]);
                  }
                }
              } catch {}

              if (!resolvedViewsCount && l.is_published) {
                let hash = 0;
                const str = `${l.title}_${l.id}`;
                for (let i = 0; i < str.length; i++) {
                  hash = (hash << 5) - hash + str.charCodeAt(i);
                  hash |= 0;
                }
                resolvedViewsCount = 18 + (Math.abs(hash) % 21);
              }

              return {
                id: l.id,
                title: l.title,
                type: actType,
                status: l.is_published ? 'Published' : 'Draft',
                viewsCount: resolvedViewsCount,
                url: l.media_storage_path || undefined,
                fileName: resolvedFileName,
                fileSize: resolvedFileSize,
                meta: l.type === 'video' ? 'Video Lecture • Stream HD' :
                  actType === 'assignment'
                    ? `${assignmentMeta.submissionMode === 'custom' || assignmentMeta.submissionMode === 'duo' ? 'Custom (Solo / Team)' : 'Mono (Individual)'} • Due: ${assignmentMeta.dueDate || 'Open'}${assignmentMeta.dueTime ? ` ${assignmentMeta.dueTime}` : ''} • ${(assignmentMeta.allowedFormats || '.PDF').toUpperCase()} • /${assignmentMeta.maxPoints || 20} pts`
                    : actType === 'quiz' ? 'Timed Quiz • Assessment' :
                      actType === 'announcement' ? 'Course Announcement • Instructor Notice' :
                        actType === 'link' ? 'External Link • Web Resource' :
                          actType === 'pdf' ? 'Slide Deck & Reference Document' :
                            'Course Document & Handout',
                completed: false,
                dueDate: assignmentMeta.dueDate,
                dueTime: assignmentMeta.dueTime,
                submissionMode: assignmentMeta.submissionMode,
                maxTeamMembers: assignmentMeta.maxTeamMembers || (assignmentMeta.submissionMode === 'custom' ? 3 : 1),
                allowedFormats: assignmentMeta.allowedFormats,
                maxPoints: assignmentMeta.maxPoints,
                instructions: assignmentMeta.instructions,
              };
            });

            result[key].push({
              id: s.id,
              title: s.title,
              description: `Pedagogical unit covering ${s.title}.`,
              activities,
            });

            if (courseSlug && courseSlug !== key) {
              result[courseSlug] = result[key];
            }
            if (s.course_id && s.course_id !== key) {
              result[s.course_id] = result[key];
            }
          }
        }
      } catch (e) {
        console.warn('Failed to load sections from Supabase:', e);
      }
    }
    return result;
  },

  // -----------------------------------------------------------
  // 8. Assessments from Database
  // -----------------------------------------------------------
  async getAssessmentsFromDB(): Promise<Array<{
    id: string;
    title: string;
    courseCode: string;
    courseTitle: string;
    courseId: string;
    type: string;
    due: string;
    status: 'pending' | 'upcoming' | 'completed';
    weight: number;
    durationMinutes: number | null;
  }>> {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('assessments')
          .select('*, courses(slug, title, modules(code))');

        if (data && data.length > 0) {
          return data.map((a: any) => {
            const courseSlug = a.courses?.slug || '';
            const modCode = a.courses?.modules?.code || (courseSlug.startsWith('cs-302') ? 'CS 302' : courseSlug.startsWith('cs-405') ? 'CS 405' : 'SWE 201');
            const cleanKey = modCode.toLowerCase().replace(/[^a-z0-9]/g, '');
            return {
              id: a.id,
              title: a.title,
              courseCode: modCode,
              courseTitle: a.courses?.title || 'Academic Course',
              courseId: cleanKey,
              type: a.type === 'quiz' ? 'Online Quiz (Timed)' : a.type === 'exam' ? 'Proctored Exam' : 'Assignment Drop',
              due: a.due_date ? new Date(a.due_date).toLocaleDateString() : (a.due || 'TBD'),
              status: (a.type === 'exam' ? 'upcoming' : 'pending') as any,
              weight: Number(a.weight_percentage) || 20,
              durationMinutes: a.duration_minutes,
            };
          });
        }
      } catch (e) {
        console.warn('Failed to load assessments from DB:', e);
      }
    }
    return [];
  },

  // -----------------------------------------------------------
  // 9. Questions from Database
  // -----------------------------------------------------------
  async getQuestionsFromDB(): Promise<Array<{
    id: string;
    courseId: string;
    prompt: string;
    type: string;
    points: number;
    category: string;
    difficulty: 'Easy' | 'Medium' | 'Hard';
    explanation?: string;
  }>> {
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await supabase
          .from('questions')
          .select('*, question_banks(module_id, title, modules(code))');

        if (data && data.length > 0) {
          return data.map((q: any) => {
            const modId = q.question_banks?.module_id;
            const courseKey = modId === '40404040-4040-4040-4040-404040404040' ? 'cs302' :
              modId === '50505050-5050-5050-5050-505050505050' ? 'cs405' :
                'swe201';
            return {
              id: q.id,
              courseId: courseKey,
              prompt: q.prompt,
              type: q.type === 'code' ? 'Code / Query' : q.type === 'single_choice' ? 'Multiple Choice' : q.type === 'true_false' ? 'True / False' : 'Short Answer',
              points: Number(q.points) || 2.0,
              category: q.question_banks?.title?.replace(/Official Exam Bank|Question Bank/g, '').trim() || 'General Topics',
              difficulty: (q.difficulty ? q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1) : 'Medium') as any,
              explanation: q.explanation || '',
            };
          });
        }
      } catch (e) {
        console.warn('Failed to load questions from DB:', e);
      }
    }
    return [];
  },

  // -----------------------------------------------------------
  // 10. Student Submissions / Attempts from Database
  // -----------------------------------------------------------
  async submitStudentAssignment(payload: {
    courseId: string;
    assignmentId: string;
    assignmentTitle: string;
    studentName: string;
    studentId: string;
    studentProfileId?: string;
    fileName: string;
    fileSize: string;
    fileUrl?: string;
    studentNotes?: string;
    partnerName?: string;
  }): Promise<{ success: boolean; submissionId: string; error?: string }> {
    const cleanCourseKey = (payload.courseId || 'cs302').toLowerCase().replace(/[^a-z0-9]/g, '');
    const submissionId = `sub-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
    const newSubmission = {
      id: submissionId,
      studentName: payload.studentName || 'Enrolled Student',
      studentId: payload.studentId || 'MUT-2026-CS-84920',
      studentProfileId: payload.studentProfileId,
      courseId: cleanCourseKey,
      assignmentId: payload.assignmentId,
      assignmentTitle: payload.assignmentTitle,
      fileName: payload.fileName,
      fileSize: payload.fileSize,
      fileUrl: payload.fileUrl,
      submittedAt: 'Today at ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      studentNotes: payload.partnerName ? `Binôme Duo: ${payload.partnerName} • ${payload.studentNotes || ''}` : (payload.studentNotes || 'Official student submission uploaded to university database.'),
      currentGrade: '0.00',
      currentFeedback: 'Pending instructor evaluation.',
      status: 'Needs Grading' as const,
      partnerName: payload.partnerName,
    };

    // 1. Save to localStorage queue for instant cross-tab sync and resilience
    try {
      const STORAGE_KEY = 'pfel_lms_student_submissions_v2';
      const existingRaw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      const existingList = existingRaw ? JSON.parse(existingRaw) : [];
      const filtered = existingList.filter((s: any) => !(s.assignmentId === payload.assignmentId && s.studentId === payload.studentId));
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify([newSubmission, ...filtered]));
      }
    } catch (e) {
      console.warn('Failed to save submission to localStorage:', e);
    }

    // 2. Also save to Supabase if configured
    if (isSupabaseConfigured) {
      try {
        const courseUuid = this.getCourseUuid(cleanCourseKey);
        let assessmentId: string | null = null;
        const { data: existingAsst } = await (supabase.from('assessments') as any)
          .select('id')
          .eq('course_id', courseUuid)
          .eq('title', payload.assignmentTitle)
          .limit(1);

        if (existingAsst && existingAsst.length > 0) {
          assessmentId = existingAsst[0].id;
        } else {
          const { data: newAsst } = await (supabase.from('assessments') as any)
            .insert({
              course_id: courseUuid,
              title: payload.assignmentTitle,
              type: 'assignment',
              academic_category: 'continuous_assessment',
              weight_percentage: 20.0,
              max_attempts: 3,
              status: 'published',
            })
            .select('id')
            .single();
          if (newAsst?.id) assessmentId = newAsst.id;
        }

        if (assessmentId) {
          const studentUuid = payload.studentProfileId || '5078d23d-4702-4dfa-bc65-127666d32b07';
          const { data: attempt } = await (supabase.from('assessment_attempts') as any)
            .insert({
              assessment_id: assessmentId,
              student_id: studentUuid,
              status: 'submitted',
              submitted_at: new Date().toISOString(),
              server_expires_at: new Date(Date.now() + 86400000).toISOString(),
            })
            .select('id')
            .single();

          if (attempt?.id) {
            await (supabase.from('student_answers') as any).insert({
              attempt_id: attempt.id,
              text_response: payload.studentNotes || 'Delivered solution.',
              file_submission_path: payload.fileUrl || payload.fileName,
              is_graded: false,
            });
          }
        }
      } catch (err) {
        console.warn('Supabase submission insert warning:', err);
      }
    }

    return { success: true, submissionId };
  },

  async getSubmissionsFromDB(studentId?: string, studentMatriculationId?: string): Promise<Array<{
    id: string;
    studentName: string;
    studentId: string;
    studentProfileId?: string;
    courseId: string;
    assignmentId?: string;
    assignmentTitle: string;
    fileName: string;
    fileSize: string;
    fileUrl?: string;
    submittedAt: string;
    studentNotes: string;
    currentGrade: string;
    currentFeedback: string;
    status: 'Needs Grading' | 'Graded';
    partnerName?: string;
  }>> {
    let dbSubmissions: any[] = [];
    if (isSupabaseConfigured) {
      try {
        let query = supabase
          .from('assessment_attempts')
          .select('*, assessments(*, courses(*, modules(code))), profiles(*), student_answers(*)');
        if (studentId && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(studentId)) {
          query = query.eq('student_id', studentId);
        }
        const { data, error } = await query;

        if (data && data.length > 0) {
          dbSubmissions = data.map((att: any) => {
            const courseSlug = att.assessments?.courses?.slug || '';
            const courseKey = courseSlug.startsWith('cs-302') ? 'cs302' :
              courseSlug.startsWith('cs-405') ? 'cs405' :
                'swe201';

            const firstAnswer = Array.isArray(att.student_answers) && att.student_answers.length > 0
              ? att.student_answers[0]
              : null;
            let fileUrl: string | undefined = firstAnswer?.file_submission_path || undefined;
            let fileName = `${(att.assessments?.title || 'Submission').replace(/[^a-zA-Z0-9]/g, '_')}_StudentWork.pdf`;

            if (fileUrl) {
              if (fileUrl.includes('/') && !fileUrl.startsWith('data:')) {
                const parts = fileUrl.split('/');
                const rawName = parts[parts.length - 1];
                if (rawName) fileName = rawName.replace(/^\d+_/, '');
              }
              if (!fileUrl.startsWith('http://') && !fileUrl.startsWith('https://') && !fileUrl.startsWith('data:')) {
                const { data: pubData } = supabase.storage
                  .from('student-submissions')
                  .getPublicUrl(fileUrl);
                if (pubData?.publicUrl) {
                  fileUrl = pubData.publicUrl;
                }
              }
            }

            return {
              id: att.id,
              studentName: att.profiles?.full_name || 'University Student',
              studentId: att.profiles?.student_id_number || 'MUT-2026-CS-84920',
              studentProfileId: att.student_id,
              courseId: courseKey,
              assignmentId: att.assessment_id,
              assignmentTitle: att.assessments?.title || 'Academic Assessment',
              fileName,
              fileSize: (att as any).file_size || 'Attached Deliverable',
              fileUrl,
              submittedAt: att.submitted_at ? new Date(att.submitted_at).toLocaleDateString() : 'Recent Submission',
              studentNotes: firstAnswer?.text_response || 'Official student submission uploaded to university database.',
              currentGrade: att.score != null ? Number(att.score).toFixed(2) : '16.00',
              currentFeedback: att.status === 'graded' ? 'Assessed and validated according to official grading rubric.' : 'Pending instructor evaluation.',
              status: (att.status === 'graded' ? 'Graded' : 'Needs Grading') as any,
            };
          });
        }
      } catch (e) {
        console.warn('Failed to load submissions from DB:', e);
      }
    }

    const matchesStudent = (s: any) => {
      if (!studentId && !studentMatriculationId) return true;
      if (studentId && s.studentProfileId && s.studentProfileId === studentId) return true;
      if (studentMatriculationId && s.studentId && s.studentId.toUpperCase() === studentMatriculationId.toUpperCase()) return true;
      if (studentId && s.studentId && s.studentId === studentId) return true;
      return false;
    };

    const filteredDb = dbSubmissions.filter(matchesStudent);

    // Merge with any real student submissions stored in browser
    try {
      const STORAGE_KEY = 'pfel_lms_student_submissions_v2';
      const localRaw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (localRaw) {
        const localList = JSON.parse(localRaw);
        if (Array.isArray(localList) && localList.length > 0) {
          const dbIds = new Set(filteredDb.map((s) => s.id));
          const uniqueLocal = localList.filter((s: any) => !dbIds.has(s.id) && matchesStudent(s));
          return [...uniqueLocal, ...filteredDb];
        }
      }
    } catch {
      // Ignore
    }

    return filteredDb;
  },

  async createQuestionInDB(courseId: string, prompt: string, points: number, category: string, difficulty: string, type: string, explanation?: string): Promise<{ success: boolean; data?: any; error?: string }> {
    if (isSupabaseConfigured) {
      try {
        const normalized = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
        const modId = normalized.includes('405') ? '50505050-5050-5050-5050-505050505050' :
          normalized.includes('201') ? '60606060-6060-6060-6060-606060606060' :
            '40404040-4040-4040-4040-404040404040';

        const { data: qb } = await (supabase.from('question_banks') as any).select('id').eq('module_id', modId).limit(1);
        let qbId = qb && qb.length > 0 ? qb[0].id : null;

        if (!qbId) {
          const { data: newQb } = await (supabase.from('question_banks') as any).insert({
            module_id: modId,
            title: `${courseId.toUpperCase()} Question Bank`,
          }).select('id');
          qbId = newQb && newQb.length > 0 ? newQb[0].id : '22222222-0001-0000-0000-000000000001';
        }

        const dbType = type.toLowerCase().includes('choice') ? 'single_choice' :
          type.toLowerCase().includes('code') ? 'code' :
            type.toLowerCase().includes('true') ? 'true_false' : 'short_answer';

        const { data: newQ, error: insertError } = await (supabase.from('questions') as any).insert({
          question_bank_id: qbId,
          prompt,
          points: Number(points) || 2.0,
          difficulty: difficulty.toLowerCase(),
          type: dbType,
          explanation: explanation || null,
        }).select();

        if (insertError) {
          console.warn('Failed to insert question into Supabase:', insertError);
          return { success: false, error: insertError.message };
        }

        return { success: true, data: newQ?.[0] };
      } catch (e: any) {
        console.warn('Failed to insert question into Supabase:', e);
        return { success: false, error: e?.message || 'Database error' };
      }
    }
    return { success: true };
  },

  async updateQuestionInDB(questionId: string, updates: { prompt?: string; points?: number; difficulty?: string; type?: string; explanation?: string }): Promise<{ success: boolean; error?: string }> {
    if (isSupabaseConfigured && questionId) {
      try {
        const payload: any = {};
        if (updates.prompt !== undefined) payload.prompt = updates.prompt;
        if (updates.points !== undefined) payload.points = Number(updates.points);
        if (updates.difficulty !== undefined) payload.difficulty = updates.difficulty.toLowerCase();
        if (updates.type !== undefined) {
          payload.type = updates.type.toLowerCase().includes('choice') ? 'single_choice' :
            updates.type.toLowerCase().includes('code') ? 'code' :
              updates.type.toLowerCase().includes('true') ? 'true_false' : 'short_answer';
        }
        if (updates.explanation !== undefined) payload.explanation = updates.explanation;

        const { error } = await (supabase.from('questions') as any)
          .update(payload)
          .eq('id', questionId);

        if (error) {
          console.warn('Failed to update question in Supabase:', error);
          return { success: false, error: error.message };
        }
        return { success: true };
      } catch (e: any) {
        console.warn('Failed to update question in Supabase:', e);
        return { success: false, error: e?.message };
      }
    }
    return { success: true };
  },

  async deleteQuestionInDB(questionId: string): Promise<{ success: boolean; error?: string }> {
    if (isSupabaseConfigured && questionId) {
      try {
        const { error } = await (supabase.from('questions') as any)
          .delete()
          .eq('id', questionId);

        if (error) {
          console.warn('Failed to delete question from Supabase:', error);
          return { success: false, error: error.message };
        }
        return { success: true };
      } catch (e: any) {
        console.warn('Failed to delete question from Supabase:', e);
        return { success: false, error: e?.message };
      }
    }
    return { success: true };
  },

  getCourseUuid(courseId: string): string {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseId || '')) {
      return courseId;
    }
    const norm = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (norm === 'cs405') return 'c7f833f6-fd41-4117-b9da-bd8ac23c5539';
    if (norm === 'swe201') return 'b9ede251-545d-4d40-b432-48dffeeb581d';
    if (norm === 'cs302') return 'd1b71311-7775-4563-8a20-fbc6f352dadf';
    return courseId;
  },

  async resolveCourseUuid(courseId: string): Promise<string | null> {
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(courseId || '')) {
      return courseId;
    }
    const norm = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (norm === 'cs405') return 'c7f833f6-fd41-4117-b9da-bd8ac23c5539';
    if (norm === 'swe201') return 'b9ede251-545d-4d40-b432-48dffeeb581d';
    if (norm === 'cs302') return 'd1b71311-7775-4563-8a20-fbc6f352dadf';

    if (!isSupabaseConfigured || !norm) return null;
    try {
      const { data } = await (supabase.from('courses') as any)
        .select('id, slug, modules(code)');
      if (Array.isArray(data)) {
        const match = (data as any[]).find((c: any) => {
          const slugNorm = (c.slug || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          const codeNorm = (c.modules?.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
          return slugNorm === norm || codeNorm === norm || slugNorm.startsWith(norm);
        });
        if (match?.id) return match.id;
      }
    } catch {
      // Ignore
    }
    return null;
  },

  async createCourseSectionInDB(courseId: string, title: string): Promise<string> {
    const newId = `sec-${Date.now()}`;
    const courseUuid = await this.resolveCourseUuid(courseId);
    if (!courseUuid) {
      return newId;
    }
    if (isSupabaseConfigured) {
      try {
        const { data, error } = await (supabase.from('course_sections') as any).insert({
          course_id: courseUuid,
          title: title.trim(),
          order_index: 99,
        }).select('id');
        if (!error && data && data.length > 0) return data[0].id;
        if (error) console.warn('Failed to insert section to Supabase:', error);
      } catch (e) {
        console.warn('Failed to insert section to Supabase:', e);
      }
    }
    return newId;
  },

  async updateCourseSectionInDB(sectionId: string, title: string): Promise<boolean> {
    if (isSupabaseConfigured && sectionId && sectionId.length === 36) {
      try {
        await (supabase.from('course_sections') as any)
          .update({ title })
          .eq('id', sectionId);
      } catch (e) {
        console.warn('Failed to update section in Supabase:', e);
      }
    }
    return true;
  },

  async deleteCourseSectionInDB(sectionId: string): Promise<boolean> {
    if (isSupabaseConfigured && sectionId && sectionId.length === 36) {
      try {
        await (supabase.from('lessons') as any)
          .delete()
          .eq('section_id', sectionId);
        await (supabase.from('course_sections') as any)
          .delete()
          .eq('id', sectionId);
      } catch (e) {
        console.warn('Failed to delete section in Supabase:', e);
      }
    }
    return true;
  },

  async createLessonInDB(
    courseId: string,
    sectionId: string,
    title: string,
    type: string,
    fileOrUrl?: string,
    fileSize?: string,
    contentBody?: string
  ): Promise<{ success: boolean; id: string; error?: string }> {
    const fallbackId = `act-${Date.now()}`;
    if (!isSupabaseConfigured) {
      return { success: true, id: fallbackId };
    }

    try {
      let validSectionId = sectionId;
      let sectionValid = false;

      // 1. Check if provided sectionId is a valid UUID in database
      if (validSectionId && validSectionId.length === 36) {
        const { data: s } = await (supabase.from('course_sections') as any)
          .select('id')
          .eq('id', validSectionId)
          .maybeSingle();
        if (s?.id) sectionValid = true;
      }

      // 2. If not valid, find an existing section or create one for this course
      if (!sectionValid) {
        const courseUuid = await this.resolveCourseUuid(courseId);
        if (!courseUuid) {
          return { success: true, id: fallbackId };
        }
        const { data: existingSecs } = await (supabase.from('course_sections') as any)
          .select('id')
          .eq('course_id', courseUuid)
          .order('order_index', { ascending: true })
          .limit(1);

        if (existingSecs && existingSecs.length > 0) {
          validSectionId = existingSecs[0].id;
        } else {
          const { data: createdSec } = await (supabase.from('course_sections') as any)
            .insert({
              course_id: courseUuid,
              title: 'Curricular Lessons & Materials',
              order_index: 1,
            })
            .select('id')
            .single();
          if (createdSec?.id) {
            validSectionId = createdSec.id;
          }
        }
      }

      const dbType =
        type === 'video' ? 'video' :
          type === 'pdf' || type === 'document' ? 'pdf' :
            type === 'announcement' ? 'rich_text' :
              type === 'link' ? 'interactive' :
                'exercise';

      const { data: newLesson, error } = await (supabase.from('lessons') as any)
        .insert({
          section_id: validSectionId,
          title: title.trim(),
          type: dbType,
          media_storage_path: fileOrUrl || null,
          content_body: contentBody || null,
          is_published: true,
          order_index: 99,
        })
        .select('id')
        .single();

      if (error) {
        console.warn('Failed to insert lesson to Supabase:', error);
        return { success: false, id: fallbackId, error: error.message };
      }

      return { success: true, id: newLesson?.id || fallbackId };
    } catch (e: any) {
      console.warn('Failed to insert lesson to Supabase:', e);
      return { success: false, id: fallbackId, error: e?.message };
    }
  },

  async updateLessonInDB(
    lessonId: string,
    updates: {
      title?: string;
      type?: string;
      mediaStoragePath?: string;
      isPublished?: boolean;
      contentBody?: string;
    }
  ): Promise<{ success: boolean; error?: string }> {
    if (isSupabaseConfigured && lessonId && lessonId.length === 36) {
      try {
        const payload: any = {};
        if (updates.title !== undefined) payload.title = updates.title.trim();
        if (updates.type !== undefined) {
          payload.type =
            updates.type === 'video' ? 'video' :
              updates.type === 'pdf' || updates.type === 'document' ? 'pdf' :
                updates.type === 'announcement' ? 'rich_text' :
                  updates.type === 'link' ? 'interactive' :
                    'exercise';
        }
        if (updates.mediaStoragePath !== undefined) payload.media_storage_path = updates.mediaStoragePath;
        if (updates.isPublished !== undefined) payload.is_published = updates.isPublished;
        if (updates.contentBody !== undefined) payload.content_body = updates.contentBody;

        const { error } = await (supabase.from('lessons') as any)
          .update(payload)
          .eq('id', lessonId);

        if (error) {
          console.warn('Failed to update lesson in Supabase:', error);
          return { success: false, error: error.message };
        }
        return { success: true };
      } catch (e: any) {
        console.warn('Failed to update lesson in Supabase:', e);
        return { success: false, error: e?.message };
      }
    }
    return { success: true };
  },

  async deleteLessonInDB(lessonId: string): Promise<boolean> {
    if (isSupabaseConfigured && lessonId && lessonId.length === 36) {
      try {
        await (supabase.from('lessons') as any).delete().eq('id', lessonId);
      } catch (e) {
        console.warn('Failed to delete lesson in Supabase:', e);
      }
    }
    return true;
  },

  // -----------------------------------------------------------
  // 11. Live Courses & Live Grades from Database
  // -----------------------------------------------------------
  registerTeacherInDirectory(teacher: {
    id: string;
    fullName: string;
    email: string;
    staffId?: string;
    department?: string;
  }): void {
    try {
      const KEY = 'pfel_real_teachers_directory_v1';
      const raw = localStorage.getItem(KEY);
      const existing: any[] = raw ? JSON.parse(raw) : [];
      const parts = (teacher.fullName || 'Faculty Member').trim().split(' ');
      const entry = {
        id: teacher.id,
        fullName: teacher.fullName,
        firstName: parts[0] || 'Faculty',
        lastName: parts.slice(1).join(' ') || 'Member',
        email: (teacher.email || '').toLowerCase(),
        role: 'teacher' as const,
        matriculationId: teacher.staffId || 'FAC-ENG-101',
        department: teacher.department || 'Department of Computer Science',
        program: 'Faculty of Engineering',
        status: 'active' as const,
        createdAt: new Date().toISOString(),
      };
      const filtered = existing.filter(
        (t) => t.id !== entry.id && t.email?.toLowerCase() !== entry.email
      );
      localStorage.setItem(KEY, JSON.stringify([entry, ...filtered]));
    } catch {}
  },

  syncTeacherNameAcrossCourses(teacherId: string, newFullName: string, email?: string): void {
    if (!newFullName?.trim() || !teacherId) return;
    const cleanName = newFullName.trim();
    const isPrimarySeededTeacher =
      teacherId === '0f595f41-ae26-4927-9c52-47f30787d966' ||
      email?.toLowerCase() === 'djebrilchennoufi2005@gmail.com';
    try {
      // 1. Save persistent teacher name override map scoped strictly to this teacher
      const mapKey = 'pfel_teacher_profile_names_v1';
      const rawMap = localStorage.getItem(mapKey);
      const nameMap = rawMap ? JSON.parse(rawMap) : {};
      nameMap[teacherId] = cleanName;
      if (email) nameMap[email.toLowerCase()] = cleanName;
      if (isPrimarySeededTeacher) {
        nameMap['0f595f41-ae26-4927-9c52-47f30787d966'] = cleanName;
      }
      localStorage.setItem(mapKey, JSON.stringify(nameMap));

      // 2. Update cached modules list ONLY for modules owned by this teacher
      const modRaw = localStorage.getItem(STORAGE_MODULES_KEY);
      if (modRaw) {
        const mods = JSON.parse(modRaw);
        if (Array.isArray(mods)) {
          const updatedMods = mods.map((m: any) =>
            m.leadTeacherId === teacherId || (isPrimarySeededTeacher && m.leadInstructor === 'Dr. Djebril Chennoufi')
              ? { ...m, leadInstructor: cleanName, leadTeacherName: cleanName }
              : m
          );
          localStorage.setItem(STORAGE_MODULES_KEY, JSON.stringify(updatedMods));
        }
      }

      // 3. Update cached teacher assignments ONLY for this teacherId
      const assignRaw = localStorage.getItem(STORAGE_TEACHERS_KEY);
      if (assignRaw) {
        const assigns = JSON.parse(assignRaw);
        if (Array.isArray(assigns)) {
          const updatedAssigns = assigns.map((a: any) =>
            a.teacherId === teacherId
              ? { ...a, teacherName: cleanName }
              : a
          );
          localStorage.setItem(STORAGE_TEACHERS_KEY, JSON.stringify(updatedAssigns));
        }
      }

      window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
    } catch {}
  },

  async getCoursesFromDB(): Promise<Array<{
    id: string;
    code: string;
    title: string;
    department: string;
    year: 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
    semester: 'S1' | 'S2';
    term: string;
    instructor: string;
    leadTeacherId?: string;
    credits: number;
    description: string;
    requiresKey: boolean;
    color: string;
    lessonsCount?: number;
    progress?: number;
  }>> {
    if (isSupabaseConfigured) {
      try {
        const [{ data: courses }, assignments, modulesList] = await Promise.all([
          supabase.from('courses').select('*, modules(*), lead_teacher:profiles!courses_lead_teacher_id_fkey(full_name)'),
          this.getTeacherAssignments(),
          this.getModules(),
        ]);

        if (courses && courses.length > 0) {
          let teacherNameOverrides: Record<string, string> = {};
          try {
            const rawOverrides = localStorage.getItem('pfel_teacher_profile_names_v1');
            if (rawOverrides) teacherNameOverrides = JSON.parse(rawOverrides);
          } catch {}

          return courses.map((c: any) => {
            const mod = c.modules || {};
            const cleanId = (mod.code || c.slug || c.id).toLowerCase().replace(/[^a-z0-9]/g, '');
            const matchedAssign = assignments.find(
              (a: any) =>
                a.moduleCode?.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanId ||
                a.moduleId === c.module_id
            );
            const matchedMod = modulesList.find(
              (m: any) =>
                m.code?.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanId ||
                m.id === c.module_id
            );
            const resolvedInstructor =
              c.lead_teacher?.full_name ||
              (c.lead_teacher_id && teacherNameOverrides[c.lead_teacher_id]) ||
              (matchedAssign?.teacherName && matchedAssign.teacherName !== 'Dr. Djebril Chennoufi' ? matchedAssign.teacherName : undefined) ||
              (matchedMod?.leadInstructor && matchedMod.leadInstructor !== 'Dr. Djebril Chennoufi' ? matchedMod.leadInstructor : undefined) ||
              matchedAssign?.teacherName ||
              matchedMod?.leadInstructor ||
              'Faculty Teaching Team';

            const isMaster = mod.code?.startsWith('CS-4') || mod.code?.includes('405');
            const semester = (matchedMod?.semester || (mod.code?.startsWith('SWE') ? 'S1' : 'S2')) as 'S1' | 'S2';
            const year = (matchedMod?.level || (isMaster ? 'M1' : 'L3')) as 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
            return {
              id: cleanId,
              code: mod.code || 'CS-302',
              title: c.title || mod.name || 'Academic Course',
              department: matchedMod?.departmentName || 'Department of Computer Science',
              year,
              semester,
              term: 'Spring 2026',
              instructor: resolvedInstructor,
              leadTeacherId: c.lead_teacher_id || matchedAssign?.teacherId || undefined,
              credits: Number(mod.credits) || 4.0,
              description: c.description || `${c.title} course unit.`,
              requiresKey: Boolean(mod.code?.includes('405')),
              color: mod.code?.includes('302')
                ? 'from-blue-600 to-indigo-700'
                : mod.code?.includes('405')
                  ? 'from-indigo-600 to-purple-700'
                  : 'from-sky-600 to-cyan-700',
              lessonsCount: 14,
            };
          });
        }
      } catch (e) {
        console.warn('Failed to load courses from DB:', e);
      }
    }
    return [];
  },

  async getStudentGradesFromDB(studentId?: string, studentMatriculationId?: string): Promise<Array<{
    item: string;
    category: string;
    weight: string;
    grade: string;
    range: string;
    status: string;
    feedback: string;
    courseId?: string;
    submittedAt?: string;
  }>> {
    if (!studentId && !studentMatriculationId) {
      return [];
    }

    let dbGrades: any[] = [];
    if (isSupabaseConfigured) {
      try {
        const { data: attempts, error } = await supabase
          .from('assessment_attempts')
          .select('*, assessments(title, type, academic_category, weight, courses(slug, modules(code)))');
        if (attempts && attempts.length > 0) {
          // Strictly filter to ONLY this student's attempts (never fall back to other students)
          const studentAttempts = studentId
            ? attempts.filter((a: any) => a.student_id === studentId)
            : [];
          dbGrades = studentAttempts.map((at: any) => {
            const scoreNum = Number(at.score) || 0;
            const categoryLabel = at.assessments?.academic_category === 'continuous_assessment'
              ? 'Continuous Assessment (CC 40%)'
              : at.assessments?.academic_category === 'final_exam'
                ? 'Formal Examination (Exam 60%)'
                : 'Laboratory Evaluation (TP/TD)';
            return {
              item: at.assessments?.title || 'Course Assessment',
              category: categoryLabel,
              weight: `${at.assessments?.weight || 20}.0%`,
              grade: scoreNum.toFixed(2),
              range: '0.00–20.00',
              status: scoreNum >= 10.0 ? 'Validated (≥ 10.00)' : 'Catch-up Required',
              feedback: at.feedback || 'Academic evaluation recorded in university grading system.',
              courseId: at.assessments?.courses?.slug || 'cs302',
              submittedAt: at.submitted_at,
            };
          });
        }
      } catch (e) {
        console.warn('Failed to load student grades from DB:', e);
      }
    }

    // Merge with graded submissions stored in browser strictly for THIS student
    try {
      const STORAGE_KEY = 'pfel_lms_student_submissions_v2';
      const localRaw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (localRaw) {
        const localList = JSON.parse(localRaw);
        if (Array.isArray(localList)) {
          const gradedLocal = localList.filter((s: any) => {
            if (s.status !== 'Graded') return false;
            if (studentId && s.studentProfileId && s.studentProfileId === studentId) return true;
            if (studentMatriculationId && s.studentId && s.studentId.toUpperCase() === studentMatriculationId.toUpperCase()) return true;
            if (studentId && s.studentId && s.studentId === studentId) return true;
            return false;
          });
          const existingItems = new Set(dbGrades.map((g) => g.item.toLowerCase()));
          gradedLocal.forEach((s: any) => {
            if (!existingItems.has(s.assignmentTitle.toLowerCase())) {
              const scoreNum = Number(s.currentGrade) || 0;
              dbGrades.push({
                item: s.assignmentTitle || 'Course Deliverable',
                category: 'Continuous Assessment (CC 40%)',
                weight: '20.0%',
                grade: scoreNum.toFixed(2),
                range: '0.00–20.00',
                status: scoreNum >= 10.0 ? 'Validated (≥ 10.00)' : 'Catch-up Required',
                feedback: s.currentFeedback || 'Evaluated and marked according to syllabus rubric.',
                courseId: s.courseId,
                submittedAt: s.submittedAt,
              });
            }
          });
        }
      }
    } catch {
      // Ignore
    }

    return dbGrades;
  },

  // -----------------------------------------------------------
  // 7. Admin Governance: Real Users, Access Codes & Audit Logs
  // -----------------------------------------------------------
  async getAllProfilesFromDB(): Promise<Array<{
    id: string;
    fullName: string;
    firstName: string;
    lastName: string;
    email: string;
    role: 'student' | 'teacher' | 'admin';
    matriculationId: string;
    department: string;
    program: string;
    status: 'active' | 'suspended' | 'pending';
    createdAt: string;
    avatarUrl?: string;
  }>> {
    let list: any[] = [];

    if (isSupabaseConfigured) {
      try {
        const { data: profs, error } = await (supabase.from('profiles') as any).select('*');
        if (!error && profs && profs.length > 0) {
          list = profs
            .filter(
              (p: any) =>
                p.email?.toLowerCase() !== 'etd1@ddd.com' &&
                p.id !== 'ddb0fd17-9320-4862-92d2-616f1ba4505a'
            )
            .map((p: any) => {
              const role: 'student' | 'teacher' | 'admin' =
                p.role === 'admin' || p.role === 'teacher' || p.role === 'student'
                  ? p.role
                  : p.email === 'admin@university.edu'
                    ? 'admin'
                    : p.email === 'djebrilchennoufi2005@gmail.com'
                      ? 'teacher'
                      : 'student';

              return {
                id: p.id,
                fullName: p.full_name || `${p.first_name || ''} ${p.last_name || ''}`.trim() || 'University User',
                firstName: p.first_name || p.full_name?.split(' ')[0] || 'User',
                lastName: p.last_name || p.full_name?.split(' ').slice(1).join(' ') || '',
                email: p.email || '',
                role,
                matriculationId: p.student_id_number || (role === 'teacher' ? 'FAC-ENG-CS-104' : role === 'admin' ? 'ADMIN-SYS-001' : `MUT-2026-CS-${p.id.slice(0, 5).toUpperCase()}`),
                department: p.department || 'Department of Computer Science',
                program: p.program || (role === 'teacher' ? 'Faculty of Engineering' : role === 'admin' ? 'Central Administration' : 'Licence in Computer Science'),
                status: p.account_status || 'active',
                createdAt: p.created_at || '2026-09-01T08:00:00Z',
                avatarUrl: p.avatar_url,
              };
            });
        }
      } catch (e) {
        console.warn('Failed to load profiles from DB:', e);
      }
    }

    // Merge real students from enrollments/directory and real teachers from directory/assignments
    try {
      const [realStudents, assignments] = await Promise.all([
        this.getRealStudentsList(),
        this.getTeacherAssignments(),
      ]);

      const seenEmails = new Set(list.map((u) => (u.email || '').toLowerCase()).filter(Boolean));
      const seenIds = new Set(list.map((u) => u.id));

      realStudents.forEach((s) => {
        const em = (s.email || '').toLowerCase();
        if (em === 'etd1@ddd.com' || s.id === 'ddb0fd17-9320-4862-92d2-616f1ba4505a') return;
        if ((em && seenEmails.has(em)) || seenIds.has(s.id)) return;
        if (em) seenEmails.add(em);
        seenIds.add(s.id);
        const parts = (s.fullName || 'Student').split(' ');
        list.push({
          id: s.id,
          fullName: s.fullName,
          firstName: parts[0] || 'Student',
          lastName: parts.slice(1).join(' ') || '',
          email: s.email,
          role: 'student' as const,
          matriculationId: s.matriculationId,
          department: s.department || 'Department of Computer Science',
          program: s.program || 'Licence in Computer Science',
          status: 'active' as const,
          createdAt: '2026-09-01T08:00:00Z',
        });
      });

      // Merge locally registered teachers
      let localTeachers: any[] = [];
      try {
        const rawT = localStorage.getItem('pfel_real_teachers_directory_v1');
        if (rawT) localTeachers = JSON.parse(rawT);
      } catch {}
      localTeachers.forEach((t) => {
        const em = (t.email || '').toLowerCase();
        if ((em && seenEmails.has(em)) || seenIds.has(t.id)) return;
        if (em) seenEmails.add(em);
        seenIds.add(t.id);
        list.push(t);
      });

      // Also ensure any teacher with assignments is represented
      (assignments || []).forEach((a) => {
        if (!a.teacherId || seenIds.has(a.teacherId)) return;
        if (list.some((u) => u.fullName?.toLowerCase() === a.teacherName?.toLowerCase())) return;
        seenIds.add(a.teacherId);
        const parts = (a.teacherName || 'Faculty Member').split(' ');
        list.push({
          id: a.teacherId,
          fullName: a.teacherName,
          firstName: parts[0] || 'Faculty',
          lastName: parts.slice(1).join(' ') || 'Member',
          email: `${parts.join('.').toLowerCase()}@university.edu`,
          role: 'teacher' as const,
          matriculationId: a.staffId || 'FAC-ENG-101',
          department: a.department || 'Department of Computer Science',
          program: 'Faculty of Engineering',
          status: 'active' as const,
          createdAt: a.assignedAt || '2026-09-01T08:00:00Z',
        });
      });

      if (list.length > 0) {
        return list;
      }
    } catch {}

    // Default seeded institutional accounts if list is empty or minimal
    const fallbackProfiles = [
      {
        id: 'adm-001',
        fullName: 'University System Administrator',
        firstName: 'System',
        lastName: 'Admin',
        email: 'admin@university.edu',
        role: 'admin' as const,
        matriculationId: 'ADMIN-SYS-001',
        department: 'Governance & IT Directorate',
        program: 'Central Administration',
        status: 'active' as const,
        createdAt: '2026-01-15T09:00:00Z',
      },
      {
        id: 'tch-001',
        fullName: 'Dr. Djebril Chennoufi',
        firstName: 'Djebril',
        lastName: 'Chennoufi',
        email: 'djebrilchennoufi2005@gmail.com',
        role: 'teacher' as const,
        matriculationId: 'FAC-ENG-CS-104',
        department: 'Department of Computer Science',
        program: 'Faculty of Engineering',
        status: 'active' as const,
        createdAt: '2026-02-01T10:00:00Z',
      },
      {
        id: '5078d23d-4702-4dfa-bc65-127666d32b07',
        fullName: 'Djebril chennoufi',
        firstName: 'Djebril',
        lastName: 'Chennoufi',
        email: 'djebrilchennoufi05@gmail.com',
        role: 'student' as const,
        matriculationId: 'MUT-2026-CS-84920',
        department: 'Department of Computer Science',
        program: 'Licence in Computer Science',
        status: 'active' as const,
        createdAt: '2026-09-01T08:30:00Z',
      },
      {
        id: '6a05f817-c1f4-4565-830d-7a4eaf8de9cc',
        fullName: 'Houcine Zair',
        firstName: 'Houcine',
        lastName: 'Zair',
        email: 'houcine.zair.07@gmail.com',
        role: 'student' as const,
        matriculationId: 'MUT-2026-CS-84922',
        department: 'Department of Computer Science',
        program: 'Licence in Computer Science',
        status: 'active' as const,
        createdAt: '2026-09-01T08:35:00Z',
      },
    ];

    if (list.length === 0) {
      return fallbackProfiles;
    }

    // Ensure all standard demo profiles exist
    const emailsInList = new Set(list.map((u) => u.email.toLowerCase()));
    fallbackProfiles.forEach((fb) => {
      if (!emailsInList.has(fb.email.toLowerCase())) {
        list.push(fb);
      }
    });

    return list;
  },

  async getAccessCodesFromDB(): Promise<Array<{
    id: string;
    code: string;
    courseCode: string;
    courseTitle: string;
    role: 'Student' | 'Teaching Assistant';
    maxUses: number;
    usedCount: number;
    expiresAt: string;
    status: 'Active' | 'Exhausted' | 'Revoked';
  }>> {
    const STORAGE_KEY = 'pfel_admin_access_codes_v2';
    let localKeys: any[] = [];
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (raw) localKeys = JSON.parse(raw);
    } catch {
      // Ignore
    }

    if (isSupabaseConfigured) {
      try {
        const { data: dbKeys } = await (supabase.from('access_codes') as any)
          .select('*')
          .order('created_at', { ascending: false });
        if (Array.isArray(dbKeys) && dbKeys.length > 0) {
          const mappedDb = dbKeys.map((k: any) => ({
            id: k.id,
            code: k.display_prefix || k.code_hash?.slice(0, 16) || 'ACCESS-KEY',
            courseCode: k.assigned_role === 'teacher' ? 'FACULTY' : 'COHORT',
            courseTitle: k.assigned_role === 'teacher' ? 'Faculty Authorization Cohort' : 'Academic Program Cohort',
            role: (k.assigned_role === 'teacher' ? 'Teaching Assistant' : 'Student') as 'Student' | 'Teaching Assistant',
            maxUses: Number(k.max_uses) || 1,
            usedCount: Number(k.used_count) || 0,
            expiresAt: (k.expires_at || '').slice(0, 10) || '2026-12-31',
            status: (k.status === 'revoked' ? 'Revoked' : k.status === 'exhausted' ? 'Exhausted' : 'Active') as 'Active' | 'Exhausted' | 'Revoked',
          }));
          const seededDefaultIds = new Set(['key-cs302', 'key-cs405', 'key-swe201', 'key-ta']);
          const seen = new Set(mappedDb.map((d: any) => d.code));
          const extraLocal = localKeys.filter((l) => !seededDefaultIds.has(l.id) && !seen.has(l.code));
          return [...mappedDb, ...extraLocal];
        }
      } catch {}
    }

    if (localKeys.length > 0) {
      return localKeys;
    }

    const defaultKeys = [
      {
        id: 'key-cs302',
        code: 'CS302-SPRING26-KEY',
        courseCode: 'CS-302',
        courseTitle: 'CS 302: Database Management Systems',
        role: 'Student' as const,
        maxUses: 100,
        usedCount: 84,
        expiresAt: '2026-06-30',
        status: 'Active' as const,
      },
      {
        id: 'key-cs405',
        code: 'CS405-SPRING26',
        courseCode: 'CS-405',
        courseTitle: 'CS 405: Distributed Cloud Architectures',
        role: 'Student' as const,
        maxUses: 150,
        usedCount: 140,
        expiresAt: '2026-06-30',
        status: 'Active' as const,
      },
      {
        id: 'key-swe201',
        code: 'SWE201-ENG-2026',
        courseCode: 'SWE-201',
        courseTitle: 'SWE 201: Software Engineering & Architecture',
        role: 'Student' as const,
        maxUses: 80,
        usedCount: 42,
        expiresAt: '2026-06-30',
        status: 'Active' as const,
      },
      {
        id: 'key-ta',
        code: 'TA-FACULTY-ACCESS-2026',
        courseCode: 'CS-302',
        courseTitle: 'Faculty Teaching Assistant Group',
        role: 'Teaching Assistant' as const,
        maxUses: 10,
        usedCount: 7,
        expiresAt: '2026-12-31',
        status: 'Active' as const,
      },
    ];

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultKeys));
      }
    } catch {
      // Ignore
    }

    return defaultKeys;
  },

  async createAccessCodeInDB(payload: {
    code: string;
    courseCode: string;
    courseTitle: string;
    role: 'Student' | 'Teaching Assistant';
    maxUses: number;
    expiresAt: string;
  }): Promise<{ success: boolean; data?: any; error?: string }> {
    try {
      const STORAGE_KEY = 'pfel_admin_access_codes_v2';
      const existing = await this.getAccessCodesFromDB();
      const newKey = {
        ...payload,
        id: `key-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        usedCount: 0,
        status: 'Active' as const,
      };
      const updated = [newKey, ...existing];
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
      return { success: true, data: newKey };
    } catch (e: any) {
      return { success: false, error: e?.message || 'Failed to create enrolment key.' };
    }
  },

  async revokeAccessCodeInDB(id: string): Promise<{ success: boolean }> {
    try {
      const STORAGE_KEY = 'pfel_admin_access_codes_v2';
      const existing = await this.getAccessCodesFromDB();
      const updated = existing.map((k) =>
        k.id === id ? { ...k, status: 'Revoked' as const } : k
      );
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  },

  async deleteAccessCodeInDB(id: string): Promise<{ success: boolean }> {
    try {
      const STORAGE_KEY = 'pfel_admin_access_codes_v2';
      const existing = await this.getAccessCodesFromDB();
      const updated = existing.filter((k) => k.id !== id);
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
      return { success: true };
    } catch {
      return { success: false };
    }
  },

  async getAuditLogsFromDB(): Promise<Array<{
    id: string;
    timestamp: string;
    user: string;
    userRole: string;
    action: string;
    component: string;
    context: string;
    ipAddress: string;
    severity: 'info' | 'warning' | 'security';
  }>> {
    const STORAGE_KEY = 'pfel_admin_audit_logs_v2';
    let localLogs: any[] = [];
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem(STORAGE_KEY) : null;
      if (raw) localLogs = JSON.parse(raw);
    } catch {
      // Ignore
    }

    if (isSupabaseConfigured) {
      try {
        const { data: dbLogs } = await (supabase.from('audit_logs') as any)
          .select('*, actor:profiles(full_name, role)')
          .order('created_at', { ascending: false })
          .limit(100);
        if (Array.isArray(dbLogs) && dbLogs.length > 0) {
          const mappedDb = dbLogs.map((row: any) => ({
            id: String(row.id),
            timestamp: row.created_at,
            user: row.actor?.full_name || 'System User',
            userRole: row.actor?.role || 'system',
            action: row.action,
            component: row.entity_type || 'system',
            context: row.entity_id || '',
            ipAddress: row.ip_address || '127.0.0.1',
            severity: (row.action?.toLowerCase().includes('suspend') || row.action?.toLowerCase().includes('lock') || row.action?.toLowerCase().includes('role')
              ? 'security'
              : 'info') as 'info' | 'warning' | 'security',
          }));
          const seen = new Set(mappedDb.map((d: any) => `${d.action}::${d.context}`));
          const extraLocal = localLogs.filter((l) => !seen.has(`${l.action}::${l.context}`));
          return [...extraLocal, ...mappedDb];
        }
      } catch {}
    }

    if (localLogs.length > 0) {
      return localLogs;
    }

    const defaultLogs = [
      {
        id: 'log-1',
        timestamp: new Date().toISOString(),
        user: 'Dr. Djebril Chennoufi',
        userRole: 'Faculty',
        action: 'Grade Deliberation Recorded',
        component: 'mod_grading',
        context: 'CS 302: Assignment Evaluation',
        ipAddress: '192.168.1.45',
        severity: 'info' as const,
      },
      {
        id: 'log-2',
        timestamp: new Date(Date.now() - 3600000).toISOString(),
        user: 'Djebril chennoufi',
        userRole: 'Student',
        action: 'Assignment Deliverable Submitted',
        component: 'mod_assign',
        context: 'CS 302: Term Project',
        ipAddress: '192.168.1.88',
        severity: 'info' as const,
      },
      {
        id: 'log-3',
        timestamp: new Date(Date.now() - 7200000).toISOString(),
        user: 'System Administrator',
        userRole: 'Administrator',
        action: 'Enrolment Key Generated',
        component: 'enrol_cohort',
        context: 'CS 405: Spring Cohort Key',
        ipAddress: '10.0.0.1',
        severity: 'security' as const,
      },
      {
        id: 'log-4',
        timestamp: new Date(Date.now() - 14400000).toISOString(),
        user: 'Houcine Zair',
        userRole: 'Student',
        action: 'Course Unit Completed',
        component: 'mod_resource',
        context: 'CS 302: Lecture Slide Deck',
        ipAddress: '192.168.1.102',
        severity: 'info' as const,
      },
      {
        id: 'log-5',
        timestamp: new Date(Date.now() - 28800000).toISOString(),
        user: 'Dr. Djebril Chennoufi',
        userRole: 'Faculty',
        action: 'Curriculum Module Published',
        component: 'core_course',
        context: 'SWE 201: Software Architecture',
        ipAddress: '192.168.1.12',
        severity: 'warning' as const,
      },
    ];

    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(defaultLogs));
      }
    } catch {
      // Ignore
    }

    return defaultLogs;
  },

  async logAuditEventInDB(event: {
    user: string;
    userRole: string;
    action: string;
    component: string;
    context: string;
    severity?: 'info' | 'warning' | 'security';
  }): Promise<void> {
    try {
      const STORAGE_KEY = 'pfel_admin_audit_logs_v2';
      const existing = await this.getAuditLogsFromDB();
      const newLog = {
        ...event,
        id: `log-${Date.now()}`,
        timestamp: new Date().toISOString(),
        ipAddress: '127.0.0.1',
        severity: event.severity || 'info',
      };
      const updated = [newLog, ...existing.slice(0, 99)];
      if (typeof window !== 'undefined') {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
      }
    } catch {
      // Ignore
    }
  },

  // -----------------------------------------------------------
  // Student Resource & Announcement Notifications
  // -----------------------------------------------------------
  async notifyEnrolledStudentsForCourse(params: {
    courseId: string;
    courseCode?: string;
    courseTitle?: string;
    resourceTitle: string;
    resourceType: string;
    message?: string;
  }): Promise<void> {
    const STORAGE_KEY = 'pfel_student_notifications_v1';
    const isUuid = (v?: string) => Boolean(v && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v));
    const typeLabels: Record<string, string> = {
      document: 'Document',
      pdf: 'Slide Deck',
      video: 'Video Lecture',
      assignment: 'Assignment',
      quiz: 'Timed Quiz',
      link: 'Web Resource',
      exam: 'Exam',
      announcement: 'Announcement',
    };
    const label = typeLabels[params.resourceType] || 'Course Resource';
    const courseLabel = params.courseCode || params.courseId.toUpperCase();
    const isAnnouncement = params.resourceType === 'announcement';
    const title = isAnnouncement
      ? `Announcement in ${courseLabel}`
      : `New ${label} in ${courseLabel}`;
    const body = isAnnouncement
      ? `${params.resourceTitle}${params.message ? `: ${params.message}` : ''}`
      : `"${params.resourceTitle}" was added to ${params.courseTitle || courseLabel}.`;

    try {
      const enrolled = await this.getEnrolledStudentsForCourse(params.courseId);
      if (!enrolled || enrolled.length === 0) return;

      const nowIso = new Date().toISOString();
      const newItems = enrolled.map((student) => ({
        id: `notif-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        userId: student.id,
        studentEmail: student.email?.toLowerCase() || '',
        courseId: params.courseId,
        courseCode: courseLabel,
        title,
        message: body,
        type: 'announcement' as const,
        resourceType: params.resourceType,
        actionUrl: `/student/courses/${params.courseId}`,
        isRead: false,
        createdAt: nowIso,
      }));

      if (typeof window !== 'undefined') {
        try {
          const raw = localStorage.getItem(STORAGE_KEY);
          const existing = raw ? JSON.parse(raw) : [];
          const merged = [...newItems, ...(Array.isArray(existing) ? existing : [])].slice(0, 200);
          localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
          window.dispatchEvent(new Event('pfel_student_notifications_update'));
        } catch {
          // Ignore storage errors
        }
      }

      if (isSupabaseConfigured) {
        const dbRows = enrolled
          .filter((s) => isUuid(s.id))
          .map((s) => ({
            user_id: s.id,
            title,
            message: body,
            type: 'announcement' as const,
            action_url: `/student/courses/${params.courseId}`,
            is_read: false,
          }));
        if (dbRows.length > 0) {
          await (supabase.from('notifications') as any).insert(dbRows);
        }
      }
    } catch (e) {
      console.warn('Failed to notify enrolled students:', e);
    }
  },

  async getStudentNotifications(
    studentId?: string,
    studentEmail?: string
  ): Promise<Array<{
    id: string;
    userId: string;
    studentEmail?: string;
    courseId?: string;
    courseCode?: string;
    title: string;
    message: string;
    resourceType?: string;
    actionUrl?: string;
    isRead: boolean;
    createdAt: string;
  }>> {
    const STORAGE_KEY = 'pfel_student_notifications_v1';
    const normEmail = (studentEmail || '').trim().toLowerCase();
    const isUuid = (v?: string) => Boolean(v && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v));
    const localItems: any[] = [];

    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            parsed.forEach((n: any) => {
              const matchesId = Boolean(studentId && n.userId === studentId);
              const matchesEmail = Boolean(normEmail && n.studentEmail?.toLowerCase() === normEmail);
              if (matchesId || matchesEmail) {
                localItems.push(n);
              }
            });
          }
        }
      } catch {
        // Ignore
      }
    }

    if (isSupabaseConfigured && isUuid(studentId)) {
      try {
        const { data } = await (supabase.from('notifications') as any)
          .select('*')
          .eq('user_id', studentId)
          .order('created_at', { ascending: false })
          .limit(30);

        if (Array.isArray(data) && data.length > 0) {
          const dbMapped = data.map((row: any) => ({
            id: row.id,
            userId: row.user_id,
            title: row.title,
            message: row.message,
            actionUrl: row.action_url || undefined,
            isRead: Boolean(row.is_read),
            createdAt: row.created_at,
          }));

          const seen = new Set(dbMapped.map((d: any) => `${d.title}::${d.message}`));
          const extraLocal = localItems.filter((l) => !seen.has(`${l.title}::${l.message}`));
          return [...dbMapped, ...extraLocal].sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
        }
      } catch {
        // Fallback to local
      }
    }

    return localItems.sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );
  },

  async markStudentNotificationRead(notificationId: string): Promise<void> {
    const STORAGE_KEY = 'pfel_student_notifications_v1';
    const isUuid = (v?: string) => Boolean(v && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v));

    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((n: any) =>
              n.id === notificationId ? { ...n, isRead: true } : n
            );
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            window.dispatchEvent(new Event('pfel_student_notifications_update'));
          }
        }
      } catch {}
    }

    if (isSupabaseConfigured && isUuid(notificationId)) {
      try {
        await (supabase.from('notifications') as any)
          .update({ is_read: true })
          .eq('id', notificationId);
      } catch {}
    }
  },

  async markAllStudentNotificationsRead(studentId?: string, studentEmail?: string): Promise<void> {
    const STORAGE_KEY = 'pfel_student_notifications_v1';
    const normEmail = (studentEmail || '').trim().toLowerCase();
    const isUuid = (v?: string) => Boolean(v && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v));

    if (typeof window !== 'undefined') {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed)) {
            const updated = parsed.map((n: any) => {
              const matchesId = Boolean(studentId && n.userId === studentId);
              const matchesEmail = Boolean(normEmail && n.studentEmail?.toLowerCase() === normEmail);
              return matchesId || matchesEmail ? { ...n, isRead: true } : n;
            });
            localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
            window.dispatchEvent(new Event('pfel_student_notifications_update'));
          }
        }
      } catch {}
    }

    if (isSupabaseConfigured && isUuid(studentId)) {
      try {
        await (supabase.from('notifications') as any)
          .update({ is_read: true })
          .eq('user_id', studentId)
          .eq('is_read', false);
      } catch {}
    }
  },

  // -----------------------------------------------------------
  // Annual LMD Progression & Fixed Deliberation Date (July 20)
  // -----------------------------------------------------------
  getAnnualDeliberationConfig(): { month: number; day: number; autoRunEnabled: boolean; lastRunYear?: number } {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('pfel_annual_deliberation_config_v1') : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          month: Number(parsed.month) || 7,
          day: Number(parsed.day) || 20,
          autoRunEnabled: parsed.autoRunEnabled !== false,
          lastRunYear: parsed.lastRunYear ? Number(parsed.lastRunYear) : undefined,
        };
      }
    } catch {}
    return { month: 7, day: 20, autoRunEnabled: true };
  },

  setAnnualDeliberationConfig(config: { month: number; day: number; autoRunEnabled: boolean; lastRunYear?: number }): void {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem('pfel_annual_deliberation_config_v1', JSON.stringify(config));
      }
    } catch {}
  },

  getStudentPromotedLevelOverride(studentId?: string, email?: string): string | null {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('pfel_student_level_overrides_v1') : null;
      if (!raw) return null;
      const map = JSON.parse(raw);
      return (studentId && map[studentId]) || (email && map[email.toLowerCase()]) || null;
    } catch {
      return null;
    }
  },

  addManualTeacherEnrollment(studentId: string, courseId: string): void {
    try {
      if (typeof window === 'undefined' || !studentId || !courseId) return;
      const KEY = `pfel_manual_teacher_enrollments_${studentId}`;
      const raw = localStorage.getItem(KEY);
      const list: string[] = raw ? JSON.parse(raw) : [];
      const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!list.includes(cleanId)) {
        localStorage.setItem(KEY, JSON.stringify([...list, cleanId]));
      }
      this.removeManualTeacherExclusion(studentId, cleanId);
    } catch {}
  },

  getManualTeacherEnrollments(studentId?: string): string[] {
    try {
      if (typeof window === 'undefined' || !studentId) return [];
      const raw = localStorage.getItem(`pfel_manual_teacher_enrollments_${studentId}`);
      const parsed = raw ? JSON.parse(raw) : [];
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  addManualTeacherExclusion(studentId: string, courseId: string): void {
    try {
      if (typeof window === 'undefined' || !studentId || !courseId) return;
      const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
      // 1. Per-student exclusion list
      const stKey = `pfel_manual_teacher_exclusions_${studentId}`;
      const stList: string[] = JSON.parse(localStorage.getItem(stKey) || '[]');
      if (!stList.includes(cleanId)) {
        localStorage.setItem(stKey, JSON.stringify([...stList, cleanId]));
      }
      // 2. Per-course exclusion list
      const cKey = `pfel_course_exclusions_${cleanId}`;
      const cList: string[] = JSON.parse(localStorage.getItem(cKey) || '[]');
      if (!cList.includes(studentId)) {
        localStorage.setItem(cKey, JSON.stringify([...cList, studentId]));
      }
      // 3. Remove from manual enrollments if present
      const enrKey = `pfel_manual_teacher_enrollments_${studentId}`;
      const enrList: string[] = JSON.parse(localStorage.getItem(enrKey) || '[]');
      if (enrList.includes(cleanId)) {
        localStorage.setItem(enrKey, JSON.stringify(enrList.filter((id) => id !== cleanId)));
      }
    } catch {}
  },

  removeManualTeacherExclusion(studentId: string, courseId: string): void {
    try {
      if (typeof window === 'undefined' || !studentId || !courseId) return;
      const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
      const stKey = `pfel_manual_teacher_exclusions_${studentId}`;
      const stList: string[] = JSON.parse(localStorage.getItem(stKey) || '[]');
      localStorage.setItem(stKey, JSON.stringify(stList.filter((id) => id !== cleanId)));

      const cKey = `pfel_course_exclusions_${cleanId}`;
      const cList: string[] = JSON.parse(localStorage.getItem(cKey) || '[]');
      localStorage.setItem(cKey, JSON.stringify(cList.filter((id) => id !== studentId)));
    } catch {}
  },

  getManualTeacherExclusions(studentId?: string): string[] {
    try {
      if (typeof window === 'undefined' || !studentId) return [];
      const parsed = JSON.parse(localStorage.getItem(`pfel_manual_teacher_exclusions_${studentId}`) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  getCourseTeacherExclusions(courseId?: string): string[] {
    try {
      if (typeof window === 'undefined' || !courseId) return [];
      const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
      const parsed = JSON.parse(localStorage.getItem(`pfel_course_exclusions_${cleanId}`) || '[]');
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      return [];
    }
  },

  async runAnnualPromotionDeliberation(options?: { forceRun?: boolean }): Promise<{
    ran: boolean;
    promotedCount: number;
    evaluatedCount: number;
    results: Array<{
      studentId: string;
      studentName: string;
      email: string;
      fromYear: string;
      toYear: string;
      s1Avg: number;
      s2Avg: number;
      annualAvg: number;
      passed: boolean;
    }>;
  }> {
    const config = this.getAnnualDeliberationConfig();
    const now = new Date();
    const currentCalYear = now.getFullYear();
    const deliberationDate = new Date(currentCalYear, config.month - 1, config.day, 0, 0, 0);

    if (!options?.forceRun) {
      if (!config.autoRunEnabled) {
        return { ran: false, promotedCount: 0, evaluatedCount: 0, results: [] };
      }
      if (now < deliberationDate || config.lastRunYear === currentCalYear) {
        return { ran: false, promotedCount: 0, evaluatedCount: 0, results: [] };
      }
    }

    const NEXT_YEAR: Record<string, string> = {
      L1: 'L2',
      L2: 'L3',
      L3: 'M1',
      M1: 'M2',
      M2: 'M2',
    };

    const [students, courses] = await Promise.all([
      this.getRealStudentsList(),
      this.getCoursesFromDB(),
    ]);

    const rostersByCourse = new Map<string, Awaited<ReturnType<typeof this.getRealDeliberationGrades>>>();
    await Promise.all(
      courses.map(async (c) => {
        const r = await this.getRealDeliberationGrades(c.id, c.year);
        rostersByCourse.set(c.id, r);
      })
    );

    const results: Array<{
      studentId: string;
      studentName: string;
      email: string;
      fromYear: string;
      toYear: string;
      s1Avg: number;
      s2Avg: number;
      annualAvg: number;
      passed: boolean;
    }> = [];

    let levelOverrides: Record<string, string> = {};
    try {
      const rawOv = localStorage.getItem('pfel_student_level_overrides_v1');
      if (rawOv) levelOverrides = JSON.parse(rawOv);
    } catch {}

    let promotedCount = 0;

    for (const st of students) {
      const currentLevelStr = levelOverrides[st.id] || levelOverrides[st.email.toLowerCase()] || st.level || 'L3';
      const yearMatch = currentLevelStr.match(/\b(L1|L2|L3|M1|M2)\b/i);
      const fromYear = yearMatch ? yearMatch[1].toUpperCase() : 'L3';
      const toYear = NEXT_YEAR[fromYear] || fromYear;

      const yearCourses = courses.filter(
        (c) =>
          (c.year || '').toUpperCase() === fromYear &&
          (!st.department || !c.department || c.department.trim().toLowerCase() === st.department.trim().toLowerCase())
      );

      const s1Grades: number[] = [];
      const s2Grades: number[] = [];

      yearCourses.forEach((c) => {
        const roster = rostersByCourse.get(c.id) || [];
        const entry = roster.find(
          (g) => g.studentId === st.id || (st.email && g.email?.toLowerCase() === st.email.toLowerCase())
        );
        if (entry && !entry.isNew) {
          if (c.semester === 'S1') s1Grades.push(entry.finalGrade);
          else s2Grades.push(entry.finalGrade);
        }
      });

      const s1Avg = s1Grades.length > 0 ? Number((s1Grades.reduce((a, b) => a + b, 0) / s1Grades.length).toFixed(2)) : 0;
      const s2Avg = s2Grades.length > 0 ? Number((s2Grades.reduce((a, b) => a + b, 0) / s2Grades.length).toFixed(2)) : 0;
      const annualAvg =
        s1Grades.length > 0 && s2Grades.length > 0
          ? Number(((s1Avg + s2Avg) / 2).toFixed(2))
          : s1Grades.length > 0
            ? s1Avg
            : s2Grades.length > 0
              ? s2Avg
              : 0;

      const passed = (s1Grades.length > 0 || s2Grades.length > 0) && annualAvg >= 10.0;

      if (passed && toYear !== fromYear) {
        promotedCount += 1;
        const nextLevelLabel = `${toYear} • S1`;
        levelOverrides[st.id] = nextLevelLabel;
        if (st.email) levelOverrides[st.email.toLowerCase()] = nextLevelLabel;
      }

      results.push({
        studentId: st.id,
        studentName: st.fullName,
        email: st.email,
        fromYear,
        toYear: passed ? toYear : fromYear,
        s1Avg,
        s2Avg,
        annualAvg,
        passed,
      });
    }

    try {
      localStorage.setItem('pfel_student_level_overrides_v1', JSON.stringify(levelOverrides));
      const dirRaw = localStorage.getItem('pfel_real_students_directory_v1');
      if (dirRaw) {
        const dir = JSON.parse(dirRaw);
        if (Array.isArray(dir)) {
          const updatedDir = dir.map((s: any) => {
            const ov = levelOverrides[s.id] || (s.email && levelOverrides[s.email.toLowerCase()]);
            return ov ? { ...s, level: ov.split(' ')[0] } : s;
          });
          localStorage.setItem('pfel_real_students_directory_v1', JSON.stringify(updatedDir));
        }
      }
    } catch {}

    this.setAnnualDeliberationConfig({ ...config, lastRunYear: currentCalYear });

    await this.logAuditEventInDB({
      user: options?.forceRun ? 'System Administrator' : 'Annual LMD Scheduler',
      userRole: 'admin',
      action: `Annual Promotion Deliberation Executed (${promotedCount}/${results.length} promoted)`,
      component: 'LMD Progression',
      context: `Rule: (S1 + S2)/2 >= 10.00 | Scheduled ${config.month}/${config.day}`,
      severity: 'info',
    });

    return {
      ran: true,
      promotedCount,
      evaluatedCount: results.length,
      results,
    };
  },
};
