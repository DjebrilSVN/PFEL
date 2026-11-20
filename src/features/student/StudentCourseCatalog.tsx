import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  Sparkles,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Search,
  CheckCircle2,
  Lock,
  User,
  Clock,
  ShieldCheck,
  Calendar,
  Layers,
  RotateCcw,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';

// 1. Relational Academic Hierarchy Data Types (LMD: Licence L1-L3, Master M1-M2, Semesters S1-S2)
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
}

export interface Specialty {
  id: string;
  name: string;
  code: string;
  description: string;
  courses: CourseItem[];
}

export interface Program {
  id: string;
  name: string;
  degreeType: 'Licence' | 'Master';
  availableYears: AcademicYear[];
  specialties: Specialty[];
}

export interface Department {
  id: string;
  name: string;
  code: string;
  faculty: string;
  description: string;
  programs: Program[];
}

export const academicDepartments: Department[] = [
  {
    id: 'dept-cs',
    name: 'Department of Computer Science',
    code: 'CS',
    faculty: 'Faculty of Engineering & Technology',
    description: 'Foundational computing, software systems, algorithms, and artificial intelligence.',
    programs: [
      {
        id: 'prog-licence-cs',
        name: 'Licence in Computer Science (Bachelor)',
        degreeType: 'Licence',
        availableYears: ['L1', 'L2', 'L3'],
        specialties: [
          {
            id: 'spec-general-cs',
            name: 'Computer Science & Software Foundations',
            code: 'L-INFO',
            description: 'Core programming, data structures, algorithms, discrete mathematics, and database architecture.',
            courses: [
              // L1 - S1
              {
                id: 'cs100',
                code: 'CS 100',
                title: 'Introduction to Algorithms & Computing',
                year: 'L1',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Prof. Alan Turing',
                description: 'Algorithmic thinking, flowcharting, pseudocode, variables, and control flow in Python.',
                isEnrolled: false,
                requiresKey: false,
              },
              {
                id: 'math101',
                code: 'MATH 101',
                title: 'Calculus & Mathematical Analysis I',
                year: 'L1',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Dr. Katherine Johnson',
                description: 'Functions of a single variable, limits, differentiation, and integration fundamentals.',
                isEnrolled: false,
                requiresKey: false,
              },
              // L1 - S2
              {
                id: 'cs101',
                code: 'CS 101',
                title: 'Data Structures & Algorithms',
                year: 'L1',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Prof. Sarah Jenkins',
                description: 'Arrays, linked lists, stacks, queues, binary heaps, sorting and search complexities.',
                isEnrolled: true,
                requiresKey: false,
              },
              {
                id: 'math102',
                code: 'MATH 102',
                title: 'Linear Algebra & Analytic Geometry',
                year: 'L1',
                semester: 'S2',
                credits: 3.5,
                term: 'Spring 2026',
                instructor: 'Dr. Carl Gauss',
                description: 'Vector spaces, matrices, Gaussian elimination, determinants, and linear transformations.',
                isEnrolled: false,
                requiresKey: false,
              },
              // L2 - S1
              {
                id: 'cs201',
                code: 'CS 201',
                title: 'Object-Oriented Programming (Java)',
                year: 'L2',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Dr. James Gosling',
                description: 'Encapsulation, inheritance, polymorphism, abstract classes, interfaces, and exceptions.',
                isEnrolled: false,
                requiresKey: false,
              },
              {
                id: 'cs205',
                code: 'CS 205',
                title: 'Computer Architecture & Assembly',
                year: 'L2',
                semester: 'S1',
                credits: 3.5,
                term: 'Fall 2025',
                instructor: 'Prof. John von Neumann',
                description: 'Von Neumann architecture, register files, ALU design, RISC-V assembly, memory hierarchy.',
                isEnrolled: false,
                requiresKey: true,
              },
              // L2 - S2
              {
                id: 'cs210',
                code: 'CS 210',
                title: 'Operating Systems & System Programming',
                year: 'L2',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Dr. Linus Torvalds',
                description: 'Process scheduling, threads, virtual memory, paging, inter-process communication (IPC).',
                isEnrolled: false,
                requiresKey: false,
              },
              {
                id: 'math201',
                code: 'MATH 201',
                title: 'Discrete Mathematics & Logic',
                year: 'L2',
                semester: 'S2',
                credits: 3.0,
                term: 'Spring 2026',
                instructor: 'Dr. Elena Rostova',
                description: 'Propositional and predicate logic, set theory, combinatorics, proof by induction.',
                isEnrolled: true,
                requiresKey: false,
              },
              // L3 - S1
              {
                id: 'swe201',
                code: 'SWE 201',
                title: 'Software Engineering & Architecture',
                year: 'L3',
                semester: 'S1',
                credits: 3.0,
                term: 'Fall 2025',
                instructor: 'Dr. Marcus Thorne',
                description: 'Software development lifecycle, UML modeling, design patterns, testing strategies, CI/CD.',
                isEnrolled: true,
                requiresKey: false,
              },
              {
                id: 'cs301',
                code: 'CS 301',
                title: 'Web Technologies & RESTful Services',
                year: 'L3',
                semester: 'S1',
                credits: 3.5,
                term: 'Fall 2025',
                instructor: 'Prof. Tim Berners-Lee',
                description: 'HTTP protocol, DOM manipulation, asynchronous JavaScript, TypeScript, REST API architecture.',
                isEnrolled: false,
                requiresKey: false,
              },
              // L3 - S2
              {
                id: 'cs302',
                code: 'CS 302',
                title: 'Database Management Systems',
                year: 'L3',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Dr. Robert Vance',
                description: 'Relational algebra, SQL optimization, B+ trees, schema normalization (3NF/BCNF), transactions.',
                isEnrolled: true,
                requiresKey: false,
              },
              {
                id: 'cs305',
                code: 'CS 305',
                title: 'Theory of Computation & Automata',
                year: 'L3',
                semester: 'S2',
                credits: 3.5,
                term: 'Spring 2026',
                instructor: 'Dr. Noam Chomsky',
                description: 'Finite state automata (DFA/NFA), regular languages, context-free grammars, Turing machines.',
                isEnrolled: false,
                requiresKey: true,
              },
            ],
          },
        ],
      },
      {
        id: 'prog-master-cs',
        name: 'Master in Computer Science (Graduate)',
        degreeType: 'Master',
        availableYears: ['M1', 'M2'],
        specialties: [
          {
            id: 'spec-ai',
            name: 'Artificial Intelligence & Data Systems',
            code: 'M-AI',
            description: 'Advanced machine learning, deep neural architectures, distributed cloud computing, and big data.',
            courses: [
              // M1 - S1
              {
                id: 'cs410',
                code: 'CS 410',
                title: 'Statistical Machine Learning & Probabilistic Models',
                year: 'M1',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Prof. Daphne Koller',
                description: 'Bayesian networks, Gaussian processes, SVMs, expectation-maximization, Markov models.',
                isEnrolled: false,
                requiresKey: false,
              },
              {
                id: 'cs415',
                code: 'CS 415',
                title: 'Knowledge Representation & Graph Databases',
                year: 'M1',
                semester: 'S1',
                credits: 3.5,
                term: 'Fall 2025',
                instructor: 'Dr. Peter Norvig',
                description: 'Knowledge graphs, RDF/SPARQL, Neo4j, ontologies, and semantic reasoning systems.',
                isEnrolled: false,
                requiresKey: false,
              },
              // M1 - S2
              {
                id: 'cs405',
                code: 'CS 405',
                title: 'Distributed Cloud Architectures',
                year: 'M1',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Dr. Marcus Thorne',
                description: 'CAP theorem, microservices design, consensus protocols (Raft/Paxos), and cloud scalability.',
                isEnrolled: false,
                requiresKey: true,
              },
              {
                id: 'cs420',
                code: 'CS 420',
                title: 'Deep Learning & Neural Networks',
                year: 'M1',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Prof. David Chen',
                description: 'Backpropagation, CNN architectures, transformer models, PyTorch production pipelines.',
                isEnrolled: false,
                requiresKey: false,
              },
              // M2 - S1
              {
                id: 'cs501',
                code: 'CS 501',
                title: 'Natural Language Processing & Large Language Models',
                year: 'M2',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Dr. Geoffrey Hinton',
                description: 'Self-attention, Transformer decoders, RLHF, prompt engineering, and agent reasoning.',
                isEnrolled: false,
                requiresKey: true,
              },
              {
                id: 'cs505',
                code: 'CS 505',
                title: 'Reinforcement Learning & Decision Making',
                year: 'M2',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Prof. Richard Sutton',
                description: 'MDPs, Q-learning, policy gradients, actor-critic methods, multi-agent games.',
                isEnrolled: false,
                requiresKey: true,
              },
              // M2 - S2
              {
                id: 'cs590',
                code: 'CS 590',
                title: 'Master Research Thesis & Defense',
                year: 'M2',
                semester: 'S2',
                credits: 12.0,
                term: 'Spring 2026',
                instructor: 'Academic Thesis Jury',
                description: 'Independent research investigation culminating in a formal Master thesis dissertation.',
                isEnrolled: false,
                requiresKey: true,
              },
            ],
          },
          {
            id: 'spec-cyber',
            name: 'Cybersecurity & Systems Protection',
            code: 'M-SEC',
            description: 'Cryptographic systems, network security protocols, vulnerability analysis, and security auditing.',
            courses: [
              // M1 - S1
              {
                id: 'sec310',
                code: 'SEC 310',
                title: 'Applied Cryptography & PKI Infrastructure',
                year: 'M1',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Dr. Bruce Schneier',
                description: 'Symmetric & asymmetric ciphers, RSA, elliptic curve crypto, hash functions, TLS/SSL certificates.',
                isEnrolled: false,
                requiresKey: false,
              },
              // M1 - S2
              {
                id: 'sec320',
                code: 'SEC 320',
                title: 'Network Penetration Testing & Threat Hunting',
                year: 'M1',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Prof. Kevin Mitnick',
                description: 'Reconnaissance, vulnerability scanning, exploitation techniques, and defensive hardening.',
                isEnrolled: false,
                requiresKey: true,
              },
              // M2 - S1
              {
                id: 'sec401',
                code: 'SEC 401',
                title: 'Malware Reverse Engineering & Binary Exploitation',
                year: 'M2',
                semester: 'S1',
                credits: 4.0,
                term: 'Fall 2025',
                instructor: 'Dr. Dan Kaminsky',
                description: 'Disassembly with Ghidra, memory corruption, ROP chains, and sandboxed dynamic analysis.',
                isEnrolled: false,
                requiresKey: true,
              },
              // M2 - S2
              {
                id: 'sec490',
                code: 'SEC 490',
                title: 'Master Cyber Defense Capstone & Defense',
                year: 'M2',
                semester: 'S2',
                credits: 12.0,
                term: 'Spring 2026',
                instructor: 'Cyber Audit Committee',
                description: 'Full-scale enterprise infrastructure penetration test and red/blue team security audit.',
                isEnrolled: false,
                requiresKey: true,
              },
            ],
          },
        ],
      },
    ],
  },
  {
    id: 'dept-ece',
    name: 'Department of Electrical & Computer Engineering',
    code: 'ECE',
    faculty: 'Faculty of Engineering & Technology',
    description: 'Embedded systems, digital signal processing, and computer hardware architecture.',
    programs: [
      {
        id: 'prog-licence-ee',
        name: 'Licence in Electrical & Embedded Systems',
        degreeType: 'Licence',
        availableYears: ['L1', 'L2', 'L3'],
        specialties: [
          {
            id: 'spec-embedded',
            name: 'Embedded Systems & Real-Time IoT',
            code: 'L-EMB',
            description: 'Microcontroller hardware, digital circuit design, sensors, and real-time operating systems.',
            courses: [
              // L2 - S2
              {
                id: 'ece210',
                code: 'ECE 210',
                title: 'Digital Logic Design & Verilog HDL',
                year: 'L2',
                semester: 'S2',
                credits: 4.0,
                term: 'Spring 2026',
                instructor: 'Dr. Kenneth Cole',
                description: 'Combinational and sequential logic, flip-flops, finite state machines, FPGA prototyping.',
                isEnrolled: false,
                requiresKey: false,
              },
              // L3 - S1
              {
                id: 'ece340',
                code: 'ECE 340',
                title: 'Microcontroller Systems & Real-Time OS',
                year: 'L3',
                semester: 'S1',
                credits: 3.5,
                term: 'Fall 2025',
                instructor: 'Prof. Diana Price',
                description: 'ARM Cortex-M architectures, hardware interrupts, FreeRTOS scheduling, and sensor interfaces.',
                isEnrolled: false,
                requiresKey: true,
              },
            ],
          },
        ],
      },
    ],
  },
];

