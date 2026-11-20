import React from 'react';
import { Link, useLocation } from 'react-router-dom';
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

interface TeacherLayoutProps {
  children: React.ReactNode;
}

export const TeacherLayout: React.FC<TeacherLayoutProps> = ({ children }) => {
  const location = useLocation();
  const [isDark, setIsDark] = React.useState(false);
  const { courses, activeCourse, activeCourseId, setActiveCourseId, totalPendingGrading } = useTeacher();

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const navItems = [
    { label: 'Instructor Overview', path: '/teacher', icon: LayoutDashboard },
    { label: 'Course Management', path: '/teacher/courses', icon: BookOpen },
    { label: 'Question Bank', path: '/teacher/questions', icon: HelpCircle },
    {
      label: 'Grading & Submissions',
      path: '/teacher/grading',
      icon: CheckSquare,
      badge: totalPendingGrading > 0 ? `${totalPendingGrading}` : undefined,
    },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      {/* Moodle Instructor Top Navigation */}
      <header className="sticky top-0 z-40 w-full border-b bg-white dark:bg-slate-900 shadow-sm">
        <div className="container flex h-14 items-center justify-between px-4 sm:px-8 max-w-7xl">
          <div className="flex items-center space-x-4 lg:space-x-6">
            <Link to="/teacher" className="flex items-center space-x-2 shrink-0">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-amber-600 text-white font-bold">
                <BookOpen className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight hidden sm:inline">
                UniLearn &bull; Instructor
              </span>
            </Link>

            {/* Quick Course Switcher Dropdown (Moodle / Canvas Instructor Bar) */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center space-x-2 px-2.5 py-1.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left"
                >
                  <Layers className="h-3.5 w-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
                  <div className="flex items-center space-x-1.5 max-w-[160px] sm:max-w-[220px] truncate">
                    <span className="text-xs font-bold text-slate-900 dark:text-white">
                      {activeCourse.code}
                    </span>
                    <span className="text-[10px] font-mono font-semibold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-1.5 py-0.2 rounded">
                      {activeCourse.year} - {activeCourse.semester}
                    </span>
                    <span className="text-xs text-slate-500 truncate hidden md:inline">
                      &bull; {activeCourse.title}
                    </span>
                  </div>
                  <ChevronDown className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-80">
                <DropdownMenuLabel className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
                  Assigned Courses ({courses.length})
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                {courses.map((course) => (
                  <DropdownMenuItem
                    key={course.id}
                    onClick={() => setActiveCourseId(course.id)}
                    className="flex items-center justify-between cursor-pointer py-2"
                  >
                    <div className="space-y-0.5">
                      <div className="flex items-center space-x-2">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {course.code}
                        </span>
                        <span className="text-[10px] font-mono text-slate-500 bg-slate-100 dark:bg-slate-800 px-1 rounded">
                          {course.year} &bull; {course.semester}
                        </span>
                        {course.id === activeCourseId && (
                          <Badge variant="secondary" className="text-[10px] py-0 px-1.5 h-4">
                            Active
                          </Badge>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 truncate max-w-[200px]">
                        {course.title}
                      </p>
                    </div>

                    <div className="flex items-center space-x-2 text-right">
                      {course.pendingGradingCount > 0 && (
                        <Badge variant="destructive" className="text-[10px] py-0 px-1.5 h-4">
                          {course.pendingGradingCount} to grade
                        </Badge>
                      )}
                      {course.id === activeCourseId && (
                        <Check className="h-4 w-4 text-amber-600 ml-1" />
                      )}
                    </div>
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>

            <nav className="hidden lg:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-amber-50 text-amber-900 dark:bg-amber-950/60 dark:text-amber-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                    {item.badge && (
                      <Badge variant="destructive" className="ml-1 text-[10px] px-1.5 py-0 h-4">
                        {item.badge}
                      </Badge>
                    )}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-500 hover:text-slate-700"
              onClick={toggleTheme}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center space-x-2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 outline-none">
                  <div className="h-8 w-8 rounded-full bg-amber-600 text-white font-semibold text-xs flex items-center justify-center">
                    RV
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200 hidden sm:inline">
                    Dr. Robert Vance
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>
                  <p className="text-xs font-semibold">Dr. Robert Vance</p>
                  <p className="text-[11px] text-muted-foreground">Department of Computer Science</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive cursor-pointer text-xs">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1 container px-4 sm:px-8 py-6 max-w-7xl">
        {children}
      </main>

      <footer className="border-t bg-white dark:bg-slate-900 py-4 text-center text-xs text-slate-500">
        UniLearn Platform &bull; Instructor Workspace
      </footer>
    </div>
  );
};
