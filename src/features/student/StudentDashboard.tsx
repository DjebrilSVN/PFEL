import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  Calendar as CalendarIcon,
  CheckCircle2,
  FileText,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  Award,
  Layers,
  HelpCircle,
  CheckSquare,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

import { useCurriculum } from '@/context/CurriculumContext';
import { useAuth } from '@/context/AuthContext';
import { academicService } from '@/services/academicService';
import { AcademicCalendar, CalendarEvent } from '@/components/calendar/AcademicCalendar';

export const StudentDashboard: React.FC = () => {
  const [courseFilter, setCourseFilter] = useState<'all' | 'in_progress' | 'completed'>('all');
  const { enrolledCourses, getCourseSections } = useCurriculum();
  const { profile } = useAuth();

  const [dbAssessments, setDbAssessments] = useState<any[]>([]);
  const [studentGrades, setStudentGrades] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loadingData, setLoadingData] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (!profile.id) {
      setDbAssessments([]);
      setStudentGrades([]);
      setSubmissions([]);
      setLoadingData(false);
      return;
    }

    Promise.all([
      academicService.getAssessmentsFromDB(),
      academicService.getStudentGradesFromDB(profile.id, profile.studentIdNumber),
      academicService.getSubmissionsFromDB(profile.id, profile.studentIdNumber),
    ]).then(([assts, grades, subs]) => {
      if (isMounted) {
        setDbAssessments(assts || []);
        setStudentGrades(grades || []);
        setSubmissions(subs || []);
        setLoadingData(false);
      }
    });

    return () => {
      isMounted = false;
    };
  }, [profile.id, profile.studentIdNumber]);

  const courses = enrolledCourses.map((c) => ({
    id: c.id,
    code: c.code,
    title: c.title,
    term: c.term,
    instructor: c.instructor,
    progress: c.progress ?? 0,
    color: c.color,
    nextActivity: `${c.code}: Pedagogical Syllabus & Activities`,
  }));

  const overallProgress =
    courses.length > 0
      ? Math.round(courses.reduce((acc, c) => acc + c.progress, 0) / courses.length)
      : 0;

  const filteredCourses =
    courseFilter === 'completed'
      ? courses.filter((c) => c.progress === 100)
      : courseFilter === 'in_progress'
      ? courses.filter((c) => c.progress < 100)
      : courses;

  // Grade Statistics & Standing
  const evaluatedGrades = useMemo(() => {
    return studentGrades.filter((g) => g.grade && !isNaN(parseFloat(g.grade)));
  }, [studentGrades]);

  const assessmentsLeftCount = useMemo(() => {
    let count = 0;
    const seenIds = new Set<string>();
    enrolledCourses.forEach((c) => {
      const secs = getCourseSections(c.id);
      secs.forEach((sec) => {
        sec.activities.forEach((act) => {
          if (act.type === 'assignment' || act.type === 'exam') {
            seenIds.add(act.id);
            const sub = submissions.find(
              (s) =>
                s.assignmentId === act.id ||
                s.assignmentTitle?.trim().toLowerCase() === act.title.trim().toLowerCase()
            );
            if (!sub) {
              count += 1;
            }
          }
        });
      });
    });
    dbAssessments.forEach((asst) => {
      if (asst.type?.toLowerCase().includes('quiz')) return;
      if (!seenIds.has(asst.id)) {
        const sub = submissions.find(
          (s) =>
            s.assignmentId === asst.id ||
            s.assignmentTitle?.trim().toLowerCase() === asst.title?.trim().toLowerCase()
        );
        if (!sub) count += 1;
      }
    });
    return count;
  }, [enrolledCourses, getCourseSections, submissions, dbAssessments]);

  // Compile Comprehensive Database & Curriculum Calendar Events
  const calendarEvents: CalendarEvent[] = useMemo(() => {
    const list: CalendarEvent[] = [];
    const seenEventKeys = new Set<string>();

    // 1. Events from enrolled course activities in syllabus (ONLY if a real dueDate was set by the teacher)
    enrolledCourses.forEach((c) => {
      const sections = getCourseSections(c.id);
      sections.forEach((sec) => {
        sec.activities.forEach((act) => {
          if ((act.type === 'assignment' || act.type === 'exam') && act.dueDate) {
            let rawDate = act.dueDate.trim();
            // Verify date format
            if (!/^\d{4}-\d{2}-\d{2}$/.test(rawDate)) {
              const parsed = new Date(rawDate);
              if (!isNaN(parsed.getTime()) && parsed.getFullYear() > 2020) {
                rawDate = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
              } else {
                return; // Skip if not a valid calendar date
              }
            }

            // Check if student has submitted or is graded
            const sub = submissions.find(
              (s) =>
                s.assignmentId === act.id ||
                s.assignmentTitle?.trim().toLowerCase() === act.title.trim().toLowerCase()
            );

            const eventKey = `${c.code}-${act.title}-${rawDate}`;
            if (!seenEventKeys.has(eventKey)) {
              seenEventKeys.add(eventKey);
              list.push({
                id: `act-${act.id}`,
                title: act.title,
                courseCode: c.code,
                courseTitle: c.title,
                courseId: c.id,
                date: rawDate,
                time: act.dueTime || '23:59',
                type: act.type as any,
                status: sub ? (sub.status === 'Graded' ? 'graded' : 'submitted') : 'pending',
                grade: sub?.currentGrade,
                maxPoints: act.maxPoints || 20,
              });
            }
          }
        });
      });
    });

    // 2. Events from Supabase database assessments (ONLY if an authentic valid date exists, excluding optional quizzes)
    dbAssessments.forEach((asst) => {
      if (asst.type?.toLowerCase().includes('quiz')) return;
      const rawDue = asst.due_date || asst.due;
      if (!rawDue) return;

      let dateStr: string | null = null;
      if (/^\d{4}-\d{2}-\d{2}$/.test(rawDue.trim())) {
        dateStr = rawDue.trim();
      } else {
        const parsed = new Date(rawDue);
        if (!isNaN(parsed.getTime()) && parsed.getFullYear() > 2020) {
          dateStr = `${parsed.getFullYear()}-${String(parsed.getMonth() + 1).padStart(2, '0')}-${String(parsed.getDate()).padStart(2, '0')}`;
        }
      }

      if (!dateStr) return; // Do not invent fake dates!

      const key = `${asst.courseCode}-${asst.title}-${dateStr}`;
      if (!seenEventKeys.has(key)) {
        seenEventKeys.add(key);
        list.push({
          id: `db-${asst.id}`,
          title: asst.title,
          courseCode: asst.courseCode,
          courseTitle: asst.courseTitle,
          courseId: asst.courseId,
          date: dateStr,
          time: '23:59',
          type: asst.type.toLowerCase().includes('quiz')
            ? 'quiz'
            : asst.type.toLowerCase().includes('exam')
            ? 'exam'
            : 'assignment',
          status: 'pending',
          maxPoints: 20,
        });
      }
    });

    return list;
  }, [enrolledCourses, getCourseSections, submissions, dbAssessments]);

  // Closest upcoming deadline
  const closestDeadline = useMemo(() => {
    const pending = calendarEvents
      .filter((ev) => ev.status !== 'graded' && ev.status !== 'submitted')
      .sort((a, b) => a.date.localeCompare(b.date));
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    return pending.find((ev) => ev.date >= todayStr) || pending[0] || null;
  }, [calendarEvents]);

  // Dynamic Timeline Deliverables (Sorted chronologically)
  const timelineItems = useMemo(() => {
    return calendarEvents
      .filter((ev) => ev.status !== 'graded')
      .slice(0, 4)
      .map((ev, idx) => ({
        id: ev.id,
        course: ev.courseCode,
        courseId: ev.courseId,
        title: ev.title,
        due: `${ev.date} at ${ev.time || '23:59'}`,
        type: ev.type.toUpperCase(),
        urgent: idx === 0,
        status: ev.status,
      }));
  }, [calendarEvents]);

  return (
    <div className="space-y-6">
      {/* Clean Welcoming Header with Real User Identity */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, {profile.firstName || profile.fullName || 'Student'}
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            {profile.program || 'Licence in Computer Science'} &bull; Matriculation ID:{' '}
            <span className="font-mono font-medium">{profile.studentIdNumber || 'MUT-2026-CS-84920'}</span> &bull;{' '}
            {profile.level || 'L3 • S2'}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge className="bg-blue-600 text-white text-xs font-mono py-1">
            Enrolled: {courses.length} Module{courses.length !== 1 ? 's' : ''} &bull; Term Progress:{' '}
            {overallProgress}%
          </Badge>
          <Button asChild size="sm" variant="default" className="text-xs">
            <Link to="/student/courses">Explore Courses</Link>
          </Button>
        </div>
      </div>

      {/* Academic Grade Standing & Continuous Evaluation Overview */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden bg-gradient-to-r from-blue-50/40 via-white to-slate-50/50 dark:from-slate-900 dark:to-slate-950">
        <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Award className="h-5 w-5 text-amber-500" />
            <div>
              <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
                Academic Standing & Continuous Evaluation
              </CardTitle>
              <CardDescription className="text-xs">
                Official LMD 20-Point Scale &bull; Minimum Passing Grade: &ge; 10.00 / 20.00
              </CardDescription>
            </div>
          </div>

          <Button asChild variant="outline" size="sm" className="text-xs gap-1 h-8">
            <Link to="/student/grades">
              <span>View Full Transcript</span>
              <ArrowRight className="h-3 w-3" />
            </Link>
          </Button>
        </CardHeader>

        <CardContent className="p-4">
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
            {/* Closest Deadline */}
            <div className="p-3.5 rounded-xl border bg-white dark:bg-slate-900 space-y-1">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                Closest Deadline
              </span>
              <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-white truncate">
                {closestDeadline ? closestDeadline.date : 'None'}
              </div>
              {closestDeadline ? (
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 max-w-full truncate"
                  title={`${closestDeadline.courseCode}: ${closestDeadline.title}`}
                >
                  {closestDeadline.courseCode} &bull; {closestDeadline.title}
                </Badge>
              ) : (
                <p className="text-[11px] text-slate-500">No upcoming deadlines</p>
              )}
            </div>

            {/* Assessments Left to Be Done */}
            <div className="p-3.5 rounded-xl border bg-white dark:bg-slate-900 space-y-1">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                Assessments Left
              </span>
              <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
                {assessmentsLeftCount}
              </div>
              <p className="text-[11px] text-slate-500">
                {assessmentsLeftCount === 0 ? 'All caught up!' : 'Pending to be done'}
              </p>
            </div>

            {/* Enrolled Modules Progress */}
            <div className="p-3.5 rounded-xl border bg-white dark:bg-slate-900 space-y-1">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                Enrolled Modules
              </span>
              <div className="text-2xl font-extrabold font-mono text-slate-900 dark:text-white">
                {courses.length}
              </div>
              <p className="text-[11px] text-slate-500">{overallProgress}% average completion</p>
            </div>

            {/* Upcoming Deadlines Count */}
            <div className="p-3.5 rounded-xl border bg-white dark:bg-slate-900 space-y-1">
              <span className="text-[10px] uppercase font-mono text-slate-400 block font-semibold">
                Scheduled Deadlines
              </span>
              <div className="text-2xl font-extrabold font-mono text-blue-600">
                {calendarEvents.length}
              </div>
              <p className="text-[11px] text-slate-500">Assignments, Quizzes & Exams</p>
            </div>
          </div>

          {/* Recent Evaluations Preview List */}
          {evaluatedGrades.length > 0 && (
            <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                Recently Evaluated Submissions:
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {evaluatedGrades.slice(0, 2).map((item, idx) => {
                  const score = parseFloat(item.grade);
                  return (
                    <div
                      key={idx}
                      className="p-3 rounded-lg border bg-white dark:bg-slate-900 flex items-center justify-between gap-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate">
                          {item.item}
                        </p>
                        <p className="text-[11px] text-slate-500 italic truncate max-w-xs">
                          "{item.feedback}"
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <span
                          className={`font-mono font-bold text-xs px-2 py-0.5 rounded border block ${
                            score >= 10.0
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400'
                              : 'bg-red-50 text-red-700 border-red-300 dark:bg-red-950/40 dark:text-red-400'
                          }`}
                        >
                          {item.grade}/20
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Main 2-Column Moodle Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Course Overview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recently Accessed Courses */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Recently Accessed Courses
              </h2>
              <Link to="/student/courses" className="text-xs text-blue-600 hover:underline">
                View all courses
              </Link>
            </div>

            {courses.length === 0 ? (
              <div className="p-8 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
                <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
                <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                  No courses enrolled yet
                </h3>
                <p className="text-xs text-slate-500 max-w-sm mx-auto">
                  Browse the university academic catalog to register for your degree modules and access syllabi.
                </p>
                <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
                  <Link to="/student/catalog">Browse Course Catalog</Link>
                </Button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {courses.slice(0, 2).map((course) => (
                  <Card
                    key={course.id}
                    className="overflow-hidden hover:shadow-md transition-shadow border-slate-200 dark:border-slate-800"
                  >
                    <div
                      className={`h-24 bg-gradient-to-r ${course.color} p-4 text-white flex flex-col justify-between`}
                    >
                      <span className="text-xs font-semibold uppercase tracking-wider bg-black/20 w-fit px-2 py-0.5 rounded">
                        {course.code}
                      </span>
                      <span className="text-xs text-white/90 truncate">{course.instructor}</span>
                    </div>

                    <CardContent className="p-4 space-y-3">
                      <h3 className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">
                        {course.title}
                      </h3>

                      <div className="space-y-1">
                        <div className="flex justify-between text-xs text-slate-500">
                          <span>Progress</span>
                          <span>{course.progress}%</span>
                        </div>
                        <Progress value={course.progress} className="h-1.5" />
                      </div>

                      <Button asChild variant="outline" size="sm" className="w-full text-xs">
                        <Link to={`/student/learn/${course.id}`}>Go to Course</Link>
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Course Overview Block */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Course Overview
              </h2>

              <div className="flex items-center space-x-1 text-xs">
                <button
                  onClick={() => setCourseFilter('in_progress')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    courseFilter === 'in_progress'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  In Progress
                </button>
                <button
                  onClick={() => setCourseFilter('all')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    courseFilter === 'all'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  All
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {filteredCourses.length === 0 ? (
                <div className="p-8 text-center text-sm text-slate-500 rounded-lg border border-dashed border-slate-200 dark:border-slate-800">
                  No courses match the selected filter.
                </div>
              ) : (
                filteredCourses.map((course) => (
                  <Card
                    key={course.id}
                    className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                  >
                    <div className="flex items-center space-x-3.5">
                      <div
                        className={`h-12 w-12 rounded bg-gradient-to-br ${course.color} text-white flex items-center justify-center font-bold text-xs shrink-0`}
                      >
                        {course.code.split(' ')[0]}
                      </div>
                      <div>
                        <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                          {course.code} &bull; {course.term}
                        </span>
                        <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                          {course.title}
                        </h3>
                        <p className="text-xs text-slate-500">Instructor: {course.instructor}</p>
                      </div>
                    </div>

                    <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                      <div className="text-xs text-slate-500">
                        <span className="font-semibold text-slate-800 dark:text-slate-200">
                          {course.progress}%
                        </span>{' '}
                        completed
                      </div>
                      <Button asChild size="sm" variant="default" className="text-xs">
                        <Link to={`/student/learn/${course.id}`}>Enter Course</Link>
                      </Button>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </div>
        </div>

        {/* Right Column (1/3): Interactive Database-Driven Calendar & Timeline */}
        <div className="space-y-6">
          {/* Dynamic Database-Driven Academic Calendar */}
          <AcademicCalendar events={calendarEvents} />

          {/* Timeline Block (Upcoming Deliverables & Deadlines) */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-2 border-b flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                Upcoming Deadlines & Deliverables
              </CardTitle>
              <Link to="/student/assessments" className="text-xs text-blue-600 hover:underline">
                View all
              </Link>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {timelineItems.length === 0 ? (
                <div className="py-6 text-center text-xs text-slate-400">
                  No upcoming deadlines or assignments. Enrolling in courses will populate scheduled deliverables.
                </div>
              ) : (
                timelineItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3 rounded-lg border bg-slate-50/50 dark:bg-slate-900/50 space-y-1.5"
                  >
                    <div className="flex items-center justify-between">
                      <Badge
                        variant={item.urgent ? 'destructive' : 'secondary'}
                        className="text-[10px]"
                      >
                        {item.type}
                      </Badge>
                      <span className="text-[11px] font-medium text-slate-500 font-mono">
                        {item.course}
                      </span>
                    </div>

                    <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {item.title}
                    </h4>

                    <div className="flex items-center justify-between pt-1">
                      <p className="text-[11px] text-slate-500 flex items-center gap-1">
                        <CalendarIcon className="h-3 w-3" /> Due {item.due}
                      </p>
                      <Link
                        to={`/student/learn/${item.courseId}`}
                        className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-0.5"
                      >
                        <span>Go &rarr;</span>
                      </Link>
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
