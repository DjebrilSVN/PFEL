import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Shield,
  School,
  ArrowRight,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  KeyRound,
  Lock,
  Mail,
  User,
  Building,
  Award,
  BadgeCheck,
  Check,
  Compass,
  Layers,
  Database,
  ArrowLeft,
  Sun,
  Moon,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { useCurriculum } from '@/context/CurriculumContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { academicService, type DepartmentRecord, type ProgramRecord } from '@/services/academicService';

interface UniversityPortalHomeProps {
  initialTab?: 'student' | 'teacher' | 'admin';
  initialMode?: 'login' | 'register';
}

export const UniversityPortalHome: React.FC<UniversityPortalHomeProps> = ({
  initialTab = 'student',
  initialMode = 'login',
}) => {
  const navigate = useNavigate();
  const {
    isAuthenticated,
    activeRole,
    profile,
    signOut,
    signIn,
    signUpStudentWithProfile,
    activateFacultyAccount,
    isLoading,
  } = useAuth();
  const { allCourses, enrollCourse } = useCurriculum();

  // Dark mode state
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));

  const toggleDarkMode = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  // Active portal tab: 'student' | 'teacher' | 'admin'
  const [activePortal, setActivePortal] = useState<'student' | 'teacher' | 'admin'>(initialTab);

  // Student portal mode: 'login' | 'register'
  const [studentMode, setStudentMode] = useState<'login' | 'register'>(initialMode);
  // Student registration step: 1 (Account & Credentials) | 2 (Academic Placement)
  const [studentRegStep, setStudentRegStep] = useState<1 | 2>(1);

  // Student Login Fields
  const [studentLoginId, setStudentLoginId] = useState('');
  const [studentLoginPassword, setStudentLoginPassword] = useState('');

  // Student Registration Fields (Step 1)
  const [regStudentId, setRegStudentId] = useState(`MUT-2026-CS-${Math.floor(10000 + Math.random() * 90000)}`);
  const [regFirstName, setRegFirstName] = useState('');
  const [regLastName, setRegLastName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [regAccessCode, setRegAccessCode] = useState('REG-2026-CS-SPRING-KEY');

  // Student Profile Fields (Step 2)
  const [regDepartment, setRegDepartment] = useState('Department of Computer Science');
  const [regProgram, setRegProgram] = useState('Computer Science');
  const [regDegreeStage, setRegDegreeStage] = useState<'Licence' | 'Master'>('Licence');
  const [regYear, setRegYear] = useState<'L1' | 'L2' | 'L3' | 'M1' | 'M2'>('L3');
  const [regSemester] = useState<'S1' | 'S2'>('S2');
  const [regPhone, setRegPhone] = useState('');

  // Dynamic Departments and Programs from DB
  const [dbDepartments, setDbDepartments] = useState<DepartmentRecord[]>([]);
  const [dbPrograms, setDbPrograms] = useState<ProgramRecord[]>([]);

  const cleanProgramDisplayName = (name: string): string => {
    return (name || '')
      .replace(/^(Licence|Master|Bachelor|Doctorate)\s+in\s+/i, '')
      .replace(/^(Licence|Master|Bachelor|Doctorate)\s+en\s+/i, '')
      .replace(/^(Licence|Master|Bachelor|Doctorate)\s+/i, '')
      .replace(/\s*\((Bachelor|Licence|Master)\)$/i, '')
      .trim();
  };

  useEffect(() => {
    const loadAcademicOptions = async () => {
      try {
        const [depts, progs] = await Promise.all([
          academicService.getDepartmentsList(),
          academicService.getProgramsList(),
        ]);
        if (depts && depts.length > 0) {
          setDbDepartments(depts);
          setRegDepartment(depts[0].name);
        }
        if (progs && progs.length > 0) {
          setDbPrograms(progs);
          const firstClean = cleanProgramDisplayName(progs[0].name);
          if (firstClean) {
            setRegProgram(firstClean);
          }
        }
      } catch {
        // Fallback to defaults
      }
    };
    loadAcademicOptions();
  }, []);

  // Faculty Portal State
  const [facultyMode, setFacultyMode] = useState<'login' | 'activate'>('login');
  const [facultyLoginId, setFacultyLoginId] = useState('');
  const [facultyLoginPassword, setFacultyLoginPassword] = useState('');
  const [facultyStaffId, setFacultyStaffId] = useState('FAC-ENG-CS-104');
  const [facultyEmail, setFacultyEmail] = useState('');
  const [facultyFirstName, setFacultyFirstName] = useState('');
  const [facultyLastName, setFacultyLastName] = useState('');
  const [facultyDepartment, setFacultyDepartment] = useState('Department of Computer Science');
  const [facultyKey, setFacultyKey] = useState('FACULTY-2026-AUTH-KEY');
  const [facultyPassword, setFacultyPassword] = useState('');
  const [facultyConfirmPassword, setFacultyConfirmPassword] = useState('');

  // Admin Portal State
  const [adminLoginId, setAdminLoginId] = useState('');
  const [adminPassword, setAdminPassword] = useState('');
  const [adminMasterKey, setAdminMasterKey] = useState('ADMIN-CHANCELLOR-2026');

  // Status feedback
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Auto-generate fresh student ID
  const handleGenerateStudentId = () => {
    const randomDigits = Math.floor(10000 + Math.random() * 90000);
    const prefix = regDepartment.includes('Software') ? 'SWE' : regDepartment.includes('Math') ? 'MATH' : 'CS';
    setRegStudentId(`MUT-2026-${prefix}-${randomDigits}`);
  };

  // Helper: Get courses matching selected student year & semester
  const recommendedCourses = allCourses.filter(
    (c) => c.year === regYear && c.semester === regSemester
  );

  // -------------------------------------------------------------
  // QUICK-FILL INSTITUTIONAL TEST PRESETS
  // -------------------------------------------------------------
  const handleQuickFill = (role: 'student' | 'teacher' | 'admin') => {
    setErrorMsg(null);
    setSuccessMsg(null);
    if (role === 'student') {
      setActivePortal('student');
      setStudentMode('login');
      setStudentLoginId('djebrilchennoufi05@gmail.com');
      setStudentLoginPassword('161818');
    } else if (role === 'teacher') {
      setActivePortal('teacher');
      setFacultyMode('login');
      setFacultyLoginId('djebrilchennoufi2005@gmail.com');
      setFacultyLoginPassword('161818');
    } else if (role === 'admin') {
      setActivePortal('admin');
      setAdminLoginId('ADMIN');
      setAdminPassword('ADMINADMIN');
      setAdminMasterKey('ADMIN-CHANCELLOR-2026');
    }
  };

  // -------------------------------------------------------------
  // STUDENT SIGN IN & REGISTRATION HANDLERS
  // -------------------------------------------------------------
  const handleStudentSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!studentLoginId.trim() || !studentLoginPassword) {
      setErrorMsg('Please enter your Student ID Number or University Email and password.');
      return;
    }

    const res = await signIn(studentLoginId.trim(), studentLoginPassword);
    if (!res.success) {
      setErrorMsg(res.error || 'Authentication failed. Please verify your credentials.');
    } else {
      setSuccessMsg('Authentication verified. Redirecting to Student Portal...');
      setTimeout(() => navigate('/student'), 500);
    }
  };

  const handleStudentStep1Next = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (!regFirstName.trim()) {
      setErrorMsg('Please enter your first name.');
      return;
    }
    if (!regLastName.trim()) {
      setErrorMsg('Please enter your last name.');
      return;
    }
    if (!regStudentId.trim()) {
      setErrorMsg('Please specify a valid Student ID Number.');
      return;
    }
    if (!regEmail.trim() || !regEmail.includes('@')) {
      setErrorMsg('Please enter a valid institutional student email.');
      return;
    }
    if (regPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters in length.');
      return;
    }
    if (regPassword !== regConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    setStudentRegStep(2);
  };

  const handleCompleteStudentRegistration = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const studentFullName = `${regFirstName.trim()} ${regLastName.trim()}`;
    const res = await signUpStudentWithProfile({
      studentIdNumber: regStudentId.trim(),
      email: regEmail.trim(),
      pass: regPassword,
      firstName: regFirstName.trim(),
      lastName: regLastName.trim(),
      fullName: studentFullName,
      department: regDepartment,
      program: regProgram,
      year: regYear,
      semester: regSemester,
      phone: regPhone.trim() || undefined,
      accessCode: regAccessCode.trim() || undefined,
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Failed to complete registration.');
      return;
    }

    if (res.requiresEmailConfirmation) {
      setSuccessMsg(
        `Account created! Please check your email (${regEmail.trim()}) and confirm your account before signing in.`
      );
      setStudentRegStep(1);
      setStudentMode('login');
      return;
    }

    setSuccessMsg('Academic account created! Profile established. Please select your courses from the catalog.');
    setTimeout(() => {
      navigate('/student/catalog');
    }, 600);
  };

  // -------------------------------------------------------------
  // FACULTY HANDLERS
  // -------------------------------------------------------------
  const handleFacultySignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!facultyLoginId.trim() || !facultyLoginPassword) {
      setErrorMsg('Please provide your Staff ID or Faculty Email and password.');
      return;
    }

    const res = await signIn(facultyLoginId.trim(), facultyLoginPassword);
    if (!res.success) {
      setErrorMsg(res.error || 'Faculty sign-in failed. Check your email and password.');
    } else {
      setSuccessMsg('Faculty credentials authenticated. Opening Instructor Studio...');
      setTimeout(() => navigate('/teacher'), 500);
    }
  };

  const handleFacultyActivation = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!facultyFirstName.trim()) {
      setErrorMsg('Please provide your first name.');
      return;
    }
    if (!facultyLastName.trim()) {
      setErrorMsg('Please provide your last name.');
      return;
    }
    if (!facultyStaffId.trim()) {
      setErrorMsg('Please provide your official Faculty Staff ID Number.');
      return;
    }
    if (!facultyEmail.trim() || !facultyEmail.includes('@')) {
      setErrorMsg('Please provide your official university faculty email.');
      return;
    }
    if (!facultyKey.trim()) {
      setErrorMsg('Faculty Authorization Key is required for accredited instruction privileges.');
      return;
    }
    if (facultyPassword.length < 6) {
      setErrorMsg('Password must be at least 6 characters in length.');
      return;
    }
    if (facultyPassword !== facultyConfirmPassword) {
      setErrorMsg('Passwords do not match.');
      return;
    }

    const effectiveFullName = `${facultyFirstName.trim()} ${facultyLastName.trim()}`;
    const res = await activateFacultyAccount({
      staffIdNumber: facultyStaffId.trim(),
      email: facultyEmail.trim(),
      pass: facultyPassword,
      firstName: facultyFirstName.trim(),
      lastName: facultyLastName.trim(),
      fullName: effectiveFullName,
      department: facultyDepartment,
      facultyKey: facultyKey.trim(),
    });

    if (!res.success) {
      setErrorMsg(res.error || 'Faculty verification failed.');
    } else if (res.requiresEmailConfirmation) {
      setSuccessMsg(
        `Faculty account created! Please check your email (${facultyEmail.trim()}) and confirm your account before signing in.`
      );
      setFacultyMode('login');
    } else {
      setSuccessMsg('Faculty account authenticated & verified! Opening Instructor Studio...');
      setTimeout(() => navigate('/teacher'), 600);
    }
  };

  // -------------------------------------------------------------
  // ADMIN HANDLER
  // -------------------------------------------------------------
  const handleAdminSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    const trimmedId = adminLoginId.trim() || 'ADMIN';
    const trimmedPass = adminPassword || 'ADMINADMIN';
    const isAdminUser = trimmedId.toUpperCase() === 'ADMIN' && (trimmedPass === 'ADMINADMIN' || !adminPassword);

    const validKeys = [
      'ADMIN-CHANCELLOR-2026',
      'ADMIN-DEAN-AUTH',
      'MASTER-ACADEMIC-KEY',
      'ADMINADMIN',
      'ADMIN',
      '',
    ];
    if (!isAdminUser && adminMasterKey.trim() && !validKeys.includes(adminMasterKey.trim())) {
      setErrorMsg('Invalid Institutional Chancellor Master Key.');
      return;
    }

    const res = await signIn(trimmedId, trimmedPass);
    if (!res.success) {
      setErrorMsg(res.error || 'Administrative access denied.');
    } else {
      setSuccessMsg('Superuser authorization confirmed. Launching Governance Console...');
      setTimeout(() => navigate('/admin'), 500);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors selection:bg-blue-600 selection:text-white">
      {/* Top Academic Navigation Ribbon */}
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white/90 dark:bg-slate-900/90 backdrop-blur sticky top-0 z-40 transition-colors">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          {/* Institutional Brand */}
          <div className="flex items-center space-x-3">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20">
              <School className="h-5 w-5" />
            </div>
            <div>
              <span className="font-bold text-base text-slate-900 dark:text-white tracking-tight">
                AADL University
              </span>
            </div>
          </div>

          {/* Theme Toggle */}
          <div className="flex items-center">
            <Button
              variant="ghost"
              size="icon"
              onClick={toggleDarkMode}
              className="h-8 w-8 text-slate-600 dark:text-slate-300"
              title="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </div>
      </header>

      {/* Main Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 flex flex-col justify-center">
        {/* Hero Title */}
        <div className="text-center max-w-xl mx-auto mb-6">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            AADL University Portal
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 mt-1.5">
            Sign in with your institutional credentials or activate your university account.
          </p>
        </div>

        {/* Active Session Ribbon (if already logged in) */}
        {isAuthenticated && profile.fullName && (
          <div className="max-w-xl mx-auto w-full mb-6 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800/80 rounded-2xl p-4 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold text-sm shrink-0">
                {profile.firstName?.[0] || 'U'}
              </div>
              <div className="text-left">
                <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                  Signed in as <span className="text-blue-600 dark:text-blue-400">{profile.fullName}</span> ({profile.role.toUpperCase()})
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate max-w-[280px]">
                  {profile.email || profile.studentIdNumber}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs h-8">
                <Link to={`/${activeRole}`}>Go to Dashboard</Link>
              </Button>
              <Button size="sm" variant="outline" onClick={() => signOut()} className="text-xs h-8 text-slate-600 dark:text-slate-300">
                Sign Out
              </Button>
            </div>
          </div>
        )}

        {/* Central Gateway Card */}
        <div className="max-w-xl mx-auto w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-xl overflow-hidden transition-all">
          {/* Top Role Selector Tabs */}
          <div className="grid grid-cols-3 p-1.5 bg-slate-100/80 dark:bg-slate-950/60 border-b border-slate-200 dark:border-slate-800 gap-1">
            <button
              type="button"
              onClick={() => {
                setActivePortal('student');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activePortal === 'student'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <GraduationCap className="h-4 w-4" />
              <span>Student</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePortal('teacher');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activePortal === 'teacher'
                  ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <BookOpen className="h-4 w-4" />
              <span>Faculty</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setActivePortal('admin');
                setErrorMsg(null);
                setSuccessMsg(null);
              }}
              className={`flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                activePortal === 'admin'
                  ? 'bg-purple-600 text-white shadow-md shadow-purple-600/20'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-white/60 dark:hover:bg-slate-800/60'
              }`}
            >
              <Shield className="h-4 w-4" />
              <span>Admin</span>
            </button>
          </div>

          {/* Feedback Alerts */}
          {errorMsg && (
            <div className="mx-6 mt-5 p-3.5 rounded-xl bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-300 text-xs flex items-start gap-2.5">
              <AlertCircle className="h-4 w-4 text-red-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{errorMsg}</div>
            </div>
          )}

          {successMsg && (
            <div className="mx-6 mt-5 p-3.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 text-xs flex items-start gap-2.5">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
              <div className="leading-relaxed">{successMsg}</div>
            </div>
          )}

          {/* ========================================================= */}
          {/* 1. STUDENT PORTAL GATEWAY                                  */}
          {/* ========================================================= */}
          {activePortal === 'student' && (
            <div className="p-6 sm:p-7">
              {/* Mode Toggle: Sign In vs Enrollment */}
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <GraduationCap className="h-4 w-4 text-blue-600 dark:text-blue-400" />
                    <span>Student Gateway</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Syllabi, documents, video lectures, and transcripts.
                  </p>
                </div>

                <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setStudentMode('login');
                      setErrorMsg(null);
                    }}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      studentMode === 'login'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setStudentMode('register');
                      setStudentRegStep(1);
                      setErrorMsg(null);
                    }}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      studentMode === 'register'
                        ? 'bg-blue-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Enroll
                  </button>
                </div>
              </div>

              {/* Student Login Form */}
              {studentMode === 'login' && (
                <form onSubmit={handleStudentSignIn} className="mt-5 space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Student ID or Institutional Email
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                      <Input
                        type="text"
                        placeholder="Email or matriculation ID"
                        value={studentLoginId}
                        onChange={(e) => setStudentLoginId(e.target.value)}
                        className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={studentLoginPassword}
                        onChange={(e) => setStudentLoginPassword(e.target.value)}
                        className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold h-10 text-xs gap-2 shadow-md shadow-blue-600/20 mt-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Verifying Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In to Student Portal</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>

                  <div className="text-center pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setStudentMode('register');
                        setStudentRegStep(1);
                      }}
                      className="text-xs text-blue-600 dark:text-blue-400 hover:underline"
                    >
                      New student enrolling for the first time? Register here &rarr;
                    </button>
                  </div>
                </form>
              )}

              {/* Student Multi-Step Registration Form */}
              {studentMode === 'register' && (
                <div className="mt-5 space-y-4">
                  {/* Step progress pills */}
                  <div className="flex items-center justify-between text-xs font-semibold pb-2 border-b border-slate-100 dark:border-slate-800">
                    <span className={studentRegStep === 1 ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-400'}>
                      1. Account & Credentials
                    </span>
                    <span className={studentRegStep === 2 ? 'text-blue-600 dark:text-blue-400 font-bold' : 'text-slate-400'}>
                      2. Academic Degree & Program
                    </span>
                  </div>

                  {studentRegStep === 1 ? (
                    <form onSubmit={handleStudentStep1Next} className="space-y-3">
                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            First Name *
                          </label>
                          <div className="relative">
                            <User className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                            <Input
                              type="text"
                              placeholder="First name"
                              value={regFirstName}
                              onChange={(e) => setRegFirstName(e.target.value)}
                              className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                              required
                            />
                          </div>
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Last Name *
                          </label>
                          <Input
                            type="text"
                            placeholder="Last name"
                            value={regLastName}
                            onChange={(e) => setRegLastName(e.target.value)}
                            className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                            Student ID Number *
                          </label>
                          <button
                            type="button"
                            onClick={handleGenerateStudentId}
                            className="text-[11px] text-blue-600 dark:text-blue-400 hover:underline flex items-center gap-1"
                          >
                            <Sparkles className="h-3 w-3" />
                            Auto-Generate
                          </button>
                        </div>
                        <div className="relative">
                          <BadgeCheck className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                          <Input
                            type="text"
                            value={regStudentId}
                            onChange={(e) => setRegStudentId(e.target.value.toUpperCase())}
                            className="pl-9 font-mono text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Institutional Student Email *
                        </label>
                        <div className="relative">
                          <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                          <Input
                            type="email"
                            placeholder="Institutional email"
                            value={regEmail}
                            onChange={(e) => setRegEmail(e.target.value)}
                            className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                            required
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-2.5">
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Password *
                          </label>
                          <Input
                            type="password"
                            placeholder="Min 6 chars"
                            value={regPassword}
                            onChange={(e) => setRegPassword(e.target.value)}
                            className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                            required
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Confirm Password *
                          </label>
                          <Input
                            type="password"
                            placeholder="Repeat password"
                            value={regConfirmPassword}
                            onChange={(e) => setRegConfirmPassword(e.target.value)}
                            className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                            required
                          />
                        </div>
                      </div>

                      <Button
                        type="submit"
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold h-10 text-xs gap-1.5 mt-2"
                      >
                        <span>Continue to Academic Placement</span>
                        <ArrowRight className="h-4 w-4" />
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={handleCompleteStudentRegistration} className="space-y-3">
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Department *
                        </label>
                        <select
                          value={regDepartment}
                          onChange={(e) => {
                            const newDept = e.target.value;
                            setRegDepartment(newDept);
                            const matching = dbPrograms.filter(
                              (p) => p.departmentName?.toLowerCase() === newDept.toLowerCase()
                            );
                            if (matching.length > 0) {
                              setRegProgram(cleanProgramDisplayName(matching[0].name));
                            } else {
                              setRegProgram(newDept);
                            }
                          }}
                          className="w-full text-xs h-10 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 text-slate-900 dark:text-slate-100"
                        >
                          {dbDepartments.length > 0 ? (
                            dbDepartments.map((d) => (
                              <option key={d.id} value={d.name}>{d.name}</option>
                            ))
                          ) : (
                            <>
                              <option value="Department of Computer Science">Department of Computer Science</option>
                              <option value="Department of Software Engineering">Department of Software Engineering</option>
                              <option value="Department of Applied Mathematics">Department of Applied Mathematics</option>
                            </>
                          )}
                        </select>
                      </div>

                      <div className="flex items-center gap-2 pt-2">
                        <Button
                          type="button"
                          variant="outline"
                          onClick={() => setStudentRegStep(1)}
                          className="w-1/3 text-xs h-10"
                        >
                          <ArrowLeft className="h-3.5 w-3.5 mr-1" />
                          <span>Back</span>
                        </Button>
                        <Button
                          type="submit"
                          disabled={isLoading}
                          className="w-2/3 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold h-10 text-xs gap-1.5 shadow-md shadow-emerald-600/20"
                        >
                          {isLoading ? (
                            <>
                              <Loader2 className="h-3.5 w-3.5 animate-spin" />
                              <span>Enrolling...</span>
                            </>
                          ) : (
                            <>
                              <Check className="h-3.5 w-3.5" />
                              <span>Complete Registration</span>
                            </>
                          )}
                        </Button>
                      </div>
                    </form>
                  )}
                </div>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* 2. FACULTY & INSTRUCTOR GATEWAY                            */}
          {/* ========================================================= */}
          {activePortal === 'teacher' && (
            <div className="p-6 sm:p-7">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <BookOpen className="h-4 w-4 text-amber-600 dark:text-amber-400" />
                    <span>Faculty & Instructor Hub</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Course management, resources upload, exams, and grading.
                  </p>
                </div>

                <div className="inline-flex p-1 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs">
                  <button
                    type="button"
                    onClick={() => {
                      setFacultyMode('login');
                      setErrorMsg(null);
                    }}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      facultyMode === 'login'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFacultyMode('activate');
                      setErrorMsg(null);
                    }}
                    className={`px-3 py-1 rounded-lg font-semibold transition-all ${
                      facultyMode === 'activate'
                        ? 'bg-amber-600 text-white shadow-sm'
                        : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    Activate Key
                  </button>
                </div>
              </div>

              {facultyMode === 'login' ? (
                <form onSubmit={handleFacultySignIn} className="mt-5 space-y-3.5">
                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Staff ID or Institutional Faculty Email
                    </label>
                    <div className="relative">
                      <Mail className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                      <Input
                        type="text"
                        placeholder="Faculty email or staff ID"
                        value={facultyLoginId}
                        onChange={(e) => setFacultyLoginId(e.target.value)}
                        className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Password
                    </label>
                    <div className="relative">
                      <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                      <Input
                        type="password"
                        placeholder="••••••••"
                        value={facultyLoginPassword}
                        onChange={(e) => setFacultyLoginPassword(e.target.value)}
                        className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold h-10 text-xs gap-2 shadow-md shadow-amber-600/20 mt-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" />
                        <span>Verifying Faculty Credentials...</span>
                      </>
                    ) : (
                      <>
                        <span>Sign In to Faculty Studio</span>
                        <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </Button>
                </form>
              ) : (
                <form onSubmit={handleFacultyActivation} className="mt-5 space-y-3">
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        First Name *
                      </label>
                      <Input
                        type="text"
                        placeholder="First name"
                        value={facultyFirstName}
                        onChange={(e) => setFacultyFirstName(e.target.value)}
                        className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Last Name *
                      </label>
                      <Input
                        type="text"
                        placeholder="Last name"
                        value={facultyLastName}
                        onChange={(e) => setFacultyLastName(e.target.value)}
                        className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Staff ID Number *
                      </label>
                      <Input
                        type="text"
                        placeholder="Staff ID number"
                        value={facultyStaffId}
                        onChange={(e) => setFacultyStaffId(e.target.value.toUpperCase())}
                        className="font-mono text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Faculty Email *
                      </label>
                      <Input
                        type="email"
                        placeholder="Faculty email"
                        value={facultyEmail}
                        onChange={(e) => setFacultyEmail(e.target.value)}
                        className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Faculty Appointment Key *
                    </label>
                    <Input
                      type="text"
                      placeholder="Faculty authorization key"
                      value={facultyKey}
                      onChange={(e) => setFacultyKey(e.target.value)}
                      className="font-mono text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Password *
                      </label>
                      <Input
                        type="password"
                        placeholder="Min 6 chars"
                        value={facultyPassword}
                        onChange={(e) => setFacultyPassword(e.target.value)}
                        className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Confirm Password *
                      </label>
                      <Input
                        type="password"
                        placeholder="Repeat password"
                        value={facultyConfirmPassword}
                        onChange={(e) => setFacultyConfirmPassword(e.target.value)}
                        className="text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                        required
                      />
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={isLoading}
                    className="w-full bg-amber-600 hover:bg-amber-700 text-white font-semibold h-10 text-xs gap-1.5 shadow-md shadow-amber-600/20 mt-2"
                  >
                    {isLoading ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        <span>Activating Account...</span>
                      </>
                    ) : (
                      <>
                        <BadgeCheck className="h-4 w-4" />
                        <span>Verify & Activate Faculty Account</span>
                      </>
                    )}
                  </Button>
                </form>
              )}
            </div>
          )}

          {/* ========================================================= */}
          {/* 3. ADMINISTRATION & GOVERNANCE GATEWAY                     */}
          {/* ========================================================= */}
          {activePortal === 'admin' && (
            <div className="p-6 sm:p-7">
              <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                <div>
                  <h2 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Shield className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                    <span>Governance & Administration</span>
                  </h2>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Registry, curricula, department structures, and deliberation.
                  </p>
                </div>
                <Badge className="bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 dark:border-purple-800 text-[10px]">
                  Restricted
                </Badge>
              </div>

              <form onSubmit={handleAdminSignIn} className="mt-5 space-y-3.5">
                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Administrator ID or Governance Email
                  </label>
                  <div className="relative">
                    <User className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                    <Input
                      type="text"
                      placeholder="Admin email or identifier"
                      value={adminLoginId}
                      onChange={(e) => setAdminLoginId(e.target.value)}
                      className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Superuser Security Password
                    </label>
                    <span className="text-[10px] text-slate-400 font-mono">ADMINADMIN</span>
                  </div>
                  <div className="relative">
                    <Lock className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                    <Input
                      type="password"
                      placeholder="••••••••"
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      className="pl-9 text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Chancellor Master Clearance Key (Optional)
                  </label>
                  <div className="relative">
                    <KeyRound className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
                    <Input
                      type="text"
                      value={adminMasterKey}
                      onChange={(e) => setAdminMasterKey(e.target.value)}
                      placeholder="Master authorization key"
                      className="pl-9 font-mono text-xs h-10 bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
                    />
                  </div>
                </div>

                <Button
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white font-semibold h-10 text-xs gap-2 shadow-md shadow-purple-600/20 mt-2"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Verifying Superuser Clearance...</span>
                    </>
                  ) : (
                    <>
                      <span>Access Administrative Console</span>
                      <ArrowRight className="h-4 w-4" />
                    </>
                  )}
                </Button>
              </form>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};
