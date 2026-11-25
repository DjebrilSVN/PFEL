import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Award,
  CheckCircle2,
  Loader2,
  BookOpen,
  ArrowRight,
  GraduationCap,
  Clock,
  AlertCircle,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/context/AuthContext';
import { useCurriculum } from '@/context/CurriculumContext';
import { academicService } from '@/services/academicService';

interface ModuleTranscriptRow {
  courseId: string;
  code: string;
  title: string;
  instructor: string;
  year: string;
  semester: string;
  credits: number;
  ccWeightPct: number;
  examWeightPct: number;
  ccScore: number;
  examScore: number;
  finalGrade: number;
  creditsAcquired: number;
  isGraded: boolean;
  isSent: boolean;
  status: 'validated' | 'failed' | 'pending';
}

export const StudentGrades: React.FC = () => {
  const { profile } = useAuth();
  const { enrolledCourses } = useCurriculum();
  const [semesterFilter, setSemesterFilter] = useState<'ALL' | 'S1' | 'S2'>('ALL');
  const [rows, setRows] = useState<ModuleTranscriptRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;
    const loadTranscript = async () => {
      if (!profile.id || enrolledCourses.length === 0) {
        if (isMounted) {
          setRows([]);
          setLoading(false);
        }
        return;
      }

      setLoading(true);
      try {
        const studentEmail = (profile.email || '').toLowerCase();
        const perCourse = await Promise.all(
          enrolledCourses.map(async (course) => {
            const roster = await academicService.getRealDeliberationGrades(course.id, course.year);
            const match = roster.find(
              (g) =>
                g.studentId === profile.id ||
                (studentEmail && g.email?.toLowerCase() === studentEmail) ||
                (profile.studentIdNumber && g.matriculationId === profile.studentIdNumber)
            );
            const isMaster = course.year === 'M1' || course.year === 'M2' || course.id.includes('405');
            const ccWeightPct = isMaster ? 50 : 40;
            const examWeightPct = isMaster ? 50 : 60;
            const isGraded = Boolean(match && !match.isNew);
            const ccScore = isGraded && match ? match.ccScore : 0;
            const examScore = isGraded && match ? match.examScore : 0;
            const finalGrade = isGraded && match ? match.finalGrade : 0;
            const credits = Number(course.credits) || 4.0;
            const passed = isGraded && finalGrade >= 10.0;

            return {
              courseId: course.id,
              code: course.code,
              title: course.title,
              instructor: course.instructor,
              year: course.year,
              semester: course.semester,
              credits,
              ccWeightPct,
              examWeightPct,
              ccScore,
              examScore,
              finalGrade,
              creditsAcquired: passed ? credits : 0,
              isGraded,
              isSent: Boolean(match?.isSent),
              status: !isGraded ? 'pending' : passed ? 'validated' : 'failed',
            } as ModuleTranscriptRow;
          })
        );

        if (isMounted) {
          setRows(perCourse);
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    void loadTranscript();
    return () => {
      isMounted = false;
    };
  }, [profile.id, profile.email, profile.studentIdNumber, enrolledCourses]);

  const filteredRows = rows.filter(
    (r) => semesterFilter === 'ALL' || r.semester.toUpperCase() === semesterFilter
  );

  const gradedRows = filteredRows.filter((r) => r.isGraded);
  const totalCreditsPossible = filteredRows.reduce((sum, r) => sum + r.credits, 0);
  const totalCreditsAcquired = filteredRows.reduce((sum, r) => sum + r.creditsAcquired, 0);
  const validatedCount = filteredRows.filter((r) => r.status === 'validated').length;

  const weightedSum = gradedRows.reduce((sum, r) => sum + r.finalGrade * r.credits, 0);
  const gradedCredits = gradedRows.reduce((sum, r) => sum + r.credits, 0);
  const overallAverage = gradedCredits > 0 ? (weightedSum / gradedCredits).toFixed(2) : null;
  const isOverallPassing = overallAverage ? parseFloat(overallAverage) >= 10.0 : false;

  return (
    <div className="space-y-6">
      {/* Official Relevé de Notes Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <Award className="h-6 w-6 text-blue-600" />
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Official Transcript (Relev&eacute; de Notes)
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            {profile.program || 'Licence in Computer Science'} &bull; {profile.level || 'L3 • S2'} &bull; LMD 20-Point Deliberation Scale
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          {(['ALL', 'S1', 'S2'] as const).map((sem) => (
            <button
              key={sem}
              type="button"
              onClick={() => setSemesterFilter(sem)}
              className={`text-xs px-3 py-1.5 rounded-md font-semibold transition-all ${
                semesterFilter === sem
                  ? 'bg-blue-600 text-white shadow-xs'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
              }`}
            >
              {sem === 'ALL' ? 'All Semesters' : sem}
            </button>
          ))}
        </div>
      </div>

      {/* Transcript Summary Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Overall Weighted Average</p>
              <p className={`text-2xl font-bold font-mono mt-1 ${overallAverage ? (isOverallPassing ? 'text-emerald-600' : 'text-red-600') : 'text-slate-400'}`}>
                {overallAverage ? `${overallAverage} / 20.00` : '— / 20.00'}
              </p>
            </div>
            <Badge variant="outline" className={`text-[10px] font-mono ${overallAverage ? (isOverallPassing ? 'border-emerald-300 text-emerald-700 bg-emerald-50' : 'border-red-300 text-red-700 bg-red-50') : ''}`}>
              {overallAverage ? (isOverallPassing ? 'Admitted' : 'Catch-up') : 'Pending'}
            </Badge>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">ECTS Credits Acquired</p>
              <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
                {totalCreditsAcquired.toFixed(1)} <span className="text-sm font-normal text-slate-400">/ {totalCreditsPossible.toFixed(1)}</span>
              </p>
            </div>
            <GraduationCap className="h-6 w-6 text-blue-600 opacity-80" />
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Modules Validated</p>
              <p className="text-2xl font-bold font-mono text-slate-900 dark:text-white mt-1">
                {validatedCount} <span className="text-sm font-normal text-slate-400">/ {filteredRows.length}</span>
              </p>
            </div>
            <CheckCircle2 className="h-6 w-6 text-emerald-600 opacity-80" />
          </CardContent>
        </Card>
      </div>

      {/* Module Transcript Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <CardTitle className="text-base text-slate-900 dark:text-white">
              Module Deliberation Statement (Relev&eacute; de Notes)
            </CardTitle>
            <CardDescription className="text-xs">
              Student: <span className="font-semibold text-slate-700 dark:text-slate-300">{profile.fullName}</span> &bull; Matriculation ID: <span className="font-mono">{profile.studentIdNumber || 'MUT-2026-CS-84920'}</span>
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-[11px] font-mono w-fit">
            {filteredRows.length} Enrolled Modules
          </Badge>
        </CardHeader>

        <CardContent className="p-0">
          {loading ? (
            <div className="p-12 text-center text-slate-400 flex items-center justify-center gap-2 text-sm">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Loading module transcript from university records...</span>
            </div>
          ) : filteredRows.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs space-y-2">
              <BookOpen className="h-8 w-8 text-slate-400 mx-auto" />
              <p className="font-semibold text-slate-700 dark:text-slate-300">
                No enrolled modules found for the selected filter.
              </p>
              <p className="text-slate-400">
                Individual assignment grades are displayed directly inside each module in My Courses.
              </p>
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                  <TableHead>Module &amp; Instructor</TableHead>
                  <TableHead className="text-center">Stage</TableHead>
                  <TableHead className="text-center">ECTS</TableHead>
                  <TableHead className="text-center">CC (Continuous)</TableHead>
                  <TableHead className="text-center">Final Exam</TableHead>
                  <TableHead className="text-center">Module Avg (/20)</TableHead>
                  <TableHead className="text-center">Acquired</TableHead>
                  <TableHead className="text-center">Deliberation Status</TableHead>
                  <TableHead className="text-right">Course</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredRows.map((row) => (
                  <TableRow key={row.courseId} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-blue-600 dark:text-blue-400 shrink-0">
                          {row.code}
                        </span>
                        <span className="font-semibold text-slate-900 dark:text-white">
                          {row.title}
                        </span>
                      </div>
                      <span className="text-[11px] text-slate-500 block mt-0.5">
                        Instructor: {row.instructor}
                      </span>
                    </TableCell>
                    <TableCell className="text-center font-mono text-[11px] text-slate-600 dark:text-slate-400">
                      {row.year} &bull; {row.semester}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {row.credits.toFixed(1)}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {row.isGraded ? (
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{row.ccScore.toFixed(2)}</span>
                          <span className="block text-[10px] text-slate-400">{row.ccWeightPct}%</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center font-mono">
                      {row.isGraded ? (
                        <div>
                          <span className="font-semibold text-slate-900 dark:text-slate-100">{row.examScore.toFixed(2)}</span>
                          <span className="block text-[10px] text-slate-400">{row.examWeightPct}%</span>
                        </div>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center font-mono font-bold">
                      {row.isGraded ? (
                        <span className={row.finalGrade >= 10 ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}>
                          {row.finalGrade.toFixed(2)}
                        </span>
                      ) : (
                        <span className="text-slate-400">—</span>
                      )}
                    </TableCell>
                    <TableCell className="text-center font-mono font-semibold">
                      {row.creditsAcquired.toFixed(1)} ECTS
                    </TableCell>
                    <TableCell className="text-center">
                      {row.status === 'validated' ? (
                        <Badge variant="outline" className="text-[10px] font-mono border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300 gap-1">
                          <CheckCircle2 className="h-3 w-3" />
                          <span>Validated</span>
                        </Badge>
                      ) : row.status === 'failed' ? (
                        <Badge variant="outline" className="text-[10px] font-mono border-red-300 text-red-700 bg-red-50 dark:bg-red-950/40 dark:text-red-300 gap-1">
                          <AlertCircle className="h-3 w-3" />
                          <span>Catch-up Required</span>
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[10px] font-mono border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300 gap-1">
                          <Clock className="h-3 w-3" />
                          <span>Pending Deliberation</span>
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell className="text-right">
                      <Button asChild variant="ghost" size="sm" className="h-7 text-xs text-blue-600 gap-1">
                        <Link to={`/student/courses/${row.courseId}`}>
                          <span>Open</span>
                          <ArrowRight className="h-3 w-3" />
                        </Link>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>

        <CardFooter className="p-4 border-t bg-slate-50 dark:bg-slate-900/50 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-slate-600 dark:text-slate-400">
          <span>
            LMD Passing Threshold: <strong>&ge; 10.00 / 20.00</strong> &bull; Licence: 40% CC / 60% Exam &bull; Master: 50% CC / 50% Exam
          </span>
          <span className="font-mono text-[11px] text-slate-400">
            Academic Year 2025/2026
          </span>
        </CardFooter>
      </Card>
    </div>
  );
};
