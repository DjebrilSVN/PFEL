import React, { useState, useEffect } from 'react';
import {
  ArrowLeft,
  Building2,
  GraduationCap,
  Calendar,
  Sparkles,
  BookOpen,
  Code2,
  Database,
  Cpu,
  Globe,
  Award,
  Layers,
  Terminal,
  CheckCircle2,
  AlertCircle,
  Eye,
  Sliders,
  Check,
  PlusCircle,
  Loader2,
  FileText,
  Clock,
  ShieldCheck,
  User,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { academicService, type DepartmentRecord, type ProgramRecord } from '@/services/academicService';
import { useCurriculum } from '@/context/CurriculumContext';
import { useTeacher, type TeacherCourse } from '@/features/teacher/TeacherContext';
import { useAuth } from '@/context/AuthContext';

export interface ModuleBuilderViewProps {
  onCancel: () => void;
  onSuccess?: (createdId: string) => void;
}

// 10 Curated Premium Gradient Themes for Higher-Ed Courses
export const BANNER_THEMES = [
  {
    id: 'ocean-sapphire',
    name: 'Ocean Sapphire',
    category: 'Computer Science & Software',
    gradientClass: 'from-blue-600 via-indigo-600 to-cyan-500',
    accentColor: '#3b82f6',
    borderClass: 'border-blue-400',
    from: '#2563eb',
    to: '#06b6d4',
  },
  {
    id: 'imperial-purple',
    name: 'Imperial Purple',
    category: 'AI, Math & Deep Learning',
    gradientClass: 'from-purple-700 via-violet-700 to-indigo-800',
    accentColor: '#8b5cf6',
    borderClass: 'border-purple-400',
    from: '#6d28d9',
    to: '#3730a3',
  },
  {
    id: 'emerald-forest',
    name: 'Emerald Forest',
    category: 'Bioengineering & Life Sciences',
    gradientClass: 'from-emerald-600 via-teal-600 to-teal-800',
    accentColor: '#10b981',
    borderClass: 'border-emerald-400',
    from: '#059669',
    to: '#115e59',
  },
  {
    id: 'sunset-amber',
    name: 'Sunset Amber',
    category: 'Robotics & Hardware Engineering',
    gradientClass: 'from-amber-600 via-orange-600 to-red-600',
    accentColor: '#f59e0b',
    borderClass: 'border-amber-400',
    from: '#d97706',
    to: '#dc2626',
  },
  {
    id: 'crimson-rose',
    name: 'Crimson Rose',
    category: 'Humanities & Architecture',
    gradientClass: 'from-rose-600 via-pink-600 to-purple-700',
    accentColor: '#f43f5e',
    borderClass: 'border-rose-400',
    from: '#e11d48',
    to: '#7e22ce',
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Slate',
    category: 'Cybersecurity & Systems',
    gradientClass: 'from-slate-900 via-indigo-950 to-slate-800',
    accentColor: '#64748b',
    borderClass: 'border-slate-500',
    from: '#0f172a',
    to: '#1e293b',
  },
  {
    id: 'cyber-neon',
    name: 'Cyber Neon',
    category: 'Cloud & Distributed Systems',
    gradientClass: 'from-cyan-600 via-blue-600 to-indigo-800',
    accentColor: '#06b6d4',
    borderClass: 'border-cyan-400',
    from: '#0891b2',
    to: '#3730a3',
  },
  {
    id: 'solar-gold',
    name: 'Solar Gold',
    category: 'Data Science & Quantitative Analytics',
    gradientClass: 'from-amber-500 via-yellow-600 to-orange-600',
    accentColor: '#eab308',
    borderClass: 'border-yellow-400',
    from: '#f59e0b',
    to: '#ea580c',
  },
  {
    id: 'aurora-borealis',
    name: 'Aurora Borealis',
    category: 'Research & Capstone Projects',
    gradientClass: 'from-teal-500 via-emerald-600 to-blue-700',
    accentColor: '#14b8a6',
    borderClass: 'border-teal-400',
    from: '#14b8a6',
    to: '#1d4ed8',
  },
  {
    id: 'modern-carbon',
    name: 'Modern Carbon',
    category: 'Executive & Master of Science',
    gradientClass: 'from-zinc-800 via-neutral-900 to-black',
    accentColor: '#a1a1aa',
    borderClass: 'border-zinc-500',
    from: '#27272a',
    to: '#000000',
  },
];

export const BANNER_TEXTURES = [
  { id: 'grid', label: 'Tech Grid Mesh', patternClass: 'bg-[radial-gradient(#ffffff22_1px,transparent_1px)] [background-size:16px_16px]' },
  { id: 'dots', label: 'Dot Matrix', patternClass: 'bg-[radial-gradient(#ffffff33_1.5px,transparent_1.5px)] [background-size:12px_12px]' },
  { id: 'geometric', label: 'Subtle Glow Waves', patternClass: 'bg-[linear-gradient(to_right,#ffffff15_1px,transparent_1px),linear-gradient(to_bottom,#ffffff15_1px,transparent_1px)] [background-size:24px_24px]' },
  { id: 'clean', label: 'Clean Solid Gradient', patternClass: '' },
];

export const MODULE_ICONS = [
  { id: 'book', label: 'Book', icon: BookOpen },
  { id: 'code', label: 'Code', icon: Code2 },
  { id: 'database', label: 'Database', icon: Database },
  { id: 'cpu', label: 'Hardware/CPU', icon: Cpu },
  { id: 'globe', label: 'Web/Network', icon: Globe },
  { id: 'layers', label: 'Systems', icon: Layers },
  { id: 'terminal', label: 'Command Line', icon: Terminal },
  { id: 'award', label: 'Specialty Track', icon: Award },
];

export const ModuleBuilderView: React.FC<ModuleBuilderViewProps> = ({ onCancel, onSuccess }) => {
  const { profile } = useAuth();
  const { createCourse } = useCurriculum();
  const { createTeacherCourse, setActiveCourseId } = useTeacher();

  // Academic Hierarchy Lists
  const [deptsList, setDeptsList] = useState<DepartmentRecord[]>([]);
  const [progsList, setProgsList] = useState<ProgramRecord[]>([]);
  const [isLoadingDepts, setIsLoadingDepts] = useState(true);

  // Form State
  const [deptName, setDeptName] = useState('Department of Computer Science');
  const [programName, setProgramName] = useState('Licence in Computer Science');
  const [degreeStage, setDegreeStage] = useState<'Bachelor' | 'Master'>('Bachelor');
  const [yearLevel, setYearLevel] = useState<'L1' | 'L2' | 'L3' | 'M1' | 'M2'>('L3');
  const [semester, setSemester] = useState<'S1' | 'S2'>('S2');

  const [moduleCode, setModuleCode] = useState('');
  const [moduleTitle, setModuleTitle] = useState('');
  const [credits, setCredits] = useState('4.0');
  const [coefficient, setCoefficient] = useState('2.0');
  const [weeklyHours, setWeeklyHours] = useState('4.5');
  const [ueType, setUeType] = useState<'Fondamentale' | 'Méthodologique' | 'Transversale' | 'Découverte'>('Fondamentale');
  const [passingGrade, setPassingGrade] = useState('10.0');
  const [eliminationMark, setEliminationMark] = useState('5.0');
  const [hasEliminationMark, setHasEliminationMark] = useState(true);
  const [isCompensable, setIsCompensable] = useState(true);
  const [description, setDescription] = useState('');

  // Styling & Banner Customization
  const [selectedThemeId, setSelectedThemeId] = useState('ocean-sapphire');
  const [selectedTextureId, setSelectedTextureId] = useState('grid');
  const [selectedIconId, setSelectedIconId] = useState('database');
  const [isCustomColorMode, setIsCustomColorMode] = useState(false);
  const [customFromColor, setCustomFromColor] = useState('#2563eb');
  const [customToColor, setCustomToColor] = useState('#7c3aed');

  // Preview Mode
  const [previewTab, setPreviewTab] = useState<'teacher-banner' | 'catalog-card' | 'student-tile'>('teacher-banner');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const cleanProgramDisplayName = (name: string): string => {
    return name
      .replace(/^Licence in\s+/i, '')
      .replace(/^Master in\s+/i, '')
      .replace(/^Licence\s+/i, '')
      .replace(/^Master\s+/i, '')
      .trim();
  };

  const handleStageChange = (newStage: 'Bachelor' | 'Master') => {
    setDegreeStage(newStage);
    setYearLevel(newStage === 'Bachelor' ? 'L3' : 'M1');
    const isMaster = newStage === 'Master';
    const matching = progsList.filter((p) => {
      const stageMatch = isMaster ? p.degreeType === 'master' : (p.degreeType === 'licence' || !p.degreeType);
      const deptMatch = !deptName || p.departmentName.toLowerCase() === deptName.toLowerCase();
      return deptMatch && stageMatch;
    });
    if (matching.length > 0) {
      setProgramName(matching[0].name);
    }
  };

  const handleDepartmentChange = (newDept: string) => {
    setDeptName(newDept);
    const isMaster = degreeStage === 'Master';
    const matching = progsList.filter((p) => {
      const stageMatch = isMaster ? p.degreeType === 'master' : (p.degreeType === 'licence' || !p.degreeType);
      return p.departmentName.toLowerCase() === newDept.toLowerCase() && stageMatch;
    });
    if (matching.length > 0) {
      setProgramName(matching[0].name);
    }
  };

  const isMasterStage = degreeStage === 'Master';
  const availablePrograms = progsList.filter((p) => {
    const stageMatch = isMasterStage ? p.degreeType === 'master' : (p.degreeType === 'licence' || !p.degreeType);
    const deptMatch = !deptName || p.departmentName.toLowerCase() === deptName.toLowerCase();
    return deptMatch && stageMatch;
  });

  const displayedPrograms = availablePrograms.length > 0
    ? availablePrograms
    : progsList.filter((p) => (isMasterStage ? p.degreeType === 'master' : (p.degreeType === 'licence' || !p.degreeType)));

  useEffect(() => {
    const loadHierarchy = async () => {
      try {
        setIsLoadingDepts(true);
        const [d, p] = await Promise.all([
          academicService.getDepartmentsList(),
          academicService.getProgramsList(),
        ]);
        setDeptsList(d);
        setProgsList(p);
        if (d.length > 0) setDeptName(d[0].name);
        if (p.length > 0) {
          const licenceProgs = p.filter((prog) => prog.degreeType === 'licence' || !prog.degreeType);
          const firstProg = licenceProgs.length > 0 ? licenceProgs[0] : p[0];
          setProgramName(firstProg.name);
          setDegreeStage(firstProg.degreeType === 'master' ? 'Master' : 'Bachelor');
          setYearLevel(firstProg.degreeType === 'master' ? 'M1' : 'L3');
        }
      } catch {
        // Fallback gracefully
      } finally {
        setIsLoadingDepts(false);
      }
    };
    loadHierarchy();
  }, []);

  const activeTheme = BANNER_THEMES.find((t) => t.id === selectedThemeId) || BANNER_THEMES[0];
  const activeTexture = BANNER_TEXTURES.find((tx) => tx.id === selectedTextureId) || BANNER_TEXTURES[0];
  const ActiveIconComponent = MODULE_ICONS.find((ic) => ic.id === selectedIconId)?.icon || Database;

  const currentGradientClass = isCustomColorMode
    ? 'bg-gradient-to-r'
    : `bg-gradient-to-r ${activeTheme.gradientClass}`;

  const currentInlineStyle = isCustomColorMode
    ? { background: `linear-gradient(135deg, ${customFromColor}, ${customToColor})` }
    : undefined;

  // Validation
  const isCodeValid = moduleCode.trim().length >= 2;
  const isTitleValid = moduleTitle.trim().length >= 3;
  const isFormValid = isCodeValid && isTitleValid;

  const handleApplyTemplate = (type: 'cs' | 'ai' | 'data') => {
    if (type === 'cs') {
      setModuleCode('CS 401');
      setModuleTitle('Distributed Systems & Cloud Computing Architecture');
      setCredits('5.0');
      setCoefficient('3.0');
      setWeeklyHours('4.5');
      setSelectedThemeId('cyber-neon');
      setSelectedIconId('layers');
      setDescription('Comprehensive analysis of distributed algorithms, consensus protocols (Raft, Paxos), cloud microservices, and high-availability storage.');
    } else if (type === 'ai') {
      setModuleCode('AI 502');
      setModuleTitle('Deep Neural Networks & Machine Learning Systems');
      setDegreeStage('Master');
      setYearLevel('M1');
      setCredits('6.0');
      setCoefficient('3.0');
      setWeeklyHours('5.0');
      setSelectedThemeId('imperial-purple');
      setSelectedIconId('cpu');
      setDescription('Advanced architectures covering transformers, attention mechanisms, reinforcement learning, and distributed model training.');
    } else if (type === 'data') {
      setModuleCode('DS 304');
      setModuleTitle('Big Data Engineering & Real-Time Stream Processing');
      setCredits('4.0');
      setCoefficient('2.5');
      setWeeklyHours('4.0');
      setSelectedThemeId('ocean-sapphire');
      setSelectedIconId('database');
      setDescription('Foundational frameworks for batch and stream processing with Apache Spark, Kafka event queues, and analytical data warehouses.');
    }
  };

  const handlePublishModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isFormValid) {
      setErrorMessage('Please provide a valid Module Code and Module Title.');
      return;
    }

    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const cleanCode = moduleCode.trim().toUpperCase();
      const cleanId = cleanCode.toLowerCase().replace(/[^a-z0-9]/g, '');
      const teacherName = profile.fullName || 'Dr. Djebril Chennoufi';
      const teacherStaffId = profile.studentIdNumber || 'FAC-ENG-CS-104';
      const matchingDept = deptsList.find((d) => d.name === deptName) || deptsList[0];

      const chosenColor = isCustomColorMode
        ? 'from-blue-600 via-indigo-600 to-purple-700'
        : activeTheme.gradientClass;

      // 1. Persist to Academic Service (Modules/Courses Tables & Governance)
      const modRes = await academicService.createModule({
        code: cleanCode,
        name: moduleTitle.trim(),
        departmentId: matchingDept ? matchingDept.id : 'dept-cs',
        departmentName: deptName,
        level: yearLevel,
        semester: semester,
        credits: parseFloat(credits) || 4.0,
        coefficient: parseFloat(coefficient) || 2.0,
        passingGrade: parseFloat(passingGrade) || 10.0,
        eliminationMark: hasEliminationMark ? parseFloat(eliminationMark) || 5.0 : 0,
        isCompensable: isCompensable,
        hasEliminationMark: hasEliminationMark,
        prerequisiteCodes: [],
        leadInstructor: teacherName,
        instructorStaffId: teacherStaffId,
        leadTeacherId: profile.id,
        description: description.trim() || `${cleanCode} curriculum module under ${programName}.`,
      });

      if (!modRes.success) {
        setErrorMessage(modRes.error || 'Failed to create module.');
        setIsSubmitting(false);
        return;
      }

      // 2. Register Teacher Assignment in Governance
      await academicService.createTeacherAssignment({
        teacherId: profile.id || '0f595f41-ae26-4927-9c52-47f30787d966',
        teacherName: teacherName,
        staffId: teacherStaffId,
        moduleId: `mod-${cleanId}`,
        moduleCode: cleanCode,
        moduleTitle: moduleTitle.trim(),
        roleInModule: 'coordinator',
        academicYear: '2025/2026',
        weeklyHours: parseFloat(weeklyHours) || 4.5,
      });

      // 3. Register in Curriculum Context (Visible for all students in Course Catalog)
      const createdCurriculum = createCourse({
        code: cleanCode,
        title: moduleTitle.trim(),
        department: deptName,
        year: yearLevel,
        semester: semester,
        term: semester === 'S1' ? 'Fall 2025' : 'Spring 2026',
        instructor: teacherName,
        credits: parseFloat(credits) || 4.0,
        description: description.trim() || `${cleanCode} curriculum module under ${programName}.`,
        requiresKey: false,
        color: chosenColor,
        lessonsCount: 12,
      });

      // 4. Register in Teacher Context (Appears in Teacher Course Switcher)
      const teacherCourseData: TeacherCourse = {
        id: createdCurriculum.id,
        code: cleanCode,
        title: moduleTitle.trim(),
        year: yearLevel,
        semester: semester,
        term: semester === 'S1' ? 'Fall 2025' : 'Spring 2026',
        department: deptName,
        enrolledStudents: 0,
        pendingGradingCount: 0,
        classAverage: 0,
        topicsCount: 1,
        color: chosenColor,
      };
      createTeacherCourse(teacherCourseData);
      setActiveCourseId(createdCurriculum.id);

      if (onSuccess) {
        onSuccess(createdCurriculum.id);
      } else {
        onCancel();
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'An error occurred while publishing the module.');
      setIsSubmitting(false);
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-16 animate-in fade-in duration-300">
      {/* Top Breadcrumb & Action Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-200 dark:border-slate-800">
        <div className="flex items-center space-x-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onCancel}
            className="text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white gap-1.5 px-2.5 h-8"
          >
            <ArrowLeft className="h-4 w-4" />
            <span className="text-xs font-semibold">Back to Course Studio</span>
          </Button>

          <div className="h-4 w-px bg-slate-300 dark:bg-slate-700 hidden sm:block" />

          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white">
                Curricular Module Builder
              </h1>
              <Badge className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-mono">
                LMD Curriculum Framework
              </Badge>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              Design, style, and assign academic course modules directly to accredited university departments and specialties.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onCancel}
            className="text-xs h-9 px-3 text-slate-600 dark:text-slate-300"
          >
            Discard
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={handlePublishModule}
            disabled={!isFormValid || isSubmitting}
            className={`text-xs h-9 px-4 font-semibold text-white transition-all gap-1.5 shadow-md ${
              isFormValid
                ? 'bg-amber-600 hover:bg-amber-700 ring-2 ring-amber-400/40'
                : 'bg-slate-400 cursor-not-allowed'
            }`}
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Publishing to Curriculum...</span>
              </>
            ) : (
              <>
                <PlusCircle className="h-4 w-4" />
                <span>Publish Module to Curriculum</span>
              </>
            )}
          </Button>
        </div>
      </div>

      {/* Quick Template Presets Bar */}
      <div className="bg-amber-50/50 dark:bg-amber-950/20 border border-amber-200/80 dark:border-amber-900/40 rounded-xl p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center space-x-2 text-xs text-amber-900 dark:text-amber-200">
          <Sparkles className="h-4 w-4 text-amber-600 shrink-0" />
          <span className="font-semibold">Quick-Start Templates:</span>
          <span className="text-amber-700 dark:text-amber-400 hidden sm:inline">
            Load pre-configured syllabus specs to test layout quickly:
          </span>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleApplyTemplate('cs')}
            className="text-[11px] h-7 bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50"
          >
            Cloud & Distributed (CS 401)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleApplyTemplate('ai')}
            className="text-[11px] h-7 bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50"
          >
            Neural Networks (AI 502)
          </Button>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleApplyTemplate('data')}
            className="text-[11px] h-7 bg-white dark:bg-slate-900 border-amber-300 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900/50"
          >
            Big Data Stream (DS 304)
          </Button>
        </div>
      </div>

      {errorMessage && (
        <div className="p-3 bg-red-50 text-red-800 border border-red-200 rounded-lg text-xs flex items-center gap-2">
          <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
          <span>{errorMessage}</span>
        </div>
      )}

      {/* Main 2-Column Responsive Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (7/12): Configuration & Styling Studio */}
        <div className="lg:col-span-7 space-y-6">
          {/* Card 1: Academic Hierarchy & Departmental Placement */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center space-x-2">
                <span className="h-7 w-7 rounded-md bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center font-bold">
                  <Building2 className="h-4 w-4" />
                </span>
                <div>
                  <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                    1. Academic Hierarchy & Placement
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Assign this module to an official Department, Degree Stage, and Semester.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              {/* Row 1: Department & Degree Stage (LMD Cycle) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <Building2 className="h-3.5 w-3.5 text-blue-600" />
                    <span>Academic Department *</span>
                  </label>
                  <select
                    value={deptName}
                    onChange={(e) => handleDepartmentChange(e.target.value)}
                    className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-900 dark:text-slate-100 font-medium focus:ring-1 focus:ring-blue-500"
                    disabled={isLoadingDepts}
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
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <GraduationCap className="h-3.5 w-3.5 text-amber-600" />
                    <span>Degree Stage (LMD Cycle) *</span>
                  </label>
                  <div className="grid grid-cols-2 gap-1.5 bg-slate-100 dark:bg-slate-800 p-1 rounded-md h-9">
                    <button
                      type="button"
                      onClick={() => handleStageChange('Bachelor')}
                      className={`text-xs py-1 rounded font-medium transition-all ${
                        degreeStage === 'Bachelor'
                          ? 'bg-white dark:bg-slate-900 text-blue-700 dark:text-blue-300 shadow-xs font-bold border border-slate-200 dark:border-slate-700'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      Licence (Bachelor)
                    </button>
                    <button
                      type="button"
                      onClick={() => handleStageChange('Master')}
                      className={`text-xs py-1 rounded font-medium transition-all ${
                        degreeStage === 'Master'
                          ? 'bg-white dark:bg-slate-900 text-purple-700 dark:text-purple-300 shadow-xs font-bold border border-slate-200 dark:border-slate-700'
                          : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                      }`}
                    >
                      Master (Graduate)
                    </button>
                  </div>
                </div>
              </div>

              {/* Row 2: Field / Specialty Track (Cleaned without redundant prefix), Year Level, Semester */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1.5">
                    <BookOpen className="h-3.5 w-3.5 text-purple-600" />
                    <span>Field / Specialty Track *</span>
                  </label>
                  <select
                    value={programName}
                    onChange={(e) => setProgramName(e.target.value)}
                    className="w-full text-xs h-9 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-900 dark:text-slate-100 font-medium focus:ring-1 focus:ring-blue-500"
                  >
                    {displayedPrograms.map((p) => (
                      <option key={p.id} value={p.name}>
                        {cleanProgramDisplayName(p.name)} ({p.code})
                      </option>
                    ))}
                    {displayedPrograms.length === 0 && (
                      <option value={degreeStage === 'Master' ? 'Computer Science (AI & Data)' : 'Computer Science (General Track)'}>
                        {degreeStage === 'Master' ? 'Artificial Intelligence & Data Systems' : 'Computer Science (General Track)'}
                      </option>
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Academic Year Level
                  </label>
                  <div className="flex items-center gap-1">
                    {degreeStage === 'Bachelor' ? (
                      (['L1', 'L2', 'L3'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setYearLevel(lvl)}
                          className={`flex-1 py-1.5 text-xs font-mono rounded font-semibold transition-all border ${
                            yearLevel === lvl
                              ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))
                    ) : (
                      (['M1', 'M2'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setYearLevel(lvl)}
                          className={`flex-1 py-1.5 text-xs font-mono rounded font-semibold transition-all border ${
                            yearLevel === lvl
                              ? 'bg-purple-600 text-white border-purple-600 shadow-xs'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Semester
                  </label>
                  <div className="grid grid-cols-2 gap-1">
                    {(['S1', 'S2'] as const).map((sem) => (
                      <button
                        key={sem}
                        type="button"
                        onClick={() => setSemester(sem)}
                        className={`py-1.5 text-xs font-mono rounded font-semibold transition-all border ${
                          semester === sem
                            ? 'bg-amber-600 text-white border-amber-600 shadow-xs'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50'
                        }`}
                      >
                        {sem} ({sem === 'S1' ? 'Fall' : 'Spring'})
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Module Identity & Pedagogical Governance */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center space-x-2">
                <span className="h-7 w-7 rounded-md bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center font-bold">
                  <FileText className="h-4 w-4" />
                </span>
                <div>
                  <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                    2. Module Specifications & LMD Standards
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Official course code, title, European Credit Transfer (ECTS), coefficient, and grading thresholds.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Module Code *
                  </label>
                  <Input
                    value={moduleCode}
                    onChange={(e) => setModuleCode(e.target.value.toUpperCase())}
                    placeholder="e.g. CS 302"
                    className="font-mono text-xs h-9 uppercase font-bold"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Accredited catalog identifier
                  </span>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Module Title *
                  </label>
                  <Input
                    value={moduleTitle}
                    onChange={(e) => setModuleTitle(e.target.value)}
                    placeholder="e.g. Database Architecture & Query Optimization"
                    className="text-xs h-9 font-medium"
                    required
                  />
                  <span className="text-[10px] text-slate-400 mt-1 block">
                    Official syllabus denomination
                  </span>
                </div>
              </div>

              {/* LMD Credit & Hours Metric Strip */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3 bg-slate-50 dark:bg-slate-900/50 rounded-lg border border-slate-200 dark:border-slate-800">
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    ECTS Credits
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    min="1"
                    max="30"
                    value={credits}
                    onChange={(e) => setCredits(e.target.value)}
                    className="font-mono text-xs h-8"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Coefficient
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    min="1"
                    max="10"
                    value={coefficient}
                    onChange={(e) => setCoefficient(e.target.value)}
                    className="font-mono text-xs h-8"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Weekly Hours
                  </label>
                  <Input
                    type="number"
                    step="0.5"
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(e.target.value)}
                    placeholder="4.5"
                    className="font-mono text-xs h-8"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-400 mb-1">
                    Teaching Unit (UE)
                  </label>
                  <select
                    value={ueType}
                    onChange={(e) => setUeType(e.target.value as any)}
                    className="w-full text-xs h-8 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Fondamentale">Core (Fond.)</option>
                    <option value="Méthodologique">Methodology</option>
                    <option value="Transversale">Transversal</option>
                    <option value="Découverte">Discovery</option>
                  </select>
                </div>
              </div>

              {/* 20-Point LMD Grading Scale Settings */}
              <div className="p-3 bg-blue-50/60 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/50 rounded-lg space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <ShieldCheck className="h-4 w-4 text-blue-600 shrink-0" />
                    <span className="text-xs font-bold text-blue-900 dark:text-blue-200">
                      LMD Grading Criteria (20-Point Scale)
                    </span>
                  </div>
                  <Badge variant="outline" className="text-[10px] font-mono border-blue-300 text-blue-700 dark:text-blue-300 bg-white dark:bg-slate-900">
                    Pass: &ge; 10.0 / 20
                  </Badge>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={hasEliminationMark}
                      onChange={(e) => setHasEliminationMark(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                    />
                    <span className="text-slate-700 dark:text-slate-300">
                      Elimination mark enabled (Note &lt; 05/20)
                    </span>
                  </label>

                  <label className="flex items-center space-x-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isCompensable}
                      onChange={(e) => setIsCompensable(e.target.checked)}
                      className="rounded text-blue-600 focus:ring-blue-500 h-3.5 w-3.5"
                    />
                    <span className="text-slate-700 dark:text-slate-300">
                      Compensable across Semester Unit
                    </span>
                  </label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Visual Identity & Banner Styling (USER'S KEY REQUEST!) */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <span className="h-7 w-7 rounded-md bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center font-bold">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <div>
                    <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                      3. Visual Identity & Banner Styling
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-500">
                      Choose from curated gradient palettes, overlay mesh textures, and discipline icons.
                    </CardDescription>
                  </div>
                </div>

                <div className="flex items-center space-x-2">
                  <Button
                    type="button"
                    variant={isCustomColorMode ? 'default' : 'outline'}
                    size="sm"
                    onClick={() => setIsCustomColorMode(!isCustomColorMode)}
                    className="text-[11px] h-7 gap-1"
                  >
                    <Sliders className="h-3 w-3" />
                    <span>{isCustomColorMode ? 'Custom Active' : 'Custom Gradient'}</span>
                  </Button>
                </div>
              </div>
            </CardHeader>

            <CardContent className="p-5 space-y-5">
              {/* Presets Grid */}
              {!isCustomColorMode ? (
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Curated Gradient Palettes
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {BANNER_THEMES.map((theme) => {
                      const isSelected = selectedThemeId === theme.id;
                      return (
                        <button
                          key={theme.id}
                          type="button"
                          onClick={() => setSelectedThemeId(theme.id)}
                          className={`group relative flex flex-col items-start p-2 rounded-lg border text-left transition-all hover:scale-[1.02] ${
                            isSelected
                              ? 'border-amber-600 ring-2 ring-amber-500/40 bg-amber-50/30 dark:bg-amber-950/20 shadow-sm'
                              : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                          }`}
                        >
                          <div className={`w-full h-9 rounded-md bg-gradient-to-r ${theme.gradientClass} relative shadow-xs mb-1.5 overflow-hidden flex items-center justify-end px-1.5`}>
                            {isSelected && (
                              <span className="h-4 w-4 rounded-full bg-white text-amber-700 flex items-center justify-center shadow-xs">
                                <Check className="h-2.5 w-2.5 stroke-[3]" />
                              </span>
                            )}
                          </div>
                          <span className="text-[11px] font-bold text-slate-900 dark:text-white leading-tight">
                            {theme.name}
                          </span>
                          <span className="text-[9px] text-slate-400 truncate max-w-full">
                            {theme.category.split('&')[0]}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* Custom Color Mode */
                <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-900/60 border border-slate-200 dark:border-slate-800 space-y-3">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block">
                    Custom Hex Gradient Designer
                  </span>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                        Start Color (Left Hex)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={customFromColor}
                          onChange={(e) => setCustomFromColor(e.target.value)}
                          className="h-8 w-12 rounded cursor-pointer border p-0.5 bg-transparent"
                        />
                        <Input
                          value={customFromColor}
                          onChange={(e) => setCustomFromColor(e.target.value)}
                          className="font-mono text-xs h-8 uppercase"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-medium text-slate-600 dark:text-slate-400 block mb-1">
                        End Color (Right Hex)
                      </label>
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={customToColor}
                          onChange={(e) => setCustomToColor(e.target.value)}
                          className="h-8 w-12 rounded cursor-pointer border p-0.5 bg-transparent"
                        />
                        <Input
                          value={customToColor}
                          onChange={(e) => setCustomToColor(e.target.value)}
                          className="font-mono text-xs h-8 uppercase"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Texture Overlays & Icons */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Banner Background Texture
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {BANNER_TEXTURES.map((tx) => (
                      <button
                        key={tx.id}
                        type="button"
                        onClick={() => setSelectedTextureId(tx.id)}
                        className={`text-xs p-2 rounded-md border text-left transition-colors flex items-center justify-between ${
                          selectedTextureId === tx.id
                            ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 font-bold'
                            : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        <span className="truncate">{tx.label}</span>
                        {selectedTextureId === tx.id && <Check className="h-3 w-3 text-amber-600 shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Curricular Icon
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {MODULE_ICONS.map((ic) => {
                      const IconComp = ic.icon;
                      const isSelected = selectedIconId === ic.id;
                      return (
                        <button
                          key={ic.id}
                          type="button"
                          onClick={() => setSelectedIconId(ic.id)}
                          className={`p-2 rounded-md border flex flex-col items-center justify-center transition-colors ${
                            isSelected
                              ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 shadow-xs'
                              : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                          title={ic.label}
                        >
                          <IconComp className="h-4 w-4" />
                          <span className="text-[9px] mt-1 truncate max-w-full">{ic.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 4: Description & Learning Outcomes */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                4. Pedagogical Objectives & Syllabus Summary
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Outlines, prerequisites, and learning competencies for enrolled students.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-5">
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Detail core competencies, lecture milestones, lab sessions, and reference bibliography covered in this module..."
                rows={3}
                className="w-full text-xs rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-1 focus:ring-blue-500"
              />
            </CardContent>
          </Card>
        </div>

        {/* Right Column (5/12 Sticky): Real-Time Interactive Live Preview */}
        <div className="lg:col-span-5 sticky top-20 space-y-4">
          <Card className="border-slate-200 dark:border-slate-800 shadow-md overflow-hidden">
            <CardHeader className="p-4 pb-2 border-b bg-slate-50 dark:bg-slate-900/80">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Eye className="h-4 w-4 text-amber-600" />
                  <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                    Live Real-Time Preview
                  </CardTitle>
                </div>
                <Badge variant="outline" className="text-[10px] font-mono text-emerald-600 border-emerald-300 bg-emerald-50 dark:bg-emerald-950/40">
                  Instant Synced
                </Badge>
              </div>

              {/* View Switcher Pills */}
              <div className="grid grid-cols-3 gap-1 pt-2">
                <button
                  type="button"
                  onClick={() => setPreviewTab('teacher-banner')}
                  className={`text-[11px] py-1 rounded font-medium transition-all ${
                    previewTab === 'teacher-banner'
                      ? 'bg-amber-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Workspace
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('catalog-card')}
                  className={`text-[11px] py-1 rounded font-medium transition-all ${
                    previewTab === 'catalog-card'
                      ? 'bg-amber-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Student Catalog
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('student-tile')}
                  className={`text-[11px] py-1 rounded font-medium transition-all ${
                    previewTab === 'student-tile'
                      ? 'bg-amber-600 text-white font-bold shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  Dashboard Tile
                </button>
              </div>
            </CardHeader>

            <CardContent className="p-4 space-y-4">
              {/* Preview 1: Teacher Course Workspace Banner */}
              {previewTab === 'teacher-banner' && (
                <div className="space-y-3 animate-in fade-in duration-200">
                  <div
                    style={currentInlineStyle}
                    className={`rounded-xl p-5 text-white ${currentGradientClass} relative overflow-hidden shadow-md`}
                  >
                    <div className={`absolute inset-0 ${activeTexture.patternClass} pointer-events-none opacity-40`} />
                    <div className="relative z-10 space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge className="bg-white/20 backdrop-blur-md text-white border-transparent text-[11px] font-mono">
                          {yearLevel} &bull; {semester} ({degreeStage})
                        </Badge>
                        <div className="flex items-center space-x-1.5 text-[11px] font-mono bg-black/25 px-2 py-0.5 rounded backdrop-blur-xs">
                          <ActiveIconComponent className="h-3.5 w-3.5" />
                          <span>{credits} ECTS &bull; Coeff {coefficient}</span>
                        </div>
                      </div>

                      <div>
                        <div className="text-[11px] uppercase tracking-wider font-mono opacity-90">
                          {moduleCode.trim() || 'CS 000'} &bull; {deptName}
                        </div>
                        <h2 className="text-lg font-bold leading-tight mt-0.5 drop-shadow-xs">
                          {moduleTitle.trim() || 'Curricular Module Denomination'}
                        </h2>
                      </div>

                      <div className="pt-1 flex items-center justify-between text-xs border-t border-white/20">
                        <span className="flex items-center gap-1.5">
                          <User className="h-3.5 w-3.5 opacity-80" />
                          <span className="font-medium">{profile.fullName || 'Dr. Djebril Chennoufi'}</span>
                        </span>
                        <span className="text-[11px] opacity-80 font-mono">
                          {weeklyHours}h/week &bull; {ueType}
                        </span>
                      </div>
                    </div>
                  </div>

                  <p className="text-[11px] text-slate-500 italic">
                    This is the responsive header students and instructors will see at the top of the course syllabus page.
                  </p>
                </div>
              )}

              {/* Preview 2: Student Catalog Card */}
              {previewTab === 'catalog-card' && (
                <div className="border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden shadow-sm animate-in fade-in duration-200">
                  <div
                    style={currentInlineStyle}
                    className={`h-24 ${currentGradientClass} p-4 text-white relative overflow-hidden flex flex-col justify-between`}
                  >
                    <div className={`absolute inset-0 ${activeTexture.patternClass} pointer-events-none opacity-30`} />
                    <div className="relative z-10 flex items-center justify-between">
                      <Badge className="bg-white/20 text-white text-[10px] font-mono border-transparent">
                        {yearLevel} &bull; {semester}
                      </Badge>
                      <span className="text-[10px] font-mono opacity-90">{credits} ECTS</span>
                    </div>
                    <div className="relative z-10 flex items-center justify-between">
                      <h3 className="font-bold text-sm tracking-wide">
                        {moduleCode.trim() || 'CS 000'}
                      </h3>
                      <ActiveIconComponent className="h-4 w-4 opacity-75" />
                    </div>
                  </div>

                  <div className="p-4 space-y-2.5 bg-white dark:bg-slate-900">
                    <h4 className="font-bold text-xs text-slate-900 dark:text-white line-clamp-1">
                      {moduleTitle.trim() || 'Curricular Module Denomination'}
                    </h4>
                    <p className="text-[11px] text-slate-500 flex items-center gap-1">
                      <User className="h-3 w-3 text-slate-400" />
                      <span>{profile.fullName || 'Dr. Djebril Chennoufi'}</span>
                    </p>
                    <p className="text-[11px] text-slate-500 line-clamp-2">
                      {description.trim() || 'Foundations, pedagogical activities, lecture materials, and academic evaluation.'}
                    </p>

                    <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between">
                      <span className="text-[10px] font-mono text-slate-400">
                        Coeff: {coefficient} &bull; Min: 10/20
                      </span>
                      <Button size="sm" className="h-7 text-[11px] bg-blue-600 text-white gap-1" disabled>
                        <span>Enroll Now</span>
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {/* Preview 3: Student Dashboard Tile */}
              {previewTab === 'student-tile' && (
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-white dark:bg-slate-900 shadow-xs flex items-center justify-between gap-3 animate-in fade-in duration-200">
                  <div className="flex items-center space-x-3">
                    <div
                      style={currentInlineStyle}
                      className={`h-11 w-11 rounded-lg ${currentGradientClass} text-white flex items-center justify-center font-bold text-xs shrink-0 shadow-xs`}
                    >
                      <ActiveIconComponent className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-[10px] font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {moduleCode.trim() || 'CS 000'} &bull; {semester === 'S1' ? 'Fall 2025' : 'Spring 2026'}
                      </span>
                      <h4 className="text-xs font-bold text-slate-900 dark:text-white line-clamp-1">
                        {moduleTitle.trim() || 'Curricular Module Denomination'}
                      </h4>
                      <p className="text-[10px] text-slate-400">
                        {profile.fullName || 'Dr. Djebril Chennoufi'} &bull; {credits} ECTS
                      </p>
                    </div>
                  </div>

                  <Button size="sm" variant="outline" className="h-7 text-[11px] shrink-0" disabled>
                    Enter
                  </Button>
                </div>
              )}

              {/* Readiness & Completion Checklist */}
              <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 bg-slate-50/70 dark:bg-slate-900/50 space-y-2">
                <span className="text-xs font-bold text-slate-900 dark:text-white block">
                  Readiness & Publication Checklist:
                </span>
                <div className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Department & Program Assigned</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Degree Stage & Semester ({yearLevel} &bull; {semester})</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={isCodeValid ? 'text-slate-600 dark:text-slate-400' : 'text-amber-600 font-semibold'}>
                      Module Code Specified
                    </span>
                    {isCodeValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <span className="text-[10px] text-amber-600">Required</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className={isTitleValid ? 'text-slate-600 dark:text-slate-400' : 'text-amber-600 font-semibold'}>
                      Module Title Defined
                    </span>
                    {isTitleValid ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                    ) : (
                      <span className="text-[10px] text-amber-600">Required</span>
                    )}
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-slate-600 dark:text-slate-400">Banner Gradient Theme ({activeTheme.name})</span>
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    type="button"
                    onClick={handlePublishModule}
                    disabled={!isFormValid || isSubmitting}
                    className={`w-full text-xs font-bold py-2 text-white transition-all shadow-md ${
                      isFormValid
                        ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-500/20'
                        : 'bg-slate-400 cursor-not-allowed'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="h-3.5 w-3.5 animate-spin mr-1.5" />
                        <span>Publishing to Curriculum...</span>
                      </>
                    ) : (
                      <>
                        <PlusCircle className="h-3.5 w-3.5 mr-1.5" />
                        <span>Publish Module to Curriculum</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
