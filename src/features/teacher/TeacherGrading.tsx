import React, { useState } from 'react';
import { FileText, Download, CheckCircle2, MessageSquare, ArrowRight, Layers, User, CheckSquare } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useTeacher } from '@/features/teacher/TeacherContext';

interface StudentSubmission {
  id: string;
  studentName: string;
  studentId: string;
  courseId: string;
  assignmentTitle: string;
  fileName: string;
  fileSize: string;
  submittedAt: string;
  studentNotes: string;
  currentGrade: string;
  currentFeedback: string;
  status: 'Needs Grading' | 'Graded';
}

const ALL_SUBMISSIONS: StudentSubmission[] = [
  // CS 302 submissions
  {
    id: 'sub-cs302-1',
    studentName: 'Alex Morgan',
    studentId: '2026-84920',
    courseId: 'cs302',
    assignmentTitle: 'Assignment 2: Schema Normalization & BCNF',
    fileName: 'Assignment2_Normalization_AlexMorgan.pdf',
    fileSize: '2.4 MB',
    submittedAt: 'Today at 14:20',
    studentNotes: 'I have decomposed the schema into BCNF for Relation R1 and verified the lossless-join property using the tableau method.',
    currentGrade: '92',
    currentFeedback: 'Clean functional dependency diagram and correct 3NF decomposition algorithm.',
    status: 'Needs Grading',
  },
  {
    id: 'sub-cs302-2',
    studentName: 'Liam Davis',
    studentId: '2026-77312',
    courseId: 'cs302',
    assignmentTitle: 'Assignment 2: Schema Normalization & BCNF',
    fileName: 'LiamDavis_BCNF_Tables.zip',
    fileSize: '1.8 MB',
    submittedAt: 'Yesterday at 18:05',
    studentNotes: 'Attached SQL queries testing third normal form constraints against PostgreSQL sample database.',
    currentGrade: '85',
    currentFeedback: 'Well structured; remember to check transitive dependency in step 3.',
    status: 'Needs Grading',
  },
  // CS 101 submissions
  {
    id: 'sub-cs101-1',
    studentName: 'Elena Gomez',
    studentId: '2026-61943',
    courseId: 'cs101',
    assignmentTitle: 'Lab 4: Red-Black Tree Balancing & Deletion',
    fileName: 'RedBlackTree_Implementation.cpp',
    fileSize: '45 KB',
    submittedAt: 'Today at 11:45',
    studentNotes: 'All 24 test cases pass including double-black node rotations and root recoloring.',
    currentGrade: '96',
    currentFeedback: 'Excellent algorithmic efficiency and clear C++ memory deallocation.',
    status: 'Needs Grading',
  },
  {
    id: 'sub-cs101-2',
    studentName: 'Sofia Chen',
    studentId: '2026-90214',
    courseId: 'cs101',
    assignmentTitle: 'Problem Set 3: Dynamic Programming Algorithms',
    fileName: 'DP_Solutions_SofiaChen.pdf',
    fileSize: '1.2 MB',
    submittedAt: 'Nov 18, 09:20',
    studentNotes: 'Memoization matrix and bottom-up iterative DP table included for knapsack subproblems.',
    currentGrade: '90',
    currentFeedback: 'Solid induction step explanation on optimal substructure.',
    status: 'Needs Grading',
  },
  // CS 405 submissions
  {
    id: 'sub-cs405-1',
    studentName: 'Marcus Vance Jr.',
    studentId: '2026-55102',
    courseId: 'cs405',
    assignmentTitle: 'Milestone 2: Raft Consensus Election Protocol',
    fileName: 'raft_cluster_verification_report.pdf',
    fileSize: '3.1 MB',
    submittedAt: 'Yesterday at 16:10',
    studentNotes: 'Implemented randomized election timeouts (150-300ms) with Go RPC. Handled network partitions cleanly.',
    currentGrade: '98',
    currentFeedback: 'Outstanding demonstration of term increment and log entry consistency checks.',
    status: 'Needs Grading',
  },
];

