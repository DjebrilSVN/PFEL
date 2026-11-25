import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Filter,
  BookOpen,
  ArrowRight,
  GraduationCap,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useCurriculum } from '@/context/CurriculumContext';
import { academicService } from '@/services/academicService';

export const StudentGrades: React.FC = () => {
  const { profile } = useAuth();
  const { enrolledCourses } = useCurriculum();
  const [selectedCourseCode, setSelectedCourseCode] = useState<string>('ALL');
  const [gradeItems, setGradeItems] = useState<Array<{
    item: string;
    category: string;
    weight: string;
    grade: string;
    range: string;
    status: string;
    feedback: string;
    courseId?: string;
    submittedAt?: string;
  }>>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    if (!profile.id) {
      setGradeItems([]);
      setLoading(false);
      return;
    }
    setLoading(true);
    academicService.getStudentGradesFromDB(profile.id, profile.studentIdNumber).then((items) => {
      if (isMounted) {
        setGradeItems(items);
        setLoading(false);
      }
    });
    return () => {
      isMounted = false;
    };
  }, [profile.id, profile.studentIdNumber]);

  // Set default selection when enrolledCourses load
  useEffect(() => {
    if (enrolledCourses.length > 0 && selectedCourseCode === 'ALL') {
      setSelectedCourseCode(enrolledCourses[0].code);
    }
  }, [enrolledCourses]);

  const normalizeKey = (val?: string) => (val || '').toLowerCase().replace(/[^a-z0-9]/g, '');

  const activeCourse = selectedCourseCode === 'ALL'
    ? null
    : enrolledCourses.find(
        (c) =>
          normalizeKey(c.code) === normalizeKey(selectedCourseCode) ||
          normalizeKey(c.id) === normalizeKey(selectedCourseCode)
      ) || enrolledCourses[0] || null;

  // Filter grade items strictly by the selected module
  const filteredGrades = selectedCourseCode === 'ALL'
    ? gradeItems
    : gradeItems.filter((g) => {
        if (!activeCourse) return true;
        const activeCleanId = normalizeKey(activeCourse.id);
        const activeCleanCode = normalizeKey(activeCourse.code);
        const gCourse = normalizeKey(g.courseId);

        if (!gCourse) {
          const gItem = normalizeKey(g.item);
          return gItem.includes(activeCleanCode) || gItem.includes(activeCleanId);
        }

        return (
          gCourse === activeCleanId ||
          gCourse === activeCleanCode ||
          gCourse.includes(activeCleanId) ||
          activeCleanId.includes(gCourse)
        );
      });

  const avgGrade = filteredGrades.length > 0
    ? (filteredGrades.reduce((acc, g) => acc + (parseFloat(g.grade) || 0), 0) / filteredGrades.length).toFixed(2)
    : null;

  const isValidated = avgGrade ? parseFloat(avgGrade) >= 10.0 : false;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Gradebook &bull; Official Student Transcript
          </h1>
          <p className="text-sm text-slate-500">
            {activeCourse
              ? `${activeCourse.code}: ${activeCourse.title}`
              : 'All Enrolled Modules (Comprehensive Deliberation)'}{' '}
            &bull; Spring Term 2026 &bull; LMD 20-Point Scale
          </p>
        </div>
      </div>

      {/* Module Selector Dropdown */}
      {enrolledCourses.length > 0 && (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 flex-1 max-w-xl">
            <Filter className="h-4 w-4 text-blue-600 shrink-0" />
            <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 shrink-0">
              Filter by Module:
            </span>
            <div className="relative w-full">
              <select
                value={selectedCourseCode}
                onChange={(e) => setSelectedCourseCode(e.target.value)}
                className="w-full text-xs font-semibold h-9 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 px-3 pr-8 text-slate-900 dark:text-slate-100 cursor-pointer focus:ring-2 focus:ring-blue-500"
              >
                <option value="ALL">
                  🌟 All Enrolled Modules ({enrolledCourses.length} Courses Overview)
                </option>
                {enrolledCourses.map((c) => (
                  <option key={c.id} value={c.code}>
                    {c.code} — {c.title} ({c.credits} ECTS • {c.semester})
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
            <span>{enrolledCourses.length} enrolled modules</span>
          </div>
        </div>
      )}

      {/* Active Course Banner Bar */}
      {activeCourse && (
        <div className="bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-900/60 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="font-mono text-xs font-bold bg-blue-600 text-white px-2.5 py-1 rounded-md shadow-xs">
              {activeCourse.code}
            </span>
            <div>
              <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                {activeCourse.title}
              </h2>
              <p className="text-xs text-slate-500">
                Instructor: {activeCourse.instructor} &bull; {activeCourse.term} &bull; {activeCourse.credits} ECTS
              </p>
            </div>
          </div>

          <Button asChild size="sm" variant="outline" className="text-xs gap-1.5 h-8 shrink-0 bg-white dark:bg-slate-900">
            <Link to={`/student/learn/${activeCourse.id}`}>
              <BookOpen className="h-3.5 w-3.5" />
              <span>Enter Course Workspace</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>
      )}

      {/* Grade Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base text-slate-900 dark:text-white">
              {activeCourse ? `${activeCourse.code} Evaluation Marks` : 'All Enrolled Modules Marks'}{' '}
              (Scale: 0.00 – 20.00)
            </CardTitle>
            <CardDescription className="text-xs">
              Student: {profile.fullName} (Matriculation ID: {profile.studentIdNumber || 'MUT-2026-CS-84920'})
            </CardDescription>
          </div>

          <div className="flex items-center gap-2">
            <Badge className={`${avgGrade ? (isValidated ? 'bg-emerald-600' : 'bg-red-600') : 'bg-slate-600'} text-white text-xs font-mono`}>
              Final Average: {avgGrade ? `${avgGrade} / 20.00` : '—'}
            </Badge>
            {avgGrade && (
              <Badge variant="outline" className={`text-xs font-mono ${isValidated ? 'text-emerald-600 border-emerald-300' : 'text-red-600 border-red-300'}`}>
                {isValidated ? 'Validated • 4.0 ECTS Acquired' : 'Catch-up Required'}
              </Badge>
            )}
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading authentic grades from university database...</span>
            </div>
          ) : filteredGrades.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs space-y-2">
              <GraduationCap className="h-8 w-8 text-slate-400 mx-auto" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                {activeCourse
                  ? `No graded deliverables recorded yet for ${activeCourse.code}: ${activeCourse.title}`
                  : 'No graded deliverables recorded yet across enrolled modules.'}
              </p>
              <p className="text-slate-400 max-w-md mx-auto">
                Once student assignments or examination scripts are evaluated by your course instructor, scores and feedback will automatically appear here.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 dark:bg-slate-800/40">
                  <TableHead className="w-[30%]">Evaluation Element</TableHead>
                  {selectedCourseCode === 'ALL' && (
                    <TableHead className="text-center">Module</TableHead>
                  )}
                  <TableHead className="text-center">Weight</TableHead>
                  <TableHead className="text-center font-bold">Grade (Max: 20.00)</TableHead>
                  <TableHead className="text-center">Range</TableHead>
                  <TableHead className="text-center">LMD Deliberation Status</TableHead>
                  <TableHead className="w-[30%]">Instructor Feedback</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredGrades.map((g, idx) => (
                  <TableRow key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <TableCell className="font-medium text-xs text-slate-900 dark:text-slate-100">
                      <span className="block font-semibold">{g.item}</span>
                      <span className="text-[11px] text-slate-500">{g.category}</span>
                    </TableCell>
                    {selectedCourseCode === 'ALL' && (
                      <TableCell className="text-center">
                        <span className="font-mono text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-700 dark:text-slate-300">
                          {g.courseId?.toUpperCase() || 'MODULE'}
                        </span>
                      </TableCell>
                    )}
                    <TableCell className="text-center font-mono text-xs text-slate-600 dark:text-slate-400">
                      {g.weight}
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                      {g.grade} / 20.00
                    </TableCell>
                    <TableCell className="text-center font-mono text-xs text-slate-500">
                      {g.range}
                    </TableCell>
                    <TableCell className="text-center">
                      <Badge variant="outline" className={`text-[10px] font-mono ${g.status.includes('Validated') ? 'text-emerald-600 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40' : 'text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-950/40'}`}>
                        {g.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                      {g.feedback}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>

        <CardFooter className="p-4 border-t bg-slate-50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400 font-medium">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            <span>
              Deliberation Result:{' '}
              {isValidated
                ? 'Module Acquired Permanently (Score ≥ 10.00 / 20.00)'
                : 'Awaiting Deliberation / Catch-up Exam'}
            </span>
          </div>
          <span className="font-mono text-[11px] text-slate-400">
            Deliberated on: Spring 2026 Session
          </span>
        </CardFooter>
      </Card>
    </div>
  );
};
