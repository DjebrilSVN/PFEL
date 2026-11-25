import React, { useState, useEffect } from 'react';
import {
  Award,
  Download,
  Lock,
  CheckCircle2,
  AlertTriangle,
  FileSpreadsheet,
  Save,
  HelpCircle,
  GraduationCap,
  Users,
  Shield,
  Layers,
  ArrowRight,
  TrendingUp,
  Percent,
  Loader2,
  Search,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useTeacher } from '@/features/teacher/TeacherContext';
import { academicService } from '@/services/academicService';

interface StudentDeliberationRow {
  id: string;
  studentName: string;
  studentId: string;
  email: string;
  ccScore: number | string; // Continuous Assessment out of 20
  examScore: number | string; // Final Exam out of 20
  isLocked: boolean;
  isSent: boolean;
  isNew?: boolean;
  isSeen?: boolean;
}

export const TeacherDeliberationMatrix: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId } = useTeacher();
  const [deliberationData, setDeliberationData] = useState<StudentDeliberationRow[]>([]);
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sentFilter, setSentFilter] = useState<'all' | 'done' | 'not_yet'>('all');

  // Master (M1/M2) uses 50% CC + 50% Exam; Licence (L1/L2/L3) uses 40% CC + 60% Exam
  const isMaster = activeCourse.year === 'M1' || activeCourse.year === 'M2';
  const ccWeight = isMaster ? 0.5 : 0.4;
  const examWeight = isMaster ? 0.5 : 0.6;
  const ccPct = isMaster ? 50 : 40;
  const examPct = isMaster ? 50 : 60;

  // Load real students and grades directly from database
  useEffect(() => {
    const loadRealGrades = async () => {
      setIsLoading(true);
      const rows = await academicService.getRealDeliberationGrades(activeCourseId, activeCourse.year);
      const mapped: StudentDeliberationRow[] = rows.map((r) => ({
        id: r.studentId,
        studentName: r.studentName,
        studentId: r.matriculationId,
        email: r.email,
        ccScore: r.ccScore,
        examScore: r.examScore,
        isLocked: r.isSent,
        isSent: r.isSent,
        isNew: r.isNew,
        isSeen: r.isSeen,
      }));
      setDeliberationData(mapped);
      setIsLoading(false);
    };
    loadRealGrades();
    const handleEnrollUpdate = () => loadRealGrades();
    window.addEventListener('pfel_enrollments_updated', handleEnrollUpdate);
    return () => window.removeEventListener('pfel_enrollments_updated', handleEnrollUpdate);
  }, [activeCourseId, activeCourse.year]);

  const handleMarkStudentSeen = (id: string) => {
    const target = deliberationData.find((r) => r.id === id);
    if (!target || !target.isNew || target.isSeen) return;
    academicService.markDeliberationStudentSeen(activeCourseId, id);
    setDeliberationData((prev) =>
      prev.map((row) => (row.id === id ? { ...row, isSeen: true } : row))
    );
  };

  // Compute final module grade using official LMD formula (50/50 for Master, 40/60 for Licence)
  const computeFinalGrade = (cc: number | string, exam: number | string): number => {
    const ccNum = parseFloat(String(cc)) || 0;
    const examNum = parseFloat(String(exam)) || 0;
    return Number(((ccNum * ccWeight) + (examNum * examWeight)).toFixed(2));
  };

  const handleUpdateCC = (id: string, val: string) => {
    // If empty string, allow user to clear the field freely (remove the leading 0)
    if (val === '') {
      setDeliberationData((prev) =>
        prev.map((row) => (row.id === id ? { ...row, ccScore: '' } : row))
      );
      return;
    }

    // Clean leading zeros when followed by other digits (e.g. "018" -> "18", "05" -> "5", but keep "0" or "0.5")
    let cleanVal = val;
    if (/^0[0-9]+/.test(cleanVal)) {
      cleanVal = cleanVal.replace(/^0+/, '');
    }

    const num = parseFloat(cleanVal);
    if (!isNaN(num) && num > 20) {
      cleanVal = '20';
    }

    setDeliberationData((prev) =>
      prev.map((row) => (row.id === id ? { ...row, ccScore: cleanVal } : row))
    );
  };

  const handleBlurCC = (id: string) => {
    setDeliberationData((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          const num = parseFloat(String(row.ccScore));
          const normalized = isNaN(num) ? 0 : Math.min(20, Math.max(0, Number(num.toFixed(2))));
          return { ...row, ccScore: normalized };
        }
        return row;
      })
    );
  };

  const handleUpdateExam = (id: string, val: string) => {
    if (val === '') {
      setDeliberationData((prev) =>
        prev.map((row) => (row.id === id ? { ...row, examScore: '' } : row))
      );
      return;
    }

    let cleanVal = val;
    if (/^0[0-9]+/.test(cleanVal)) {
      cleanVal = cleanVal.replace(/^0+/, '');
    }

    const num = parseFloat(cleanVal);
    if (!isNaN(num) && num > 20) {
      cleanVal = '20';
    }

    setDeliberationData((prev) =>
      prev.map((row) => (row.id === id ? { ...row, examScore: cleanVal } : row))
    );
  };

  const handleBlurExam = (id: string) => {
    setDeliberationData((prev) =>
      prev.map((row) => {
        if (row.id === id) {
          const num = parseFloat(String(row.examScore));
          const normalized = isNaN(num) ? 0 : Math.min(20, Math.max(0, Number(num.toFixed(2))));
          return { ...row, examScore: normalized };
        }
        return row;
      })
    );
  };

  const handleToggleSent = async (id: string) => {
    const target = deliberationData.find((r) => r.id === id);
    if (!target) return;
    const nextSent = !target.isSent;
    const ccNum = parseFloat(String(target.ccScore)) || 0;
    const examNum = parseFloat(String(target.examScore)) || 0;

    setDeliberationData((prev) =>
      prev.map((row) => (row.id === id ? { ...row, isSent: nextSent, isLocked: nextSent } : row))
    );

    await academicService.saveDeliberationGrade(id, ccNum, examNum, activeCourseId, nextSent, activeCourse.year);
  };

  const handleSaveMatrix = async () => {
    for (const row of deliberationData) {
      const ccNum = parseFloat(String(row.ccScore)) || 0;
      const examNum = parseFloat(String(row.examScore)) || 0;
      await academicService.saveDeliberationGrade(row.id, ccNum, examNum, activeCourseId, row.isSent, activeCourse.year);
    }
    setSaveSuccessMessage('Deliberation marks successfully recorded and synced with Supabase academic database.');
    setTimeout(() => setSaveSuccessMessage(null), 3000);
  };

  // Calculations for summary metrics
  const totalStudents = deliberationData.length;
  const finals = deliberationData.map((d) => computeFinalGrade(d.ccScore, d.examScore));
  const classAvg = totalStudents > 0 ? (finals.reduce((a, b) => a + b, 0) / totalStudents).toFixed(2) : '0.00';
  const passedStudents = finals.filter((g) => g >= 10.0).length;
  const passRate = totalStudents > 0 ? Math.round((passedStudents / totalStudents) * 100) : 0;
  const highestScore = finals.length > 0 ? Math.max(...finals).toFixed(2) : '0.00';
  const lowestScore = finals.length > 0 ? Math.min(...finals).toFixed(2) : '0.00';

  const doneCount = deliberationData.filter((r) => r.isSent).length;
  const notYetCount = deliberationData.filter((r) => !r.isSent).length;
  const filteredRows = deliberationData.filter((row) => {
    const matchesSearch =
      row.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      row.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSent =
      sentFilter === 'all' ? true : sentFilter === 'done' ? row.isSent : !row.isSent;
    return matchesSearch && matchesSent;
  });

  const handleExportPV = () => {
    const headers = `Matriculation ID,Student Name,CC Mark (${ccPct}%),Exam Mark (${examPct}%),Final Mark (/20),ECTS,Decision,Sent to Student\n`;
    const rows = deliberationData
      .map((row) => {
        const ccNum = parseFloat(String(row.ccScore)) || 0;
        const examNum = parseFloat(String(row.examScore)) || 0;
        const finalG = computeFinalGrade(ccNum, examNum);
        const decision =
          finalG >= 10.0
            ? 'Validated'
            : examNum < 5.0
            ? 'Elimination (< 5.00)'
            : 'Catch-up Required';
        return `"${row.studentId}","${row.studentName}",${ccNum},${examNum},${finalG},4.0,"${decision}","${row.isSent ? 'Done (Sent)' : 'Not Yet'}"`;
      })
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `PV_Deliberation_${activeCourse.code}_${activeCourse.semester}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Multi-Course Switcher Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <GraduationCap className="h-4 w-4 text-amber-600" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Deliberation Matrix For:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {courses.map((course) => {
              const isSelected = course.id === activeCourseId;
              return (
                <button
                  key={course.id}
                  onClick={() => setActiveCourseId(course.id)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                    isSelected
                      ? 'bg-amber-600 text-white shadow-sm shadow-amber-600/20'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="font-mono font-bold">{course.code}</span>
                  <span className="opacity-80 font-normal truncate max-w-[140px] hidden sm:inline">
                    &bull; {course.title}
                  </span>
                  <span className="text-[10px] font-mono bg-black/15 px-1 rounded ml-1">
                    {course.year}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Deliberation Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-300 font-mono text-xs">
              {activeCourse.code}
            </Badge>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              LMD Grade Deliberation Matrix & Final Jury PV
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Official 20-Point LMD Academic Scale ({isMaster ? 'Master 50/50' : 'Licence 40/60'}) &bull; Continuous Evaluation (CC {ccPct}%) + Formal Examination (Exam {examPct}%). Pass Threshold: &ge; 10.00 / 20.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={handleExportPV}
            className="text-xs gap-1.5 h-9 border-slate-300 dark:border-slate-700"
          >
            <Download className="h-3.5 w-3.5 text-emerald-600" />
            <span>Export Official PV (CSV)</span>
          </Button>

          <Button
            size="sm"
            onClick={handleSaveMatrix}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5 h-9 shadow-sm shadow-amber-600/20"
          >
            <Save className="h-3.5 w-3.5" />
            <span>Save Marks</span>
          </Button>
        </div>
      </div>

      {saveSuccessMessage && (
        <div className="p-3.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-emerald-700 dark:text-emerald-300 rounded-xl text-xs flex items-center gap-2">
          <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
          <span>{saveSuccessMessage}</span>
        </div>
      )}

      {/* KPI Cards for the Deliberation Board */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Class Final Avg</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {classAvg} <span className="text-xs text-slate-400 font-normal">/ 20</span>
              </p>
              <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">LMD Passing Average</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <TrendingUp className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Pass Rate (&ge; 10.00)</p>
              <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{passRate}%</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{passedStudents} of {totalStudents} students validated</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Percent className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Highest Mark</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{highestScore} <span className="text-xs text-slate-400 font-normal">/ 20</span></p>
              <p className="text-[11px] text-slate-400 mt-0.5">Top cohort mark</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center shrink-0">
              <Award className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Lowest Mark</p>
              <p className={`text-2xl font-extrabold mt-1 ${parseFloat(lowestScore) < 10.0 ? 'text-amber-600' : 'text-slate-900 dark:text-white'}`}>
                {lowestScore} <span className="text-xs text-slate-400 font-normal">/ 20</span>
              </p>
              <p className="text-[11px] text-slate-400 mt-0.5">Catch-up eligible</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-purple-50 text-purple-600 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center shrink-0">
              <Shield className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Deliberation Rules Notice */}
      <div className="p-3.5 rounded-2xl bg-slate-100/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-300 flex items-start gap-3">
        <HelpCircle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
        <div className="leading-relaxed text-[11px]">
          <span className="font-bold text-slate-900 dark:text-white">LMD Deliberation Equation ({isMaster ? 'Master Level' : 'Licence Level'}): </span>
          Final Mark = <code className="bg-white dark:bg-slate-800 px-1 py-0.5 rounded font-mono font-bold">(CC &times; {ccWeight}) + (Exam &times; {examWeight})</code>. Marks &ge; 10.00 immediately award <strong>4.0 ECTS</strong> credits. Any mark &lt; 5.00 in the final exam represents an elimination threshold.
        </div>
      </div>

      {/* Left Filter (Done / Not Yet) & Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-1 shadow-xs">
            <button
              type="button"
              onClick={() => setSentFilter('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${
                sentFilter === 'all'
                  ? 'bg-amber-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              All ({deliberationData.length})
            </button>
            <button
              type="button"
              onClick={() => setSentFilter('done')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                sentFilter === 'done'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>Done ({doneCount})</span>
            </button>
            <button
              type="button"
              onClick={() => setSentFilter('not_yet')}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 ${
                sentFilter === 'not_yet'
                  ? 'bg-slate-800 dark:bg-slate-700 text-white shadow-xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
              }`}
            >
              <AlertTriangle className="h-3.5 w-3.5" />
              <span>Not Yet ({notYetCount})</span>
            </button>
          </div>

          <div className="relative w-full sm:w-72">
            <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
            <Input
              type="text"
              placeholder="Search student by name, ID, or email..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 text-xs h-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
            />
          </div>
        </div>

        <div className="text-xs text-slate-500 dark:text-slate-400 font-medium">
          Showing {filteredRows.length} of {deliberationData.length} enrolled students
        </div>
      </div>

      {/* Interactive Matrix Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-950/50">
            <TableRow>
              <TableHead className="text-xs font-bold">Matriculation ID</TableHead>
              <TableHead className="text-xs font-bold">Student Name</TableHead>
              <TableHead className="text-xs font-bold text-center min-w-[130px]">Continuous Assessment ({ccPct}%)</TableHead>
              <TableHead className="text-xs font-bold text-center min-w-[130px]">Final Exam ({examPct}%)</TableHead>
              <TableHead className="text-xs font-bold text-center">Final Score (/20)</TableHead>
              <TableHead className="text-xs font-bold text-center">ECTS Credits</TableHead>
              <TableHead className="text-xs font-bold text-center">Deliberation Decision</TableHead>
              <TableHead className="text-xs font-bold text-center min-w-[140px]">Graded & Sent</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {deliberationData.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-slate-500">
                  <GraduationCap className="h-8 w-8 text-slate-400 mx-auto mb-2 opacity-50" />
                  <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">
                    No students currently enrolled in {activeCourse.code}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Deliberation marks can only be recorded for students who have enrolled in this module.
                  </p>
                </TableCell>
              </TableRow>
            ) : filteredRows.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-10 text-slate-500 text-xs">
                  No enrolled students match the current filter{searchQuery ? ` "${searchQuery}"` : ''}.
                </TableCell>
              </TableRow>
            ) : (
              filteredRows.map((row) => {
                const finalGrade = computeFinalGrade(row.ccScore, row.examScore);
                const isValidated = finalGrade >= 10.0;
                const isElimination = (parseFloat(String(row.examScore)) || 0) < 5.0;
                const showNewAura = Boolean(row.isNew && !row.isSeen);
                const isZeroCC = (parseFloat(String(row.ccScore)) || 0) === 0;
                const isZeroExam = (parseFloat(String(row.examScore)) || 0) === 0;

                return (
                  <TableRow
                    key={row.id}
                    onClick={() => handleMarkStudentSeen(row.id)}
                    className={`transition-all cursor-pointer ${
                      showNewAura
                        ? 'bg-amber-50/90 dark:bg-amber-950/35 ring-2 ring-inset ring-amber-400/90 shadow-sm shadow-amber-200/60'
                        : 'hover:bg-slate-50/70 dark:hover:bg-slate-850/50'
                    }`}
                  >
                    <TableCell className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {row.studentId}
                    </TableCell>

                    <TableCell>
                      <div className="flex items-center gap-2">
                        <div className={`h-7 w-7 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                          showNewAura
                            ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300'
                            : 'bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-300'
                        }`}>
                          {row.studentName.charAt(0)}
                        </div>
                        <span className="font-bold text-xs text-slate-900 dark:text-white">
                          {row.studentName}
                        </span>
                        {showNewAura && (
                          <Badge className="bg-amber-400/20 text-amber-800 dark:text-amber-300 border-amber-400 text-[9px] font-bold px-1.5 py-0">
                            NEW
                          </Badge>
                        )}
                      </div>
                    </TableCell>

                    {/* Editable CC Score */}
                    <TableCell className="text-center min-w-[130px]">
                      <div className="inline-flex items-center gap-1.5 justify-center">
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          step="0.25"
                          value={row.ccScore}
                          onFocus={() => handleMarkStudentSeen(row.id)}
                          onChange={(e) => {
                            handleMarkStudentSeen(row.id);
                            handleUpdateCC(row.id, e.target.value);
                          }}
                          onBlur={() => handleBlurCC(row.id)}
                          className={`w-20 sm:w-24 h-9 px-2 text-xs font-mono font-bold text-center bg-white dark:bg-slate-950 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none shadow-sm focus-visible:ring-1 focus-visible:ring-amber-500 ${
                            isZeroCC && row.isNew
                              ? 'text-red-600 dark:text-red-400 border-red-400 dark:border-red-700'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        />
                        <span className="text-xs font-medium text-slate-400">/20</span>
                      </div>
                    </TableCell>

                    {/* Editable Exam Score */}
                    <TableCell className="text-center min-w-[130px]">
                      <div className="inline-flex items-center gap-1.5 justify-center">
                        <Input
                          type="number"
                          min="0"
                          max="20"
                          step="0.25"
                          value={row.examScore}
                          onFocus={() => handleMarkStudentSeen(row.id)}
                          onChange={(e) => {
                            handleMarkStudentSeen(row.id);
                            handleUpdateExam(row.id, e.target.value);
                          }}
                          onBlur={() => handleBlurExam(row.id)}
                          className={`w-20 sm:w-24 h-9 px-2 text-xs font-mono font-bold text-center bg-white dark:bg-slate-950 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none shadow-sm focus-visible:ring-1 focus-visible:ring-amber-500 ${
                            isZeroExam && row.isNew
                              ? 'text-red-600 dark:text-red-400 border-red-400 dark:border-red-700'
                              : 'border-slate-300 dark:border-slate-700'
                          }`}
                        />
                        <span className="text-xs font-medium text-slate-400">/20</span>
                      </div>
                    </TableCell>

                    {/* Final Grade */}
                    <TableCell className="text-center">
                      <span className={`font-mono text-sm font-extrabold ${
                        isValidated
                          ? 'text-emerald-600 dark:text-emerald-400'
                          : 'text-red-600 dark:text-red-400'
                      }`}>
                        {finalGrade.toFixed(2)}
                      </span>
                    </TableCell>

                    {/* ECTS Credits */}
                    <TableCell className="text-center font-mono text-xs font-semibold">
                      {isValidated ? (
                        <span className="text-emerald-600 font-bold">4.0 ECTS</span>
                      ) : (
                        <span className="text-slate-400">0.0 ECTS</span>
                      )}
                    </TableCell>

                    {/* Decision Badge */}
                    <TableCell className="text-center">
                      {isValidated ? (
                        <Badge className="bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 text-[10px]">
                          Validated (&ge; 10.00)
                        </Badge>
                      ) : isElimination ? (
                        <Badge className="bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-800 text-[10px]">
                          Elimination (&lt; 5.00)
                        </Badge>
                      ) : (
                        <Badge className="bg-amber-50 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300 border-amber-200 dark:border-amber-800 text-[10px]">
                          Catch-up Required
                        </Badge>
                      )}
                    </TableCell>

                    {/* Fully Graded & Sent Checklist Toggle */}
                    <TableCell className="text-center">
                      <button
                        type="button"
                        onClick={() => handleToggleSent(row.id)}
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                          row.isSent
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700 hover:bg-emerald-100'
                            : 'bg-slate-50 dark:bg-slate-900 text-slate-600 dark:text-slate-400 border-slate-200 dark:border-slate-700 hover:border-amber-400 hover:text-amber-700'
                        }`}
                        title={row.isSent ? 'Marked as Fully Graded & Sent to Student' : 'Click to mark as Fully Graded & Send to Student'}
                      >
                        <input
                          type="checkbox"
                          checked={row.isSent}
                          onChange={() => {}}
                          className="h-3.5 w-3.5 accent-emerald-600 rounded pointer-events-none"
                        />
                        <span>{row.isSent ? 'Done • Sent' : 'Not Yet'}</span>
                      </button>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};
