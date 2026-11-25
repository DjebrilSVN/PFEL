import React, { useState, useEffect } from 'react';
import {
  Layers,
  PlusCircle,
  Edit3,
  Trash2,
  Search,
  Filter,
  GraduationCap,
  BookOpen,
  Users,
  Building,
  Award,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Shield,
  Clock,
  ArrowRight,
  UserCheck,
  Calendar,
  X,
  FileCheck,
  ChevronDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { SecureDeleteModuleDialog } from '@/components/feedback/SecureDeleteModuleDialog';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import {
  academicService,
  ModuleRecord,
  TeacherAssignmentRecord,
  StudentEnrollmentRecord,
  DepartmentRecord,
  ProgramRecord,
  AcademicYear,
  AcademicSemester,
} from '@/services/academicService';

export const AdminAcademicStructure: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'modules' | 'departments' | 'teachers' | 'enrollments' | 'regulations'>('modules');

  // Data states
  const [modules, setModules] = useState<ModuleRecord[]>([]);
  const [teachers, setTeachers] = useState<TeacherAssignmentRecord[]>([]);
  const [enrollments, setEnrollments] = useState<StudentEnrollmentRecord[]>([]);
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [programs, setPrograms] = useState<ProgramRecord[]>([]);

  // Filtering states for Modules
  const [searchQuery, setSearchQuery] = useState('');
  const [filterDepartment, setFilterDepartment] = useState('ALL');
  const [filterLevel, setFilterLevel] = useState<string>('ALL');
  const [filterSemester, setFilterSemester] = useState<string>('ALL');

  // Modals state
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [isTeacherModalOpen, setIsTeacherModalOpen] = useState(false);
  const [isEnrollModalOpen, setIsEnrollModalOpen] = useState(false);
  const [isDeptModalOpen, setIsDeptModalOpen] = useState(false);
  const [isProgModalOpen, setIsProgModalOpen] = useState(false);
  const [editingModuleId, setEditingModuleId] = useState<string | null>(null);

  // Form states: Program
  const [progName, setProgName] = useState('');
  const [progCode, setProgCode] = useState('');
  const [progDeptId, setProgDeptId] = useState('');
  const [progDegreeType, setProgDegreeType] = useState<'licence' | 'master'>('licence');
  const [progDurationYears, setProgDurationYears] = useState('3');
  const [progTotalCredits, setProgTotalCredits] = useState('180');

  // Form states: New/Edit Module
  const [modCode, setModCode] = useState('');
  const [modName, setModName] = useState('');
  const [modDept, setModDept] = useState('Department of Computer Science');
  const [modLevel, setModLevel] = useState<AcademicYear>('L3');
  const [modSemester, setModSemester] = useState<AcademicSemester>('S2');
  const [modCredits, setModCredits] = useState('4.0');
  const [modCoeff, setModCoeff] = useState('2.0');
  const [modPassingGrade, setModPassingGrade] = useState('10.0');
  const [modEliminationMark, setModEliminationMark] = useState('5.0');
  const [modCompensable, setModCompensable] = useState(true);
  const [modInstructor, setModInstructor] = useState('Dr. Djebril Chennoufi');
  const [modPrereqs, setModPrereqs] = useState('');
  const [modDesc, setModDesc] = useState('');

  // Form states: Teacher Assignment
  const [assignTeacherName, setAssignTeacherName] = useState('Dr. Djebril Chennoufi');
  const [assignStaffId, setAssignStaffId] = useState('FAC-ENG-CS-104');
  const [assignModuleCode, setAssignModuleCode] = useState('CS 302');
  const [assignRole, setAssignRole] = useState<'coordinator' | 'lecturer' | 'lab_instructor' | 'teaching_assistant'>('coordinator');
  const [assignHours, setAssignHours] = useState('4.5');

  // Form states: Student Enrollment
  const [enrStudentName, setEnrStudentName] = useState('');
  const [enrMatriculation, setEnrMatriculation] = useState('');
  const [enrEmail, setEnrEmail] = useState('');
  const [enrDept, setEnrDept] = useState('Department of Computer Science');
  const [enrSpecialty, setEnrSpecialty] = useState('Computer Science & Software Foundations');
  const [enrLevel, setEnrLevel] = useState<AcademicYear>('L3');
  const [enrSemester, setEnrSemester] = useState<AcademicSemester>('S2');

  // Form states: Department
  const [deptName, setDeptName] = useState('');
  const [deptCode, setDeptCode] = useState('');
  const [deptFaculty, setDeptFaculty] = useState('Faculty of Engineering & Technology');
  const [deptHOD, setDeptHOD] = useState('');

  // Clean filter states for Departments & Programs tab
  const [deptProgSearch, setDeptProgSearch] = useState('');
  const [selectedDeptFilter, setSelectedDeptFilter] = useState<string>('ALL');
  const [degreeStageFilter, setDegreeStageFilter] = useState<'ALL' | 'licence' | 'master'>('ALL');
  const [teacherAssignSearch, setTeacherAssignSearch] = useState('');
  const [delibConfig, setDelibConfig] = useState(() => academicService.getAnnualDeliberationConfig());
  const [delibResults, setDelibResults] = useState<Array<{
    studentId: string;
    studentName: string;
    fromYear: string;
    toYear: string;
    s1Avg: number;
    s2Avg: number;
    annualAvg: number;
    passed: boolean;
  }> | null>(null);
  const [isRunningDelib, setIsRunningDelib] = useState(false);

  // Feedback states
  const [notification, setNotification] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Load data on mount
  useEffect(() => {
    loadAllData();
  }, []);

  const loadAllData = async () => {
    const [mods, teach, enrs, depts, progs] = await Promise.all([
      academicService.getModules(),
      academicService.getTeacherAssignments(),
      academicService.getStudentEnrollments(),
      academicService.getDepartmentsList(),
      academicService.getProgramsList(),
    ]);
    setModules(mods);
    setTeachers(teach);
    setEnrollments(enrs);
    setDepartments(depts);
    setPrograms(progs);
  };

  const showNotification = (type: 'success' | 'error', message: string) => {
    setNotification({ type, message });
    setTimeout(() => setNotification(null), 4000);
  };

  // -------------------------------------------------------------
  // MODULES HANDLERS
  // -------------------------------------------------------------
  const handleOpenCreateModule = () => {
    setEditingModuleId(null);
    setModCode('');
    setModName('');
    setModDept('Department of Computer Science');
    setModLevel('L3');
    setModSemester('S2');
    setModCredits('4.0');
    setModCoeff('2.0');
    setModPassingGrade('10.0');
    setModEliminationMark('5.0');
    setModCompensable(true);
    setModInstructor('Dr. Djebril Chennoufi');
    setModPrereqs('');
    setModDesc('');
    setIsModuleModalOpen(true);
  };

  const handleOpenEditModule = (mod: ModuleRecord) => {
    setEditingModuleId(mod.id);
    setModCode(mod.code);
    setModName(mod.name);
    setModDept(mod.departmentName);
    setModLevel(mod.level);
    setModSemester(mod.semester);
    setModCredits(mod.credits.toString());
    setModCoeff(mod.coefficient.toString());
    setModPassingGrade(mod.passingGrade.toString());
    setModEliminationMark(mod.eliminationMark.toString());
    setModCompensable(mod.isCompensable);
    setModInstructor(mod.leadInstructor);
    setModPrereqs(mod.prerequisiteCodes.join(', '));
    setModDesc(mod.description || '');
    setIsModuleModalOpen(true);
  };

  const handleSaveModule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modCode.trim() || !modName.trim()) {
      showNotification('error', 'Module code and title are required.');
      return;
    }

    const prereqsArray = modPrereqs
      .split(',')
      .map((p) => p.trim())
      .filter((p) => p.length > 0);

    if (editingModuleId) {
      // Update existing
      const res = await academicService.updateModule(editingModuleId, {
        code: modCode.trim().toUpperCase(),
        name: modName.trim(),
        departmentName: modDept,
        level: modLevel,
        semester: modSemester,
        credits: parseFloat(modCredits) || 4.0,
        coefficient: parseFloat(modCoeff) || 2.0,
        passingGrade: parseFloat(modPassingGrade) || 10.0,
        eliminationMark: parseFloat(modEliminationMark) || 5.0,
        isCompensable: modCompensable,
        leadInstructor: modInstructor.trim(),
        prerequisiteCodes: prereqsArray,
        description: modDesc.trim(),
      });
      if (res.success) {
        showNotification('success', `Module ${modCode.toUpperCase()} updated successfully.`);
      } else {
        showNotification('error', res.error || 'Update failed.');
      }
    } else {
      // Create new
      const res = await academicService.createModule({
        code: modCode.trim().toUpperCase(),
        name: modName.trim(),
        departmentId: modDept.toLowerCase().replace(/\s+/g, '-'),
        departmentName: modDept,
        level: modLevel,
        semester: modSemester,
        credits: parseFloat(modCredits) || 4.0,
        coefficient: parseFloat(modCoeff) || 2.0,
        passingGrade: parseFloat(modPassingGrade) || 10.0,
        eliminationMark: parseFloat(modEliminationMark) || 5.0,
        isCompensable: modCompensable,
        hasEliminationMark: true,
        prerequisiteCodes: prereqsArray,
        leadInstructor: modInstructor.trim(),
        description: modDesc.trim(),
      });
      if (res.success) {
        showNotification('success', `Module ${modCode.toUpperCase()} created successfully.`);
      } else {
        showNotification('error', res.error || 'Creation failed.');
      }
    }

    setIsModuleModalOpen(false);
    await loadAllData();
  };

  // Secure Delete Module State
  const [deleteTargetModule, setDeleteTargetModule] = useState<{
    id: string;
    code: string;
    title: string;
    department?: string;
  } | null>(null);

  const handleConfirmDeleteModule = async () => {
    if (!deleteTargetModule) return;
    const res = await academicService.deleteModule(deleteTargetModule.id);
    if (res.success) {
      showNotification('success', `Module ${deleteTargetModule.code} permanently deleted.`);
      await loadAllData();
    } else {
      showNotification('error', res.error || 'Delete failed.');
    }
  };

  // -------------------------------------------------------------
  // TEACHER ASSIGNMENT HANDLERS
  // -------------------------------------------------------------
  const handleSaveTeacherAssignment = async (e: React.FormEvent) => {
    e.preventDefault();
    const matchingModule = modules.find((m) => m.code === assignModuleCode) || modules[0];

    const res = await academicService.createTeacherAssignment({
      teacherId: `fac-${Date.now().toString().slice(-4)}`,
      teacherName: assignTeacherName.trim(),
      staffId: assignStaffId.trim(),
      moduleId: matchingModule ? matchingModule.id : 'mod-cs302',
      moduleCode: assignModuleCode,
      moduleTitle: matchingModule ? matchingModule.name : 'Curricular Module',
      roleInModule: assignRole,
      academicYear: '2025/2026',
      weeklyHours: parseFloat(assignHours) || 4.5,
    });

    if (res.success) {
      showNotification('success', `Assigned ${assignTeacherName} to ${assignModuleCode}.`);
      setIsTeacherModalOpen(false);
      await loadAllData();
    } else {
      showNotification('error', res.error || 'Assignment failed.');
    }
  };

  const handleDeleteTeacherAssignment = async (id: string, teacherName: string, moduleCode: string) => {
    if (confirm(`Remove allocation for ${teacherName} on ${moduleCode}?`)) {
      const res = await academicService.deleteTeacherAssignment(id);
      if (res.success) {
        showNotification('success', 'Teacher allocation removed.');
        await loadAllData();
      }
    }
  };

  // -------------------------------------------------------------
  // STUDENT ENROLLMENT HANDLERS
  // -------------------------------------------------------------
  const handleSaveStudentEnrollment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!enrStudentName.trim() || !enrMatriculation.trim()) {
      showNotification('error', 'Student name and Matriculation ID are required.');
      return;
    }

    const res = await academicService.createStudentEnrollment({
      studentId: `std-${Date.now().toString().slice(-5)}`,
      studentName: enrStudentName.trim(),
      matriculationId: enrMatriculation.trim().toUpperCase(),
      email: enrEmail.trim() || `${enrMatriculation.toLowerCase()}@student.university.edu`,
      department: enrDept,
      specialtyName: enrSpecialty,
      level: enrLevel,
      semester: enrSemester,
      status: 'enrolled',
    });

    if (res.success) {
      showNotification('success', `Student ${enrStudentName} enrolled into ${enrLevel} • ${enrSemester}.`);
      setIsEnrollModalOpen(false);
      await loadAllData();
    } else {
      showNotification('error', res.error || 'Enrollment failed.');
    }
  };

  const handleUpdateStudentStatus = async (id: string, newStatus: StudentEnrollmentRecord['status']) => {
    const res = await academicService.updateStudentEnrollmentStatus(id, newStatus);
    if (res.success) {
      showNotification('success', `Status updated to "${newStatus}".`);
      await loadAllData();
    }
  };

  // -------------------------------------------------------------
  // DEPARTMENT & PROGRAM HANDLERS
  // -------------------------------------------------------------
  const handleSaveDepartment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!deptName.trim() || !deptCode.trim()) {
      showNotification('error', 'Department name and code are required.');
      return;
    }

    const res = await academicService.createDepartment({
      name: deptName.trim(),
      code: deptCode.trim().toUpperCase(),
      facultyName: deptFaculty,
      headOfDepartment: deptHOD.trim() || 'Dr. Academic Chair',
    });

    if (res.success) {
      showNotification('success', `Department "${deptName}" created.`);
      setIsDeptModalOpen(false);
      setDeptName('');
      setDeptCode('');
      await loadAllData();
    }
  };

  const handleDeleteDepartment = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete department "${name}"?`)) return;
    const res = await academicService.deleteDepartment(id);
    if (res.success) {
      showNotification('success', `Department "${name}" deleted.`);
      await loadAllData();
    } else {
      showNotification('error', res.error || 'Failed to delete department.');
    }
  };

  const handleSaveProgram = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!progName.trim() || !progCode.trim()) {
      showNotification('error', 'Program name and code are required.');
      return;
    }

    const dept = departments.find((d) => d.id === progDeptId) || departments[0];
    const res = await academicService.createProgram({
      name: progName.trim(),
      code: progCode.trim().toUpperCase(),
      departmentId: dept ? dept.id : 'dept-cs',
      departmentName: dept ? dept.name : 'Department of Computer Science',
      degreeType: progDegreeType,
      durationYears: parseInt(progDurationYears) || (progDegreeType === 'licence' ? 3 : 2),
      totalCredits: parseInt(progTotalCredits) || (progDegreeType === 'licence' ? 180 : 120),
    });

    if (res.success) {
      showNotification('success', `Field/Program "${progName}" created.`);
      setIsProgModalOpen(false);
      setProgName('');
      setProgCode('');
      await loadAllData();
    } else {
      showNotification('error', res.error || 'Failed to create program.');
    }
  };

  const handleDeleteProgram = async (id: string, name: string) => {
    if (!window.confirm(`Are you sure you want to delete program "${name}"?`)) return;
    const res = await academicService.deleteProgram(id);
    if (res.success) {
      showNotification('success', `Program "${name}" deleted.`);
      await loadAllData();
    } else {
      showNotification('error', res.error || 'Failed to delete program.');
    }
  };

  // Filtered modules list
  const filteredModules = modules.filter((mod) => {
    const matchesSearch =
      mod.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      mod.leadInstructor.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesDept = filterDepartment === 'ALL' || mod.departmentName.includes(filterDepartment);
    const matchesLevel = filterLevel === 'ALL' || mod.level === filterLevel;
    const matchesSemester = filterSemester === 'ALL' || mod.semester === filterSemester;
    return matchesSearch && matchesDept && matchesLevel && matchesSemester;
  });

  // Calculate summary metrics
  const totalCreditsOffered = modules.reduce((acc, m) => acc + m.credits, 0);
  const totalEnrollments = enrollments.length;
  const totalAllocatedTeachers = teachers.length;

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <div className="border-b border-slate-200 dark:border-slate-800 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="h-6 w-6 text-purple-600" />
              University Academic Structure & Governance
            </h1>
            <Badge className="bg-purple-100 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border-purple-200 text-xs">
              LMD Curriculum Engine
            </Badge>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Faculty of Engineering &bull; Office of the Registrar &bull; Academic Year 2025/2026 (Spring Session)
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          {activeTab === 'modules' && (
            <Button
              onClick={handleOpenCreateModule}
              size="sm"
              className="bg-purple-600 hover:bg-purple-500 text-white gap-1.5 text-xs font-semibold shadow-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Create New Module</span>
            </Button>
          )}

          {activeTab === 'teachers' && (
            <Button
              onClick={() => setIsTeacherModalOpen(true)}
              size="sm"
              className="bg-amber-600 hover:bg-amber-500 text-white gap-1.5 text-xs font-semibold shadow-sm"
            >
              <UserCheck className="h-4 w-4" />
              <span>Allocate Instructor</span>
            </Button>
          )}

          {activeTab === 'enrollments' && (
            <Button
              onClick={() => setIsEnrollModalOpen(true)}
              size="sm"
              className="bg-blue-600 hover:bg-blue-500 text-white gap-1.5 text-xs font-semibold shadow-sm"
            >
              <PlusCircle className="h-4 w-4" />
              <span>Enroll Student</span>
            </Button>
          )}

          {activeTab === 'departments' && (
            <div className="flex items-center gap-2">
              <Button
                onClick={() => setIsDeptModalOpen(true)}
                size="sm"
                className="bg-slate-900 dark:bg-white text-white dark:text-slate-900 hover:bg-slate-800 gap-1.5 text-xs font-semibold shadow-sm"
              >
                <Building className="h-4 w-4" />
                <span>Add Department</span>
              </Button>
              <Button
                onClick={() => {
                  if (departments.length > 0 && !progDeptId) {
                    setProgDeptId(departments[0].id);
                  }
                  setIsProgModalOpen(true);
                }}
                size="sm"
                className="bg-purple-600 hover:bg-purple-500 text-white gap-1.5 text-xs font-semibold shadow-sm"
              >
                <PlusCircle className="h-4 w-4" />
                <span>Add Field / Program</span>
              </Button>
            </div>
          )}
        </div>
      </div>

      {/* Floating Notification */}
      {notification && (
        <div
          className={`p-3.5 rounded-xl border text-xs flex items-center justify-between ${notification.type === 'success'
            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-300 dark:border-emerald-700/50 text-emerald-800 dark:text-emerald-200'
            : 'bg-red-50 dark:bg-red-950/40 border-red-300 dark:border-red-700/50 text-red-800 dark:text-red-200'
            }`}
        >
          <div className="flex items-center gap-2">
            {notification.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            ) : (
              <AlertCircle className="h-4 w-4 text-red-600 dark:text-red-400" />
            )}
            <span>{notification.message}</span>
          </div>
          <button onClick={() => setNotification(null)} className="text-slate-400 hover:text-slate-600">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Institutional Metric Counters */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{modules.length}</p>
              <p className="text-xs text-slate-500">Curricular Modules ({totalCreditsOffered} ECTS)</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-blue-500/10 text-blue-600 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Building className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{departments.length}</p>
              <p className="text-xs text-slate-500">Departments & Institutes</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
              <UserCheck className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{totalAllocatedTeachers}</p>
              <p className="text-xs text-slate-500">Teaching Allocations</p>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
          <CardContent className="p-4 flex items-center gap-3">
            <div className="h-10 w-10 rounded-xl bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
            <div>
              <p className="text-xl font-bold text-slate-900 dark:text-white">{totalEnrollments}</p>
              <p className="text-xs text-slate-500">Enrolled Student Cohort</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Main Tab Navigation */}
      <div className="flex border-b border-slate-200 dark:border-slate-800 overflow-x-auto space-x-1 sm:space-x-2 text-xs font-semibold">
        <button
          onClick={() => setActiveTab('modules')}
          className={`py-2.5 px-4 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 ${activeTab === 'modules'
            ? 'border-purple-600 text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/20'
            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Curricular Modules ({modules.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('departments')}
          className={`py-2.5 px-4 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 ${activeTab === 'departments'
            ? 'border-purple-600 text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/20'
            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <Building className="h-4 w-4" />
          <span>Departments & Programs ({departments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('teachers')}
          className={`py-2.5 px-4 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 ${activeTab === 'teachers'
            ? 'border-purple-600 text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/20'
            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <UserCheck className="h-4 w-4" />
          <span>Faculty Allocations ({teachers.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('enrollments')}
          className={`py-2.5 px-4 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 ${activeTab === 'enrollments'
            ? 'border-purple-600 text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/20'
            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <GraduationCap className="h-4 w-4" />
          <span>Student Cohort Rosters ({enrollments.length})</span>
        </button>

        <button
          onClick={() => setActiveTab('regulations')}
          className={`py-2.5 px-4 rounded-t-lg transition-colors flex items-center gap-1.5 whitespace-nowrap border-b-2 ${activeTab === 'regulations'
            ? 'border-purple-600 text-purple-600 dark:text-purple-400 bg-purple-50/50 dark:bg-purple-950/20'
            : 'border-transparent text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            }`}
        >
          <Shield className="h-4 w-4" />
          <span>LMD Regulations Matrix</span>
        </button>
      </div>

      {/* ========================================================= */}
      {/* TAB 1: CURRICULAR MODULES                                 */}
      {/* ========================================================= */}
      {activeTab === 'modules' && (
        <div className="space-y-4">
          {/* Filter & Search Bar */}
          <div className="p-3.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col md:flex-row items-center justify-between gap-3 text-xs">
            <div className="relative w-full md:w-80">
              <Search className="h-3.5 w-3.5 text-slate-400 absolute left-3 top-2.5" />
              <Input
                type="text"
                placeholder="Search by code, title, or instructor..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 h-8 text-xs bg-slate-50 dark:bg-slate-950 border-slate-200 dark:border-slate-800"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
              <select
                value={filterDepartment}
                onChange={(e) => setFilterDepartment(e.target.value)}
                className="h-8 px-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
              >
                <option value="ALL">All Departments</option>
                <option value="Computer Science">Computer Science</option>
                <option value="Software Engineering">Software Engineering</option>
                <option value="Mathematics">Mathematics</option>
              </select>

              <select
                value={filterLevel}
                onChange={(e) => setFilterLevel(e.target.value)}
                className="h-8 px-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
              >
                <option value="ALL">All Levels</option>
                <option value="L1">L1 (1st Year)</option>
                <option value="L2">L2 (2nd Year)</option>
                <option value="L3">L3 (3rd Year)</option>
                <option value="M1">M1 (Master 1)</option>
                <option value="M2">M2 (Master 2)</option>
              </select>

              <select
                value={filterSemester}
                onChange={(e) => setFilterSemester(e.target.value)}
                className="h-8 px-2.5 rounded-md border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-700 dark:text-slate-300 text-xs focus:outline-none"
              >
                <option value="ALL">All Semesters</option>
                <option value="S1">Semester 1</option>
                <option value="S2">Semester 2</option>
              </select>

              {(searchQuery || filterDepartment !== 'ALL' || filterLevel !== 'ALL' || filterSemester !== 'ALL') && (
                <button
                  onClick={() => {
                    setSearchQuery('');
                    setFilterDepartment('ALL');
                    setFilterLevel('ALL');
                    setFilterSemester('ALL');
                  }}
                  className="text-xs text-purple-600 hover:underline px-2"
                >
                  Clear Filters
                </button>
              )}
            </div>
          </div>

          {/* Modules Table */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                    <TableHead className="w-[110px]">Code</TableHead>
                    <TableHead>Module Title & Department</TableHead>
                    <TableHead className="text-center">LMD Level</TableHead>
                    <TableHead className="text-center">ECTS / Coeff</TableHead>
                    <TableHead className="text-center">LMD Deliberation Rules</TableHead>
                    <TableHead>Lead Instructor</TableHead>
                    <TableHead className="text-center">Enrolled</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredModules.length > 0 ? (
                    filteredModules.map((m) => (
                      <TableRow key={m.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-xs">
                        {/* Code */}
                        <TableCell>
                          <span className="font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950/50 px-2 py-0.5 rounded border border-blue-200 dark:border-blue-900">
                            {m.code}
                          </span>
                        </TableCell>

                        {/* Name & Department */}
                        <TableCell>
                          <div className="font-semibold text-slate-900 dark:text-white">
                            {m.name}
                          </div>
                          <div className="text-[11px] text-slate-500 mt-0.5">
                            {m.departmentName}
                          </div>
                          {m.prerequisiteCodes && m.prerequisiteCodes.length > 0 && (
                            <div className="text-[10px] text-amber-600 dark:text-amber-400 font-mono mt-1">
                              Prereq: {m.prerequisiteCodes.join(', ')}
                            </div>
                          )}
                        </TableCell>

                        {/* Level & Semester */}
                        <TableCell className="text-center">
                          <Badge variant="outline" className="text-[10px] font-mono">
                            {m.level} &bull; {m.semester}
                          </Badge>
                        </TableCell>

                        {/* Credits & Coefficient */}
                        <TableCell className="text-center font-mono">
                          <span className="font-bold text-slate-900 dark:text-slate-100">{m.credits.toFixed(1)}</span>
                          <span className="text-slate-400 mx-1">/</span>
                          <span className="text-slate-600 dark:text-slate-400">c.{m.coefficient.toFixed(1)}</span>
                        </TableCell>

                        {/* LMD Rules */}
                        <TableCell className="text-center">
                          <div className="inline-flex flex-col items-center gap-0.5 text-[10px] font-mono">
                            <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                              Pass &ge; {m.passingGrade.toFixed(2)}
                            </span>
                            <span className="text-red-500">
                              Elim &lt; {m.eliminationMark.toFixed(2)}
                            </span>
                            {m.isCompensable ? (
                              <span className="text-[9px] uppercase px-1 rounded bg-slate-100 dark:bg-slate-800 text-slate-500">
                                Compensable
                              </span>
                            ) : (
                              <span className="text-[9px] uppercase px-1 rounded bg-amber-100 text-amber-800">
                                Non-Compensable
                              </span>
                            )}
                          </div>
                        </TableCell>

                        {/* Lead Instructor */}
                        <TableCell>
                          <div className="font-medium text-slate-800 dark:text-slate-200">
                            {m.leadInstructor}
                          </div>
                          {m.instructorStaffId && (
                            <div className="text-[10px] font-mono text-slate-400">
                              {m.instructorStaffId}
                            </div>
                          )}
                        </TableCell>

                        {/* Enrolled */}
                        <TableCell className="text-center font-mono font-semibold text-slate-700 dark:text-slate-300">
                          {m.enrolledStudentsCount}
                        </TableCell>

                        {/* Actions */}
                        <TableCell className="text-right">
                          <div className="flex items-center justify-end gap-1">
                            <Button
                              onClick={() => handleOpenEditModule(m)}
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-500 hover:text-blue-600"
                              title="Edit Module Parameters"
                            >
                              <Edit3 className="h-3.5 w-3.5" />
                            </Button>
                            <Button
                              onClick={() => setDeleteTargetModule({ id: m.id, code: m.code, title: m.name, department: m.departmentName })}
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40"
                              title="Delete Module Permanently"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                      <TableCell colSpan={8} className="text-center py-8 text-slate-500 text-xs">
                        No curricular modules match your filter criteria.
                      </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 2: DEPARTMENTS & DEGREE PROGRAMS                      */}
      {/* ========================================================= */}
      {activeTab === 'departments' && (() => {
        const q = deptProgSearch.trim().toLowerCase();
        const filteredDepartments = departments.filter(
          (d) =>
            !q ||
            d.name.toLowerCase().includes(q) ||
            d.code.toLowerCase().includes(q) ||
            d.facultyName.toLowerCase().includes(q) ||
            d.headOfDepartment.toLowerCase().includes(q)
        );
        const filteredPrograms = programs
          .filter((p) => {
            const matchesDept =
              selectedDeptFilter === 'ALL' ||
              p.departmentName?.trim().toLowerCase() === selectedDeptFilter.trim().toLowerCase();
            const matchesStage =
              degreeStageFilter === 'ALL' || p.degreeType === degreeStageFilter;
            const matchesQuery =
              !q ||
              p.name.toLowerCase().includes(q) ||
              p.code.toLowerCase().includes(q) ||
              p.departmentName.toLowerCase().includes(q);
            return matchesDept && matchesStage && matchesQuery;
          })
          .sort((a, b) => a.departmentName.localeCompare(b.departmentName) || a.degreeType.localeCompare(b.degreeType));

        return (
          <div className="space-y-6">
            <div>
              <div className="flex items-center justify-between mb-3">
                <div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white">
                    Academic Departments &amp; Research Institutes ({filteredDepartments.length})
                  </h3>
                  <p className="text-xs text-slate-500">Click any department card to filter its degree programs below</p>
                </div>
                <Button
                  onClick={() => setIsDeptModalOpen(true)}
                  size="sm"
                  variant="outline"
                  className="gap-1.5 text-xs font-semibold"
                >
                  <PlusCircle className="h-3.5 w-3.5 text-purple-600" />
                  <span>Add Department</span>
                </Button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {filteredDepartments.map((d) => {
                  const isSelected = selectedDeptFilter.trim().toLowerCase() === d.name.trim().toLowerCase();
                  return (
                    <Card
                      key={d.id}
                      onClick={() => setSelectedDeptFilter(isSelected ? 'ALL' : d.name)}
                      className={`cursor-pointer transition-all ${isSelected
                        ? 'border-purple-500 ring-2 ring-purple-500/20 bg-purple-50/20 dark:bg-purple-950/20 shadow-sm'
                        : 'border-slate-200 dark:border-slate-800 hover:border-purple-300 dark:hover:border-purple-700'
                        }`}
                    >
                      <CardHeader className="p-4 pb-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 min-w-0">
                            <Badge className="bg-purple-100 dark:bg-purple-950 text-purple-700 dark:text-purple-300 border-purple-200 text-xs font-mono shrink-0">
                              {d.code}
                            </Badge>
                            <span className="text-xs text-slate-500 truncate">{d.facultyName}</span>
                          </div>
                          <Button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleDeleteDepartment(d.id, d.name);
                            }}
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-slate-400 hover:text-red-600 shrink-0"
                            title="Delete Department"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <CardTitle className="text-sm font-bold text-slate-900 dark:text-white mt-2">
                          {d.name}
                        </CardTitle>
                        <CardDescription className="text-xs text-slate-500 truncate">
                          Head: <span className="font-semibold text-slate-700 dark:text-slate-300">{d.headOfDepartment}</span>
                        </CardDescription>
                      </CardHeader>
                      <CardContent className="p-4 pt-2">
                        <div className="grid grid-cols-3 gap-2 pt-3 border-t border-slate-100 dark:border-slate-800 text-center text-xs">
                          <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-lg">
                            <span className="block font-bold text-slate-900 dark:text-white">{d.programsCount}</span>
                            <span className="text-[10px] text-slate-500">Programs</span>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-lg">
                            <span className="block font-bold text-slate-900 dark:text-white">{d.modulesCount}</span>
                            <span className="text-[10px] text-slate-500">Modules</span>
                          </div>
                          <div className="bg-slate-50 dark:bg-slate-950 p-2 rounded-lg">
                            <span className="block font-bold text-slate-900 dark:text-white">{d.studentsCount}</span>
                            <span className="text-[10px] text-slate-500">Students</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </div>

            <div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base font-bold text-slate-900 dark:text-white">
                      Accredited Degree Programs &amp; Fields ({filteredPrograms.length})
                    </h3>
                    {selectedDeptFilter !== 'ALL' && (
                      <Badge variant="outline" className="text-[10px] border-purple-300 text-purple-700 bg-purple-50 dark:bg-purple-950/40 dark:text-purple-300 gap-1">
                        <span>{selectedDeptFilter}</span>
                        <button
                          type="button"
                          onClick={() => setSelectedDeptFilter('ALL')}
                          className="ml-1 hover:text-purple-950 font-bold"
                          title="Clear department filter"
                        >
                          &times;
                        </button>
                      </Badge>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">Manage academic fields across Bachelor (L1–L3) and Master (M1–M2) cycles</p>
                </div>
                <Button
                  onClick={() => {
                    const matchedDept = selectedDeptFilter !== 'ALL'
                      ? departments.find((d) => d.name.trim().toLowerCase() === selectedDeptFilter.trim().toLowerCase())
                      : departments[0];
                    if (matchedDept) {
                      setProgDeptId(matchedDept.id);
                    }
                    setIsProgModalOpen(true);
                  }}
                  size="sm"
                  className="bg-purple-600 hover:bg-purple-500 text-white gap-1.5 text-xs font-semibold shadow-sm shrink-0"
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Add Field / Program</span>
                </Button>
              </div>

              <Card className="border-slate-200 dark:border-slate-800 overflow-hidden">
                <CardContent className="p-0">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                        <TableHead>Program Code</TableHead>
                        <TableHead>Program / Field Name</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead className="text-center">Degree Stage</TableHead>
                        <TableHead className="text-center">Duration</TableHead>
                        <TableHead className="text-center">Total Credits</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredPrograms.length === 0 ? (
                        <TableRow>
                          <TableCell colSpan={7} className="text-center py-8 text-xs text-slate-400">
                            No degree programs match the selected department or cycle filter.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredPrograms.map((p) => (
                          <TableRow key={p.id} className="text-xs hover:bg-slate-50/70 dark:hover:bg-slate-900/40">
                            <TableCell className="font-mono font-bold text-purple-600">
                              {p.code}
                            </TableCell>
                            <TableCell className="font-semibold text-slate-900 dark:text-white">
                              {p.name}
                            </TableCell>
                            <TableCell>
                              <button
                                type="button"
                                onClick={() => setSelectedDeptFilter(p.departmentName)}
                                className="text-xs text-slate-600 dark:text-slate-300 hover:text-purple-600 underline-offset-2 hover:underline text-left"
                              >
                                {p.departmentName}
                              </button>
                            </TableCell>
                            <TableCell className="text-center">
                              <Badge
                                variant="outline"
                                className={`uppercase text-[10px] font-mono ${p.degreeType === 'master'
                                  ? 'bg-indigo-50 text-indigo-700 border-indigo-300 dark:bg-indigo-950 dark:text-indigo-300'
                                  : 'bg-emerald-50 text-emerald-700 border-emerald-300 dark:bg-emerald-950 dark:text-emerald-300'
                                  }`}
                              >
                                {p.degreeType === 'licence' ? 'Licence (L1–L3)' : 'Master (M1–M2)'}
                              </Badge>
                            </TableCell>
                            <TableCell className="text-center font-mono">
                              {p.durationYears} Years
                            </TableCell>
                            <TableCell className="text-center font-mono font-bold text-slate-800 dark:text-slate-200">
                              {p.totalCredits} ECTS
                            </TableCell>
                            <TableCell className="text-right">
                              <Button
                                onClick={() => handleDeleteProgram(p.id, p.name)}
                                variant="ghost"
                                size="icon"
                                className="h-7 w-7 text-slate-400 hover:text-red-600"
                                title="Delete Program"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </Button>
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </CardContent>
              </Card>
            </div>
          </div>
        );
      })()}

      {/* ========================================================= */}
      {/* TAB 3: FACULTY & TEACHER ALLOCATIONS                       */}
      {/* ========================================================= */}
      {activeTab === 'teachers' && (() => {
        const tq = teacherAssignSearch.trim().toLowerCase();
        const filteredTeachers = teachers.filter(
          (t) =>
            !tq ||
            t.teacherName.toLowerCase().includes(tq) ||
            (t.staffId || '').toLowerCase().includes(tq) ||
            (t.moduleCode || '').toLowerCase().includes(tq) ||
            (t.moduleTitle || '').toLowerCase().includes(tq) ||
            (t.roleInModule || '').toLowerCase().includes(tq)
        );
        return (
          <div className="space-y-4">
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <CardTitle className="text-base text-slate-900 dark:text-white">
                    Faculty Teaching Assignments &amp; Module Coordinators ({filteredTeachers.length})
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    Official instructional allocations authorized for Spring Session 2026.
                  </CardDescription>
                </div>
                <div className="relative w-full sm:w-72">
                  <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
                  <Input
                    value={teacherAssignSearch}
                    onChange={(e) => setTeacherAssignSearch(e.target.value)}
                    placeholder="Search instructor, staff ID, or module..."
                    className="text-xs pl-9 h-8 bg-slate-50 dark:bg-slate-950"
                  />
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                      <TableHead>Instructor Name &amp; Staff ID</TableHead>
                      <TableHead>Assigned Module</TableHead>
                      <TableHead className="text-center">Teaching Role</TableHead>
                      <TableHead className="text-center">Weekly Load</TableHead>
                      <TableHead className="text-center">Academic Year</TableHead>
                      <TableHead className="text-right">Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredTeachers.length === 0 ? (
                      <TableRow>
                        <TableCell colSpan={6} className="text-center py-8 text-xs text-slate-400">
                          No faculty assignments match your search.
                        </TableCell>
                      </TableRow>
                    ) : (
                      filteredTeachers.map((t) => (
                        <TableRow key={t.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                          <TableCell>
                            <div className="font-bold text-slate-900 dark:text-white">{t.teacherName}</div>
                            <div className="text-[10px] font-mono text-slate-500">{t.staffId}</div>
                          </TableCell>
                          <TableCell>
                            <span className="font-mono font-bold text-blue-600 dark:text-blue-400 mr-2">
                              {t.moduleCode}
                            </span>
                            <span className="text-slate-700 dark:text-slate-300 font-medium">
                              {t.moduleTitle}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge
                              variant="outline"
                              className={`text-[10px] uppercase font-mono ${t.roleInModule === 'coordinator'
                                ? 'bg-amber-50 text-amber-700 border-amber-300'
                                : 'bg-slate-50 text-slate-700'
                                }`}
                            >
                              {t.roleInModule.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell className="text-center font-mono">
                            {t.weeklyHours.toFixed(1)} hrs/wk
                          </TableCell>
                          <TableCell className="text-center font-mono text-slate-500">
                            {t.academicYear}
                          </TableCell>
                          <TableCell className="text-right">
                            <Button
                              onClick={() => handleDeleteTeacherAssignment(t.id, t.teacherName, t.moduleCode)}
                              variant="ghost"
                              size="icon"
                              className="h-7 w-7 text-slate-400 hover:text-red-600"
                              title="Remove Assignment"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </CardContent>
            </Card>
          </div>
        );
      })()}

      {/* ========================================================= */}
      {/* TAB 4: STUDENT COHORT ROSTERS                             */}
      {/* ========================================================= */}
      {activeTab === 'enrollments' && (
        <div className="space-y-4">
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 border-b">
              <CardTitle className="text-base text-slate-900 dark:text-white">
                Active Student Enrollment Records & Cohort Allocations
              </CardTitle>
              <CardDescription className="text-xs text-slate-500">
                Official registry of matriculated students linked to degree programs and semesters.
              </CardDescription>
            </CardHeader>
            <CardContent className="p-0">
              <Table>
                <TableHeader>
                  <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                    <TableHead>Student Name & Email</TableHead>
                    <TableHead>Matriculation ID</TableHead>
                    <TableHead>Department & Specialty</TableHead>
                    <TableHead className="text-center">LMD Cohort</TableHead>
                    <TableHead className="text-center">Registration Status</TableHead>
                    <TableHead className="text-right">Status Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {enrollments.map((e) => (
                    <TableRow key={e.id} className="text-xs hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                      <TableCell>
                        <div className="font-bold text-slate-900 dark:text-white">{e.studentName}</div>
                        <div className="text-[11px] text-slate-500">{e.email}</div>
                      </TableCell>
                      <TableCell className="font-mono font-semibold text-blue-600 dark:text-blue-400">
                        {e.matriculationId}
                      </TableCell>
                      <TableCell>
                        <div className="text-slate-800 dark:text-slate-200 font-medium">{e.department}</div>
                        <div className="text-[11px] text-slate-500">{e.specialtyName}</div>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge variant="outline" className="font-mono text-[10px]">
                          {e.level} &bull; {e.semester}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-center">
                        <Badge
                          className={`text-[10px] uppercase font-mono ${e.status === 'enrolled'
                            ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            : e.status === 'completed'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                            }`}
                        >
                          {e.status}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex items-center justify-end gap-1">
                          {e.status !== 'completed' && (
                            <Button
                              onClick={() => handleUpdateStudentStatus(e.id, 'completed')}
                              variant="outline"
                              size="sm"
                              className="h-6 text-[10px] px-2"
                            >
                              Mark Completed
                            </Button>
                          )}
                          {e.status !== 'enrolled' && (
                            <Button
                              onClick={() => handleUpdateStudentStatus(e.id, 'enrolled')}
                              variant="outline"
                              size="sm"
                              className="h-6 text-[10px] px-2"
                            >
                              Re-Enroll
                            </Button>
                          )}
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ========================================================= */}
      {/* TAB 5: LMD REGULATIONS MATRIX                             */}
      {/* ========================================================= */}
      {activeTab === 'regulations' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="p-4 pb-2">
                <div className="h-8 w-8 rounded-lg bg-emerald-500/10 text-emerald-600 flex items-center justify-center mb-2">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                  Module Validation ($\ge 10.00$)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                A module is permanently validated and its ECTS credits are acquired if the continuous assessment + exam weighted mark is greater than or equal to 10.00 / 20.00.
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="p-4 pb-2">
                <div className="h-8 w-8 rounded-lg bg-red-500/10 text-red-600 flex items-center justify-center mb-2">
                  <AlertCircle className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                  Elimination Mark ($&lt; 5.00$)
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                Any final mark below 5.00 / 20.00 constitutes an eliminatory grade (*note éliminatoire*). It prevents compensation across the semester and compels the student to sit for the resit session (*rattrapage*).
              </CardContent>
            </Card>

            <Card className="border-slate-200 dark:border-slate-800">
              <CardHeader className="p-4 pb-2">
                <div className="h-8 w-8 rounded-lg bg-purple-500/10 text-purple-600 flex items-center justify-center mb-2">
                  <Shield className="h-4 w-4" />
                </div>
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                  Semester Compensation
                </CardTitle>
              </CardHeader>
              <CardContent className="p-4 pt-1 text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                If the overall weighted semester average is $\ge 10.00$ / 20.00 with no elimination mark, the semester is validated by compensation (*acquis par compensation*), granting all 30 ECTS credits.
              </CardContent>
            </Card>
          </div>

          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 border-b">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                Official Credit Thresholds & Degree Progression Architecture
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 text-xs space-y-3">
              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">Licence Degree (L1 &rarr; L2 &rarr; L3)</span>
                  <p className="text-slate-500 text-[11px]">3 Academic Years &bull; 6 Semesters (S1 to S6)</p>
                </div>
                <Badge className="bg-blue-600 text-white font-mono">180 ECTS Total</Badge>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">Master Degree (M1 &rarr; M2)</span>
                  <p className="text-slate-500 text-[11px]">2 Academic Years &bull; 4 Semesters (S1 to S4) + Defense Dissertation</p>
                </div>
                <Badge className="bg-purple-600 text-white font-mono">120 ECTS Total</Badge>
              </div>

              <div className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800">
                <div>
                  <span className="font-bold text-slate-900 dark:text-white">Annual Progression Debt Gate</span>
                  <p className="text-slate-500 text-[11px]">Minimum credits required to advance with debts (*admission avec dettes*)</p>
                </div>
                <Badge variant="outline" className="font-mono text-amber-600 border-amber-300">
                  Min 45 / 60 ECTS per year
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Annual Automatic Promotion & Fixed Deliberation Date */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 border-b flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
                  Annual Progression Scheduler (Both Semesters Avg &ge; 10.00)
                </CardTitle>
                <CardDescription className="text-xs text-slate-500">
                  Automatically calculates (S1 + S2) / 2 on the fixed annual deliberation date and advances passing students to the next academic year.
                </CardDescription>
              </div>
              <Button
                size="sm"
                disabled={isRunningDelib}
                onClick={async () => {
                  setIsRunningDelib(true);
                  try {
                    const res = await academicService.runAnnualPromotionDeliberation({ forceRun: true });
                    setDelibResults(res.results);
                    loadAllData();
                  } finally {
                    setIsRunningDelib(false);
                  }
                }}
                className="bg-purple-600 hover:bg-purple-700 text-white text-xs gap-1.5 shrink-0"
              >
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>{isRunningDelib ? 'Calculating...' : 'Run Annual Promotion Now'}</span>
              </Button>
            </CardHeader>
            <CardContent className="p-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-semibold block mb-1">Deliberation Month</label>
                  <select
                    value={delibConfig.month}
                    onChange={(e) => {
                      const next = { ...delibConfig, month: Number(e.target.value) };
                      setDelibConfig(next);
                      academicService.setAnnualDeliberationConfig(next);
                    }}
                    className="w-full h-8 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2"
                  >
                    {[
                      'January', 'February', 'March', 'April', 'May', 'June',
                      'July', 'August', 'September', 'October', 'November', 'December',
                    ].map((m, idx) => (
                      <option key={m} value={idx + 1}>{m}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-semibold block mb-1">Day of Month</label>
                  <Input
                    type="number"
                    min={1}
                    max={31}
                    value={delibConfig.day}
                    onChange={(e) => {
                      const next = { ...delibConfig, day: Math.min(31, Math.max(1, Number(e.target.value) || 20)) };
                      setDelibConfig(next);
                      academicService.setAnnualDeliberationConfig(next);
                    }}
                    className="h-8 text-xs font-mono"
                  />
                </div>
                <div className="flex items-end">
                  <Button
                    type="button"
                    size="sm"
                    variant={delibConfig.autoRunEnabled ? 'default' : 'outline'}
                    onClick={() => {
                      const next = { ...delibConfig, autoRunEnabled: !delibConfig.autoRunEnabled };
                      setDelibConfig(next);
                      academicService.setAnnualDeliberationConfig(next);
                    }}
                    className={`w-full h-8 text-xs ${delibConfig.autoRunEnabled ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}`}
                  >
                    {delibConfig.autoRunEnabled ? 'Auto-Promote Enabled' : 'Auto-Promote Paused'}
                  </Button>
                </div>
              </div>

              {delibResults && (
                <div className="border border-slate-200 dark:border-slate-800 rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                        <TableHead>Student</TableHead>
                        <TableHead className="text-center">S1 Avg</TableHead>
                        <TableHead className="text-center">S2 Avg</TableHead>
                        <TableHead className="text-center">Annual Avg</TableHead>
                        <TableHead className="text-center">Year Progression</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {delibResults.map((r) => (
                        <TableRow key={r.studentId} className="text-xs">
                          <TableCell className="font-semibold">{r.studentName}</TableCell>
                          <TableCell className="text-center font-mono">{r.s1Avg.toFixed(2)}</TableCell>
                          <TableCell className="text-center font-mono">{r.s2Avg.toFixed(2)}</TableCell>
                          <TableCell className={`text-center font-mono font-bold ${r.passed ? 'text-emerald-600' : 'text-red-600'}`}>
                            {r.annualAvg.toFixed(2)} / 20
                          </TableCell>
                          <TableCell className="text-center">
                            <Badge variant="outline" className={`text-[10px] font-mono ${r.passed ? 'border-emerald-300 text-emerald-700 bg-emerald-50' : 'border-red-300 text-red-700 bg-red-50'}`}>
                              {r.passed ? `${r.fromYear} → ${r.toYear} (Passed)` : `${r.fromYear} (Retained)`}
                            </Badge>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      )}

      {/* ========================================================= */}
      {/* DIALOG: CREATE / EDIT MODULE                              */}
      {/* ========================================================= */}
      <Dialog open={isModuleModalOpen} onOpenChange={setIsModuleModalOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              {editingModuleId ? 'Edit Curricular Module' : 'Create New Curricular Module'}
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Configure official LMD course parameters, credits, coefficients, and prerequisites.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveModule} className="space-y-3.5 mt-2">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Module Code *
                </label>
                <Input
                  type="text"
                  placeholder="Module code"
                  value={modCode}
                  onChange={(e) => setModCode(e.target.value)}
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Department *
                </label>
                <select
                  value={modDept}
                  onChange={(e) => setModDept(e.target.value)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
                >
                  <option value="Department of Computer Science">Department of Computer Science</option>
                  <option value="Software Engineering Institute">Software Engineering Institute</option>
                  <option value="Department of Mathematics">Department of Mathematics</option>
                  <option value="Department of Electrical & Computer Engineering">Department of Electrical & Computer Engineering</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Module Title *
              </label>
              <Input
                type="text"
                placeholder="Module title"
                value={modName}
                onChange={(e) => setModName(e.target.value)}
                className="h-8 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-4 gap-2">
              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  LMD Level
                </label>
                <select
                  value={modLevel}
                  onChange={(e) => setModLevel(e.target.value as any)}
                  className="w-full h-8 px-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 font-mono"
                >
                  <option value="L1">L1</option>
                  <option value="L2">L2</option>
                  <option value="L3">L3</option>
                  <option value="M1">M1</option>
                  <option value="M2">M2</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Semester
                </label>
                <select
                  value={modSemester}
                  onChange={(e) => setModSemester(e.target.value as any)}
                  className="w-full h-8 px-1.5 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 font-mono"
                >
                  <option value="S1">S1</option>
                  <option value="S2">S2</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Credits (ECTS)
                </label>
                <Input
                  type="number"
                  step="0.5"
                  value={modCredits}
                  onChange={(e) => setModCredits(e.target.value)}
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Coefficient
                </label>
                <Input
                  type="number"
                  step="0.5"
                  value={modCoeff}
                  onChange={(e) => setModCoeff(e.target.value)}
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Passing Grade (out of 20)
                </label>
                <Input
                  type="number"
                  step="0.25"
                  value={modPassingGrade}
                  onChange={(e) => setModPassingGrade(e.target.value)}
                  className="h-8 text-xs font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Elimination Mark (out of 20)
                </label>
                <Input
                  type="number"
                  step="0.25"
                  value={modEliminationMark}
                  onChange={(e) => setModEliminationMark(e.target.value)}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Lead Instructor
                </label>
                <Input
                  type="text"
                  placeholder="Instructor full name"
                  value={modInstructor}
                  onChange={(e) => setModInstructor(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Prerequisites (comma-separated)
                </label>
                <Input
                  type="text"
                  placeholder="Prerequisite module codes"
                  value={modPrereqs}
                  onChange={(e) => setModPrereqs(e.target.value)}
                  className="h-8 text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Course Syllabus Description
              </label>
              <textarea
                rows={2}
                placeholder="Overview of topics, labs, and objectives..."
                value={modDesc}
                onChange={(e) => setModDesc(e.target.value)}
                className="w-full p-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsModuleModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                {editingModuleId ? 'Save Changes' : 'Create Module'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ========================================================= */}
      {/* DIALOG: ALLOCATE INSTRUCTOR                               */}
      {/* ========================================================= */}
      <Dialog open={isTeacherModalOpen} onOpenChange={setIsTeacherModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              Allocate Instructor to Module
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Assign teaching staff to curricular modules for the current academic session.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveTeacherAssignment} className="space-y-3 mt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Instructor Full Name *
              </label>
              <Input
                type="text"
                value={assignTeacherName}
                onChange={(e) => setAssignTeacherName(e.target.value)}
                placeholder="Instructor full name"
                className="h-8 text-xs"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Staff ID Number *
              </label>
              <Input
                type="text"
                value={assignStaffId}
                onChange={(e) => setAssignStaffId(e.target.value)}
                placeholder="Staff ID"
                className="h-8 text-xs font-mono"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Target Module *
                </label>
                <select
                  value={assignModuleCode}
                  onChange={(e) => setAssignModuleCode(e.target.value)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 font-mono"
                >
                  {modules.map((m) => (
                    <option key={m.id} value={m.code}>
                      {m.code} - {m.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Instructional Role *
                </label>
                <select
                  value={assignRole}
                  onChange={(e) => setAssignRole(e.target.value as any)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950"
                >
                  <option value="coordinator">Module Coordinator</option>
                  <option value="lecturer">Lecturer (Cours)</option>
                  <option value="lab_instructor">Lab Instructor (TP)</option>
                  <option value="teaching_assistant">Teaching Assistant (TD)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Weekly Teaching Load (Hours/Week)
              </label>
              <Input
                type="number"
                step="0.5"
                value={assignHours}
                onChange={(e) => setAssignHours(e.target.value)}
                className="h-8 text-xs font-mono"
                required
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsTeacherModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-amber-600 hover:bg-amber-500 text-white text-xs">
                Save Allocation
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ========================================================= */}
      {/* DIALOG: ENROLL STUDENT IN COHORT                          */}
      {/* ========================================================= */}
      <Dialog open={isEnrollModalOpen} onOpenChange={setIsEnrollModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              Enroll Student into Academic Cohort
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Register a student into an official degree program level and semester.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveStudentEnrollment} className="space-y-3 mt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Student Full Name *
              </label>
              <Input
                type="text"
                value={enrStudentName}
                onChange={(e) => setEnrStudentName(e.target.value)}
                placeholder="Student full name"
                className="h-8 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Matriculation ID *
                </label>
                <Input
                  type="text"
                  value={enrMatriculation}
                  onChange={(e) => setEnrMatriculation(e.target.value)}
                  placeholder="Matriculation ID"
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Student Email
                </label>
                <Input
                  type="email"
                  value={enrEmail}
                  onChange={(e) => setEnrEmail(e.target.value)}
                  placeholder="Student email"
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  LMD Level *
                </label>
                <select
                  value={enrLevel}
                  onChange={(e) => setEnrLevel(e.target.value as any)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 font-mono"
                >
                  <option value="L1">L1 - First Year</option>
                  <option value="L2">L2 - Second Year</option>
                  <option value="L3">L3 - Third Year</option>
                  <option value="M1">M1 - Master 1</option>
                  <option value="M2">M2 - Master 2</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Semester *
                </label>
                <select
                  value={enrSemester}
                  onChange={(e) => setEnrSemester(e.target.value as any)}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 font-mono"
                >
                  <option value="S1">Semester 1</option>
                  <option value="S2">Semester 2</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department
              </label>
              <select
                value={enrDept}
                onChange={(e) => setEnrDept(e.target.value)}
                className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950"
              >
                <option value="Department of Computer Science">Department of Computer Science</option>
                <option value="Software Engineering Institute">Software Engineering Institute</option>
                <option value="Department of Mathematics">Department of Mathematics</option>
              </select>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsEnrollModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-500 text-white text-xs">
                Confirm Enrollment
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ========================================================= */}
      {/* DIALOG: ADD DEPARTMENT                                    */}
      {/* ========================================================= */}
      <Dialog open={isDeptModalOpen} onOpenChange={setIsDeptModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              Create Academic Department
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Establish a new department within the institution's faculty structure.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveDepartment} className="space-y-3 mt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Department Name *
              </label>
              <Input
                type="text"
                value={deptName}
                onChange={(e) => setDeptName(e.target.value)}
                placeholder="Department name"
                className="h-8 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Department Code *
                </label>
                <Input
                  type="text"
                  value={deptCode}
                  onChange={(e) => setDeptCode(e.target.value)}
                  placeholder="Department code"
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Faculty Name
                </label>
                <Input
                  type="text"
                  value={deptFaculty}
                  onChange={(e) => setDeptFaculty(e.target.value)}
                  className="h-8 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Head of Department (HOD)
              </label>
              <Input
                type="text"
                value={deptHOD}
                onChange={(e) => setDeptHOD(e.target.value)}
                placeholder="Instructor full name"
                className="h-8 text-xs"
              />
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsDeptModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                Create Department
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* ========================================================= */}
      {/* DIALOG: ADD PROGRAM / FIELD / DEGREE STAGE                */}
      {/* ========================================================= */}
      <Dialog open={isProgModalOpen} onOpenChange={setIsProgModalOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white">
              Create Degree Field / Program
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500">
              Add an academic field or specialty track across Bachelor (Licence L1–L3) or Master (M1–M2) cycles.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProgram} className="space-y-3 mt-2">
            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Program / Field Name *
              </label>
              <Input
                type="text"
                value={progName}
                onChange={(e) => setProgName(e.target.value)}
                placeholder="Program title"
                className="h-8 text-xs"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Program Code *
                </label>
                <Input
                  type="text"
                  value={progCode}
                  onChange={(e) => setProgCode(e.target.value)}
                  placeholder="Program code"
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Degree Stage / Cycle *
                </label>
                <select
                  value={progDegreeType}
                  onChange={(e) => {
                    const newType = e.target.value as 'licence' | 'master';
                    setProgDegreeType(newType);
                    if (newType === 'licence') {
                      setProgDurationYears('3');
                      setProgTotalCredits('180');
                    } else {
                      setProgDurationYears('2');
                      setProgTotalCredits('120');
                    }
                  }}
                  className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 font-medium"
                >
                  <option value="licence">Bachelor (Licence L1–L3)</option>
                  <option value="master">Master (Master M1–M2)</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                Host Department *
              </label>
              <select
                value={progDeptId}
                onChange={(e) => setProgDeptId(e.target.value)}
                className="w-full h-8 px-2 rounded-md border border-slate-300 dark:border-slate-700 text-xs bg-white dark:bg-slate-950 font-medium"
                required
              >
                {departments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name} ({d.code})
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Duration (Years)
                </label>
                <Input
                  type="number"
                  value={progDurationYears}
                  onChange={(e) => setProgDurationYears(e.target.value)}
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-slate-700 dark:text-slate-300 mb-1">
                  Total ECTS Credits
                </label>
                <Input
                  type="number"
                  value={progTotalCredits}
                  onChange={(e) => setProgTotalCredits(e.target.value)}
                  className="h-8 text-xs font-mono"
                  required
                />
              </div>
            </div>

            <DialogFooter className="pt-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsProgModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-purple-600 hover:bg-purple-500 text-white text-xs">
                Create Field / Program
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* SECURE HIGH-FRICTION MODULE DELETION DIALOG */}
      <SecureDeleteModuleDialog
        open={!!deleteTargetModule}
        onOpenChange={(open) => !open && setDeleteTargetModule(null)}
        moduleCode={deleteTargetModule?.code || ''}
        moduleTitle={deleteTargetModule?.title || ''}
        department={deleteTargetModule?.department}
        onConfirm={handleConfirmDeleteModule}
      />
    </div>
  );
};
