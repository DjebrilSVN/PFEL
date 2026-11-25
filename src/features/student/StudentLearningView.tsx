import React, { useState, useEffect } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import {
  FileText,
  Video,
  CheckCircle2,
  HelpCircle,
  FolderDown,
  ArrowLeft,
  Presentation,
  CheckSquare,
  Eye,
  User,
  Users,
  GraduationCap,
  Trash2,
  AlertCircle,
  Megaphone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCurriculum, type Activity, type Section } from '@/context/CurriculumContext';
import { useAuth } from '@/context/AuthContext';
import { academicService } from '@/services/academicService';
import { CourseMediaViewer } from '@/components/media/CourseMediaViewer';

export const StudentLearningView: React.FC = () => {
  const { courseId = 'cs302' } = useParams<{ courseId: string }>();
  const navigate = useNavigate();
  const {
    getCourseById,
    getCourseSections,
    isActivityCompleted,
    toggleActivityComplete,
    recordActivityView,
    refreshCurriculum,
    enrollCourse,
    unenrollCourse,
    isEnrolled,
    curricula,
  } = useCurriculum();

  const { profile } = useAuth();
  const [learningRefreshKey, setLearningRefreshKey] = useState(0);
  const [studentSubmissions, setStudentSubmissions] = useState<any[]>([]);

  useEffect(() => {
    refreshCurriculum();
    if (profile.id) {
      academicService.getSubmissionsFromDB(profile.id, profile.studentIdNumber).then((subs) => {
        setStudentSubmissions(subs || []);
      });
    } else {
      setStudentSubmissions([]);
    }
    const handleUpdate = () => {
      setLearningRefreshKey((k) => k + 1);
      if (profile.id) {
        academicService.getSubmissionsFromDB(profile.id, profile.studentIdNumber).then((subs) => {
          setStudentSubmissions(subs || []);
        });
      }
    };
    window.addEventListener('pfel_curriculum_updated', handleUpdate);
    return () => window.removeEventListener('pfel_curriculum_updated', handleUpdate);
  }, [courseId, profile.id, profile.studentIdNumber]);

  const course = getCourseById(courseId);
  const sections: Section[] = React.useMemo(() => {
    return getCourseSections(courseId);
  }, [courseId, curricula, learningRefreshKey, getCourseSections]);
  const [activeMedia, setActiveMedia] = useState<Activity | null>(null);
  const [showUnenrollConfirm, setShowUnenrollConfirm] = useState(false);

  const toggleComplete = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    toggleActivityComplete(id);
  };

  const courseDisplayName = course
    ? `${course.code}: ${course.title}`
    : `Course ${courseId.toUpperCase()}`;

  const courseLevel = course
    ? `${course.year} • ${course.semester}`
    : 'L3 • S2';

  const instructorName = course?.instructor || 'Faculty Teaching Team';
  const departmentName = course?.department || 'Department of Computer Science';
  const termName = course?.term || 'Spring Term 2026';
  const credits = course?.credits || 4.0;

  return (
    <div className="space-y-6">
      {/* Course Header Banner */}
      {/* Course Banner with Dynamic Coloring */}
      <div className={`rounded-xl p-5 md:p-6 text-white bg-gradient-to-r ${course?.color || 'from-blue-600 via-indigo-600 to-cyan-500'} relative overflow-hidden shadow-md`}>
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40" />
        <div className="relative z-10 space-y-3">
          <div className="flex items-center space-x-2 text-xs text-white/80">
            <Link to="/student/courses" className="hover:underline flex items-center gap-1 font-semibold">
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>My Courses</span>
            </Link>
            <span>/</span>
            <span className="uppercase font-mono font-bold text-white">
              {course?.code || courseId}
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-sm">
                  {courseDisplayName}
                </h1>
                <Badge className="bg-white/20 backdrop-blur-md text-white border-transparent text-xs font-mono">
                  Level: {courseLevel}
                </Badge>
              </div>
              <p className="text-xs md:text-sm text-white/90 mt-1 flex items-center gap-2 flex-wrap">
                <span>{departmentName}</span>
                <span>&bull;</span>
                <span>{termName}</span>
                <span>&bull;</span>
                <span className="font-medium">
                  Instructor: {instructorName}
                </span>
              </p>
            </div>

            <div className="flex items-center gap-2">
              <Badge className="bg-white/20 backdrop-blur-md text-white border-transparent text-xs font-mono font-semibold">
                {credits.toFixed(1)} ECTS Credits
              </Badge>
              {isEnrolled(courseId) ? (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowUnenrollConfirm(true)}
                  className="bg-white/10 hover:bg-red-600/90 text-white border-white/20 text-xs gap-1.5 h-7 backdrop-blur-md transition-colors"
                  title="Unenroll from this course"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Unenroll</span>
                </Button>
              ) : (
                <Button
                  size="sm"
                  onClick={() => enrollCourse(courseId)}
                  className="bg-white hover:bg-white/90 text-blue-700 font-bold text-xs gap-1.5 h-7 shadow-sm transition-colors"
                >
                  <span>Enroll in Course</span>
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Embedded Real Media Viewer (PDF / PPTX / Video / Assignment / Quiz) */}
      {activeMedia && (
        <CourseMediaViewer
          activity={activeMedia}
          courseId={courseId}
          onClose={() => setActiveMedia(null)}
          isCompleted={isActivityCompleted(activeMedia.id)}
          onToggleComplete={() => toggleActivityComplete(activeMedia.id)}
        />
      )}

      {/* Course Sections */}
      <div className="space-y-6">
        {sections.map((sec) => (
          <div key={sec.id} className="rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {sec.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{sec.description}</p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {sec.activities.map((act) => {
                const isItemCompleted = isActivityCompleted(act.id);
                const isPptx =
                  act.fileName?.toLowerCase().endsWith('.pptx') ||
                  act.fileName?.toLowerCase().endsWith('.ppt');
                const matchedSubmission =
                  act.type === 'assignment' || act.type === 'exam'
                    ? studentSubmissions.find(
                        (s) =>
                          s.assignmentId === act.id ||
                          s.assignmentTitle?.trim().toLowerCase() === act.title.trim().toLowerCase()
                      )
                    : undefined;

                return (
                  <div
                    key={act.id}
                    onClick={() => {
                      setActiveMedia(act);
                      recordActivityView(courseId, act.id);
                    }}
                    className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-8 w-8 rounded flex items-center justify-center shrink-0">
                        {act.type === 'pdf' && (
                          <div className={`h-8 w-8 rounded flex items-center justify-center ${isPptx ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400' : 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400'}`}>
                            {isPptx ? <Presentation className="h-4 w-4" /> : <FileText className="h-4 w-4" />}
                          </div>
                        )}
                        {act.type === 'video' && (
                          <div className="h-8 w-8 rounded bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center">
                            <Video className="h-4 w-4" />
                          </div>
                        )}
                        {act.type === 'quiz' && (
                          <div className="h-8 w-8 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center">
                            <HelpCircle className="h-4 w-4" />
                          </div>
                        )}
                        {act.type === 'assignment' && (
                          <div className="h-8 w-8 rounded bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center">
                            <FolderDown className="h-4 w-4" />
                          </div>
                        )}
                        {act.type === 'exam' && (
                          <div className="h-8 w-8 rounded bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center">
                            <CheckSquare className="h-4 w-4" />
                          </div>
                        )}
                        {act.type === 'announcement' && (
                          <div className="h-8 w-8 rounded bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center">
                            <Megaphone className="h-4 w-4" />
                          </div>
                        )}
                      </div>

                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                            {act.title}
                          </h4>
                          {act.type === 'assignment' && (
                            <Badge
                              variant="outline"
                              className={`text-[9px] py-0 px-1.5 flex items-center gap-1 ${
                                act.submissionMode === 'custom' || act.submissionMode === 'duo'
                                  ? 'border-purple-300 text-purple-700 dark:text-purple-400 bg-purple-50/50'
                                  : 'border-blue-300 text-blue-700 dark:text-blue-400 bg-blue-50/50'
                              }`}
                            >
                              {act.submissionMode === 'custom' || act.submissionMode === 'duo' ? (
                                <>
                                  <Users className="h-2.5 w-2.5" />
                                  <span>Custom (Max {act.maxTeamMembers || 3})</span>
                                </>
                              ) : (
                                <>
                                  <User className="h-2.5 w-2.5" />
                                  <span>Mono (Solo)</span>
                                </>
                              )}
                            </Badge>
                          )}
                          {act.type === 'quiz' && (
                            <Badge
                              variant="outline"
                              className="text-[10px] py-0 px-2 font-mono border-purple-300 text-purple-700 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-300"
                            >
                              Optional Practice
                            </Badge>
                          )}
                          {act.type === 'announcement' && (
                            <Badge
                              variant="outline"
                              className="text-[10px] py-0 px-2 font-mono border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300"
                            >
                              Announcement
                            </Badge>
                          )}
                          {(act.type === 'assignment' || act.type === 'exam') && (
                            matchedSubmission ? (
                              matchedSubmission.status === 'Graded' ? (
                                <Badge
                                  variant="outline"
                                  className={`text-[10px] py-0 px-2 font-mono font-bold ${
                                    parseFloat(matchedSubmission.currentGrade) >= 10
                                      ? 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/50 dark:text-emerald-300'
                                      : 'border-red-300 text-red-700 bg-red-50 dark:bg-red-950/50 dark:text-red-300'
                                  }`}
                                >
                                  Graded: {matchedSubmission.currentGrade}/{act.maxPoints || 20}
                                </Badge>
                              ) : (
                                <Badge
                                  variant="outline"
                                  className="text-[10px] py-0 px-2 font-mono border-blue-300 text-blue-700 bg-blue-50 dark:bg-blue-950/50 dark:text-blue-300"
                                >
                                  Submitted &bull; Pending Grade
                                </Badge>
                              )
                            ) : (
                              <Badge
                                variant="outline"
                                className="text-[10px] py-0 px-2 font-mono border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/50 dark:text-amber-300"
                              >
                                Not Submitted
                              </Badge>
                            )
                          )}
                          {act.fileSize && act.type !== 'quiz' && act.type !== 'exam' && act.type !== 'link' && act.fileSize !== '1.8 MB' && (
                            <span className="text-[10px] text-slate-400 font-mono">
                              ({act.fileSize})
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-slate-500" dangerouslySetInnerHTML={{ __html: act.meta || '' }} />
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <span className="text-xs text-blue-600 opacity-0 group-hover:opacity-100 transition-opacity font-medium hidden sm:inline">
                        View &rarr;
                      </span>

                      <button
                        onClick={(e) => toggleComplete(act.id, e)}
                        title={isItemCompleted ? 'Mark as not done' : 'Mark as done'}
                        className={`h-6 w-6 rounded border flex items-center justify-center transition-colors ${isItemCompleted
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-600 dark:bg-emerald-950'
                          : 'border-slate-300 text-transparent hover:border-slate-400'
                          }`}
                      >
                        <CheckCircle2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}

        {sections.length === 0 && (
          <div className="p-8 text-center text-sm text-slate-500 bg-white dark:bg-slate-900 rounded-lg border border-slate-200 dark:border-slate-800">
            No course materials published for this course yet.
          </div>
        )}
      </div>
      {/* Unenroll Confirmation Modal */}
      <Dialog open={showUnenrollConfirm} onOpenChange={(open) => !open && setShowUnenrollConfirm(false)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              Unenroll from Course?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 pt-1">
              Are you sure you want to unenroll from <strong className="text-slate-900 dark:text-white">{courseDisplayName}</strong>? You can re-enroll at any time from the Course Catalog.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setShowUnenrollConfirm(false)} className="text-xs">
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="text-xs gap-1.5 bg-red-600 hover:bg-red-700 text-white"
              onClick={async () => {
                setShowUnenrollConfirm(false);
                await unenrollCourse(courseId);
                navigate('/student/courses');
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Confirm Unenroll</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