export const TeacherGrading: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId } = useTeacher();

  // Filter submissions by the active course
  const courseSubmissions = ALL_SUBMISSIONS.filter((sub) => sub.courseId === activeCourseId);
  const [selectedSubId, setSelectedSubId] = useState<string>(courseSubmissions[0]?.id || ALL_SUBMISSIONS[0].id);

  // Current active submission
  const currentSub = ALL_SUBMISSIONS.find((s) => s.id === selectedSubId) || ALL_SUBMISSIONS[0];

  const [gradeInput, setGradeInput] = useState(currentSub.currentGrade);
  const [feedback, setFeedback] = useState(currentSub.currentFeedback);
  const [isSaved, setIsSaved] = useState(false);

  const handleSelectSubmission = (sub: StudentSubmission) => {
    setSelectedSubId(sub.id);
    setGradeInput(sub.currentGrade);
    setFeedback(sub.currentFeedback);
    setIsSaved(false);
  };

  return (
    <div className="space-y-6 max-w-6xl">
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
              const pendingCount = ALL_SUBMISSIONS.filter((s) => s.courseId === course.id).length;
              return (
                <button
                  key={course.id}
                  onClick={() => {
                    setActiveCourseId(course.id);
                    const firstForCourse = ALL_SUBMISSIONS.find((s) => s.courseId === course.id);
                    if (firstForCourse) {
                      handleSelectSubmission(firstForCourse);
                    }
                  }}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    isSelected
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

        <Badge variant="outline" className="text-xs">
          {courseSubmissions.length} Submissions in Queue
        </Badge>
      </div>

      {/* Submissions Switcher Pills for Active Course */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <span className="text-xs font-semibold text-slate-500 shrink-0">Submissions:</span>
        {courseSubmissions.map((sub) => {
          const isSelected = sub.id === currentSub.id;
          return (
            <button
              key={sub.id}
              onClick={() => handleSelectSubmission(sub)}
              className={`px-3 py-1.5 rounded-md text-xs font-medium shrink-0 flex items-center space-x-1.5 border transition-all ${
                isSelected
                  ? 'bg-slate-900 text-white border-slate-900 dark:bg-slate-100 dark:text-slate-900 font-semibold'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-50'
              }`}
            >
              <User className="h-3.5 w-3.5" />
              <span>{sub.studentName}</span>
              <span className="opacity-70 text-[10px]">({sub.studentId})</span>
            </button>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Student Submission Document */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 pb-3 border-b flex flex-row items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {currentSub.studentName}
                </h3>
                <p className="text-xs text-slate-500">
                  Student ID: {currentSub.studentId} &bull; Submitted {currentSub.submittedAt}
                </p>
              </div>
              <Badge variant="success" className="text-[10px]">
                On Time Submission
              </Badge>
            </CardHeader>

            <CardContent className="p-4 space-y-4 text-xs">
              <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-900 border text-slate-700 dark:text-slate-300">
                <span className="font-semibold block mb-0.5">Assignment:</span>
                <p className="text-slate-900 dark:text-white font-medium">{currentSub.assignmentTitle}</p>
              </div>

              <div className="rounded-lg border p-3 bg-slate-50/70 dark:bg-slate-900/50 flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="h-9 w-9 rounded bg-red-100 text-red-600 flex items-center justify-center shrink-0">
                    <FileText className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white truncate max-w-sm">
                      {currentSub.fileName}
                    </p>
                    <p className="text-slate-500 text-[11px]">Attached Resource &bull; {currentSub.fileSize}</p>
                  </div>
                </div>

                <Button size="sm" variant="outline" className="text-xs gap-1.5 shrink-0">
                  <Download className="h-3.5 w-3.5" />
                  <span>Download</span>
                </Button>
              </div>

              <div className="space-y-1">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Student Submission Comments:
                </span>
                <p className="text-slate-600 dark:text-slate-400 p-3 rounded bg-slate-50 dark:bg-slate-900 border italic">
                  "{currentSub.studentNotes}"
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Grading Panel (Moodle 4.x Evaluation Format) */}
        <div className="space-y-4">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                Grade out of 100
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Official grade calculation scaled to / 20 in transcript.
              </CardDescription>
            </CardHeader>

            <CardContent className="p-4 space-y-4 text-xs">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Grade Score (0 - 100)
                </label>
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    className="font-mono text-base font-bold text-amber-600 w-24"
                    value={gradeInput}
                    onChange={(e) => {
                      setGradeInput(e.target.value);
                      setIsSaved(false);
                    }}
                  />
                  <span className="text-sm text-slate-500 font-mono">/ 100</span>
                  <span className="text-xs text-slate-400 font-mono">
                    ({(Number(gradeInput || 0) / 5).toFixed(1)} / 20)
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Instructor Feedback & Rubric Notes
                </label>
                <textarea
                  className="w-full h-28 rounded-md border border-input bg-background p-2.5 text-xs text-foreground resize-none focus:outline-none focus:ring-1 focus:ring-amber-600"
                  value={feedback}
                  onChange={(e) => {
                    setFeedback(e.target.value);
                    setIsSaved(false);
                  }}
                />
              </div>

              {isSaved && (
                <div className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 rounded text-xs flex items-center gap-1.5 border border-emerald-200 dark:border-emerald-800">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Grade saved and synced to student academic report!</span>
                </div>
              )}
            </CardContent>

            <CardFooter className="p-4 border-t flex flex-col gap-2">
              <Button
                onClick={() => setIsSaved(true)}
                className="w-full text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white"
                size="sm"
              >
                Save Grade Changes
              </Button>
              <Button
                variant="outline"
                className="w-full text-xs"
                size="sm"
                onClick={() => {
                  setIsSaved(true);
                  const currentIndex = courseSubmissions.findIndex((s) => s.id === currentSub.id);
                  const nextSub = courseSubmissions[currentIndex + 1] || courseSubmissions[0];
                  if (nextSub) {
                    handleSelectSubmission(nextSub);
                  }
                }}
              >
                Save and Show Next Student
              </Button>
            </CardFooter>
          </Card>
        </div>
      </div>
    </div>
  );
};