export const StudentCourseCatalog: React.FC = () => {
  // Navigation Hierarchy States:
  // Step 1: Department
  // Step 2: Course of Study / Program (Licence vs Master)
  // Step 3: Specialty / Track
  // Step 4: Study Year (L1, L2, L3 for Licence | M1, M2 for Master)
  // Step 5: Semester (S1 or S2)
  // Step 6: Available Courses
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | null>(null);
  const [selectedYear, setSelectedYear] = useState<AcademicYear | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<AcademicSemester | null>(null);

  // Enrolment Modal States
  const [enrollModalCourse, setEnrollModalCourse] = useState<CourseItem | null>(null);
  const [enrolmentKeyInput, setEnrolmentKeyInput] = useState('');
  const [enrolmentSuccess, setEnrolmentSuccess] = useState(false);
  const [enrolmentError, setEnrolmentError] = useState<string | null>(null);
  const [enrolledCourseIds, setEnrolledCourseIds] = useState<Set<string>>(new Set(['cs302', 'cs101', 'swe201', 'math201']));

  const resetToRoot = () => {
    setSelectedDept(null);
    setSelectedProgram(null);
    setSelectedSpecialty(null);
    setSelectedYear(null);
    setSelectedSemester(null);
  };

  const handleEnroll = () => {
    if (!enrollModalCourse) return;

    if (enrollModalCourse.requiresKey && !enrolmentKeyInput.trim()) {
      setEnrolmentError('This course requires an official enrolment key provided by your department.');
      return;
    }

    setEnrolmentError(null);
    setEnrolledCourseIds((prev) => new Set([...prev, enrollModalCourse.id]));
    setEnrolmentSuccess(true);

    setTimeout(() => {
      setEnrolmentSuccess(false);
      setEnrollModalCourse(null);
      setEnrolmentKeyInput('');
    }, 1500);
  };

  // Filter courses by selected specialty, year, and semester
  const availableCourses = selectedSpecialty?.courses.filter((c) => {
    if (selectedYear && c.year !== selectedYear) return false;
    if (selectedSemester && c.semester !== selectedSemester) return false;
    return true;
  }) || [];

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb Trail */}
      <div className="border-b pb-4 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 font-medium">
          <button
            onClick={resetToRoot}
            className={`hover:text-blue-600 transition-colors ${!selectedDept ? 'font-bold text-slate-900 dark:text-white' : ''}`}
          >
            Academic Departments
          </button>

          {selectedDept && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => {
                  setSelectedProgram(null);
                  setSelectedSpecialty(null);
                  setSelectedYear(null);
                  setSelectedSemester(null);
                }}
                className={`hover:text-blue-600 transition-colors ${!selectedProgram ? 'font-bold text-slate-900 dark:text-white' : ''}`}
              >
                {selectedDept.name}
              </button>
            </>
          )}

          {selectedProgram && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => {
                  setSelectedSpecialty(null);
                  setSelectedYear(null);
                  setSelectedSemester(null);
                }}
                className={`hover:text-blue-600 transition-colors ${!selectedSpecialty ? 'font-bold text-slate-900 dark:text-white' : ''}`}
              >
                {selectedProgram.name}
              </button>
            </>
          )}

          {selectedSpecialty && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => {
                  setSelectedYear(null);
                  setSelectedSemester(null);
                }}
                className={`hover:text-blue-600 transition-colors ${!selectedYear ? 'font-bold text-slate-900 dark:text-white' : ''}`}
              >
                {selectedSpecialty.name}
              </button>
            </>
          )}

          {selectedYear && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => setSelectedSemester(null)}
                className={`hover:text-blue-600 transition-colors ${!selectedSemester ? 'font-bold text-blue-600' : ''}`}
              >
                Year: {selectedYear}
              </button>
            </>
          )}

          {selectedSemester && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <span className="font-bold text-slate-900 dark:text-white">
                Semester: {selectedSemester}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Course Catalog & Enrolment
            </h1>
            <p className="text-sm text-slate-500">
              Select department, degree program, specialty track, academic year (L1–L3 or M1–M2), and semester (S1/S2).
            </p>
          </div>

          <Button asChild variant="outline" size="sm" className="text-xs">
            <Link to="/student/courses">Back to My Enrolled Courses</Link>
          </Button>
        </div>
      </div>

      {/* STEP 1: Select Department */}
      {!selectedDept && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600" />
              Step 1: Select Academic Department
            </h2>
            <span className="text-xs text-slate-500">{academicDepartments.length} Departments available</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {academicDepartments.map((dept) => (
              <Card
                key={dept.id}
                onClick={() => setSelectedDept(dept)}
                className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                      {dept.code}
                    </span>
                    <span className="text-xs text-slate-400">{dept.programs.length} Programs</span>
                  </div>
                  <CardTitle className="text-base text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors mt-2">
                    {dept.name}
                  </CardTitle>
                  <CardDescription className="text-xs">{dept.faculty}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-slate-600 dark:text-slate-400">
                  {dept.description}
                </CardContent>
                <CardFooter className="pt-2 border-t flex justify-end">
                  <span className="text-xs text-blue-600 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Explore Programs</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: Select Course of Study / Program (Licence vs Master) */}
      {selectedDept && !selectedProgram && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-blue-600" />
                Step 2: Select Course of Study in {selectedDept.name}
              </h2>
              <p className="text-xs text-slate-500">Choose your academic degree program (Licence or Master)</p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedDept(null)} className="text-xs">
              Change Department
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedDept.programs.map((prog) => (
              <Card
                key={prog.id}
                onClick={() => setSelectedProgram(prog)}
                className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={prog.degreeType === 'Master' ? 'default' : 'secondary'} className="text-[10px]">
                        {prog.degreeType} Degree
                      </Badge>
                      <span className="text-xs font-mono text-slate-400">
                        Years: {prog.availableYears.join(', ')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {prog.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {prog.specialties.length} Academic Specialties / Tracks
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: Select Specialty / Track */}
      {selectedDept && selectedProgram && !selectedSpecialty && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Step 3: Select Specialty in {selectedProgram.name}
              </h2>
              <p className="text-xs text-slate-500">Select your specialization track</p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedProgram(null)} className="text-xs">
              Change Program
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedProgram.specialties.map((spec) => (
              <Card
                key={spec.id}
                onClick={() => setSelectedSpecialty(spec)}
                className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                      Track: {spec.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors mt-1">
                      {spec.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {spec.description}
                    </p>
                    <p className="text-xs text-slate-400 pt-1">{spec.courses.length} Total Curricular Modules</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* STEP 4: Select Academic Year (L1, L2, L3 for Licence | M1, M2 for Master) */}
      {selectedDept && selectedProgram && selectedSpecialty && !selectedYear && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                Step 4: Select Study Year ({selectedProgram.degreeType})
              </h2>
              <p className="text-xs text-slate-500">
                Choose the academic year level ({selectedProgram.availableYears.join(', ')})
              </p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedSpecialty(null)} className="text-xs">
              Change Specialty
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {selectedProgram.availableYears.map((year) => {
              const yearCourses = selectedSpecialty.courses.filter((c) => c.year === year);
              const label =
                year === 'L1'
                  ? 'Licence 1st Year (L1)'
                  : year === 'L2'
                  ? 'Licence 2nd Year (L2)'
                  : year === 'L3'
                  ? 'Licence 3rd Year (L3)'
                  : year === 'M1'
                  ? 'Master 1st Year (M1)'
                  : 'Master 2nd Year (M2)';

              const description =
                year === 'L1'
                  ? 'Foundational core sciences, algorithms, and calculus.'
                  : year === 'L2'
                  ? 'Intermediate programming, operating systems, and discrete math.'
                  : year === 'L3'
                  ? 'Advanced software engineering, database systems, and automata.'
                  : year === 'M1'
                  ? 'Graduate core, distributed architectures, and machine learning.'
                  : 'Specialization, cutting-edge AI / cybersecurity research, and Master thesis.';

              return (
                <Card
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2.5 py-1 rounded">
                        {year}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {yearCourses.length} Courses
                      </Badge>
                    </div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {label}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {description}
                    </p>
                  </div>

                  <div className="pt-4 border-t mt-4 flex items-center justify-between text-xs text-blue-600 font-semibold">
                    <span>Select Semester (S1 / S2)</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 5: Select Semester (S1 or S2) */}
      {selectedDept && selectedProgram && selectedSpecialty && selectedYear && !selectedSemester && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                Step 5: Select Semester for {selectedYear} ({selectedSpecialty.name})
              </h2>
              <p className="text-xs text-slate-500">
                Choose between Semester 1 (Fall) or Semester 2 (Spring)
              </p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedYear(null)} className="text-xs">
              Change Year ({selectedYear})
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            {(['S1', 'S2'] as AcademicSemester[]).map((sem) => {
              const semCourses = selectedSpecialty.courses.filter(
                (c) => c.year === selectedYear && c.semester === sem
              );
              const totalCredits = semCourses.reduce((sum, c) => sum + c.credits, 0);

              return (
                <Card
                  key={sem}
                  onClick={() => setSelectedSemester(sem)}
                  className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-6"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xl font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-3 py-1 rounded">
                      {selectedYear} &bull; {sem}
                    </span>
                    <Badge variant="secondary" className="text-xs font-mono">
                      {totalCredits} ECTS Credits
                    </Badge>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    {sem === 'S1' ? 'Semester 1 (Fall Session)' : 'Semester 2 (Spring Session)'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {semCourses.length} Courses available for enrolment in this semester.
                  </p>

                  <div className="pt-4 border-t mt-4 flex items-center justify-between text-xs text-blue-600 font-semibold">
                    <span>Browse Courses</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 6: Course Listing for Selected Year & Semester + Quick Semester Switcher */}
      {selectedDept && selectedProgram && selectedSpecialty && selectedYear && selectedSemester && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-blue-600 text-white px-2 py-0.5 rounded">
                  {selectedYear} &bull; {selectedSemester}
                </span>
                <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                  {selectedSpecialty.name} &bull; {selectedSemester === 'S1' ? 'Semester 1' : 'Semester 2'}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedDept.name} &bull; {selectedProgram.name}
              </p>
            </div>

            {/* Quick S1 / S2 Semester Pill Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Semester:</span>
              <div className="flex rounded-md border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-100 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setSelectedSemester('S1')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    selectedSemester === 'S1'
                      ? 'bg-white dark:bg-slate-800 text-blue-600 font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  S1 (Fall)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSemester('S2')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    selectedSemester === 'S2'
                      ? 'bg-white dark:bg-slate-800 text-blue-600 font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  S2 (Spring)
                </button>
              </div>

              <Button size="sm" variant="ghost" onClick={() => setSelectedYear(null)} className="text-xs ml-2">
                Change Year ({selectedYear})
              </Button>
            </div>
          </div>

          {availableCourses.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs border rounded-lg border-dashed">
              No courses scheduled for {selectedYear} &bull; {selectedSemester} in this specialty track.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableCourses.map((course) => {
                const isCurrentlyEnrolled = enrolledCourseIds.has(course.id) || course.isEnrolled;

                return (
                  <Card key={course.id} className="border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                            {course.code}
                          </span>
                          <span className="text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded">
                            {course.year} - {course.semester}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-slate-500">{course.credits} Credits</span>
                          {isCurrentlyEnrolled ? (
                            <Badge variant="success" className="text-[10px] gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Enrolled</span>
                            </Badge>
                          ) : course.requiresKey ? (
                            <Badge variant="secondary" className="text-[10px] gap-1">
                              <Lock className="h-3 w-3" />
                              <span>Enrolment Key</span>
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px]">
                              Open Self-Enrol
                            </Badge>
                          )}
                        </div>
                      </div>

                      <CardTitle className="text-base text-slate-900 dark:text-white mt-2">
                        {course.title}
                      </CardTitle>
                      <CardDescription className="text-xs flex items-center gap-1.5 pt-1">
                        <User className="h-3.5 w-3.5" /> Instructor: {course.instructor} &bull; {course.term}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="text-xs text-slate-600 dark:text-slate-400">
                      {course.description}
                    </CardContent>

                    <CardFooter className="pt-2 border-t flex justify-end">
                      {isCurrentlyEnrolled ? (
                        <Button asChild size="sm" variant="outline" className="text-xs">
                          <Link to={`/student/learn/${course.id}`}>Access Course Content</Link>
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="default"
                          onClick={() => setEnrollModalCourse(course)}
                          className="text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                        >
                          <span>Enrol in this Course</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Enrolment Modal */}
      {enrollModalCourse && (
        <Dialog open={!!enrollModalCourse} onOpenChange={(open) => !open && setEnrollModalCourse(null)}>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-2 py-0.5 rounded">
                  {enrollModalCourse.code}
                </span>
                <span className="font-mono text-xs font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                  {enrollModalCourse.year} - {enrollModalCourse.semester}
                </span>
                <DialogTitle className="text-left text-base">
                  Course Enrolment
                </DialogTitle>
              </div>
              <DialogDescription className="text-left pt-2 text-xs">
                You are about to enrol in <strong>{enrollModalCourse.title}</strong> taught by {enrollModalCourse.instructor}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="rounded-lg border p-3 bg-slate-50 dark:bg-slate-900/50 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Academic Level & Semester:</span>
                  <span className="font-bold text-blue-600">{enrollModalCourse.year} &bull; {enrollModalCourse.semester}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Term:</span>
                  <span className="font-medium">{enrollModalCourse.term}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Academic Credits:</span>
                  <span className="font-medium">{enrollModalCourse.credits} ECTS Credits</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-medium">{selectedDept?.name}</span>
                </div>
              </div>

              {enrollModalCourse.requiresKey && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-800 dark:text-slate-200 block">
                    Course Enrolment Key (Required):
                  </label>
                  <Input
                    placeholder="Enter key e.g. CS405-SPRING26"
                    value={enrolmentKeyInput}
                    onChange={(e) => setEnrolmentKeyInput(e.target.value)}
                    className="text-xs font-mono"
                  />
                  <p className="text-[11px] text-slate-400">
                    This key is provided by your department or instructor for this semester.
                  </p>
                </div>
              )}

              {enrolmentError && (
                <p className="text-xs text-red-600 font-medium">{enrolmentError}</p>
              )}

              {enrolmentSuccess && (
                <div className="p-2.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Enrolment successful! Adding to your course list...</span>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEnrollModalCourse(null)}
                disabled={enrolmentSuccess}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="default"
                onClick={handleEnroll}
                disabled={enrolmentSuccess}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {enrolmentSuccess ? 'Enrolled!' : 'Confirm Enrolment'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
