import React, { useState, useRef, useEffect } from 'react';
import {
  PlusCircle,
  FileText,
  Video,
  Edit3,
  Trash2,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Layers,
  Sparkles,
  HelpCircle,
  CheckSquare,
  FileSpreadsheet,
  Upload,
  Link as LinkIcon,
  Loader2,
  FileUp,
  Presentation,
  Building2,
  GraduationCap,
  Calendar,
  BookOpen,
  ExternalLink,
  FolderDown,
  Check,
  AlertTriangle,
  User,
  Users,
  Megaphone,
  Key,
  Copy,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useTeacher, type TeacherCourse } from '@/features/teacher/TeacherContext';
import { useCurriculum, type Activity, type Section } from '@/context/CurriculumContext';
import { useAuth } from '@/context/AuthContext';
import { CourseMediaViewer } from '@/components/media/CourseMediaViewer';
import { SecureDeleteModuleDialog } from '@/components/feedback/SecureDeleteModuleDialog';
import { storageService } from '@/services/storageService';
import { academicService, type DepartmentRecord, type ProgramRecord } from '@/services/academicService';
import { ModuleBuilderView } from './ModuleBuilderView';

const getTodayDateString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export const TeacherCourses: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId, createTeacherCourse, deleteTeacherCourse } = useTeacher();
  const { curricula, getCourseSections, addActivity, updateActivity, deleteActivity, addSection, updateSection, deleteSection, createCourse, updateCourseRequiresKey, deleteCourse, refreshCurriculum } = useCurriculum();
  const { profile } = useAuth();
  const [refreshKey, setRefreshKey] = useState(0);
  const [courseStageFilter, setCourseStageFilter] = useState<'ALL' | 'L1' | 'L2' | 'L3' | 'M1' | 'M2'>('ALL');
  const [courseSemFilter, setCourseSemFilter] = useState<'ALL' | 'S1' | 'S2'>('ALL');
  const [courseSearch, setCourseSearch] = useState('');

  useEffect(() => {
    refreshCurriculum();
  }, [activeCourseId]);

  useEffect(() => {
    const handleCurriculumUpdate = () => {
      setRefreshKey((k) => k + 1);
    };
    window.addEventListener('pfel_curriculum_updated', handleCurriculumUpdate);
    return () => window.removeEventListener('pfel_curriculum_updated', handleCurriculumUpdate);
  }, []);

  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [isBuilderMode, setIsBuilderMode] = useState(false);
  const [newActivityTitle, setNewActivityTitle] = useState('');
  const [newActivityType, setNewActivityType] = useState<Activity['type']>('document');
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  // Topic / Section Management Modal States
  const [isAddSectionOpen, setIsAddSectionOpen] = useState(false);
  const [newSectionTitle, setNewSectionTitle] = useState('');
  const [newSectionDesc, setNewSectionDesc] = useState('');

  const [isEditSectionOpen, setIsEditSectionOpen] = useState(false);
  const [editingSecId, setEditingSecId] = useState<string>('');
  const [editSecTitle, setEditSecTitle] = useState('');
  const [editSecDesc, setEditSecDesc] = useState('');

  const [isDeleteSectionOpen, setIsDeleteSectionOpen] = useState(false);
  const [deletingSec, setDeletingSec] = useState<Section | null>(null);

  // Edit Activity Modal State
  const [isEditActivityOpen, setIsEditActivityOpen] = useState(false);
  const [editingActivity, setEditingActivity] = useState<Activity | null>(null);
  const [editingSectionId, setEditingSectionId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editType, setEditType] = useState<Activity['type']>('document');
  const [editStatus, setEditStatus] = useState<'Published' | 'Draft' | 'Hidden'>('Published');
  const [editFile, setEditFile] = useState<File | null>(null);
  const [editUrl, setEditUrl] = useState('');
  const [isUpdatingActivity, setIsUpdatingActivity] = useState(false);
  const [editMessage, setEditMessage] = useState<string | null>(null);
  const editFileInputRef = useRef<HTMLInputElement>(null);

  // Assignment Options for Add Activity
  const [assignmentDueDate, setAssignmentDueDate] = useState(getTodayDateString);
  const [assignmentDueTime, setAssignmentDueTime] = useState('23:59');
  const [assignmentSubmissionMode, setAssignmentSubmissionMode] = useState<'mono' | 'custom'>('mono');
  const [assignmentMaxTeamMembers, setAssignmentMaxTeamMembers] = useState<number>(3);
  const [assignmentAllowedFormats, setAssignmentAllowedFormats] = useState('.pdf');
  const [assignmentMaxPoints, setAssignmentMaxPoints] = useState(20);
  const [assignmentInstructions, setAssignmentInstructions] = useState('');
  const [announcementBody, setAnnouncementBody] = useState('');

  // Assignment Options for Edit Activity
  const [editDueDate, setEditDueDate] = useState('');
  const [editDueTime, setEditDueTime] = useState('23:59');
  const [editSubmissionMode, setEditSubmissionMode] = useState<'mono' | 'custom'>('mono');
  const [editMaxTeamMembers, setEditMaxTeamMembers] = useState<number>(3);
  const [editAllowedFormats, setEditAllowedFormats] = useState('.pdf');
  const [editMaxPoints, setEditMaxPoints] = useState(20);
  const [editInstructions, setEditInstructions] = useState('');

  // Create Module Modal State
  const [isCreateCourseOpen, setIsCreateCourseOpen] = useState(false);
  const [createLoading, setCreateLoading] = useState(false);
  const [createFeedback, setCreateFeedback] = useState<string | null>(null);

  const [deptsList, setDeptsList] = useState<DepartmentRecord[]>([]);
  const [progsList, setProgsList] = useState<ProgramRecord[]>([]);

  // New Module Form State
  const [modCode, setModCode] = useState('');
  const [modTitle, setModTitle] = useState('');
  const [modDeptName, setModDeptName] = useState('Department of Computer Science');
  const [modProgramName, setModProgramName] = useState('Licence in Computer Science');
  const [modDegreeStage, setModDegreeStage] = useState<'Bachelor' | 'Master'>('Bachelor');
  const [modYear, setModYear] = useState<'L1' | 'L2' | 'L3' | 'M1' | 'M2'>('L3');
  const [modSemester, setModSemester] = useState<'S1' | 'S2'>('S2');
  const [modCredits, setModCredits] = useState('4.0');
  const [modDescription, setModDescription] = useState('');
  const [modColor, setModColor] = useState('from-blue-600 to-indigo-700');
  const [modRequiresKey, setModRequiresKey] = useState(false);
  const [modEnrolmentKey, setModEnrolmentKey] = useState('');
  const [modKeyMaxUses, setModKeyMaxUses] = useState(100);
  const [modKeyExpiry, setModKeyExpiry] = useState('2026-06-30');

  // Manage Existing Module Enrolment Keys Modal State
  const [isKeyModalOpen, setIsKeyModalOpen] = useState(false);
  const [moduleKeys, setModuleKeys] = useState<Array<{
    id: string;
    code: string;
    courseCode: string;
    courseTitle: string;
    role: 'Student' | 'Teaching Assistant';
    maxUses: number;
    usedCount: number;
    expiresAt: string;
    status: 'Active' | 'Exhausted' | 'Revoked';
  }>>([]);
  const [keyLoading, setKeyLoading] = useState(false);
  const [newModuleKeyCode, setNewModuleKeyCode] = useState('');
  const [newModuleKeyMaxUses, setNewModuleKeyMaxUses] = useState(100);
  const [newModuleKeyExpiry, setNewModuleKeyExpiry] = useState('2026-06-30');
  const [copiedModuleKey, setCopiedModuleKey] = useState<string | null>(null);

  // Load Departments and Fields on mount
  useEffect(() => {
    const loadAcademicHierarchy = async () => {
      try {
        const d = await academicService.getDepartmentsList();
        const p = await academicService.getProgramsList();
        setDeptsList(d);
        setProgsList(p);
        if (d.length > 0) setModDeptName(d[0].name);
        if (p.length > 0) setModProgramName(p[0].name);
      } catch {
        // Fallback
      }
    };
    loadAcademicHierarchy();
  }, []);

  // Preview Modal State
  const [previewActivity, setPreviewActivity] = useState<Activity | null>(null);

  // File Upload State
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [videoUrl, setVideoUrl] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Secure Delete Module Modal State
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  // Reliable Course Resolution (Prevents orphaned activities on course switch)
  const effectiveCourse =
    courses.find((c) => c.id === activeCourseId) ||
    courses[0] ||
    activeCourse;

  const currentCourseId =
    effectiveCourse && effectiveCourse.id !== 'empty'
      ? effectiveCourse.id
      : activeCourseId;

  const currentCourseCode =
    effectiveCourse && effectiveCourse.code !== 'N/A'
      ? effectiveCourse.code
      : 'COURSE';

  const sections = React.useMemo(() => {
    if (!currentCourseId) return [];
    return getCourseSections(currentCourseId);
  }, [currentCourseId, curricula, refreshKey, getCourseSections]);

  const handleOpenAdd = (sectionId: string) => {
    setActiveSectionId(sectionId);
    setNewActivityTitle('');
    setNewActivityType('document');
    setSelectedFile(null);
    setVideoUrl('');
    setUploadMessage(null);
    setAssignmentDueDate('2026-05-30');
    setAssignmentDueDate(getTodayDateString());
    setAssignmentDueTime('23:59');
    setAssignmentSubmissionMode('mono');
    setAssignmentMaxTeamMembers(3);
    setAssignmentAllowedFormats('.pdf');
    setAssignmentMaxPoints(20);
    setAssignmentInstructions('');
    setAnnouncementBody('');
    setIsAddActivityOpen(true);
  };

  const handleOpenEdit = (sectionId: string, act: Activity) => {
    setEditingSectionId(sectionId);
    setEditingActivity(act);
    setEditTitle(act.title);
    setEditType(act.type);
    setEditStatus(act.status);
    setEditUrl(act.url || '');
    setEditFile(null);
    setEditMessage(null);
    setEditDueDate(act.dueDate || '2026-05-30');
    setEditDueDate(act.dueDate || getTodayDateString());
    setEditDueTime(act.dueTime || '23:59');
    setEditSubmissionMode(act.submissionMode === 'custom' || act.submissionMode === 'duo' ? 'custom' : 'mono');
    setEditMaxTeamMembers(act.maxTeamMembers || 3);
    setEditAllowedFormats(act.allowedFormats || '.pdf');
    setEditMaxPoints(act.maxPoints || 20);
    setEditInstructions(act.instructions || '');
    setIsEditActivityOpen(true);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      if (!newActivityTitle) {
        setNewActivityTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEditFile(file);
      if (!editTitle) {
        setEditTitle(file.name.replace(/\.[^/.]+$/, ''));
      }
    }
  };

  const handleSaveActivity = async () => {
    if (!newActivityTitle.trim() || !activeSectionId || !currentCourseId) return;

    setIsUploading(true);
    let finalUrl: string | undefined = undefined;
    let fileName: string | undefined = undefined;
    let fileSize: string | undefined = undefined;

    try {
      if (selectedFile) {
        fileName = selectedFile.name;
        fileSize = `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`;

        if (newActivityType === 'video') {
          const res = await storageService.uploadCourseVideo(selectedFile, currentCourseCode);
          finalUrl = res.url;
        } else {
          const res = await storageService.uploadCourseDocument(selectedFile, currentCourseCode);
          finalUrl = res.url;
        }
      } else if (videoUrl.trim()) {
        finalUrl = videoUrl.trim();
      }

      const targetSectionId = activeSectionId || sections[0]?.id || '';
      await addActivity(currentCourseId, targetSectionId, {
        title: newActivityTitle.trim(),
        type: newActivityType,
        status: 'Published',
        viewsCount: 0,
        url: finalUrl,
        fileName,
        fileSize,
        dueDate: newActivityType === 'assignment' ? assignmentDueDate : undefined,
        dueTime: newActivityType === 'assignment' ? assignmentDueTime : undefined,
        submissionMode: newActivityType === 'assignment' ? assignmentSubmissionMode : undefined,
        maxTeamMembers:
          newActivityType === 'assignment' && assignmentSubmissionMode === 'custom'
            ? assignmentMaxTeamMembers
            : 1,
        allowedFormats: newActivityType === 'assignment' ? assignmentAllowedFormats : undefined,
        maxPoints: newActivityType === 'assignment' ? assignmentMaxPoints : undefined,
        instructions:
          newActivityType === 'assignment'
            ? assignmentInstructions
            : newActivityType === 'announcement'
              ? announcementBody.trim()
              : undefined,
        meta:
          newActivityType === 'document'
            ? `Course Document &bull; ${fileSize || 'Reference Material'}`
            : newActivityType === 'pdf'
              ? `Slide Deck &bull; ${fileSize || 'Presentation'}`
              : newActivityType === 'video'
                ? 'Video Lecture &bull; Stream HD'
                : newActivityType === 'assignment'
                  ? `${assignmentSubmissionMode === 'custom' ? `Custom (Solo / Max ${assignmentMaxTeamMembers} Team)` : 'Mono (Individual)'} &bull; Due: ${assignmentDueDate} ${assignmentDueTime} &bull; ${assignmentAllowedFormats.toUpperCase()} &bull; /${assignmentMaxPoints} pts`
                  : newActivityType === 'link'
                    ? 'External Link &bull; Web Resource'
                    : newActivityType === 'announcement'
                      ? 'Course Announcement &bull; Instructor Notice'
                      : 'Online Quiz',
      });

      setRefreshKey((k) => k + 1);
      setUploadMessage('Resource successfully saved to database & published!');
      setTimeout(() => {
        setIsAddActivityOpen(false);
        setIsUploading(false);
      }, 300);
    } catch {
      setIsUploading(false);
    }
  };

  const handleUpdateActivity = async () => {
    if (!editingActivity || !currentCourseId || !editTitle.trim()) return;

    setIsUpdatingActivity(true);
    let finalUrl = editUrl.trim() || editingActivity.url;
    let fileName = editingActivity.fileName;
    let fileSize = editingActivity.fileSize;

    try {
      if (editFile) {
        fileName = editFile.name;
        fileSize = `${(editFile.size / (1024 * 1024)).toFixed(1)} MB`;

        if (editType === 'video') {
          const res = await storageService.uploadCourseVideo(editFile, currentCourseCode);
          finalUrl = res.url || finalUrl;
        } else {
          const res = await storageService.uploadCourseDocument(editFile, currentCourseCode);
          finalUrl = res.url || finalUrl;
        }
      }

      await updateActivity(currentCourseId, editingSectionId || '', editingActivity.id, {
        title: editTitle.trim(),
        type: editType,
        status: editStatus,
        url: finalUrl,
        fileName,
        fileSize,
        dueDate: editType === 'assignment' ? editDueDate : undefined,
        dueTime: editType === 'assignment' ? editDueTime : undefined,
        submissionMode: editType === 'assignment' ? editSubmissionMode : undefined,
        maxTeamMembers:
          editType === 'assignment' && editSubmissionMode === 'custom'
            ? editMaxTeamMembers
            : 1,
        allowedFormats: editType === 'assignment' ? editAllowedFormats : undefined,
        maxPoints: editType === 'assignment' ? editMaxPoints : undefined,
        instructions:
          editType === 'assignment' || editType === 'announcement'
            ? editInstructions
            : undefined,
        meta:
          editType === 'document'
            ? `Course Document &bull; ${fileSize || 'Reference Material'}`
            : editType === 'pdf'
              ? `Slide Deck &bull; ${fileSize || 'Presentation'}`
              : editType === 'video'
                ? 'Video Lecture &bull; Stream HD'
                : editType === 'assignment'
                  ? `${editSubmissionMode === 'custom' ? `Custom (Solo / Max ${editMaxTeamMembers} Team)` : 'Mono (Individual)'} &bull; Due: ${editDueDate} ${editDueTime} &bull; ${editAllowedFormats.toUpperCase()} &bull; /${editMaxPoints} pts`
                  : editType === 'link'
                    ? 'External Link &bull; Web Resource'
                    : editType === 'announcement'
                      ? 'Course Announcement &bull; Instructor Notice'
                      : 'Online Quiz',
      });

      setRefreshKey((k) => k + 1);
      setEditMessage('Resource updated successfully!');
      setTimeout(() => {
        setIsEditActivityOpen(false);
        setIsUpdatingActivity(false);
      }, 300);
    } catch {
      setIsUpdatingActivity(false);
    }
  };

  const handleDeleteActivity = async (sectionId: string, activityId: string) => {
    if (!currentCourseId) return;
    await deleteActivity(currentCourseId, sectionId, activityId);
  };

  // Topic / Section Management Handlers
  const handleOpenAddSection = () => {
    setNewSectionTitle(`Topic ${sections.length + 1}: `);
    setNewSectionDesc('');
    setIsAddSectionOpen(true);
  };

  const handleSaveAddSection = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!newSectionTitle.trim()) return;
    await addSection(currentCourseId, newSectionTitle.trim(), newSectionDesc.trim());
    setIsAddSectionOpen(false);
    setNewSectionTitle('');
    setNewSectionDesc('');
    setRefreshKey((k) => k + 1);
  };

  const handleOpenEditSection = (sec: Section) => {
    setEditingSecId(sec.id);
    setEditSecTitle(sec.title);
    setEditSecDesc(sec.description || '');
    setIsEditSectionOpen(true);
  };

  const handleSaveEditSection = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!editSecTitle.trim()) return;
    await updateSection(currentCourseId, editingSecId, editSecTitle.trim(), editSecDesc.trim());
    setIsEditSectionOpen(false);
    setRefreshKey((k) => k + 1);
  };

  const handleOpenDeleteSection = (sec: Section) => {
    setDeletingSec(sec);
    setIsDeleteSectionOpen(true);
  };

  const handleConfirmDeleteSection = async () => {
    if (deletingSec) {
      await deleteSection(currentCourseId, deletingSec.id);
      setIsDeleteSectionOpen(false);
      setDeletingSec(null);
      setRefreshKey((k) => k + 1);
    }
  };

  const handleConfirmDeleteModule = async () => {
    if (!activeCourse || !activeCourse.id || activeCourse.id === 'empty') return;
    const courseId = activeCourse.id;
    deleteTeacherCourse(courseId);
    deleteCourse(courseId);
    await academicService.deleteModule(courseId);
  };

  const handleCreateNewModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modCode.trim() || !modTitle.trim()) {
      setCreateFeedback('Module Code and Title are required.');
      return;
    }

    setCreateLoading(true);
    setCreateFeedback(null);

    const cleanCode = modCode.trim().toUpperCase();
    const cleanId = cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '');
    const teacherName = profile.fullName || 'Dr. Djebril Chennoufi';
    const teacherStaffId = profile.studentIdNumber || 'FAC-ENG-CS-104';

    // 1. Create in Academic Service (Persistence in Modules/Courses tables & localStorage)
    const matchingDept = deptsList.find((d) => d.name === modDeptName) || deptsList[0];
    const modRes = await academicService.createModule({
      code: cleanCode,
      name: modTitle.trim(),
      departmentId: matchingDept ? matchingDept.id : 'dept-cs',
      departmentName: modDeptName,
      level: modYear,
      semester: modSemester,
      credits: parseFloat(modCredits) || 4.0,
      coefficient: 2.0,
      passingGrade: 10.0,
      eliminationMark: 5.0,
      isCompensable: true,
      hasEliminationMark: true,
      prerequisiteCodes: [],
      leadInstructor: teacherName,
      instructorStaffId: teacherStaffId,
      leadTeacherId: profile.id,
      description: modDescription.trim() || `${cleanCode} curriculum module under ${modProgramName}.`,
    });

    if (!modRes.success) {
      setCreateFeedback(modRes.error || 'Failed to create module.');
      setCreateLoading(false);
      return;
    }

    // Also register the assignment in academic governance
    await academicService.createTeacherAssignment({
      teacherId: profile.id || '0f595f41-ae26-4927-9c52-47f30787d966',
      teacherName: teacherName,
      staffId: teacherStaffId,
      moduleId: `mod-${cleanId}`,
      moduleCode: cleanCode,
      moduleTitle: modTitle.trim(),
      roleInModule: 'coordinator',
      academicYear: '2025/2026',
      weeklyHours: 4.5,
    });

    // 2. Create in CurriculumContext (makes it available for student view and enrollment)
    const createdCurriculumCourse = createCourse({
      code: cleanCode,
      title: modTitle.trim(),
      department: modDeptName,
      year: modYear,
      semester: modSemester,
      term: modSemester === 'S1' ? 'Fall 2025' : 'Spring 2026',
      instructor: teacherName,
      credits: parseFloat(modCredits) || 4.0,
      description: modDescription.trim() || `${cleanCode} curriculum module under ${modProgramName}.`,
      requiresKey: modRequiresKey,
      color: modColor,
      lessonsCount: 12,
    });

    if (modRequiresKey && modEnrolmentKey.trim()) {
      await academicService.createAccessCodeInDB({
        code: modEnrolmentKey.trim().toUpperCase(),
        courseCode: cleanCode,
        courseTitle: modTitle.trim(),
        role: 'Student',
        maxUses: Number(modKeyMaxUses) || 100,
        expiresAt: modKeyExpiry || '2026-06-30',
      });
    }
    setModRequiresKey(false);
    setModEnrolmentKey('');

    // 3. Create in TeacherContext (shows in teacher's course switcher)
    const teacherCourseData: TeacherCourse = {
      id: createdCurriculumCourse.id,
      code: cleanCode,
      title: modTitle.trim(),
      year: modYear,
      semester: modSemester,
      term: modSemester === 'S1' ? 'Fall 2025' : 'Spring 2026',
      department: modDeptName,
      enrolledStudents: 0,
      pendingGradingCount: 0,
      classAverage: 0,
      topicsCount: 1,
      color: modColor,
    };
    createTeacherCourse(teacherCourseData);

    setCreateLoading(false);
    setIsCreateCourseOpen(false);

    // Reset form
    setModCode('');
    setModTitle('');
    setModDescription('');
  };

  if (isBuilderMode) {
    return (
      <ModuleBuilderView
        onCancel={() => setIsBuilderMode(false)}
        onSuccess={(createdId) => {
          setIsBuilderMode(false);
          setActiveCourseId(createdId);
        }}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* Clean Stage/Semester Filtered Course Selector */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
              Modules ({courses.length}):
            </span>
            <div className="flex items-center gap-1 flex-wrap">
              {(['ALL', ...(['L1', 'L2', 'L3', 'M1', 'M2'] as const).filter((yr) => courses.some((c) => c.year === yr))] as const).map((yr) => (
                <button
                  key={yr}
                  type="button"
                  onClick={() => setCourseStageFilter(yr)}
                  className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all ${
                    courseStageFilter === yr
                      ? 'bg-amber-600 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {yr === 'ALL' ? 'All Years' : yr}
                </button>
              ))}
            </div>

            <span className="text-slate-300 dark:text-slate-700">|</span>

            <div className="flex items-center gap-1">
              {(['ALL', 'S1', 'S2'] as const).map((sem) => (
                <button
                  key={sem}
                  type="button"
                  onClick={() => setCourseSemFilter(sem)}
                  className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all ${
                    courseSemFilter === sem
                      ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {sem === 'ALL' ? 'All Semesters' : sem}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Input
              value={courseSearch}
              onChange={(e) => setCourseSearch(e.target.value)}
              placeholder="Filter module code or title..."
              className="text-xs h-8 w-full sm:w-52 bg-slate-50 dark:bg-slate-950"
            />
            <Button
              size="sm"
              onClick={() => setIsBuilderMode(true)}
              className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5 shadow-sm h-8 shrink-0"
            >
              <PlusCircle className="h-3.5 w-3.5" />
              <span>Create New Module</span>
            </Button>
          </div>
        </div>

        {(() => {
          const q = courseSearch.trim().toLowerCase();
          const filteredCourses = courses.filter((c) => {
            const matchStage = courseStageFilter === 'ALL' || c.year === courseStageFilter;
            const matchSem = courseSemFilter === 'ALL' || c.semester === courseSemFilter;
            const matchSearch =
              !q ||
              c.code.toLowerCase().includes(q) ||
              c.title.toLowerCase().includes(q);
            return matchStage && matchSem && matchSearch;
          });

          if (courses.length === 0) {
            return <p className="text-xs text-slate-400 italic py-1">No courses created yet.</p>;
          }

          if (filteredCourses.length === 0) {
            return <p className="text-xs text-slate-400 italic py-1">No modules match the selected year/semester filter.</p>;
          }

          return (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
              {filteredCourses.map((course) => {
                const isSelected = course.id === activeCourseId;
                return (
                  <button
                    key={course.id}
                    type="button"
                    onClick={() => setActiveCourseId(course.id)}
                    className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition-all border ${
                      isSelected
                        ? 'bg-amber-600 border-amber-600 text-white font-bold shadow-sm'
                        : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-amber-300 hover:bg-amber-50/40 dark:hover:bg-slate-800'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <span className="font-mono font-bold shrink-0">{course.code}</span>
                      <span className="truncate">{course.title}</span>
                    </div>
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded shrink-0 ${
                        isSelected
                          ? 'bg-amber-700 text-white'
                          : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      {course.year}&bull;{course.semester}
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })()}
      </div>

      {/* Main Content Area: Empty State or Course View */}
      {(!activeCourse || activeCourse.id === 'empty' || courses.length === 0) ? (
        <div className="p-12 text-center border-2 border-dashed border-amber-200 dark:border-amber-900/50 bg-amber-50/20 dark:bg-amber-950/10 rounded-xl space-y-4">
          <div className="h-12 w-12 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 flex items-center justify-center mx-auto">
            <GraduationCap className="h-6 w-6" />
          </div>
          <div className="max-w-md mx-auto space-y-1">
            <h3 className="text-base font-bold text-slate-800 dark:text-slate-100">
              Welcome, {profile.fullName || 'Dr. Djebril Chennoufi'}!
            </h3>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              You currently have no active modules in your teacher workspace. Open the dedicated module builder to configure department, program, degree stage, LMD credits, and design your course banner.
            </p>
          </div>
          <Button
            onClick={() => setIsBuilderMode(true)}
            className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5 shadow-sm"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Open Curricular Module Builder</span>
          </Button>
        </div>
      ) : (
        <>
          {/* Butter UI Course Banner with Dynamic Coloring & Texture Overlay */}
          <div className={`rounded-xl p-5 md:p-6 text-white bg-gradient-to-r ${activeCourse.color || 'from-blue-600 via-indigo-600 to-cyan-500'} relative overflow-hidden shadow-md`}>
            <div className="absolute inset-0 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:16px_16px] pointer-events-none opacity-40" />
            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge className="bg-white/20 backdrop-blur-md text-white border-transparent text-[11px] font-mono">
                    Level: {activeCourse.year} &bull; {activeCourse.semester}
                  </Badge>
                  {activeCourse.department && (
                    <Badge className="bg-black/25 backdrop-blur-md text-white border-transparent text-[11px] font-mono">
                      {activeCourse.department}
                    </Badge>
                  )}
                  <span className="text-xs font-mono text-white/90 bg-white/10 px-2 py-0.5 rounded backdrop-blur-xs">
                    {activeCourse.term}
                  </span>
                </div>
                <div>
                  <h1 className="text-2xl md:text-3xl font-extrabold tracking-tight drop-shadow-sm">
                    {activeCourse.code}: {activeCourse.title}
                  </h1>
                  <p className="text-xs md:text-sm text-white/90 mt-1 max-w-2xl font-normal">
                    Moodle-style modular syllabus. Stream lectures, review slides, manage assessments, and grade deliverables.
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-2 shrink-0">
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs gap-1.5 bg-black/25 hover:bg-black/40 text-white border-white/20 backdrop-blur-sm"
                  onClick={async () => {
                    setIsKeyModalOpen(true);
                    setKeyLoading(true);
                    const norm = activeCourse.code.toLowerCase().replace(/[^a-z0-9]/g, '');
                    setNewModuleKeyCode(`${activeCourse.code.replace(/[^a-zA-Z0-9]/g, '')}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                    try {
                      const all = await academicService.getAccessCodesFromDB();
                      setModuleKeys(all.filter((k) => k.courseCode.toLowerCase().replace(/[^a-z0-9]/g, '') === norm));
                    } finally {
                      setKeyLoading(false);
                    }
                  }}
                  title="Manage enrolment keys for this module"
                >
                  <Key className="h-3.5 w-3.5 text-emerald-300" />
                  <span className="hidden sm:inline">Enrolment Key</span>
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs gap-1.5 bg-black/25 hover:bg-black/40 text-white border-white/20 backdrop-blur-sm"
                  onClick={() => setIsDeleteDialogOpen(true)}
                  title="Delete this module and remove from curriculum"
                >
                  <Trash2 className="h-3.5 w-3.5 text-red-300" />
                  <span className="hidden sm:inline">Delete Module</span>
                </Button>
              </div>
            </div>
          </div>

          {/* Live Preview Viewer on Teacher Page */}
          {previewActivity && (
            <CourseMediaViewer
              activity={previewActivity}
              onClose={() => setPreviewActivity(null)}
              isTeacherPreview={true}
            />
          )}

          {/* Syllabus Header Strip */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 shadow-sm">
            <div className="flex items-center gap-3">
              <div className="h-9 w-9 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center font-bold">
                <BookOpen className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <span>Course Syllabus & Curricular Units</span>
                  <Badge variant="outline" className="text-[10px] font-mono border-amber-300 text-amber-700 dark:text-amber-300 bg-amber-50/50">
                    {sections.length} Topic{sections.length !== 1 ? 's' : ''}
                  </Badge>
                </h3>
                <p className="text-[11px] text-slate-500">
                  {sections.reduce((acc, s) => acc + s.activities.length, 0)} educational resources &bull; Click to preview or upload documents
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="default"
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5 font-semibold h-8 shadow-sm"
                onClick={handleOpenAddSection}
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>Add New Topic</span>
              </Button>
            </div>
          </div>

          {/* Sections and Activities */}
          <div className="space-y-6">
            {sections.map((section, idx) => (
              <Card key={section.id} className="overflow-hidden border-slate-200 dark:border-slate-800 shadow-sm transition-shadow hover:shadow-md">
                <CardHeader className="bg-slate-50 dark:bg-slate-800/50 p-4 border-b border-slate-200 dark:border-slate-800">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="shrink-0 px-2.5 py-1 rounded-md text-[11px] font-bold font-mono bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 mt-0.5">
                        Topic {idx + 1}
                      </span>
                      <div>
                        <CardTitle className="text-sm sm:text-base font-bold text-slate-900 dark:text-white">
                          {section.title}
                        </CardTitle>
                        {section.description && (
                          <CardDescription className="text-xs text-slate-500 mt-0.5">
                            {section.description}
                          </CardDescription>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0 self-end sm:self-center">
                      <Button
                        size="sm"
                        variant="outline"
                        className="text-xs h-7 gap-1 text-amber-700 border-amber-300 hover:bg-amber-50 dark:hover:bg-amber-950/30 font-medium"
                        onClick={() => handleOpenAdd(section.id)}
                        title="Upload educational resources or assignments to this topic"
                      >
                        <PlusCircle className="h-3.5 w-3.5" />
                        <span>Add Resource</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 gap-1 text-slate-600 dark:text-slate-300 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/40 px-2"
                        onClick={() => handleOpenEditSection(section)}
                        title="Edit Topic Title and Objectives"
                      >
                        <Edit3 className="h-3.5 w-3.5 text-blue-600" />
                        <span className="hidden md:inline">Edit Topic</span>
                      </Button>

                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-xs h-7 gap-1 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 px-2"
                        onClick={() => handleOpenDeleteSection(section)}
                        title="Delete this topic and attached resources"
                      >
                        <Trash2 className="h-3.5 w-3.5 text-red-500" />
                        <span className="hidden md:inline text-red-600">Delete</span>
                      </Button>
                    </div>
                  </div>
                </CardHeader>

                <CardContent className="p-0">
                  <div className="divide-y divide-slate-100 dark:divide-slate-800">
                    {(section.activities || []).map((act) => {
                      const isPptx =
                        act.fileName?.toLowerCase().endsWith('.pptx') ||
                        act.fileName?.toLowerCase().endsWith('.ppt');

                      return (
                        <div
                          key={act.id}
                          onClick={() => setPreviewActivity(act)}
                          className="p-3.5 flex items-center justify-between hover:bg-slate-50/80 dark:hover:bg-slate-800/30 transition-colors cursor-pointer group"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="h-8 w-8 rounded flex items-center justify-center shrink-0">
                              {(act.type === 'pdf' || act.type === 'document') && (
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
                                  <CheckSquare className="h-4 w-4" />
                                </div>
                              )}
                              {act.type === 'link' && (
                                <div className="h-8 w-8 rounded bg-cyan-100 text-cyan-700 dark:bg-cyan-950 dark:text-cyan-400 flex items-center justify-center">
                                  <ExternalLink className="h-4 w-4" />
                                </div>
                              )}
                              {act.type === 'exam' && (
                                <div className="h-8 w-8 rounded bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center">
                                  <Layers className="h-4 w-4" />
                                </div>
                              )}
                              {act.type === 'announcement' && (
                                <div className="h-8 w-8 rounded bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center">
                                  <Megaphone className="h-4 w-4" />
                                </div>
                              )}
                            </div>

                            <div>
                              <div className="flex items-center gap-2">
                                <h4 className="text-xs font-semibold text-slate-900 dark:text-white group-hover:text-amber-600 transition-colors">
                                  {act.title}
                                </h4>
                                {act.fileSize && act.type !== 'quiz' && act.type !== 'exam' && act.type !== 'link' && act.fileSize !== '1.8 MB' && (
                                  <span className="text-[10px] text-slate-400 font-mono">
                                    ({act.fileSize})
                                  </span>
                                )}
                              </div>
                              <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5 flex-wrap">
                                <Badge
                                  variant={act.status === 'Published' ? 'outline' : 'secondary'}
                                  className={`text-[9px] py-0 px-1.5 ${act.status === 'Published'
                                    ? 'text-emerald-700 border-emerald-300 dark:text-emerald-400'
                                    : 'text-slate-500'
                                    }`}
                                >
                                  {act.status}
                                </Badge>
                                {act.type === 'assignment' && (
                                  <>
                                    <Badge
                                      variant="outline"
                                      className={`text-[9px] py-0 px-1.5 flex items-center gap-1 ${act.submissionMode === 'custom' || act.submissionMode === 'duo'
                                        ? 'border-purple-300 text-purple-700 dark:text-purple-400 bg-purple-50/50'
                                        : 'border-blue-300 text-blue-700 dark:text-blue-400 bg-blue-50/50'
                                        }`}
                                    >
                                      {act.submissionMode === 'custom' || act.submissionMode === 'duo' ? (
                                        <>
                                          <Users className="h-3 w-3" />
                                          <span>Custom (Max {act.maxTeamMembers || 3})</span>
                                        </>
                                      ) : (
                                        <>
                                          <User className="h-3 w-3" />
                                          <span>Mono (Individual)</span>
                                        </>
                                      )}
                                    </Badge>
                                    {act.dueDate && (
                                      <span className="text-[10px] text-amber-700 dark:text-amber-400 font-mono flex items-center gap-1">
                                        <Calendar className="h-3 w-3" />
                                        <span>Due: {act.dueDate} {act.dueTime || ''}</span>
                                      </span>
                                    )}
                                    {act.allowedFormats && (
                                      <span className="text-[10px] font-mono uppercase bg-slate-100 dark:bg-slate-800 px-1 rounded text-slate-600 dark:text-slate-300">
                                        {act.allowedFormats}
                                      </span>
                                    )}
                                  </>
                                )}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center space-x-1.5">
                            <Button
                              size="sm"
                              variant="ghost"
                              className="text-xs h-7 gap-1 text-slate-500 hover:text-amber-600"
                              onClick={(e) => {
                                e.stopPropagation();
                                setPreviewActivity(act);
                              }}
                            >
                              <Eye className="h-3.5 w-3.5" />
                              <span className="hidden sm:inline">Preview</span>
                            </Button>

                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-blue-600 hover:text-blue-800 hover:bg-blue-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleOpenEdit(section.id, act);
                              }}
                              title="Edit Activity / Replace Document"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              size="icon"
                              variant="ghost"
                              className="h-7 w-7 text-red-500 hover:text-red-700 hover:bg-red-50"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteActivity(section.id, act.id);
                              }}
                              title="Delete Activity"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}

                    {(!section.activities || section.activities.length === 0) && (
                      <div className="p-8 text-center text-xs text-slate-400 space-y-2">
                        <p>No learning resources added to this topic yet.</p>
                        <Button
                          size="sm"
                          variant="outline"
                          className="text-xs h-7 gap-1 text-amber-700 border-amber-300 hover:bg-amber-50"
                          onClick={() => handleOpenAdd(section.id)}
                        >
                          <PlusCircle className="h-3.5 w-3.5" />
                          <span>Add First Resource</span>
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}

            {sections.length === 0 && (
              <div className="rounded-xl border border-dashed border-slate-200 dark:border-slate-800 p-8 text-center bg-white dark:bg-slate-900">
                <BookOpen className="h-8 w-8 text-slate-400 mx-auto mb-2" />
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">No Topics in this Course Syllabus</h4>
                <p className="text-xs text-slate-500 max-w-sm mx-auto mt-0.5">
                  This course has no topics yet. Click below to add your first syllabus topic.
                </p>
              </div>
            )}

            <div className="pt-2 flex justify-center">
              <Button
                variant="outline"
                size="sm"
                className="text-xs border-2 border-dashed border-slate-300 dark:border-slate-700 hover:border-amber-500 hover:bg-amber-50/30 text-slate-700 dark:text-slate-300 gap-2 h-11 px-6 font-semibold w-full sm:w-auto transition-colors"
                onClick={handleOpenAddSection}
              >
                <PlusCircle className="h-4 w-4 text-amber-600" />
                <span>Add New Topic / Section to Syllabus</span>
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Add New Topic Modal Dialog */}
      <Dialog open={isAddSectionOpen} onOpenChange={setIsAddSectionOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSaveAddSection}>
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <PlusCircle className="h-5 w-5 text-amber-600" />
                <span>Add New Topic / Chapter</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Create a new pedagogical unit or chapter for {currentCourseCode}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Topic Title *
                </label>
                <Input
                  placeholder="e.g., Topic 4: ACID Transactions & Concurrency Control"
                  value={newSectionTitle}
                  onChange={(e) => setNewSectionTitle(e.target.value)}
                  className="text-xs"
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Learning Objectives / Syllabus Description
                </label>
                <Input
                  placeholder="e.g., Transaction isolation levels, 2PL locking, serializability, and deadlock resolution."
                  value={newSectionDesc}
                  onChange={(e) => setNewSectionDesc(e.target.value)}
                  className="text-xs"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsAddSectionOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!newSectionTitle.trim()}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>Create Topic</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Topic Modal Dialog */}
      <Dialog open={isEditSectionOpen} onOpenChange={setIsEditSectionOpen}>
        <DialogContent className="sm:max-w-md">
          <form onSubmit={handleSaveEditSection}>
            <DialogHeader>
              <DialogTitle className="text-base font-bold flex items-center gap-2">
                <Edit3 className="h-5 w-5 text-blue-600" />
                <span>Edit Topic Details</span>
              </DialogTitle>
              <DialogDescription className="text-xs text-slate-500">
                Update the title and learning objectives for this syllabus topic.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-3 text-xs">
              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Topic Title *
                </label>
                <Input
                  value={editSecTitle}
                  onChange={(e) => setEditSecTitle(e.target.value)}
                  className="text-xs"
                  required
                  autoFocus
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-semibold text-slate-700 dark:text-slate-300">
                  Learning Objectives / Syllabus Description
                </label>
                <Input
                  value={editSecDesc}
                  onChange={(e) => setEditSecDesc(e.target.value)}
                  className="text-xs"
                  placeholder="Summary of objectives and covered concepts..."
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEditSectionOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={!editSecTitle.trim()}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5"
              >
                <Check className="h-3.5 w-3.5" />
                <span>Save Changes</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Topic Confirmation Dialog */}
      <Dialog open={isDeleteSectionOpen} onOpenChange={setIsDeleteSectionOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-red-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5 text-red-600" />
              <span>Delete Topic from Syllabus</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Confirm removal of this curricular chapter.
            </DialogDescription>
          </DialogHeader>

          <div className="py-3 space-y-3 text-xs text-slate-600 dark:text-slate-300">
            <div className="p-3 rounded-lg bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-900/60 text-red-900 dark:text-red-200 space-y-1">
              <p className="font-semibold text-xs flex items-center gap-1.5">
                <AlertTriangle className="h-4 w-4 text-red-600 shrink-0" />
                <span>Caution: Irreversible Action</span>
              </p>
              <p className="text-[11px] text-red-700 dark:text-red-300">
                Are you sure you want to remove <strong className="font-bold underline">{deletingSec?.title}</strong>? All resources, lecture PDFs, videos, and assignments attached to this topic will be permanently removed from the syllabus.
              </p>
            </div>
            {deletingSec && (
              <p className="text-[11px] text-slate-500">
                Attached educational resources: <strong className="text-slate-700 dark:text-slate-300">{deletingSec.activities.length} item(s)</strong>
              </p>
            )}
          </div>

          <DialogFooter className="gap-2 sm:gap-0 pt-2 border-t">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setIsDeleteSectionOpen(false)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              variant="destructive"
              onClick={handleConfirmDeleteSection}
              className="bg-red-600 hover:bg-red-700 text-white text-xs gap-1.5"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete Topic</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add Resource Dialog with Supabase Storage File Upload */}
      <Dialog open={isAddActivityOpen} onOpenChange={setIsAddActivityOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Add an Activity or Resource</DialogTitle>
            <DialogDescription className="text-xs">
              Attach educational documents, lecture slides, assignments, or video to this section.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Resource Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'document', label: 'Document / Handout', icon: FileText },
                  { type: 'pdf', label: 'Slide Deck (PPTX/PDF)', icon: Presentation },
                  { type: 'video', label: 'Video Lecture', icon: Video },
                  { type: 'assignment', label: 'Student Assignment', icon: CheckSquare },
                  { type: 'quiz', label: 'Timed Quiz', icon: HelpCircle },
                  { type: 'link', label: 'Web Link / URL', icon: ExternalLink },
                  { type: 'announcement', label: 'Announcement', icon: Megaphone },
                ].map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => {
                      setNewActivityType(item.type as any);
                      setSelectedFile(null);
                    }}
                    className={`flex items-center space-x-2 p-2.5 rounded border text-left transition-colors ${newActivityType === item.type
                      ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 font-semibold'
                      : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                  >
                    <item.icon className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Resource Title *
              </label>
              <Input
                placeholder="Resource title"
                value={newActivityTitle}
                onChange={(e) => setNewActivityTitle(e.target.value)}
                className="text-xs"
              />
            </div>

            {/* File Upload Zone for Document / Slide Deck */}
            {(newActivityType === 'document' || newActivityType === 'pdf') && (
              <div className="space-y-2">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Select Document File (PDF, DOCX, PPTX, TXT, ZIP)
                </label>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept=".pdf,.docx,.doc,.txt,.md,.zip,.pptx,.ppt,.xlsx"
                  className="hidden"
                  onChange={handleFileChange}
                />
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-4 text-center cursor-pointer hover:border-amber-500 hover:bg-amber-50/30 transition-colors"
                >
                  <FileUp className="h-6 w-6 text-amber-600 mx-auto mb-1.5" />
                  <p className="font-medium text-slate-800 dark:text-slate-200 text-xs">
                    {selectedFile ? selectedFile.name : 'Click to select document or slide file'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    {selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : 'Word (.docx), PDF, PPTX or Zip file'}
                  </p>
                </div>
              </div>
            )}

            {/* Video File / URL Input for Video */}
            {newActivityType === 'video' && (
              <div className="space-y-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Upload MP4 Video File
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept="video/mp4,video/webm"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-3 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition-colors"
                  >
                    <Upload className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                    <p className="font-medium text-slate-800 dark:text-slate-200 text-xs">
                      {selectedFile ? selectedFile.name : 'Click to choose MP4 video file'}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-0.5">
                      {selectedFile ? `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB` : 'Up to 50MB on Supabase Storage'}
                    </p>
                  </div>
                </div>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                  <span className="flex-shrink mx-2 text-[10px] text-slate-400 uppercase">OR Stream URL</span>
                  <div className="flex-grow border-t border-slate-200 dark:border-slate-800" />
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Direct Video / YouTube / CDN URL
                  </label>
                  <div className="relative">
                    <LinkIcon className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                    <Input
                      placeholder="Video URL (MP4 or YouTube)"
                      value={videoUrl}
                      onChange={(e) => setVideoUrl(e.target.value)}
                      className="text-xs pl-8"
                    />
                  </div>
                </div>
              </div>
            )}

            {newActivityType === 'link' && (
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  External Web Resource URL
                </label>
                <div className="relative">
                  <ExternalLink className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                  <Input
                    placeholder="External resource URL"
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="text-xs pl-8"
                  />
                </div>
              </div>
            )}

            {newActivityType === 'announcement' && (
              <div className="space-y-2 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 rounded-lg p-3">
                <label className="font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <Megaphone className="h-4 w-4 text-amber-600" />
                  <span>Announcement Message</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Write an important notice or update for all enrolled students..."
                  value={announcementBody}
                  onChange={(e) => setAnnouncementBody(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
                <p className="text-[11px] text-amber-700 dark:text-amber-400">
                  All students enrolled in this module will be notified immediately.
                </p>
              </div>
            )}

            {newActivityType === 'assignment' && (
              <div className="space-y-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-300 text-xs flex items-center gap-1.5">
                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                    Student Assignment Configuration
                  </span>
                  <Badge variant="outline" className="text-[10px] border-emerald-300 text-emerald-700">
                    Official Rubric
                  </Badge>
                </div>

                {/* Submission Mode: Mono vs Custom */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                    Submission Mode *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setAssignmentSubmissionMode('mono')}
                      className={`p-2 rounded border text-left flex items-center gap-2 text-xs transition-colors ${assignmentSubmissionMode === 'mono'
                        ? 'border-emerald-600 bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white/60'
                        }`}
                    >
                      <div className="h-7 w-7 rounded bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-300">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs">Mono (Individual)</div>
                        <div className="text-[10px] text-slate-500">Solo student submission</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setAssignmentSubmissionMode('custom')}
                      className={`p-2 rounded border text-left flex items-center gap-2 text-xs transition-colors ${assignmentSubmissionMode === 'custom'
                        ? 'border-emerald-600 bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white/60'
                        }`}
                    >
                      <div className="h-7 w-7 rounded bg-purple-100 dark:bg-purple-950 flex items-center justify-center shrink-0 text-purple-700 dark:text-purple-300">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs">Custom (Solo or Team)</div>
                        <div className="text-[10px] text-slate-500">Solo or team up with classmate</div>
                      </div>
                    </button>
                  </div>

                  {assignmentSubmissionMode === 'custom' && (
                    <div className="mt-2 p-2.5 rounded-lg bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 flex items-center justify-between gap-3 animate-in fade-in">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" />
                        <div>
                          <span className="text-xs font-semibold text-purple-950 dark:text-purple-200 block">
                            Max Team Members *
                          </span>
                          <span className="text-[10px] text-purple-700/80 dark:text-purple-400 block">
                            Specify the maximum student team size permitted
                          </span>
                        </div>
                      </div>
                      <select
                        value={assignmentMaxTeamMembers}
                        onChange={(e) => setAssignmentMaxTeamMembers(Number(e.target.value))}
                        className="text-xs font-bold h-8 rounded-md border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-900 px-2.5 text-purple-950 dark:text-purple-100 shadow-xs"
                      >
                        <option value={2}>2 Members (Binôme)</option>
                        <option value={3}>3 Members (Trinôme)</option>
                        <option value={4}>4 Members (Quadrinôme)</option>
                        <option value={5}>5 Members</option>
                        <option value={6}>6 Members</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Deadline: Date and Time */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between mb-1 text-xs">
                      <span>Deadline Date *</span>
                      <button
                        type="button"
                        onClick={() => setAssignmentDueDate(getTodayDateString())}
                        className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-normal"
                      >
                        Today
                      </button>
                    </label>
                    <Input
                      type="date"
                      value={assignmentDueDate}
                      onChange={(e) => setAssignmentDueDate(e.target.value)}
                      className="text-xs h-8 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                      Deadline Time *
                    </label>
                    <Input
                      type="time"
                      value={assignmentDueTime}
                      onChange={(e) => setAssignmentDueTime(e.target.value)}
                      className="text-xs h-8 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                {/* Allowed Formats and Max Marks */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                      Allowed Document Types *
                    </label>
                    <select
                      value={assignmentAllowedFormats}
                      onChange={(e) => setAssignmentAllowedFormats(e.target.value)}
                      className="w-full text-xs h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-slate-900 dark:text-slate-100"
                    >
                      <option value=".pdf">PDF Document Only (.pdf)</option>
                      <option value=".zip,.rar,.tar.gz">Source Code Archive (.zip, .rar)</option>
                      <option value=".docx,.doc">Word Document (.docx, .doc)</option>
                      <option value=".pdf,.zip">PDF or Zip Archive (.pdf, .zip)</option>
                      <option value=".pdf,.docx,.zip,.txt">Any Document / Code (.pdf, .docx, .zip)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                      Max Score (Scale)
                    </label>
                    <Input
                      type="number"
                      step="0.5"
                      min="1"
                      max="100"
                      value={assignmentMaxPoints}
                      onChange={(e) => setAssignmentMaxPoints(Number(e.target.value) || 20)}
                      className="text-xs h-8 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                {/* Instructions */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                    Assignment Guidelines & Prompt (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={assignmentInstructions}
                    onChange={(e) => setAssignmentInstructions(e.target.value)}
                    placeholder="Instructions for students: deliverables, project structure, grading rubric..."
                    className="w-full text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

            {uploadMessage && (
              <div className="p-2 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{uploadMessage}</span>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsAddActivityOpen(false)} disabled={isUploading}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white gap-1.5"
              onClick={handleSaveActivity}
              disabled={isUploading || !newActivityTitle.trim()}
            >
              {isUploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Saving & Uploading...</span>
                </>
              ) : (
                <span>Add to Course</span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Resource Dialog */}
      <Dialog open={isEditActivityOpen} onOpenChange={setIsEditActivityOpen}>
        <DialogContent className="sm:max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Edit Resource / Activity</DialogTitle>
            <DialogDescription className="text-xs">
              Update the resource title, attachment file, external link, or publication status.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Resource Title *
              </label>
              <Input
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                placeholder="Resource title"
                className="text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Resource Type
                </label>
                <select
                  value={editType}
                  onChange={(e) => setEditType(e.target.value as any)}
                  className="w-full text-xs h-9 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-slate-900 dark:text-slate-100"
                >
                  <option value="document">Document (Word, PDF, TXT)</option>
                  <option value="pdf">Slide Deck (PPTX, PDF)</option>
                  <option value="video">Video Lecture</option>
                  <option value="assignment">Assignment</option>
                  <option value="quiz">Timed Quiz</option>
                  <option value="link">External Link</option>
                  <option value="announcement">Announcement</option>
                </select>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full text-xs h-9 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-slate-900 dark:text-slate-100"
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                  <option value="Hidden">Hidden</option>
                </select>
              </div>
            </div>

            {/* Replace Document */}
            {(editType === 'document' || editType === 'pdf') && (
              <div className="space-y-2">
                <label className="font-semibold text-slate-700 dark:text-slate-300 block">
                  Replace Attached Document (Optional)
                </label>
                <input
                  type="file"
                  ref={editFileInputRef}
                  accept=".pdf,.docx,.doc,.txt,.md,.zip,.pptx,.ppt,.xlsx"
                  className="hidden"
                  onChange={handleEditFileChange}
                />
                <div
                  onClick={() => editFileInputRef.current?.click()}
                  className="border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-lg p-3 text-center cursor-pointer hover:border-blue-500 hover:bg-blue-50/20"
                >
                  <FileUp className="h-5 w-5 text-blue-600 mx-auto mb-1" />
                  <p className="font-medium text-slate-800 dark:text-slate-200 text-xs truncate">
                    {editFile ? editFile.name : (editingActivity?.fileName || 'Click to upload replacement file')}
                  </p>
                  <p className="text-[10px] text-slate-400 mt-0.5">
                    {editFile ? `${(editFile.size / (1024 * 1024)).toFixed(1)} MB` : (editingActivity?.fileSize || 'PDF, DOCX, TXT, PPTX')}
                  </p>
                </div>
              </div>
            )}

            {(editType === 'video' || editType === 'link') && (
              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  {editType === 'video' ? 'Video Stream URL' : 'External Web URL'}
                </label>
                <Input
                  value={editUrl}
                  onChange={(e) => setEditUrl(e.target.value)}
                  placeholder="https://..."
                  className="text-xs"
                />
              </div>
            )}

            {editType === 'announcement' && (
              <div className="space-y-2 bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200 dark:border-amber-900/60 rounded-lg p-3">
                <label className="font-semibold text-amber-900 dark:text-amber-200 flex items-center gap-1.5">
                  <Megaphone className="h-4 w-4 text-amber-600" />
                  <span>Announcement Message</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Write an important notice or update for all enrolled students..."
                  value={editInstructions}
                  onChange={(e) => setEditInstructions(e.target.value)}
                  className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>
            )}

            {editType === 'assignment' && (
              <div className="space-y-3 bg-emerald-50/50 dark:bg-emerald-950/20 border border-emerald-200 dark:border-emerald-900/60 rounded-lg p-3">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-emerald-900 dark:text-emerald-300 text-xs flex items-center gap-1.5">
                    <CheckSquare className="h-4 w-4 text-emerald-600" />
                    Student Assignment Configuration
                  </span>
                  <Badge variant="outline" className="text-[10px] border-emerald-300 text-emerald-700">
                    Official Rubric
                  </Badge>
                </div>

                {/* Submission Mode: Mono vs Custom */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                    Submission Mode *
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setEditSubmissionMode('mono')}
                      className={`p-2 rounded border text-left flex items-center gap-2 text-xs transition-colors ${editSubmissionMode === 'mono'
                        ? 'border-emerald-600 bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white/60'
                        }`}
                    >
                      <div className="h-7 w-7 rounded bg-emerald-100 dark:bg-emerald-950 flex items-center justify-center shrink-0 text-emerald-700 dark:text-emerald-300">
                        <User className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs">Mono (Individual)</div>
                        <div className="text-[10px] text-slate-500">Solo student submission</div>
                      </div>
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditSubmissionMode('custom')}
                      className={`p-2 rounded border text-left flex items-center gap-2 text-xs transition-colors ${editSubmissionMode === 'custom'
                        ? 'border-emerald-600 bg-white dark:bg-slate-900 text-emerald-900 dark:text-emerald-200 font-semibold ring-1 ring-emerald-500 shadow-xs'
                        : 'border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-white/60'
                        }`}
                    >
                      <div className="h-7 w-7 rounded bg-purple-100 dark:bg-purple-950 flex items-center justify-center shrink-0 text-purple-700 dark:text-purple-300">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <div className="font-semibold text-xs">Custom (Solo or Team)</div>
                        <div className="text-[10px] text-slate-500">Solo or team up with classmate</div>
                      </div>
                    </button>
                  </div>

                  {editSubmissionMode === 'custom' && (
                    <div className="mt-2 p-2.5 rounded-lg bg-purple-50/80 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 flex items-center justify-between gap-3 animate-in fade-in">
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4 text-purple-600 dark:text-purple-400 shrink-0" />
                        <div>
                          <span className="text-xs font-semibold text-purple-950 dark:text-purple-200 block">
                            Max Team Members *
                          </span>
                          <span className="text-[10px] text-purple-700/80 dark:text-purple-400 block">
                            Specify the maximum student team size permitted
                          </span>
                        </div>
                      </div>
                      <select
                        value={editMaxTeamMembers}
                        onChange={(e) => setEditMaxTeamMembers(Number(e.target.value))}
                        className="text-xs font-bold h-8 rounded-md border border-purple-300 dark:border-purple-700 bg-white dark:bg-slate-900 px-2.5 text-purple-950 dark:text-purple-100 shadow-xs"
                      >
                        <option value={2}>2 Members (Binôme)</option>
                        <option value={3}>3 Members (Trinôme)</option>
                        <option value={4}>4 Members (Quadrinôme)</option>
                        <option value={5}>5 Members</option>
                        <option value={6}>6 Members</option>
                      </select>
                    </div>
                  )}
                </div>

                {/* Deadline: Date and Time */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between mb-1 text-xs">
                      <span>Deadline Date *</span>
                      <button
                        type="button"
                        onClick={() => setEditDueDate(getTodayDateString())}
                        className="text-[10px] text-blue-600 dark:text-blue-400 hover:underline font-normal"
                      >
                        Today
                      </button>
                    </label>
                    <Input
                      type="date"
                      value={editDueDate}
                      onChange={(e) => setEditDueDate(e.target.value)}
                      className="text-xs h-8 bg-white dark:bg-slate-900"
                    />
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                      Deadline Time *
                    </label>
                    <Input
                      type="time"
                      value={editDueTime}
                      onChange={(e) => setEditDueTime(e.target.value)}
                      className="text-xs h-8 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                {/* Allowed Formats and Max Marks */}
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                      Allowed Document Types *
                    </label>
                    <select
                      value={editAllowedFormats}
                      onChange={(e) => setEditAllowedFormats(e.target.value)}
                      className="w-full text-xs h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-slate-900 dark:text-slate-100"
                    >
                      <option value=".pdf">PDF Document Only (.pdf)</option>
                      <option value=".zip,.rar,.tar.gz">Source Code Archive (.zip, .rar)</option>
                      <option value=".docx,.doc">Word Document (.docx, .doc)</option>
                      <option value=".pdf,.zip">PDF or Zip Archive (.pdf, .zip)</option>
                      <option value=".pdf,.docx,.zip,.txt">Any Document / Code (.pdf, .docx, .zip)</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                      Max Score (Scale)
                    </label>
                    <Input
                      type="number"
                      step="0.5"
                      min="1"
                      max="100"
                      value={editMaxPoints}
                      onChange={(e) => setEditMaxPoints(Number(e.target.value) || 20)}
                      className="text-xs h-8 bg-white dark:bg-slate-900"
                    />
                  </div>
                </div>

                {/* Instructions */}
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1 text-xs">
                    Assignment Guidelines & Prompt (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={editInstructions}
                    onChange={(e) => setEditInstructions(e.target.value)}
                    placeholder="Instructions for students: deliverables, project structure, grading rubric..."
                    className="w-full text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-emerald-500"
                  />
                </div>
              </div>
            )}

            {editMessage && (
              <div className="p-2 bg-emerald-50 text-emerald-800 text-xs rounded border border-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                <span>{editMessage}</span>
              </div>
            )}
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsEditActivityOpen(false)} disabled={isUpdatingActivity}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white gap-1.5"
              onClick={handleUpdateActivity}
              disabled={isUpdatingActivity || !editTitle.trim()}
            >
              {isUpdatingActivity ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <span>Save Changes</span>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* CREATE NEW MODULE MODAL (Department -> Field -> Year/Stage -> Semester) */}
      <Dialog open={isCreateCourseOpen} onOpenChange={setIsCreateCourseOpen}>
        <DialogContent className="sm:max-w-[560px] p-6 max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-2">
              <span className="h-8 w-8 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center font-bold">
                <PlusCircle className="h-5 w-5" />
              </span>
              <div>
                <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
                  Create New Curricular Module
                </DialogTitle>
                <DialogDescription className="text-xs text-slate-500">
                  Assign this module to an official Department, Field / Specialty, Academic Stage, and Semester.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <form onSubmit={handleCreateNewModule} className="space-y-4 pt-2">
            {createFeedback && (
              <div className="p-2.5 rounded bg-red-50 text-red-700 border border-red-200 text-xs">
                {createFeedback}
              </div>
            )}

            {/* Hierarchy Assignment: Department, Stage & Field */}
            <div className="space-y-3 p-3 rounded-lg bg-slate-50 dark:bg-slate-900/50 border border-slate-200 dark:border-slate-800">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                    <Building2 className="h-3.5 w-3.5 text-blue-600" />
                    <span>Department *</span>
                  </label>
                  <select
                    value={modDeptName}
                    onChange={(e) => {
                      setModDeptName(e.target.value);
                      const isMaster = modDegreeStage === 'Master';
                      const matchingPrograms = progsList.filter(
                        (p) =>
                          p.departmentName === e.target.value &&
                          (isMaster ? p.degreeType === 'master' : (p.degreeType === 'licence' || !p.degreeType))
                      );
                      if (matchingPrograms.length > 0) {
                        setModProgramName(matchingPrograms[0].name);
                      }
                    }}
                    className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                    required
                  >
                    {deptsList.map((d) => (
                      <option key={d.id} value={d.name}>
                        {d.name} ({d.code})
                      </option>
                    ))}
                    {deptsList.length === 0 && (
                      <option value="Department of Computer Science">Department of Computer Science</option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                    <GraduationCap className="h-3.5 w-3.5 text-amber-600" />
                    <span>Degree Stage *</span>
                  </label>
                  <select
                    value={modDegreeStage}
                    onChange={(e) => {
                      const st = e.target.value as 'Bachelor' | 'Master';
                      setModDegreeStage(st);
                      setModYear(st === 'Bachelor' ? 'L3' : 'M1');
                      const isMaster = st === 'Master';
                      const matchingPrograms = progsList.filter((p) =>
                        isMaster ? p.degreeType === 'master' : (p.degreeType === 'licence' || !p.degreeType)
                      );
                      if (matchingPrograms.length > 0) {
                        setModProgramName(matchingPrograms[0].name);
                      }
                    }}
                    className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Bachelor">Licence (Bachelor • 3-Year)</option>
                    <option value="Master">Master (Graduate • 2-Year)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1 flex items-center gap-1">
                  <BookOpen className="h-3.5 w-3.5 text-purple-600" />
                  <span>Field / Specialty Track *</span>
                </label>
                <select
                  value={modProgramName}
                  onChange={(e) => setModProgramName(e.target.value)}
                  className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
                  required
                >
                  {progsList
                    .filter((p) =>
                      modDegreeStage === 'Master'
                        ? p.degreeType === 'master'
                        : (p.degreeType === 'licence' || !p.degreeType)
                    )
                    .map((p) => (
                      <option key={p.id} value={p.name}>
                        {p.name.replace(/^(Licence in|Master in|Licence|Master)\s+/i, '')} ({p.code})
                      </option>
                    ))}
                  {progsList.length === 0 && (
                    <option value="Licence in Computer Science">Computer Science</option>
                  )}
                </select>
              </div>
            </div>

            {/* Year & Semester */}
            <div className="grid grid-cols-2 gap-3">

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Year Level *
                </label>
                <select
                  value={modYear}
                  onChange={(e) => setModYear(e.target.value as any)}
                  className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-slate-900 dark:text-slate-100 font-mono"
                  required
                >
                  {modDegreeStage === 'Bachelor' ? (
                    <>
                      <option value="L1">L1 (Year 1)</option>
                      <option value="L2">L2 (Year 2)</option>
                      <option value="L3">L3 (Year 3)</option>
                    </>
                  ) : (
                    <>
                      <option value="M1">M1 (Master 1)</option>
                      <option value="M2">M2 (Master 2)</option>
                    </>
                  )}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Semester *
                </label>
                <select
                  value={modSemester}
                  onChange={(e) => setModSemester(e.target.value as 'S1' | 'S2')}
                  className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-slate-900 dark:text-slate-100 font-mono"
                  required
                >
                  <option value="S1">S1 (Fall)</option>
                  <option value="S2">S2 (Spring)</option>
                </select>
              </div>
            </div>

            {/* Module Identifiers */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Module Code *
                </label>
                <Input
                  value={modCode}
                  onChange={(e) => setModCode(e.target.value)}
                  placeholder="Module code"
                  className="text-xs h-9 font-mono uppercase"
                  required
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Module Title *
                </label>
                <Input
                  value={modTitle}
                  onChange={(e) => setModTitle(e.target.value)}
                  placeholder="Module title"
                  className="text-xs h-9"
                  required
                />
              </div>
            </div>

            {/* ECTS Credits & Theme Color */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  ECTS Credits
                </label>
                <Input
                  type="number"
                  step="0.5"
                  value={modCredits}
                  onChange={(e) => setModCredits(e.target.value)}
                  className="text-xs h-9 font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Banner Color Theme
                </label>
                <select
                  value={modColor}
                  onChange={(e) => setModColor(e.target.value)}
                  className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-slate-900 dark:text-slate-100"
                >
                  <option value="from-blue-600 to-indigo-700">Blue &bull; Indigo</option>
                  <option value="from-purple-600 to-violet-800">Purple &bull; Violet</option>
                  <option value="from-emerald-600 to-teal-700">Emerald &bull; Teal</option>
                  <option value="from-amber-600 to-orange-700">Amber &bull; Orange</option>
                  <option value="from-rose-600 to-red-700">Rose &bull; Crimson</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Pedagogical Objectives & Description
              </label>
              <textarea
                value={modDescription}
                onChange={(e) => setModDescription(e.target.value)}
                placeholder="Core topics, learning outcomes, and prerequisites covered in this syllabus..."
                rows={2}
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </div>

            {/* Optional Enrolment Key on Creation */}
            <div className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-2.5">
              <label className="flex items-center justify-between gap-2 cursor-pointer">
                <span className="flex items-center gap-2 text-xs font-semibold text-slate-800 dark:text-slate-200">
                  <Key className="h-3.5 w-3.5 text-emerald-600" />
                  <span>Require Enrolment Key (Optional)</span>
                </span>
                <input
                  type="checkbox"
                  checked={modRequiresKey}
                  onChange={(e) => {
                    const checked = e.target.checked;
                    setModRequiresKey(checked);
                    if (checked && !modEnrolmentKey.trim()) {
                      const prefix = (modCode.trim() || 'MOD').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
                      setModEnrolmentKey(`${prefix}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                    }
                  }}
                  className="h-4 w-4 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                />
              </label>
              {modRequiresKey && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1">
                  <div className="sm:col-span-3">
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Enrolment Key Code *
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          const prefix = (modCode.trim() || 'MOD').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
                          setModEnrolmentKey(`${prefix}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                        }}
                        className="text-[10px] text-emerald-600 hover:underline flex items-center gap-1"
                      >
                        <Sparkles className="h-3 w-3" />
                        <span>Generate Random</span>
                      </button>
                    </div>
                    <Input
                      value={modEnrolmentKey}
                      onChange={(e) => setModEnrolmentKey(e.target.value.toUpperCase())}
                      placeholder="Enter or generate key code"
                      className="text-xs h-8 font-mono uppercase font-bold"
                      required={modRequiresKey}
                    />
                  </div>
                  <div>
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Max Uses
                    </label>
                    <Input
                      type="number"
                      min={1}
                      value={modKeyMaxUses}
                      onChange={(e) => setModKeyMaxUses(Number(e.target.value) || 1)}
                      className="text-xs h-8 font-mono"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="text-[11px] font-semibold text-slate-600 dark:text-slate-300 block mb-1">
                      Expiration Date
                    </label>
                    <Input
                      type="date"
                      value={modKeyExpiry}
                      onChange={(e) => setModKeyExpiry(e.target.value)}
                      className="text-xs h-8 font-mono"
                    />
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsCreateCourseOpen(false)}
                disabled={createLoading}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={createLoading}
                size="sm"
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5 shadow-sm"
              >
                {createLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Publishing Module...</span>
                  </>
                ) : (
                  <>
                    <PlusCircle className="h-3.5 w-3.5" />
                    <span>Publish Module to Curriculum</span>
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* SECURE HIGH-FRICTION MODULE DELETION DIALOG */}
      <SecureDeleteModuleDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        moduleCode={activeCourse?.code || ''}
        moduleTitle={activeCourse?.title || ''}
        department={activeCourse?.department}
        onConfirm={handleConfirmDeleteModule}
      />

      {/* MANAGE MODULE ENROLMENT KEYS DIALOG */}
      <Dialog open={isKeyModalOpen} onOpenChange={setIsKeyModalOpen}>
        <DialogContent className="sm:max-w-lg max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Key className="h-5 w-5 text-emerald-600" />
              <span>Module Enrolment Keys &bull; {activeCourse?.code}</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Generate, copy, or revoke self-enrolment keys for {activeCourse?.title}.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            {/* Add / Generate New Key */}
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!newModuleKeyCode.trim() || !activeCourse) return;
                setKeyLoading(true);
                const res = await academicService.createAccessCodeInDB({
                  code: newModuleKeyCode.trim().toUpperCase(),
                  courseCode: activeCourse.code,
                  courseTitle: activeCourse.title,
                  role: 'Student',
                  maxUses: Number(newModuleKeyMaxUses) || 100,
                  expiresAt: newModuleKeyExpiry || '2026-06-30',
                });
                if (res.success && res.data) {
                  setModuleKeys((prev) => [res.data, ...prev]);
                  updateCourseRequiresKey(activeCourse.id, true);
                  setNewModuleKeyCode(`${activeCourse.code.replace(/[^a-zA-Z0-9]/g, '')}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                }
                setKeyLoading(false);
              }}
              className="p-3 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 space-y-2.5"
            >
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-200">
                  Add New Enrolment Key
                </span>
                <button
                  type="button"
                  onClick={() => {
                    const prefix = (activeCourse?.code || 'MOD').replace(/[^a-zA-Z0-9]/g, '').toUpperCase();
                    setNewModuleKeyCode(`${prefix}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                  }}
                  className="text-[11px] text-emerald-600 hover:underline flex items-center gap-1"
                >
                  <Sparkles className="h-3 w-3" />
                  <span>Generate Random</span>
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div className="sm:col-span-3">
                  <Input
                    value={newModuleKeyCode}
                    onChange={(e) => setNewModuleKeyCode(e.target.value.toUpperCase())}
                    placeholder="Enter or generate key code"
                    className="text-xs h-8 font-mono uppercase font-bold bg-white dark:bg-slate-900"
                    required
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block mb-0.5">Max Uses</label>
                  <Input
                    type="number"
                    min={1}
                    value={newModuleKeyMaxUses}
                    onChange={(e) => setNewModuleKeyMaxUses(Number(e.target.value) || 1)}
                    className="text-xs h-8 font-mono bg-white dark:bg-slate-900"
                  />
                </div>
                <div>
                  <label className="text-[10px] text-slate-500 block mb-0.5">Expires</label>
                  <Input
                    type="date"
                    value={newModuleKeyExpiry}
                    onChange={(e) => setNewModuleKeyExpiry(e.target.value)}
                    className="text-xs h-8 font-mono bg-white dark:bg-slate-900"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    type="submit"
                    size="sm"
                    disabled={keyLoading}
                    className="w-full h-8 bg-emerald-600 hover:bg-emerald-700 text-white text-xs"
                  >
                    Publish Key
                  </Button>
                </div>
              </div>
            </form>

            {/* Existing Keys for This Module */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-slate-700 dark:text-slate-300">
                  Existing Keys ({moduleKeys.length})
                </span>
              </div>
              {keyLoading && moduleKeys.length === 0 ? (
                <div className="py-6 text-center text-slate-400">Loading keys...</div>
              ) : moduleKeys.length === 0 ? (
                <div className="py-6 text-center text-slate-400 border border-dashed rounded-lg">
                  No enrolment keys configured for this module yet.
                </div>
              ) : (
                <div className="divide-y divide-slate-100 dark:divide-slate-800 border rounded-lg overflow-hidden">
                  {moduleKeys.map((k) => (
                    <div key={k.id} className="p-2.5 flex items-center justify-between gap-2 bg-white dark:bg-slate-900">
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono font-bold text-slate-900 dark:text-white">{k.code}</span>
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              k.status === 'Active'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-500 border-slate-200'
                            }`}
                          >
                            {k.status}
                          </Badge>
                        </div>
                        <div className="text-[10px] text-slate-500 mt-0.5 font-mono">
                          Uses: {k.usedCount}/{k.maxUses} &bull; Expires: {k.expiresAt}
                        </div>
                      </div>
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-slate-500 hover:text-blue-600"
                          title="Copy key"
                          onClick={() => {
                            navigator.clipboard.writeText(k.code);
                            setCopiedModuleKey(k.id);
                            setTimeout(() => setCopiedModuleKey(null), 1500);
                          }}
                        >
                          {copiedModuleKey === k.id ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Copy className="h-3.5 w-3.5" />}
                        </Button>
                        {k.status === 'Active' && (
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-[10px] text-amber-600 hover:text-amber-700"
                            onClick={async () => {
                              await academicService.revokeAccessCodeInDB(k.id);
                              setModuleKeys((prev) =>
                                prev.map((item) => (item.id === k.id ? { ...item, status: 'Revoked' } : item))
                              );
                            }}
                          >
                            Revoke
                          </Button>
                        )}
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-slate-400 hover:text-red-600"
                          title="Delete key"
                          onClick={async () => {
                            await academicService.deleteAccessCodeInDB(k.id);
                            const remaining = moduleKeys.filter((item) => item.id !== k.id);
                            setModuleKeys(remaining);
                            if (activeCourse && remaining.filter((r) => r.status === 'Active').length === 0) {
                              updateCourseRequiresKey(activeCourse.id, false);
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" size="sm" onClick={() => setIsKeyModalOpen(false)} className="text-xs">
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
