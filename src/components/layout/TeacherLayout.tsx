import React, { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  BookOpen,
  HelpCircle,
  CheckSquare,
  Users,
  PlusCircle,
  LogOut,
  Moon,
  Sun,
  LayoutDashboard,
  GraduationCap,
  ChevronDown,
  Check,
  Layers,
  LogIn,
  User,
  School,
  Sparkles,
  Menu,
  X,
  FileText,
  Calendar,
  Shield,
  Upload,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useTeacher } from '@/features/teacher/TeacherContext';
import { useAuth } from '@/context/AuthContext';

interface TeacherLayoutProps {
  children: React.ReactNode;
}

export const TeacherLayout: React.FC<TeacherLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isDark, setIsDark] = useState(() => document.documentElement.classList.contains('dark'));
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { profile, signOut, openAuthModal } = useAuth();
  const { courses, activeCourse, activeCourseId, setActiveCourseId, totalPendingGrading } = useTeacher();

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const navSections = [
    {
      title: 'Instructional Suite',
      items: [
        { label: 'Faculty Overview', path: '/teacher', icon: LayoutDashboard },
        { label: 'Course Management & Syllabus', path: '/teacher/courses', icon: BookOpen },
        { label: 'Question Bank & Exams', path: '/teacher/questions', icon: HelpCircle },
        {
          label: 'Grading & Submissions',
          path: '/teacher/grading',
          icon: CheckSquare,
          badge: totalPendingGrading > 0 ? `${totalPendingGrading}` : undefined,
        },
      ],
    },
    {
      title: 'Classroom & Records',
      items: [
        { label: 'Enrolled Student Rosters', path: '/teacher/students', icon: Users },
        { label: 'Grade Deliberation Matrix', path: '/teacher/analytics', icon: GraduationCap },
      ],
    },
  ];

  const teacherName = profile.fullName || 'Prof. Djebril Chennoufi';
  const teacherDept = profile.department || 'Department of Computer Science';
  const staffId = profile.studentIdNumber || 'FAC-ENG-CS-104';

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Full-Width Corner-to-Corner Academic Faculty Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-sm">
        <div className="w-full flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand & Left Toggle */}
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link to="/teacher" className="flex items-center space-x-2.5">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-amber-600 to-orange-600 flex items-center justify-center text-white shadow-md shadow-amber-600/20">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                    Faculty Studio
                  </span>
                  <span className="hidden md:inline-flex text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    LMD Instructor
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  AADL University
                </p>
              </div>
            </Link>
          </div>

          {/* Quick Active Course Switcher Ribbon */}
          <div className="hidden md:flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-medium">Active Module:</span>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center space-x-2 px-3 py-1.5 rounded-xl border border-amber-200 dark:border-amber-900/50 bg-amber-50/60 dark:bg-amber-950/40 hover:bg-amber-100/70 dark:hover:bg-amber-900/60 transition-colors text-left"
                >
                  <Layers className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div className="flex items-center space-x-1.5 max-w-[280px] truncate">
                    <span className="text-xs font-bold font-mono text-amber-900 dark:text-amber-200">
                      {activeCourse.code}
                    </span>
                    <span className="text-[10px] font-semibold bg-amber-200/60 dark:bg-amber-900 text-amber-900 dark:text-amber-100 px-1.5 py-0.2 rounded">
                      {activeCourse.year} &bull; {activeCourse.semester}
                    </span>
                    <span className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {activeCourse.title}
                    </span>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0 ml-1" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-80">
                <DropdownMenuLabel className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center justify-between">
                  <span>Assigned Courses</span>
                  <Badge variant="outline" className="text-[10px] font-mono">{courses.length} courses</Badge>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <div className="max-h-72 overflow-y-auto">
                  {courses.map((course) => (
                    <DropdownMenuItem
                      key={course.id}
                      onClick={() => setActiveCourseId(course.id)}
                      className="flex items-center justify-between cursor-pointer py-2"
                    >
                      <div className="space-y-0.5 max-w-[200px]">
                        <div className="flex items-center space-x-2">
                          <span className="font-bold text-xs text-slate-900 dark:text-white font-mono">
                            {course.code}
                          </span>
                          <span className="text-[10px] font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-1 rounded">
                            {course.year} &bull; {course.semester}
                          </span>
                          {course.id === activeCourseId && (
                            <Badge className="bg-amber-600 text-white text-[9px] py-0 px-1.5 h-4">
                              Active
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 truncate">
                          {course.title}
                        </p>
                      </div>

                      {course.id === activeCourseId && (
                        <Check className="h-4 w-4 text-amber-600 shrink-0 ml-2" />
                      )}
                    </DropdownMenuItem>
                  ))}
                </div>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => navigate('/teacher/courses')}
                  className="cursor-pointer text-xs font-semibold text-amber-600 flex items-center gap-1.5"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Create / Manage Curricular Modules</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>

          {/* Right Action Icons & Professor Menu */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-600 dark:text-slate-300"
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center space-x-2 p-1.5 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 outline-none transition-colors">
                  {profile.avatarUrl && !profile.avatarUrl.includes('images.unsplash.com') ? (
                    <img
                      src={profile.avatarUrl}
                      alt={teacherName}
                      className="h-8 w-8 rounded-full object-cover border border-amber-400"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-amber-600 to-orange-600 text-white font-bold text-xs flex items-center justify-center shadow-sm tracking-wider">
                      {(() => {
                        const fn = (profile.firstName || profile.fullName?.split(' ')?.[0] || '').trim();
                        const ln = (profile.lastName || profile.fullName?.split(' ')?.slice(1).join(' ') || '').trim();
                        if (fn && ln) return `${fn[0].toUpperCase()}${ln[0].toUpperCase()}`;
                        if (fn) return fn.slice(0, 2).toUpperCase();
                        return 'MZ';
                      })()}
                    </div>
                  )}
                  <div className="text-left hidden lg:block">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight">
                      {teacherName}
                    </p>
                    <p className="text-[10px] text-amber-600 dark:text-amber-400 font-mono">
                      Faculty Member
                    </p>
                  </div>
                  <ChevronDown className="h-3 w-3 text-slate-400 hidden lg:block" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>
                  <p className="text-xs font-bold">{teacherName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">{profile.email || teacherDept}</p>
                  <div className="flex items-center gap-1 mt-1">
                    <span className="text-[9px] font-mono px-1.5 py-0.5 rounded bg-amber-50 dark:bg-amber-950 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                      ID: {staffId}
                    </span>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/teacher/profile" className="cursor-pointer text-xs">
                    <User className="mr-2 h-4 w-4 text-amber-600" />
                    <span>Professor Profile & Credentials</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()} className="text-destructive cursor-pointer text-xs font-medium">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Full-Sized Corner-to-Corner Layout: Sidebar touches left edge, Content touches right edge */}
      <div className="flex-1 flex w-full">
        {/* Left Faculty Navigation Sidebar - docked flush to the left edge */}
        <aside
          className={`fixed inset-y-0 left-0 z-30 w-64 lg:w-72 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between shrink-0 transform transition-transform duration-200 ease-in-out lg:static lg:translate-x-0 ${isMobileMenuOpen ? 'translate-x-0 pt-16 shadow-2xl' : '-translate-x-full'
            }`}
        >
          {/* Top Professor Identity Capsule */}
          <div className="p-4 border-b border-slate-100 dark:border-slate-800">
            <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200 dark:border-slate-800 shadow-sm">
              <div className="flex items-center gap-3">
                <div className="h-11 w-11 rounded-2xl bg-gradient-to-tr from-amber-600 to-orange-600 text-white font-bold text-sm flex items-center justify-center shrink-0 shadow-md shadow-amber-600/20">
                  {profile.firstName?.[0] || 'D'}
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                    {teacherName}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {teacherDept}
                  </p>
                  <span className="inline-block font-mono text-[9px] font-semibold text-amber-700 dark:text-amber-400 mt-0.5">
                    Staff ID: {staffId}
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Navigation Links */}
          <div className="flex-1 overflow-y-auto px-3 py-4 space-y-6">
            {navSections.map((section) => (
              <div key={section.title} className="space-y-1">
                <p className="px-3 text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                  {section.title}
                </p>
                {section.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = location.pathname === item.path;
                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${isActive
                          ? 'bg-amber-600 text-white shadow-md shadow-amber-600/20'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800/60'
                        }`}
                    >
                      <div className="flex items-center gap-3">
                        <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-500'}`} />
                        <span>{item.label}</span>
                      </div>
                      {item.badge && (
                        <Badge
                          variant="secondary"
                          className={`text-[9px] px-1.5 py-0 h-4 font-bold ${isActive
                              ? 'bg-white text-amber-700'
                              : 'bg-amber-100 dark:bg-amber-950 text-amber-800 dark:text-amber-300'
                            }`}
                        >
                          {item.badge}
                        </Badge>
                      )}
                    </Link>
                  );
                })}
              </div>
            ))}
          </div>

          {/* Sidebar Footer */}
          <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-950/30">
            <div className="flex items-center justify-between text-[11px] text-slate-500">
              <span className="flex items-center gap-1.5 font-medium">
                <School className="h-3.5 w-3.5 text-amber-600" />
                <span>Spring Term 2026</span>
              </span>
              <span className="font-mono text-[10px] bg-slate-200/60 dark:bg-slate-800 px-2 py-0.5 rounded font-bold">
                LMD v2.0
              </span>
            </div>
          </div>
        </aside>

        {/* Full-Sized Main Workspace Canvas: stretches 100% to the right corner */}
        <main className="flex-1 min-w-0 w-full p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>

      {/* Full-Width Footer */}
      <footer className="w-full border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 py-4 text-xs text-slate-500 px-4 sm:px-6 lg:px-8">
        <div className="w-full flex flex-col sm:flex-row items-center justify-between gap-2">
          <span>&copy; {new Date().getFullYear()} AADL University &bull; Faculty & Pedagogical Studio</span>
          <span className="text-[11px] text-slate-400">Accredited LMD 20-Point Academic Scale &bull; Bologna Accord Compliant</span>
        </div>
      </footer>
    </div>
  );
};
