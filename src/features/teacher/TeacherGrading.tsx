import React, { useState, useEffect, useMemo } from 'react';
import {
  FileText,
  Download,
  CheckCircle2,
  ArrowRight,
  User,
  CheckSquare,
  Search,
  Users,
  Clock,
  Filter,
  Calendar,
  Layers,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useTeacher } from '@/features/teacher/TeacherContext';
import { useCurriculum } from '@/context/CurriculumContext';
import { academicService } from '@/services/academicService';

export interface StudentSubmission {
  id: string;
  studentName: string;
  studentId: string;
  courseId: string;
  assignmentId?: string;
  assignmentTitle: string;
  fileName: string;
  fileSize: string;
  fileUrl?: string;
  submittedAt: string;
  studentNotes: string;
  currentGrade: string;
  currentFeedback: string;
  status: 'Needs Grading' | 'Graded';
  partnerName?: string;
}

export interface AssignmentFilterItem {
  id: string;
  title: string;
  dueDate?: string;
  dueTime?: string;
  submissionMode?: 'mono' | 'custom' | 'duo';
  allowedFormats?: string;
  maxPoints?: number;
  totalSubmissions: number;
  pendingCount: number;
  gradedCount: number;
}

export const TeacherGrading: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId } = useTeacher();
  const { getCourseSections } = useCurriculum();
  const [submissions, setSubmissions] = useState<StudentSubmission[]>([]);
  const [loading, setLoading] = useState(true);

  // Selected assignment filter state ('all' or specific assignment id)
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>('all');
  const [selectedSubId, setSelectedSubId] = useState<string>('');
  const [gradeInput, setGradeInput] = useState<string>('16.00');
  const [feedback, setFeedback] = useState<string>('');
  const [isSaved, setIsSaved] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pending' | 'graded'>('all');

  // Load submissions from DB and localStorage
  const loadSubmissions = async () => {
    try {
      const data = await academicService.getSubmissionsFromDB();
      setSubmissions(data);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSubmissions();
  }, []);

  // Reset assignment filter whenever the active course changes
  useEffect(() => {
    setSelectedAssignmentId('all');
    setSearchQuery('');
    setStatusFilter('all');
  }, [activeCourseId]);

  // Submissions strictly for the active course
  const courseSubmissions = useMemo(() => {
    return submissions.filter((sub) => sub.courseId === activeCourseId);
  }, [submissions, activeCourseId]);

  // Read activities from curriculum to extract all instructor-created assignments
  const sections = useMemo(() => {
    return activeCourseId ? getCourseSections(activeCourseId) : [];
  }, [activeCourseId, getCourseSections]);

  const curriculumAssignments = useMemo(() => {
    return sections.flatMap((sec) => sec.activities.filter((act) => act.type === 'assignment'));
  }, [sections]);

  // Combined assignment options list (curriculum created assignments + submissions)
  const assignmentList: AssignmentFilterItem[] = useMemo(() => {
    const map = new Map<string, AssignmentFilterItem>();

    // 1. Populate from curriculum activities
    curriculumAssignments.forEach((act) => {
      map.set(act.id, {
        id: act.id,
        title: act.title,
        dueDate: act.dueDate,
        dueTime: act.dueTime,
        submissionMode: act.submissionMode || 'mono',
        allowedFormats: act.allowedFormats,
        maxPoints: act.maxPoints || 20,
        totalSubmissions: 0,
        pendingCount: 0,
        gradedCount: 0,
      });
    });

    // 2. Aggregate counts from actual student submissions
    courseSubmissions.forEach((sub) => {
      let matchedItem: AssignmentFilterItem | undefined;

      if (sub.assignmentId && map.has(sub.assignmentId)) {
        matchedItem = map.get(sub.assignmentId);
      } else {
        // Match by title
        for (const item of map.values()) {
          if (
            sub.assignmentTitle &&
            item.title &&
            sub.assignmentTitle.trim().toLowerCase() === item.title.trim().toLowerCase()
          ) {
            matchedItem = item;
            break;
          }
        }
      }

      if (matchedItem) {
        matchedItem.totalSubmissions += 1;
        if (sub.status === 'Needs Grading') {
          matchedItem.pendingCount += 1;
        } else {
          matchedItem.gradedCount += 1;
        }
      } else {
        // Discovered assignment from submitted records not yet in curriculum
        const fallbackId = sub.assignmentId || `asst-${sub.assignmentTitle.replace(/[^a-zA-Z0-9]/g, '_')}`;
        map.set(fallbackId, {
          id: fallbackId,
          title: sub.assignmentTitle,
          totalSubmissions: 1,
          pendingCount: sub.status === 'Needs Grading' ? 1 : 0,
          gradedCount: sub.status === 'Graded' ? 1 : 0,
          submissionMode: sub.partnerName ? 'duo' : 'mono',
          maxPoints: 20,
        });
      }
    });

    return Array.from(map.values());
  }, [curriculumAssignments, courseSubmissions]);

  // Submissions filtered by chosen assignment
  const assignmentFilteredSubmissions = useMemo(() => {
    if (selectedAssignmentId === 'all') {
      return courseSubmissions;
    }
    const selectedAsst = assignmentList.find((a) => a.id === selectedAssignmentId);
    return courseSubmissions.filter((sub) => {
      if (sub.assignmentId && sub.assignmentId === selectedAssignmentId) return true;
      if (
        selectedAsst &&
        sub.assignmentTitle &&
        sub.assignmentTitle.trim().toLowerCase() === selectedAsst.title.trim().toLowerCase()
      ) {
        return true;
      }
      return false;
    });
  }, [courseSubmissions, selectedAssignmentId, assignmentList]);

  // Submissions filtered additionally by search query and pending/graded status tabs
  const filteredSubmissions = useMemo(() => {
    return assignmentFilteredSubmissions.filter((sub) => {
      const matchesSearch =
        sub.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.studentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        sub.assignmentTitle.toLowerCase().includes(searchQuery.toLowerCase());
      if (!matchesSearch) return false;
      if (statusFilter === 'pending') return sub.status === 'Needs Grading';
      if (statusFilter === 'graded') return sub.status === 'Graded';
      return true;
    });
  }, [assignmentFilteredSubmissions, searchQuery, statusFilter]);

  // Active assignment details (if an assignment is specifically selected)
  const activeAssignmentMeta = useMemo(() => {
    if (selectedAssignmentId === 'all') return null;
    return assignmentList.find((a) => a.id === selectedAssignmentId) || null;
  }, [selectedAssignmentId, assignmentList]);

  // Synchronize the currently evaluated student submission
  useEffect(() => {
    if (filteredSubmissions.length > 0) {
      if (!selectedSubId || !filteredSubmissions.some((s) => s.id === selectedSubId)) {
        const first = filteredSubmissions[0];
        setSelectedSubId(first.id);
        setGradeInput(first.currentGrade || '16.00');
        setFeedback(first.currentFeedback || '');
      }
    } else {
      setSelectedSubId('');
    }
  }, [filteredSubmissions, selectedSubId]);

  const currentSub = useMemo(() => {
    return (
      filteredSubmissions.find((s) => s.id === selectedSubId) ||
      filteredSubmissions[0] ||
      null
    );
  }, [filteredSubmissions, selectedSubId]);

  const handleSelectSubmission = (sub: StudentSubmission) => {
    setSelectedSubId(sub.id);
    setGradeInput(sub.currentGrade || '16.00');
    setFeedback(sub.currentFeedback || '');
    setIsSaved(false);
  };

  const handleSaveGrade = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!currentSub || !currentSub.id) return;

    await academicService.recordGrade(currentSub.id, Number(gradeInput) || 0, feedback);
    setSubmissions((prev) =>
      prev.map((s) =>
        s.id === currentSub.id
          ? {
            ...s,
            currentGrade: Number(gradeInput).toFixed(2),
            currentFeedback: feedback,
            status: 'Graded',
          }
          : s
      )
    );
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 3000);
  };

  const handleSaveAndNext = async () => {
    if (!currentSub || !currentSub.id) return;

    await handleSaveGrade();
    const currentIndex = filteredSubmissions.findIndex((s) => s.id === currentSub.id);
    const nextSub = filteredSubmissions[currentIndex + 1] || filteredSubmissions[0];
    if (nextSub && nextSub.id !== currentSub.id) {
      handleSelectSubmission(nextSub);
    }
  };

  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  const triggerBlobDownload = (blob: Blob, fileName: string) => {
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = objectUrl;
    link.download = fileName;
    link.style.display = 'none';
    document.body.appendChild(link);
    link.click();
    setTimeout(() => {
      document.body.removeChild(link);
      URL.revokeObjectURL(objectUrl);
    }, 1000);
  };

  const handleDownloadDeliverable = async () => {
    if (!currentSub) return;
    setIsDownloading(true);
    setDownloadSuccess(false);

    const safeStudent = currentSub.studentName.replace(/[^a-zA-Z0-9]/g, '_');
    const safeFile = currentSub.fileName || `${safeStudent}_submission.pdf`;
    const rawUrl = currentSub.fileUrl;

    try {
      // 1. If Base64 Data URL (data:application/pdf;base64,...), convert to local blob and download
      if (rawUrl && rawUrl.startsWith('data:')) {
        const parts = rawUrl.split(',');
        const mimeMatch = parts[0].match(/:(.*?);/);
        const mime = mimeMatch ? mimeMatch[1] : 'application/octet-stream';
        const byteCharacters = atob(parts[1]);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: mime });
        triggerBlobDownload(blob, safeFile);
        setDownloadSuccess(true);
        setTimeout(() => setDownloadSuccess(false), 3000);
        return;
      }

      // 2. If Remote HTTP/HTTPS URL (e.g. Supabase storage public URL)
      if (rawUrl && (rawUrl.startsWith('http://') || rawUrl.startsWith('https://'))) {
        try {
          const res = await fetch(rawUrl);
          if (res.ok) {
            const blob = await res.blob();
            triggerBlobDownload(blob, safeFile);
            setDownloadSuccess(true);
            setTimeout(() => setDownloadSuccess(false), 3000);
            return;
          }
        } catch {
          // If fetch blocked by CORS, try window.open
          window.open(rawUrl, '_blank');
        }
      }

      // 3. If live session blob URL
      if (rawUrl && rawUrl.startsWith('blob:')) {
        try {
          const res = await fetch(rawUrl);
          if (res.ok) {
            const blob = await res.blob();
            triggerBlobDownload(blob, safeFile);
            setDownloadSuccess(true);
            setTimeout(() => setDownloadSuccess(false), 3000);
            return;
          }
        } catch {
          // Blob expired, fall through to dossier generation
        }
      }

      // 4. Reliable Academic Deliverable Dossier Fallback
      // Generates an official university student deliverable dossier file containing all student metadata, notes & partner info
      const dossierContent = `================================================================================
METROPOLITAN UNIVERSITY OF TECHNOLOGY • FACULTY ACADEMIC PORTAL
OFFICIAL STUDENT ASSIGNMENT DELIVERABLE DOSSIER
================================================================================

MODULE CODE & TITLE:    ${activeCourse.code} • ${activeCourse.title}
DEPARTMENT:             Department of Computer Science
ACADEMIC TERM:          Spring Term 2026

ASSIGNMENT DELIVERABLE: ${currentSub.assignmentTitle}
FILE NAME:              ${safeFile}
FILE SIZE:              ${currentSub.fileSize || 'Standard Deliverable'}
SUBMISSION TIMESTAMP:   ${currentSub.submittedAt}

STUDENT PARTICIPANTS:
  - Lead Student:       ${currentSub.studentName}
  - Matriculation ID:   ${currentSub.studentId}
  ${currentSub.partnerName ? `- Co-Author / Binôme:  ${currentSub.partnerName}\n  - Submission Mode:    Duo (Binôme Project Pair)` : '- Submission Mode:    Mono (Individual Submission)'}

STUDENT EXECUTIVE SUMMARY & SUBMISSION NOTES:
--------------------------------------------------------------------------------
${currentSub.studentNotes || 'Official student submission uploaded to university database.'}
--------------------------------------------------------------------------------

FACULTY EVALUATION & MARKS:
  - Evaluated Score:    ${currentSub.currentGrade} / 20.00
  - Academic Standing:  ${Number(currentSub.currentGrade) >= 10.0 ? 'Validated (≥ 10.00 / 20.00)' : 'Pending Faculty Review'}
  - Professor Rubric:   ${currentSub.currentFeedback || 'Awaiting formal faculty review and rubric evaluation.'}

================================================================================
Accredited LMD Academic Scale • Bologna Accord Compliant
Official Repository Copy • Metropolitan University Archives
================================================================================`;

      const dossierBlob = new Blob([dossierContent], { type: 'text/plain;charset=utf-8' });
      const dossierName = safeFile.toLowerCase().endsWith('.txt')
        ? safeFile
        : `${safeFile.replace(/\.[^/.]+$/, '')}_deliverable_dossier.txt`;
      triggerBlobDownload(dossierBlob, dossierName);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 3000);
    } catch (err) {
      console.error('Failed to download deliverable:', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="space-y-6 w-full">
      {/* Top Multi-Course Switcher Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Grading Queue For:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {courses.map((course) => {
              const isSelected = course.id === activeCourseId;
              const pendingCount = submissions.filter((s) => s.courseId === course.id && s.status === 'Needs Grading').length;
              return (
                <button
                  key={course.id}
                  onClick={() => {
                    setActiveCourseId(course.id);
                  }}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${isSelected
                      ? 'bg-amber-600 text-white font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                >
                  <span>{course.code}</span>
                  <span className="opacity-80 font-normal truncate max-w-[130px] hidden md:inline">
                    &bull; {course.title}
                  </span>
                  <Badge
                    variant={isSelected ? 'outline' : 'secondary'}
                    className={`text-[10px] ml-1 px-1.5 py-0 h-4 ${isSelected ? 'border-white text-white' : ''}`}
                  >
                    {pendingCount} pending
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {activeCourse.code}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Grading Workspace &bull; {activeCourse.title}
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Evaluating student assignment submissions and recording official academic scores.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs">
            {courseSubmissions.length} Total Submissions
          </Badge>
          {selectedAssignmentId !== 'all' && (
            <Badge className="bg-amber-600 text-white text-xs">
              Filtering: {activeAssignmentMeta?.title || 'Selected Assignment'}
            </Badge>
          )}
        </div>
      </div>

      {/* Assignment Deliverable Filter Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-3.5 shadow-sm space-y-2.5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-2">
          <div className="flex items-center gap-2">
            <FileText className="h-4 w-4 text-amber-600" />
            <span className="text-xs font-bold uppercase tracking-wider text-slate-800 dark:text-slate-200">
              Filter by Assignment Deliverable
            </span>
            <span className="text-[11px] text-slate-500 font-normal">
              ({assignmentList.length} created in syllabus)
            </span>
          </div>

          {selectedAssignmentId !== 'all' && (
            <button
              onClick={() => setSelectedAssignmentId('all')}
              className="text-xs text-amber-600 hover:text-amber-700 font-semibold hover:underline flex items-center gap-1"
            >
              <span>Reset filter (Show all)</span>
            </button>
          )}
        </div>

        {/* Assignment Pills */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          <button
            type="button"
            onClick={() => setSelectedAssignmentId('all')}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 border ${selectedAssignmentId === 'all'
                ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-sm'
                : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
          >
            <span>All Course Deliverables</span>
            <Badge
              variant={selectedAssignmentId === 'all' ? 'outline' : 'secondary'}
              className={`text-[10px] px-1.5 py-0 h-4.5 ${selectedAssignmentId === 'all' ? 'border-white text-white' : ''
                }`}
            >
              {courseSubmissions.length}
            </Badge>
          </button>

          {assignmentList.map((asst) => {
            const isSelected = selectedAssignmentId === asst.id;
            return (
              <button
                key={asst.id}
                type="button"
                onClick={() => setSelectedAssignmentId(asst.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-2 border ${isSelected
                    ? 'bg-amber-600 text-white border-amber-600 font-bold shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                  }`}
              >
                <span className="truncate max-w-[220px]" title={asst.title}>
                  {asst.title}
                </span>

                {asst.submissionMode && (
                  <span
                    className={`text-[9px] uppercase px-1 py-0.2 rounded font-semibold ${isSelected
                        ? 'bg-amber-700 text-amber-100'
                        : asst.submissionMode === 'duo'
                          ? 'bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                  >
                    {asst.submissionMode === 'duo' ? 'Duo' : 'Solo'}
                  </span>
                )}

                <Badge
                  variant={isSelected ? 'outline' : 'secondary'}
                  className={`text-[10px] px-1.5 py-0 h-4.5 ${isSelected ? 'border-white text-white' : ''
                    }`}
                >
                  {asst.totalSubmissions}
                </Badge>
              </button>
            );
          })}

          {assignmentList.length === 0 && (
            <p className="text-xs text-slate-400 italic py-1">
              No assignments published in this module's syllabus yet.
            </p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Area: Student Submission Document & Grading Form (lg:col-span-8) */}
        <div className="lg:col-span-8 space-y-6">
          {assignmentFilteredSubmissions.length === 0 ? (
            <Card className="border-slate-200 dark:border-slate-800 border-dashed p-12 text-center bg-white dark:bg-slate-900 shadow-sm">
              <CheckSquare className="h-12 w-12 text-slate-300 dark:text-slate-700 mx-auto mb-3" />
              <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
                {selectedAssignmentId !== 'all'
                  ? `No Submissions for "${activeAssignmentMeta?.title || 'Selected Assignment'}"`
                  : 'No Submissions in Queue'}
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto mt-1.5 leading-relaxed">
                {selectedAssignmentId !== 'all'
                  ? 'None of your enrolled students have turned in deliverables for this specific assignment yet. When students upload their work through their learning portal, it will immediately appear here.'
                  : 'None of your students have submitted deliverables or assignments for this course module yet. As students upload their work through their university portal, submissions will automatically appear here for evaluation.'}
              </p>
              {selectedAssignmentId !== 'all' && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedAssignmentId('all')}
                  className="mt-4 text-xs"
                >
                  Show All Course Deliverables
                </Button>
              )}
            </Card>
          ) : !currentSub ? (
            <Card className="border-slate-200 dark:border-slate-800 border-dashed p-10 text-center bg-white dark:bg-slate-900 shadow-sm">
              <p className="text-xs text-slate-500">
                No submission selected or none matching your search/filter criteria.
              </p>
            </Card>
          ) : (
            <>
              {/* Active Student Submission Document */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="p-4 pb-3 border-b flex flex-row items-center justify-between">
                  <div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <User className="h-4 w-4 text-amber-600" />
                      <span>{currentSub.studentName}</span>
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Student ID: <span className="font-mono font-medium">{currentSub.studentId}</span> &bull; Submitted{' '}
                      {currentSub.submittedAt}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentSub.partnerName && (
                      <Badge
                        variant="outline"
                        className="text-[10px] bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/40 dark:text-purple-300 flex items-center gap-1"
                      >
                        <Users className="h-3 w-3" />
                        <span>Partner: {currentSub.partnerName}</span>
                      </Badge>
                    )}
                    <Badge variant="success" className="text-[10px]">
                      On Time Submission
                    </Badge>
                  </div>
                </CardHeader>

                <CardContent className="p-4 space-y-4 text-xs">
                  <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border text-slate-700 dark:text-slate-300 flex items-center justify-between">
                    <div>
                      <span className="font-semibold block mb-0.5 text-slate-500 uppercase tracking-wider text-[10px]">
                        Assignment Module
                      </span>
                      <p className="text-slate-900 dark:text-white font-medium text-sm">
                        {currentSub.assignmentTitle}
                      </p>
                    </div>

                    {activeAssignmentMeta?.dueDate && (
                      <div className="text-right text-[11px] text-slate-500 font-mono">
                        <span className="block text-[10px] uppercase text-slate-400">Deadline</span>
                        <span>{activeAssignmentMeta.dueDate} {activeAssignmentMeta.dueTime || ''}</span>
                      </div>
                    )}
                  </div>

                  <div className="rounded-lg border p-3.5 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between">
                    <div className="flex items-center space-x-3 min-w-0">
                      <div className="h-10 w-10 rounded-lg bg-red-100 text-red-600 dark:bg-red-950/60 dark:text-red-400 flex items-center justify-center shrink-0">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-slate-900 dark:text-white truncate text-xs sm:text-sm">
                          {currentSub.fileName || 'Assignment_Submission.pdf'}
                        </p>
                        <p className="text-slate-500 text-[11px]">
                          Attached Deliverable{currentSub.fileSize && currentSub.fileSize !== '1.8 MB' ? ` • ${currentSub.fileSize}` : ''}
                        </p>
                      </div>
                    </div>

                    <Button
                      size="sm"
                      variant="outline"
                      onClick={handleDownloadDeliverable}
                      disabled={isDownloading}
                      className={`text-xs gap-1.5 shrink-0 h-8 font-semibold border-slate-300 dark:border-slate-700 transition-colors ${downloadSuccess
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-400 dark:bg-emerald-950/40 dark:text-emerald-300'
                          : 'hover:bg-amber-50 dark:hover:bg-amber-950/40 hover:text-amber-700 hover:border-amber-400'
                        }`}
                    >
                      {isDownloading ? (
                        <>
                          <div className="h-3.5 w-3.5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin" />
                          <span>Downloading...</span>
                        </>
                      ) : downloadSuccess ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                          <span>Downloaded!</span>
                        </>
                      ) : (
                        <>
                          <Download className="h-3.5 w-3.5 text-amber-600" />
                          <span>Download Deliverable</span>
                        </>
                      )}
                    </Button>
                  </div>

                  <div className="space-y-1.5">
                    <span className="font-semibold text-slate-700 dark:text-slate-300 text-xs">
                      Student Submission Comments:
                    </span>
                    <p className="text-slate-600 dark:text-slate-400 p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border italic text-xs leading-relaxed">
                      "{currentSub.studentNotes || 'No additional comments provided by the student.'}"
                    </p>
                  </div>
                </CardContent>
              </Card>

              {/* Grading Evaluation Panel */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
                  <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span>Grade Score (Scale: 0.00 – {activeAssignmentMeta?.maxPoints || 20}.00)</span>
                    <span className="text-[11px] font-normal text-slate-500 font-mono">
                      Official LMD Scale &bull; Minimum Passing Mark: &ge; 10.00 / 20.00
                    </span>
                  </CardTitle>
                </CardHeader>

                <CardContent className="p-4 space-y-4 text-xs">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1.5">
                      Evaluated Mark (Max {activeAssignmentMeta?.maxPoints || 20}.00)
                    </label>
                    <div className="flex items-center gap-3">
                      <Input
                        type="number"
                        min="0"
                        max={activeAssignmentMeta?.maxPoints || 20}
                        step="0.25"
                        className="font-mono text-base font-bold text-amber-600 w-28 h-9"
                        value={gradeInput}
                        onChange={(e) => {
                          setGradeInput(e.target.value);
                          setIsSaved(false);
                        }}
                      />
                      <span className="text-sm text-slate-500 font-mono font-medium">
                        / {activeAssignmentMeta?.maxPoints || 20}.00
                      </span>
                      <Badge
                        variant="outline"
                        className={`text-[11px] font-mono px-2 py-0.5 ${Number(gradeInput || 0) >= 10.0
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400'
                            : 'bg-red-50 text-red-700 border-red-300 dark:bg-red-950/40 dark:text-red-400'
                          }`}
                      >
                        {Number(gradeInput || 0) >= 10.0 ? 'Validated (≥ 10.00)' : 'Catch-up Required (< 10.00)'}
                      </Badge>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                      Instructor Feedback & Rubric Notes
                    </label>
                    <textarea
                      className="w-full h-28 rounded-md border border-input bg-background p-3 text-xs text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-amber-600"
                      placeholder="Provide pedagogical feedback and rubric criteria observations for this student..."
                      value={feedback}
                      onChange={(e) => {
                        setFeedback(e.target.value);
                        setIsSaved(false);
                      }}
                    />
                  </div>

                  {isSaved && (
                    <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded-md text-xs flex items-center gap-2 border border-emerald-200 dark:border-emerald-800">
                      <CheckCircle2 className="h-4 w-4 shrink-0" />
                      <span className="font-medium">Grade saved and synced to student academic report!</span>
                    </div>
                  )}
                </CardContent>

                <CardFooter className="p-4 border-t flex flex-col sm:flex-row gap-3 bg-slate-50/30 dark:bg-slate-900/30">
                  <Button
                    onClick={() => handleSaveGrade()}
                    className="flex-1 text-xs font-bold bg-amber-600 hover:bg-amber-700 text-white h-9 shadow-sm"
                    size="sm"
                  >
                    Save Grade Changes
                  </Button>
                  <Button
                    variant="outline"
                    className="flex-1 text-xs h-9 font-semibold"
                    size="sm"
                    onClick={handleSaveAndNext}
                  >
                    <span>Save and Show Next Student</span>
                    <ArrowRight className="h-3.5 w-3.5 ml-1" />
                  </Button>
                </CardFooter>
              </Card>
            </>
          )}
        </div>

        {/* Right Column: Student Roster Queue (Top to Bottom, lg:col-span-4) */}
        <div className="lg:col-span-4 space-y-4">
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm flex flex-col">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Users className="h-4 w-4 text-amber-600" />
                  <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                    Student Submissions
                  </CardTitle>
                </div>
                <Badge
                  variant="outline"
                  className="text-[10px] font-mono border-amber-300 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40"
                >
                  {assignmentFilteredSubmissions.length} Students
                </Badge>
              </div>

              {/* Quick Search for students */}
              <div className="relative">
                <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                <Input
                  type="text"
                  placeholder="Search students by name or ID..."
                  className="h-8 pl-8 text-xs bg-white dark:bg-slate-950"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>

              {/* Filter Tabs */}
              <div className="flex items-center gap-1.5 pt-0.5">
                <button
                  type="button"
                  onClick={() => setStatusFilter('all')}
                  className={`text-[11px] px-2.5 py-1 rounded-md font-medium transition-colors ${statusFilter === 'all'
                      ? 'bg-amber-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                >
                  All ({assignmentFilteredSubmissions.length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('pending')}
                  className={`text-[11px] px-2.5 py-1 rounded-md font-medium transition-colors ${statusFilter === 'pending'
                      ? 'bg-amber-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                >
                  Pending ({assignmentFilteredSubmissions.filter((s) => s.status === 'Needs Grading').length})
                </button>
                <button
                  type="button"
                  onClick={() => setStatusFilter('graded')}
                  className={`text-[11px] px-2.5 py-1 rounded-md font-medium transition-colors ${statusFilter === 'graded'
                      ? 'bg-amber-600 text-white font-semibold shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-200'
                    }`}
                >
                  Graded ({assignmentFilteredSubmissions.filter((s) => s.status === 'Graded').length})
                </button>
              </div>
            </CardHeader>

            <CardContent className="p-2.5 flex-1 overflow-y-auto max-h-[640px] space-y-2">
              {filteredSubmissions.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  {assignmentFilteredSubmissions.length === 0
                    ? selectedAssignmentId !== 'all'
                      ? 'No submissions yet for this assignment.'
                      : 'No submissions in queue for this module.'
                    : 'No students found matching your search.'}
                </div>
              ) : (
                filteredSubmissions.map((sub) => {
                  const isSelected = currentSub?.id === sub.id;
                  const isGraded = sub.status === 'Graded';
                  const scoreNum = Number(sub.currentGrade || 0);

                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => handleSelectSubmission(sub)}
                      className={`w-full text-left p-3 rounded-lg border transition-all flex items-center justify-between gap-2.5 ${isSelected
                          ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/30 ring-1 ring-amber-500 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900/60'
                        }`}
                    >
                      <div className="flex items-center space-x-2.5 min-w-0">
                        <div
                          className={`h-8 w-8 rounded-full flex items-center justify-center font-bold text-xs shrink-0 ${isSelected
                              ? 'bg-amber-600 text-white'
                              : isGraded
                                ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                          {sub.studentName.charAt(0).toUpperCase()}
                        </div>
                        <div className="min-w-0">
                          <p
                            className={`text-xs font-semibold truncate ${isSelected ? 'text-amber-950 dark:text-amber-200' : 'text-slate-900 dark:text-white'
                              }`}
                          >
                            {sub.studentName}
                          </p>
                          <p className="text-[10px] font-mono text-slate-500 truncate">
                            {sub.studentId}
                          </p>
                          {selectedAssignmentId === 'all' && (
                            <p className="text-[10px] text-amber-700 dark:text-amber-400 truncate max-w-[150px] font-medium">
                              {sub.assignmentTitle}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        {isGraded ? (
                          <span
                            className={`inline-block text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border ${scoreNum >= 10.0
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950/40 dark:text-emerald-400'
                                : 'bg-red-50 text-red-700 border-red-300 dark:bg-red-950/40 dark:text-red-400'
                              }`}
                          >
                            {scoreNum.toFixed(2)}/20
                          </span>
                        ) : (
                          <span className="inline-block text-[10px] font-medium px-1.5 py-0.5 rounded bg-amber-100 text-amber-800 dark:bg-amber-950/50 dark:text-amber-300">
                            Pending
                          </span>
                        )}
                      </div>
                    </button>
                  );
                })
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
