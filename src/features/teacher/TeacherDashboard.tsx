import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  CheckSquare,
  BookOpen,
  PlusCircle,
  ArrowRight,
  Sparkles,
  Layers,
  HelpCircle,
  GraduationCap,
  Calendar,
  Clock,
  FileText,
  Award,
  Upload,
  ChevronRight,
  ShieldAlert,
  FolderDown,
  Building2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTeacher, TeacherCourse } from '@/features/teacher/TeacherContext';
import { useAuth } from '@/context/AuthContext';
import { academicService } from '@/services/academicService';

export const TeacherDashboard: React.FC = () => {
  const { courses, activeCourseId, setActiveCourseId, totalStudents } = useTeacher();
  const { profile } = useAuth();
  const navigate = useNavigate();

  const [submissions, setSubmissions] = useState<any[]>([]);
  const [assessments, setAssessments] = useState<any[]>([]);
  const [isLoadingData, setIsLoadingData] = useState(true);

  useEffect(() => {
    let isMounted = true;
    Promise.all([
      academicService.getSubmissionsFromDB(),
      academicService.getAssessmentsFromDB(),
    ]).then(([subs, assts]) => {
      if (isMounted) {
        setSubmissions(subs || []);
        setAssessments(assts || []);
        setIsLoadingData(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const handleSelectCourse = (courseId: string, destination: string) => {
    setActiveCourseId(courseId);
    navigate(destination);
  };

  const teacherName = profile.fullName || 'Faculty Member';
  const teacherDept = profile.department || 'Department of Computer Science';
  const staffId = profile.studentIdNumber || 'FAC-ENG-CS-104';

  const ownedCourseIds = new Set(courses.map((c) => c.id.toLowerCase().replace(/[^a-z0-9]/g, '')));
  const ownedSubmissions = submissions.filter((s) =>
    ownedCourseIds.has((s.courseId || '').toLowerCase().replace(/[^a-z0-9]/g, ''))
  );
  const ownedAssessments = assessments.filter((a) =>
    ownedCourseIds.has((a.courseId || '').toLowerCase().replace(/[^a-z0-9]/g, ''))
  );

  const pendingSubmissions = ownedSubmissions.filter((s) => s.status === 'Needs Grading');
  const gradedSubmissions = ownedSubmissions.filter((s) => s.status === 'Graded');

  const classStandingAvg =
    gradedSubmissions.length > 0
      ? (
          gradedSubmissions.reduce((acc, s) => acc + (parseFloat(s.currentGrade) || 0), 0) /
          gradedSubmissions.length
        ).toFixed(1)
      : null;

  // Upcoming assessment deadlines from DB
  const upcomingDeadlines = ownedAssessments.filter((a) => a.dueDate || a.due_date);

  return (
    <div className="space-y-6">
      {/* Instructor Faculty Command Header */}
      <div className="rounded-3xl p-6 sm:p-8 bg-gradient-to-r from-amber-600 via-amber-700 to-orange-700 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-sm border border-white/20 text-white text-xs font-semibold uppercase tracking-wider">
              <Sparkles className="h-3.5 w-3.5 text-amber-200" />
              <span>Faculty Pedagogical Studio &bull; Spring Term 2026</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome back, {teacherName}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 max-w-xl">
              {teacherDept} &bull; Academic Staff ID: <span className="font-mono font-bold text-white">{staffId}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              size="sm"
              className="bg-white text-amber-900 hover:bg-amber-50 font-bold text-xs gap-1.5 shadow-md h-9"
              onClick={() => navigate('/teacher/courses')}
            >
              <PlusCircle className="h-4 w-4 text-amber-600" />
              <span>New Curricular Module</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              className="border-white/30 text-white bg-black/20 hover:bg-black/30 font-medium text-xs gap-1.5 h-9"
              onClick={() => navigate('/teacher/grading')}
            >
              <CheckSquare className="h-4 w-4 text-amber-300" />
              <span>Grading Studio</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Aggregate KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Assigned Modules</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white mt-1">{courses.length}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Accredited Curricula</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0 shadow-sm">
              <BookOpen className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Enrolled Students</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{totalStudents}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Active Class Rosters</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 border border-blue-200 dark:border-blue-800 flex items-center justify-center shrink-0 shadow-sm">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Awaiting Grading</p>
              <p className="text-2xl sm:text-3xl font-extrabold text-amber-600 mt-1">{pendingSubmissions.length}</p>
              <p className="text-[11px] text-amber-600 mt-0.5 font-medium">Pending Submission Review</p>
            </div>
            <div className="h-11 w-11 rounded-2xl bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-400 border border-amber-200 dark:border-amber-800 flex items-center justify-center shrink-0 shadow-sm">
              <CheckSquare className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 sm:p-5 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Class Standing</p>
              {classStandingAvg !== null ? (
                <>
                  <p className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
                    {classStandingAvg} <span className="text-xs text-slate-400 font-normal">/ 20</span>
                  </p>
                  <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">Validated (&ge; 10.00)</p>
                </>
              ) : (
                <>
                  <p className="text-2xl sm:text-3xl font-extrabold text-slate-400 mt-1">
                    &mdash; <span className="text-xs text-slate-400 font-normal">/ 20</span>
                  </p>
                  <p className="text-[11px] text-slate-400 mt-0.5 font-medium">No graded assessments</p>
                </>
              )}
            </div>
            <div className="h-11 w-11 rounded-2xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0 shadow-sm">
              <GraduationCap className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Quick Instructional Actions Hub */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <button
          onClick={() => navigate('/teacher/courses')}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-amber-400 dark:hover:border-amber-600 hover:shadow-md transition-all text-left group"
        >
          <div className="h-8 w-8 rounded-xl bg-amber-50 dark:bg-amber-950/60 text-amber-600 flex items-center justify-center mb-2 group-hover:bg-amber-600 group-hover:text-white transition-colors">
            <BookOpen className="h-4 w-4" />
          </div>
          <p className="font-bold text-xs text-slate-900 dark:text-white">Curriculum & Syllabus</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Edit lessons & upload documents</p>
        </button>

        <button
          onClick={() => navigate('/teacher/questions')}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-600 hover:shadow-md transition-all text-left group"
        >
          <div className="h-8 w-8 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 flex items-center justify-center mb-2 group-hover:bg-blue-600 group-hover:text-white transition-colors">
            <HelpCircle className="h-4 w-4" />
          </div>
          <p className="font-bold text-xs text-slate-900 dark:text-white">Question Bank & Exams</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Timed quizzes & assignments</p>
        </button>

        <button
          onClick={() => navigate('/teacher/grading')}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-emerald-400 dark:hover:border-emerald-600 hover:shadow-md transition-all text-left group"
        >
          <div className="h-8 w-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/60 text-emerald-600 flex items-center justify-center mb-2 group-hover:bg-emerald-600 group-hover:text-white transition-colors">
            <CheckSquare className="h-4 w-4" />
          </div>
          <p className="font-bold text-xs text-slate-900 dark:text-white">Grading Studio</p>
          <p className="text-[11px] text-slate-500 mt-0.5">20-point LMD continuous marks</p>
        </button>

        <button
          onClick={() => navigate('/teacher/profile')}
          className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 hover:border-purple-400 dark:hover:border-purple-600 hover:shadow-md transition-all text-left group"
        >
          <div className="h-8 w-8 rounded-xl bg-purple-50 dark:bg-purple-950/60 text-purple-600 flex items-center justify-center mb-2 group-hover:bg-purple-600 group-hover:text-white transition-colors">
            <Award className="h-4 w-4" />
          </div>
          <p className="font-bold text-xs text-slate-900 dark:text-white">Faculty Credentials</p>
          <p className="text-[11px] text-slate-500 mt-0.5">Profile, bio & academic titles</p>
        </button>
      </div>

      {/* Teaching Assignments Grid */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-amber-600" />
              <span>Assigned Teaching Modules ({courses.length})</span>
            </h2>
            <p className="text-xs text-slate-500">
              Manage syllabus chapters, upload instructional resources, and monitor student marks.
            </p>
          </div>

          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/teacher/courses')}
            className="text-xs gap-1.5 h-8 border-slate-300 dark:border-slate-700"
          >
            <PlusCircle className="h-3.5 w-3.5 text-amber-600" />
            <span>Create Module</span>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {courses.map((course) => {
            const isCurrentlyActive = course.id === activeCourseId;
            return (
              <Card
                key={course.id}
                className={`transition-all bg-white dark:bg-slate-900 border overflow-hidden flex flex-col justify-between ${
                  isCurrentlyActive
                    ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-md'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div>
                  <div className={`h-2.5 bg-gradient-to-r ${course.color}`} />
                  <CardHeader className="p-4 pb-2">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5">
                        <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-900 dark:text-white">
                          {course.code}
                        </span>
                        <span className="font-mono text-[10px] font-semibold bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-1.5 py-0.5 rounded">
                          {course.year} &bull; {course.semester}
                        </span>
                      </div>
                      {isCurrentlyActive ? (
                        <Badge className="bg-amber-600 text-white text-[9px] py-0 px-1.5">
                          Active Studio
                        </Badge>
                      ) : (
                        <span className="text-[11px] text-slate-400 font-mono">4.0 ECTS</span>
                      )}
                    </div>
                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white pt-1 line-clamp-1">
                      {course.title}
                    </CardTitle>
                    <CardDescription className="text-[11px] text-slate-500 truncate">
                      {course.department}
                    </CardDescription>
                  </CardHeader>

                  <CardContent className="p-4 pt-1 space-y-2 text-xs">
                    <div className="grid grid-cols-3 gap-1 py-2 border-y border-slate-100 dark:border-slate-800 text-center">
                      <div>
                        <p className="text-slate-400 text-[10px]">Students</p>
                        <p className="font-bold text-slate-900 dark:text-white text-xs">{course.enrolledStudents}</p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-[10px]">To Grade</p>
                        <p className={`font-bold text-xs ${course.pendingGradingCount > 0 ? 'text-amber-600 font-extrabold' : 'text-slate-400'}`}>
                          {course.pendingGradingCount}
                        </p>
                      </div>
                      <div>
                        <p className="text-slate-400 text-[10px]">Class Avg</p>
                        <p className="font-bold text-slate-700 dark:text-slate-300 text-xs">
                          {course.classAverage > 0 ? `${course.classAverage.toFixed(1)}/20` : '—'}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </div>

                <CardFooter className="p-4 pt-0 flex gap-2">
                  <Button
                    size="sm"
                    variant={isCurrentlyActive ? 'default' : 'outline'}
                    className={`text-xs flex-1 h-8 ${isCurrentlyActive ? 'bg-amber-600 hover:bg-amber-700 text-white' : ''}`}
                    onClick={() => handleSelectCourse(course.id, '/teacher/courses')}
                  >
                    <span>Manage Syllabus</span>
                    <ArrowRight className="h-3 w-3 ml-1" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Two-Column Bottom Section: Submissions Stream & Pedagogical Milestones */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Priority Submissions Stream */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-amber-600" />
              <span>Submissions Requiring Faculty Evaluation</span>
            </h2>
            <Link to="/teacher/grading" className="text-xs text-amber-600 hover:underline flex items-center gap-1 font-semibold">
              <span>View all ({pendingSubmissions.length})</span>
              <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {pendingSubmissions.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 shadow-sm">
              <CheckSquare className="h-8 w-8 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                No submissions requiring faculty evaluation
              </p>
              <p className="text-[11px] text-slate-400">
                All student submissions for your courses have been evaluated or no submissions have been received in the database.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingSubmissions.map((item) => (
                <div
                  key={item.id}
                  className="p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shadow-sm hover:border-amber-300 dark:hover:border-amber-700 transition-colors"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-[10px] font-bold bg-amber-50 dark:bg-amber-950 text-amber-800 dark:text-amber-300 px-1.5 py-0.2 rounded border border-amber-200 dark:border-amber-800">
                        {item.courseId.toUpperCase()}
                      </span>
                      <span className="font-bold text-xs text-slate-800 dark:text-slate-100 truncate">
                        {item.studentName}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {item.studentId}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 dark:text-slate-300 truncate">
                      {item.assignmentTitle}
                    </p>
                    <p className="text-[10px] text-slate-400 flex items-center gap-2">
                      <span>Submitted: {item.submittedAt}</span>
                      <span>&bull;</span>
                      <span className="font-mono">{item.fileName}</span>
                    </p>
                  </div>

                  <Button
                    size="sm"
                    className="bg-amber-600 hover:bg-amber-700 text-white text-xs h-8 shrink-0 gap-1"
                    onClick={() => handleSelectCourse(item.courseId, '/teacher/grading')}
                  >
                    <span>Evaluate</span>
                    <ArrowRight className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Col: Academic Calendar & Milestones */}
        <div className="space-y-3">
          <h2 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Calendar className="h-4 w-4 text-blue-600" />
            <span>Academic Term Deadlines</span>
          </h2>

          {upcomingDeadlines.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-2 text-xs shadow-sm">
              <Calendar className="h-7 w-7 text-slate-300 dark:text-slate-600 mx-auto" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">No scheduled term deadlines</p>
              <p className="text-[11px] text-slate-400">Institutional milestones and exam deadlines from the academic calendar will appear here.</p>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3.5 text-xs shadow-sm">
              {upcomingDeadlines.map((dl: any, idx: number) => (
                <div key={dl.id || idx} className="flex items-start gap-2.5 pb-2.5 border-b border-slate-100 dark:border-slate-800 last:border-b-0 last:pb-0">
                  <div className="h-7 w-7 rounded-lg bg-blue-50 dark:bg-blue-950 text-blue-600 flex items-center justify-center shrink-0 font-bold text-[10px]">
                    D{idx + 1}
                  </div>
                  <div>
                    <p className="font-bold text-slate-900 dark:text-white">{dl.title}</p>
                    <p className="text-[11px] text-slate-500">{dl.dueDate || dl.due_date || 'Upcoming'}</p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
