import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  Download,
  Mail,
  GraduationCap,
  CheckCircle2,
  Clock,
  Layers,
  ArrowRight,
  BookOpen,
  UserCheck,
  FileSpreadsheet,
  Loader2,
  SlidersHorizontal,
  Save,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useTeacher } from '@/features/teacher/TeacherContext';
import { academicService } from '@/services/academicService';
import { useNavigate } from 'react-router-dom';

interface EnrolledStudent {
  id: string;
  fullName: string;
  matriculationId: string;
  email: string;
  program: string;
  level: string;
  semester: string;
  submissionsCount: number;
  totalActivities: number;
  continuousAverage: number; // out of 20
  examScore: number | null; // out of 20
  attendanceRate: number; // percentage
  status: 'Active' | 'At Risk' | 'Needs Evaluation';
  isNew?: boolean;
  isSeen?: boolean;
}

export const TeacherStudentRosterView: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId } = useTeacher();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'Active' | 'At Risk'>('all');
  const [students, setStudents] = useState<EnrolledStudent[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Separate Attendance & Continuous Average Editor State
  const [editingStudent, setEditingStudent] = useState<EnrolledStudent | null>(null);
  const [editAttendance, setEditAttendance] = useState<string>('90');
  const [editContinuousAvg, setEditContinuousAvg] = useState<string>('15.00');
  const [isSavingStats, setIsSavingStats] = useState(false);

  const computeAcademicStatus = (
    attendanceRate: number,
    continuousAvg: number
  ): 'Active' | 'At Risk' | 'Needs Evaluation' => {
    if (attendanceRate === 0 && continuousAvg === 0) return 'Needs Evaluation';
    if (continuousAvg < 10 || attendanceRate < 70) return 'At Risk';
    return 'Active';
  };

  // Load real students enrolled in this specific active course
  useEffect(() => {
    const loadRealRoster = async () => {
      setIsLoading(true);
      const [real, savedStats, delibGrades] = await Promise.all([
        academicService.getEnrolledStudentsForCourse(activeCourseId),
        Promise.resolve(academicService.getCourseRosterStats(activeCourseId)),
        academicService.getRealDeliberationGrades(activeCourseId),
      ]);

      const mapped: EnrolledStudent[] = real.map((s) => {
        const stats = savedStats[s.id];
        const delib = delibGrades.find((g) => g.studentId === s.id);
        const isSeeded =
          s.id === '5078d23d-4702-4dfa-bc65-127666d32b07' ||
          s.id === '6a05f817-c1f4-4565-830d-7a4eaf8de9cc';
        const isNewStudent = Boolean(!stats && delib?.isNew);
        const defaultCC = delib ? delib.ccScore : (isSeeded ? 16.0 : 0);
        const defaultAtt = isSeeded ? 94 : 0;
        const attendanceRate = stats ? stats.attendanceRate : defaultAtt;
        const continuousAverage = stats ? stats.continuousAverage : defaultCC;
        const status = stats?.status || (isNewStudent ? 'Needs Evaluation' : (continuousAverage < 10 || attendanceRate < 70 ? 'At Risk' : 'Active'));

        return {
          id: s.id,
          fullName: s.fullName,
          matriculationId: s.matriculationId,
          email: s.email,
          program: s.program,
          level: s.level,
          semester: s.semester,
          submissionsCount: isSeeded ? 3 : 0,
          totalActivities: 4,
          continuousAverage,
          examScore: delib ? delib.examScore : (isSeeded ? 15.0 : 0),
          attendanceRate,
          status,
          isNew: isNewStudent,
          isSeen: Boolean(delib?.isSeen),
        };
      });
      setStudents(mapped);
      setIsLoading(false);
    };
    loadRealRoster();
    const handleEnrollUpdate = () => loadRealRoster();
    window.addEventListener('pfel_enrollments_updated', handleEnrollUpdate);
    return () => window.removeEventListener('pfel_enrollments_updated', handleEnrollUpdate);
  }, [activeCourseId]);

  const handleOpenEditStats = (student: EnrolledStudent) => {
    setEditingStudent(student);
    setEditAttendance(String(student.attendanceRate));
    setEditContinuousAvg(String(student.continuousAverage));
  };

  const handleSaveStudentStats = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingStudent) return;
    setIsSavingStats(true);

    const parsedAtt = Math.min(100, Math.max(0, parseInt(editAttendance, 10) || 0));
    const parsedCC = Math.min(20, Math.max(0, Number((parseFloat(editContinuousAvg) || 0).toFixed(2))));
    const computedStatus = computeAcademicStatus(parsedAtt, parsedCC);

    await academicService.saveCourseRosterStats(
      activeCourseId,
      editingStudent.id,
      parsedAtt,
      parsedCC,
      computedStatus
    );

    setStudents((prev) =>
      prev.map((s) =>
        s.id === editingStudent.id
          ? {
              ...s,
              attendanceRate: parsedAtt,
              continuousAverage: parsedCC,
              status: computedStatus,
            }
          : s
      )
    );

    setIsSavingStats(false);
    setEditingStudent(null);
  };

  const filteredStudents = students.filter((s) => {
    const matchesSearch =
      s.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.matriculationId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.email.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || s.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  // Calculate summary metrics
  const totalEnrolled = students.length;
  const avgContinuous = totalEnrolled > 0
    ? (students.reduce((acc, s) => acc + s.continuousAverage, 0) / totalEnrolled).toFixed(2)
    : '0.00';
  const avgAttendance = totalEnrolled > 0
    ? Math.round(students.reduce((acc, s) => acc + s.attendanceRate, 0) / totalEnrolled)
    : 0;

  const handleExportCSV = () => {
    const headers = 'ID,Full Name,Email,Level,Attendance %,Continuous Avg (/20),Exam (/20),Status\n';
    const rows = filteredStudents
      .map(
        (s) =>
          `"${s.matriculationId}","${s.fullName}","${s.email}","${s.level} - ${s.semester}","${s.attendanceRate}%","${s.continuousAverage}","${s.examScore ?? 'Pending'}","${s.status}"`
      )
      .join('\n');
    const blob = new Blob([headers + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `Roster_${activeCourse.code}_${activeCourse.semester}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Multi-Course Switcher Ribbon */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Users className="h-4 w-4 text-amber-600" />
            <span className="text-xs font-bold text-slate-700 dark:text-slate-300 uppercase tracking-wider">
              Class Roster For:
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

      {/* Classroom Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <Badge className="bg-amber-500/10 text-amber-700 dark:text-amber-300 border-amber-300 font-mono text-xs">
              {activeCourse.code}
            </Badge>
            <h1 className="text-xl sm:text-2xl font-extrabold text-slate-900 dark:text-white">
              Enrolled Student Rosters
            </h1>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Official pedagogical class attendance, enrolled student records, continuous assessment averages, and contact channels.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            size="sm"
            variant="outline"
            onClick={handleExportCSV}
            className="text-xs gap-1.5 h-9 border-slate-300 dark:border-slate-700"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-emerald-600" />
            <span>Export Roster CSV</span>
          </Button>

          <Button
            size="sm"
            onClick={() => navigate('/teacher/analytics')}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5 h-9 shadow-sm shadow-amber-600/20"
          >
            <span>Open Deliberation Matrix</span>
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Classroom Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Enrolled</p>
              <p className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">{totalEnrolled}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Active matriculated learners</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Continuous Assessment Avg</p>
              <p className="text-2xl font-extrabold text-emerald-600 mt-1">
                {avgContinuous} <span className="text-xs text-slate-400 font-normal">/ 20</span>
              </p>
              <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">Class Passing (&ge; 10.00)</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-emerald-50 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Attendance Rate</p>
              <p className="text-2xl font-extrabold text-blue-600 dark:text-blue-400 mt-1">{avgAttendance}%</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Lectures & TD presence</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-blue-50 text-blue-600 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-sm">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Academic Term</p>
              <p className="text-base font-extrabold text-amber-600 mt-1">{activeCourse.term}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">{activeCourse.year} &bull; {activeCourse.semester}</p>
            </div>
            <div className="h-10 w-10 rounded-xl bg-amber-50 text-amber-600 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="h-4 w-4 text-slate-400 absolute left-3 top-3" />
          <Input
            type="text"
            placeholder="Search student by name, ID, or email..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-9 text-xs h-10 bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Button
            size="sm"
            variant={statusFilter === 'all' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('all')}
            className={`text-xs h-8 ${statusFilter === 'all' ? 'bg-amber-600 text-white' : ''}`}
          >
            All Students ({students.length})
          </Button>
          <Button
            size="sm"
            variant={statusFilter === 'Active' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('Active')}
            className={`text-xs h-8 ${statusFilter === 'Active' ? 'bg-emerald-600 text-white' : ''}`}
          >
            Active
          </Button>
          <Button
            size="sm"
            variant={statusFilter === 'At Risk' ? 'default' : 'outline'}
            onClick={() => setStatusFilter('At Risk')}
            className={`text-xs h-8 ${statusFilter === 'At Risk' ? 'bg-red-600 text-white' : ''}`}
          >
            At Risk
          </Button>
        </div>
      </div>

      {/* Interactive Student Roster Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden shadow-sm">
        <Table>
          <TableHeader className="bg-slate-50 dark:bg-slate-950/50">
            <TableRow>
              <TableHead className="text-xs font-bold">Student Name</TableHead>
              <TableHead className="text-xs font-bold">Matriculation ID</TableHead>
              <TableHead className="text-xs font-bold">Academic Level</TableHead>
              <TableHead className="text-xs font-bold text-center">Attendance</TableHead>
              <TableHead className="text-xs font-bold text-center">Submissions</TableHead>
              <TableHead className="text-xs font-bold text-center">Continuous Avg (/20)</TableHead>
              <TableHead className="text-xs font-bold text-center">Status</TableHead>
              <TableHead className="text-xs font-bold text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filteredStudents.length > 0 ? (
              filteredStudents.map((student) => {
                const showNewAura = Boolean(student.isNew && !student.isSeen);
                return (
                <TableRow
                  key={student.id}
                  onClick={() => {
                    if (showNewAura) {
                      academicService.markDeliberationStudentSeen(activeCourseId, student.id);
                      setStudents((prev) =>
                        prev.map((s) => (s.id === student.id ? { ...s, isSeen: true } : s))
                      );
                    }
                  }}
                  className={`transition-all cursor-pointer ${
                    showNewAura
                      ? 'bg-amber-50/90 dark:bg-amber-950/35 ring-2 ring-inset ring-amber-400/90 shadow-sm shadow-amber-200/60'
                      : 'hover:bg-slate-50/70 dark:hover:bg-slate-850/50'
                  }`}
                >
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className={`h-9 w-9 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                        showNewAura
                          ? 'bg-amber-400 text-amber-950 ring-2 ring-amber-300'
                          : 'bg-blue-100 dark:bg-blue-950/80 text-blue-700 dark:text-blue-300'
                      }`}>
                        {student.fullName.charAt(0)}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <p className="font-bold text-xs text-slate-900 dark:text-white leading-tight">
                            {student.fullName}
                          </p>
                          {showNewAura && (
                            <Badge className="bg-amber-400/20 text-amber-800 dark:text-amber-300 border-amber-400 text-[9px] font-bold px-1.5 py-0">
                              NEW
                            </Badge>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400">
                          {student.email}
                        </p>
                      </div>
                    </div>
                  </TableCell>

                  <TableCell className="font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                    {student.matriculationId}
                  </TableCell>

                  <TableCell>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {student.level} &bull; {student.semester}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-center font-semibold text-xs">
                    <span className={student.attendanceRate >= 90 ? 'text-emerald-600' : 'text-amber-600'}>
                      {student.attendanceRate}%
                    </span>
                  </TableCell>

                  <TableCell className="text-center">
                    <span className="font-mono text-xs font-semibold">
                      {student.submissionsCount} / {student.totalActivities}
                    </span>
                  </TableCell>

                  <TableCell className="text-center">
                    <span className={`font-mono text-xs font-bold ${
                      student.continuousAverage >= 10.0
                        ? 'text-emerald-600 dark:text-emerald-400'
                        : 'text-red-600 dark:text-red-400'
                    }`}>
                      {student.continuousAverage.toFixed(2)}
                    </span>
                  </TableCell>

                  <TableCell className="text-center">
                    <Badge
                      className={`text-[10px] ${
                        student.status === 'Active'
                          ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800'
                          : 'bg-red-50 text-red-700 dark:bg-red-950/60 dark:text-red-300 border-red-200 dark:border-red-800'
                      }`}
                    >
                      {student.status}
                    </Badge>
                  </TableCell>

                  <TableCell className="text-right">
                    <div className="flex items-center justify-end gap-1.5">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleOpenEditStats(student)}
                        className="text-xs h-7 gap-1 text-amber-700 dark:text-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950"
                        title="Edit Attendance & Continuous Assessment Average"
                      >
                        <SlidersHorizontal className="h-3 w-3" />
                        <span>Attendance & CC</span>
                      </Button>
                      <Button
                        asChild
                        size="icon"
                        variant="ghost"
                        className="h-7 w-7 text-slate-400 hover:text-blue-600"
                        title="Contact student via institutional email"
                      >
                        <a href={`mailto:${student.email}`}>
                          <Mail className="h-3.5 w-3.5" />
                        </a>
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-12 text-slate-500">
                  <GraduationCap className="h-8 w-8 text-slate-400 mx-auto mb-2 opacity-50" />
                  <p className="font-semibold text-sm text-slate-700 dark:text-slate-300">
                    No students currently enrolled in {activeCourse.code}
                  </p>
                  <p className="text-xs text-slate-400 mt-1">
                    Only students who register or enroll in this module from the Course Catalog will appear here.
                  </p>
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      {/* Dedicated Attendance & Continuous Average Editor Modal (Separate from Submissions) */}
      <Dialog open={!!editingStudent} onOpenChange={(open) => !open && setEditingStudent(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <SlidersHorizontal className="h-4 w-4 text-amber-600" />
              <span>Attendance & Continuous Assessment</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Update class attendance and continuous average (CC) for{' '}
              <strong className="text-slate-900 dark:text-white">{editingStudent?.fullName}</strong>{' '}
              ({editingStudent?.matriculationId}) in <strong>{activeCourse.code}</strong>.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveStudentStats} className="space-y-4 py-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Attendance Rate (%)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="100"
                  value={editAttendance}
                  onChange={(e) => setEditAttendance(e.target.value)}
                  className="font-mono text-xs h-10 bg-slate-50 dark:bg-slate-950"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Continuous Avg (/20)
                </label>
                <Input
                  type="number"
                  min="0"
                  max="20"
                  step="0.25"
                  value={editContinuousAvg}
                  onChange={(e) => setEditContinuousAvg(e.target.value)}
                  className="font-mono text-xs h-10 bg-slate-50 dark:bg-slate-950"
                  required
                />
              </div>
            </div>

            {(() => {
              const previewAtt = Math.min(100, Math.max(0, parseInt(editAttendance, 10) || 0));
              const previewCC = Math.min(20, Math.max(0, parseFloat(editContinuousAvg) || 0));
              const autoStatus = computeAcademicStatus(previewAtt, previewCC);
              return (
                <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60 flex items-center justify-between gap-2">
                  <div>
                    <span className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Academic Standing Status (Auto-Calculated)
                    </span>
                    <span className="text-[11px] text-slate-500">
                      Based on Attendance (&ge;70%) &amp; Continuous Avg (&ge;10/20)
                    </span>
                  </div>
                  <Badge
                    className={`text-[11px] font-bold ${
                      autoStatus === 'Active'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300'
                        : autoStatus === 'At Risk'
                          ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-950/60 dark:text-red-300'
                          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300'
                    }`}
                  >
                    {autoStatus}
                  </Badge>
                </div>
              );
            })()}

            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setEditingStudent(null)} className="text-xs">
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSavingStats}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5"
              >
                {isSavingStats ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Save className="h-3.5 w-3.5" />}
                <span>Save Attendance & CC</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
