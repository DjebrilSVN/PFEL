import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  GraduationCap,
  Sparkles,
  BookOpen,
  ArrowRight,
  ChevronRight,
  Search,
  CheckCircle2,
  Lock,
  User,
  Clock,
  ShieldCheck,
  Calendar,
  Layers,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { academicService, DepartmentRecord, ProgramRecord } from '@/services/academicService';
import { useCurriculum } from '@/context/CurriculumContext';

// 1. Relational Academic Hierarchy Data Types (LMD: Licence L1-L3, Master M1-M2, Semesters S1-S2)
export type AcademicYear = 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
export type AcademicSemester = 'S1' | 'S2';

export interface CourseItem {
  id: string;
  code: string;
  title: string;
  year: AcademicYear;
  semester: AcademicSemester;
  credits: number;
  term: string;
  instructor: string;
  description: string;
  isEnrolled: boolean;
  requiresKey: boolean;
}

export interface Specialty {
  id: string;
  name: string;
  code: string;
  description: string;
  courses: CourseItem[];
}

export interface Program {
  id: string;
  name: string;
  degreeType: 'Licence' | 'Master';
  availableYears: AcademicYear[];
  specialties: Specialty[];
}

export interface Department {
  id: string;
  name: string;
  code: string;
  faculty: string;
  description: string;
  programs: Program[];
}

export const StudentCourseCatalog: React.FC = () => {
  const [departmentsList, setDepartmentsList] = useState<DepartmentRecord[]>([]);
  const [programsList, setProgramsList] = useState<ProgramRecord[]>([]);
  const { allCourses, isEnrolled, enrollCourse, unenrollCourse } = useCurriculum();

  useEffect(() => {
    loadAcademicData();
  }, []);

  const loadAcademicData = async () => {
    const [depts, progs] = await Promise.all([
      academicService.getDepartmentsList(),
      academicService.getProgramsList(),
    ]);
    setDepartmentsList(depts);
    setProgramsList(progs);
  };

  // Build dynamic academic hierarchy from DB/localStorage and CurriculumContext
  const academicDepartments: Department[] = departmentsList.map((d) => {
    const matchingProgs = programsList.filter(
      (p) => p.departmentId === d.id || p.departmentName.toLowerCase() === d.name.toLowerCase()
    );

    const progsToUse =
      matchingProgs.length > 0
        ? matchingProgs
        : [
            {
              id: `prog-${d.code.toLowerCase()}`,
              name: `${d.name} General Program`,
              code: d.code,
              departmentId: d.id,
              departmentName: d.name,
              degreeType: 'licence' as const,
              durationYears: 3,
              totalCredits: 180,
              specialtiesCount: 1,
            },
          ];

    return {
      id: d.id,
      name: d.name,
      code: d.code,
      faculty: d.facultyName || 'Faculty of Engineering',
      description: `Official programs, research modules, and curriculum under ${d.name}.`,
      programs: progsToUse.map((p) => {
        const isMaster = p.degreeType === 'master';
        const degreeType: 'Licence' | 'Master' = isMaster ? 'Master' : 'Licence';
        const availableYears: AcademicYear[] = isMaster ? ['M1', 'M2'] : ['L1', 'L2', 'L3'];

        const deptCourses = allCourses.filter(
          (c) =>
            c.department.toLowerCase() === d.name.toLowerCase() ||
            c.code.toLowerCase().startsWith(d.code.toLowerCase())
        );

        return {
          id: p.id,
          name: p.name,
          degreeType,
          availableYears,
          specialties: [
            {
              id: `spec-${p.code.toLowerCase()}`,
              name: p.name,
              code: p.code,
              description: `Accredited LMD degree track in ${p.name}.`,
              courses: deptCourses.map((c) => ({
                id: c.id,
                code: c.code,
                title: c.title,
                year: c.year,
                semester: c.semester,
                credits: c.credits,
                term: c.term,
                instructor: c.instructor,
                description: c.description,
                isEnrolled: isEnrolled(c.id),
                requiresKey: c.requiresKey,
              })),
            },
          ],
        };
      }),
    };
  });
  // Navigation Hierarchy States:
  // Step 1: Department
  // Step 2: Course of Study / Program (Licence vs Master)
  // Step 3: Specialty / Track
  // Step 4: Study Year (L1, L2, L3 for Licence | M1, M2 for Master)
  // Step 5: Semester (S1 or S2)
  // Step 6: Available Courses
  const [selectedDept, setSelectedDept] = useState<Department | null>(null);
  const [selectedProgram, setSelectedProgram] = useState<Program | null>(null);
  const [selectedSpecialty, setSelectedSpecialty] = useState<Specialty | null>(null);
  const [selectedYear, setSelectedYear] = useState<AcademicYear | null>(null);
  const [selectedSemester, setSelectedSemester] = useState<AcademicSemester | null>(null);

  // Enrolment Modal States
  const [enrollModalCourse, setEnrollModalCourse] = useState<CourseItem | null>(null);
  const [enrolmentKeyInput, setEnrolmentKeyInput] = useState('');
  const [enrolmentSuccess, setEnrolmentSuccess] = useState(false);
  const [enrolmentError, setEnrolmentError] = useState<string | null>(null);

  const resetToRoot = () => {
    setSelectedDept(null);
    setSelectedProgram(null);
    setSelectedSpecialty(null);
    setSelectedYear(null);
    setSelectedSemester(null);
  };

  const handleEnroll = async () => {
    if (!enrollModalCourse) return;

    if (enrollModalCourse.requiresKey && !enrolmentKeyInput.trim()) {
      setEnrolmentError('This course requires an official enrolment key provided by your department.');
      return;
    }

    const res = await enrollCourse(enrollModalCourse.id, enrolmentKeyInput);
    if (!res.success) {
      setEnrolmentError(res.message);
      return;
    }

    setEnrolmentError(null);
    setEnrolmentSuccess(true);

    setTimeout(() => {
      setEnrolmentSuccess(false);
      setEnrollModalCourse(null);
      setEnrolmentKeyInput('');
    }, 1200);
  };

  // Dynamically resolve courses matching current selection directly from live allCourses
  const currentDeptCourses = selectedDept
    ? allCourses.filter(
        (c) =>
          c.department.toLowerCase() === selectedDept.name.toLowerCase() ||
          c.code.toLowerCase().startsWith(selectedDept.code.toLowerCase())
      )
    : [];

  const availableCourses = currentDeptCourses
    .filter((c) => {
      if (selectedYear && c.year !== selectedYear) return false;
      if (selectedSemester && c.semester !== selectedSemester) return false;
      return true;
    })
    .map((c) => ({
      id: c.id,
      code: c.code,
      title: c.title,
      year: c.year,
      semester: c.semester,
      credits: c.credits,
      term: c.term,
      instructor: c.instructor,
      description: c.description,
      isEnrolled: isEnrolled(c.id),
      requiresKey: c.requiresKey,
    }));

  return (
    <div className="space-y-6">
      {/* Page Title & Breadcrumb Trail */}
      <div className="border-b pb-4 space-y-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-500 font-medium">
          <button
            onClick={resetToRoot}
            className={`hover:text-blue-600 transition-colors ${!selectedDept ? 'font-bold text-slate-900 dark:text-white' : ''}`}
          >
            Academic Departments
          </button>

          {selectedDept && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => {
                  setSelectedProgram(null);
                  setSelectedSpecialty(null);
                  setSelectedYear(null);
                  setSelectedSemester(null);
                }}
                className={`hover:text-blue-600 transition-colors ${!selectedProgram ? 'font-bold text-slate-900 dark:text-white' : ''}`}
              >
                {selectedDept.name}
              </button>
            </>
          )}

          {selectedProgram && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => {
                  setSelectedSpecialty(null);
                  setSelectedYear(null);
                  setSelectedSemester(null);
                }}
                className={`hover:text-blue-600 transition-colors ${!selectedSpecialty ? 'font-bold text-slate-900 dark:text-white' : ''}`}
              >
                {selectedProgram.name}
              </button>
            </>
          )}

          {selectedSpecialty && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => {
                  setSelectedYear(null);
                  setSelectedSemester(null);
                }}
                className={`hover:text-blue-600 transition-colors ${!selectedYear ? 'font-bold text-slate-900 dark:text-white' : ''}`}
              >
                {selectedSpecialty.name}
              </button>
            </>
          )}

          {selectedYear && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <button
                onClick={() => setSelectedSemester(null)}
                className={`hover:text-blue-600 transition-colors ${!selectedSemester ? 'font-bold text-blue-600' : ''}`}
              >
                Year: {selectedYear}
              </button>
            </>
          )}

          {selectedSemester && (
            <>
              <ChevronRight className="h-3 w-3 text-slate-400" />
              <span className="font-bold text-slate-900 dark:text-white">
                Semester: {selectedSemester}
              </span>
            </>
          )}
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Course Catalog & Enrolment
            </h1>
            <p className="text-sm text-slate-500">
              Select department, degree program, specialty track, academic year (L1–L3 or M1–M2), and semester (S1/S2).
            </p>
          </div>

          <Button asChild variant="outline" size="sm" className="text-xs">
            <Link to="/student/courses">Back to My Enrolled Courses</Link>
          </Button>
        </div>
      </div>

      {/* STEP 1: Select Department */}
      {!selectedDept && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <Building2 className="h-4 w-4 text-blue-600" />
              Step 1: Select Academic Department
            </h2>
            <span className="text-xs text-slate-500">{academicDepartments.length} Departments available</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {academicDepartments.map((dept) => (
              <Card
                key={dept.id}
                onClick={() => setSelectedDept(dept)}
                className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group"
              >
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                      {dept.code}
                    </span>
                    <span className="text-xs text-slate-400">{dept.programs.length} Programs</span>
                  </div>
                  <CardTitle className="text-base text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors mt-2">
                    {dept.name}
                  </CardTitle>
                  <CardDescription className="text-xs">{dept.faculty}</CardDescription>
                </CardHeader>
                <CardContent className="text-xs text-slate-600 dark:text-slate-400">
                  {dept.description}
                </CardContent>
                <CardFooter className="pt-2 border-t flex justify-end">
                  <span className="text-xs text-blue-600 font-semibold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                    <span>Explore Programs</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </CardFooter>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* STEP 2: Select Course of Study / Program (Licence vs Master) */}
      {selectedDept && !selectedProgram && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <GraduationCap className="h-4 w-4 text-blue-600" />
                Step 2: Select Course of Study in {selectedDept.name}
              </h2>
              <p className="text-xs text-slate-500">Choose your academic degree program (Licence or Master)</p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedDept(null)} className="text-xs">
              Change Department
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedDept.programs.map((prog) => (
              <Card
                key={prog.id}
                onClick={() => setSelectedProgram(prog)}
                className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <Badge variant={prog.degreeType === 'Master' ? 'default' : 'secondary'} className="text-[10px]">
                        {prog.degreeType} Degree
                      </Badge>
                      <span className="text-xs font-mono text-slate-400">
                        Years: {prog.availableYears.join(', ')}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {prog.name}
                    </h3>
                    <p className="text-xs text-slate-500">
                      {prog.specialties.length} Academic Specialties / Tracks
                    </p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* STEP 3: Select Specialty / Track */}
      {selectedDept && selectedProgram && !selectedSpecialty && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-blue-600" />
                Step 3: Select Specialty in {selectedProgram.name}
              </h2>
              <p className="text-xs text-slate-500">Select your specialization track</p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedProgram(null)} className="text-xs">
              Change Program
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {selectedProgram.specialties.map((spec) => (
              <Card
                key={spec.id}
                onClick={() => setSelectedSpecialty(spec)}
                className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-4"
              >
                <div className="flex items-start justify-between">
                  <div className="space-y-1.5">
                    <span className="text-xs font-mono font-semibold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                      Track: {spec.code}
                    </span>
                    <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors mt-1">
                      {spec.name}
                    </h3>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      {spec.description}
                    </p>
                    <p className="text-xs text-slate-400 pt-1">{spec.courses.length} Total Curricular Modules</p>
                  </div>
                  <ChevronRight className="h-5 w-5 text-slate-400 group-hover:translate-x-1 transition-transform" />
                </div>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* STEP 4: Select Academic Year (L1, L2, L3 for Licence | M1, M2 for Master) */}
      {selectedDept && selectedProgram && selectedSpecialty && !selectedYear && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Calendar className="h-4 w-4 text-blue-600" />
                Step 4: Select Study Year ({selectedProgram.degreeType})
              </h2>
              <p className="text-xs text-slate-500">
                Choose the academic year level ({selectedProgram.availableYears.join(', ')})
              </p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedSpecialty(null)} className="text-xs">
              Change Specialty
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {selectedProgram.availableYears.map((year) => {
              const yearCourses = currentDeptCourses.filter((c) => c.year === year);
              const label =
                year === 'L1'
                  ? 'Licence 1st Year (L1)'
                  : year === 'L2'
                  ? 'Licence 2nd Year (L2)'
                  : year === 'L3'
                  ? 'Licence 3rd Year (L3)'
                  : year === 'M1'
                  ? 'Master 1st Year (M1)'
                  : 'Master 2nd Year (M2)';

              const description =
                year === 'L1'
                  ? 'Foundational core sciences, algorithms, and calculus.'
                  : year === 'L2'
                  ? 'Intermediate programming, operating systems, and discrete math.'
                  : year === 'L3'
                  ? 'Advanced software engineering, database systems, and automata.'
                  : year === 'M1'
                  ? 'Graduate core, distributed architectures, and machine learning.'
                  : 'Specialization, cutting-edge AI / cybersecurity research, and Master thesis.';

              return (
                <Card
                  key={year}
                  onClick={() => setSelectedYear(year)}
                  className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-5 flex flex-col justify-between"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-lg font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-2.5 py-1 rounded">
                        {year}
                      </span>
                      <Badge variant="outline" className="text-xs">
                        {yearCourses.length} Courses
                      </Badge>
                    </div>
                    <h3 className="font-bold text-base text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                      {label}
                    </h3>
                    <p className="text-xs text-slate-500 leading-relaxed">
                      {description}
                    </p>
                  </div>

                  <div className="pt-4 border-t mt-4 flex items-center justify-between text-xs text-blue-600 font-semibold">
                    <span>Select Semester (S1 / S2)</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 5: Select Semester (S1 or S2) */}
      {selectedDept && selectedProgram && selectedSpecialty && selectedYear && !selectedSemester && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100 flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                Step 5: Select Semester for {selectedYear} ({selectedSpecialty.name})
              </h2>
              <p className="text-xs text-slate-500">
                Choose between Semester 1 (Fall) or Semester 2 (Spring)
              </p>
            </div>
            <Button size="sm" variant="ghost" onClick={() => setSelectedYear(null)} className="text-xs">
              Change Year ({selectedYear})
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-w-2xl">
            {(['S1', 'S2'] as AcademicSemester[]).map((sem) => {
              const semCourses = currentDeptCourses.filter(
                (c) => c.year === selectedYear && c.semester === sem
              );
              const totalCredits = semCourses.reduce((sum, c) => sum + c.credits, 0);

              return (
                <Card
                  key={sem}
                  onClick={() => setSelectedSemester(sem)}
                  className="cursor-pointer hover:border-blue-500 hover:shadow-md transition-all border-slate-200 dark:border-slate-800 group p-6"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-mono text-xl font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-950 px-3 py-1 rounded">
                      {selectedYear} &bull; {sem}
                    </span>
                    <Badge variant="secondary" className="text-xs font-mono">
                      {totalCredits} ECTS Credits
                    </Badge>
                  </div>

                  <h3 className="text-base font-bold text-slate-900 dark:text-white group-hover:text-blue-600 transition-colors">
                    {sem === 'S1' ? 'Semester 1 (Fall Session)' : 'Semester 2 (Spring Session)'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-1">
                    {semCourses.length} Courses available for enrolment in this semester.
                  </p>

                  <div className="pt-4 border-t mt-4 flex items-center justify-between text-xs text-blue-600 font-semibold">
                    <span>Browse Courses</span>
                    <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
                  </div>
                </Card>
              );
            })}
          </div>
        </div>
      )}

      {/* STEP 6: Course Listing for Selected Year & Semester + Quick Semester Switcher */}
      {selectedDept && selectedProgram && selectedSpecialty && selectedYear && selectedSemester && (
        <div className="space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b pb-3 gap-3">
            <div>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-blue-600 text-white px-2 py-0.5 rounded">
                  {selectedYear} &bull; {selectedSemester}
                </span>
                <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                  {selectedSpecialty.name} &bull; {selectedSemester === 'S1' ? 'Semester 1' : 'Semester 2'}
                </h2>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {selectedDept.name} &bull; {selectedProgram.name}
              </p>
            </div>

            {/* Quick S1 / S2 Semester Pill Switcher */}
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold text-slate-500">Semester:</span>
              <div className="flex rounded-md border border-slate-200 dark:border-slate-800 p-0.5 bg-slate-100 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setSelectedSemester('S1')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    selectedSemester === 'S1'
                      ? 'bg-white dark:bg-slate-800 text-blue-600 font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  S1 (Fall)
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedSemester('S2')}
                  className={`px-3 py-1 rounded text-xs font-medium transition-colors ${
                    selectedSemester === 'S2'
                      ? 'bg-white dark:bg-slate-800 text-blue-600 font-bold shadow-sm'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                  }`}
                >
                  S2 (Spring)
                </button>
              </div>

              <Button size="sm" variant="ghost" onClick={() => setSelectedYear(null)} className="text-xs ml-2">
                Change Year ({selectedYear})
              </Button>
            </div>
          </div>

          {availableCourses.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-xs border rounded-lg border-dashed">
              No courses scheduled for {selectedYear} &bull; {selectedSemester} in this specialty track.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {availableCourses.map((course) => {
                const isCurrentlyEnrolled = isEnrolled(course.id);

                return (
                  <Card key={course.id} className="border-slate-200 dark:border-slate-800 flex flex-col justify-between">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 dark:bg-blue-950 px-2 py-0.5 rounded">
                            {course.code}
                          </span>
                          <span className="text-xs font-mono font-semibold bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 px-1.5 py-0.5 rounded">
                            {course.year} - {course.semester}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-mono text-slate-500">{course.credits} Credits</span>
                          {isCurrentlyEnrolled ? (
                            <Badge variant="success" className="text-[10px] gap-1">
                              <CheckCircle2 className="h-3 w-3" />
                              <span>Enrolled</span>
                            </Badge>
                          ) : course.requiresKey ? (
                            <Badge variant="secondary" className="text-[10px] gap-1">
                              <Lock className="h-3 w-3" />
                              <span>Enrolment Key</span>
                            </Badge>
                          ) : (
                            <Badge variant="outline" className="text-[10px]">
                              Open Self-Enrol
                            </Badge>
                          )}
                        </div>
                      </div>

                      <CardTitle className="text-base text-slate-900 dark:text-white mt-2">
                        {course.title}
                      </CardTitle>
                      <CardDescription className="text-xs flex items-center gap-1.5 pt-1">
                        <User className="h-3.5 w-3.5" /> Instructor: {course.instructor} &bull; {course.term}
                      </CardDescription>
                    </CardHeader>

                    <CardContent className="text-xs text-slate-600 dark:text-slate-400">
                      {course.description}
                    </CardContent>

                    <CardFooter className="pt-2 border-t flex items-center justify-between">
                      {isCurrentlyEnrolled ? (
                        <>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={() => unenrollCourse(course.id)}
                            className="text-xs h-8 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 gap-1 px-2"
                            title="Unenroll from this course"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Unenroll</span>
                          </Button>
                          <Button asChild size="sm" variant="outline" className="text-xs">
                            <Link to={`/student/learn/${course.id}`}>Access Course Content</Link>
                          </Button>
                        </>
                      ) : (
                        <div className="w-full flex justify-end">
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => {
                              setEnrolmentError(null);
                              setEnrolmentSuccess(false);
                              setEnrolmentKeyInput('');
                              setEnrollModalCourse(course);
                            }}
                            className="text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                          >
                            <span>Enrol in this Course</span>
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </CardFooter>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Enrolment Modal */}
      {enrollModalCourse && (
        <Dialog open={!!enrollModalCourse} onOpenChange={(open) => !open && setEnrollModalCourse(null)}>
          <DialogContent className="sm:max-w-[480px]">
            <DialogHeader>
              <div className="flex items-center gap-2">
                <span className="font-mono text-xs font-bold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-2 py-0.5 rounded">
                  {enrollModalCourse.code}
                </span>
                <span className="font-mono text-xs font-semibold bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                  {enrollModalCourse.year} - {enrollModalCourse.semester}
                </span>
                <DialogTitle className="text-left text-base">
                  Course Enrolment
                </DialogTitle>
              </div>
              <DialogDescription className="text-left pt-2 text-xs">
                You are about to enrol in <strong>{enrollModalCourse.title}</strong> taught by {enrollModalCourse.instructor}.
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="rounded-lg border p-3 bg-slate-50 dark:bg-slate-900/50 space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Academic Level & Semester:</span>
                  <span className="font-bold text-blue-600">{enrollModalCourse.year} &bull; {enrollModalCourse.semester}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Term:</span>
                  <span className="font-medium">{enrollModalCourse.term}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Academic Credits:</span>
                  <span className="font-medium">{enrollModalCourse.credits} ECTS Credits</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Department:</span>
                  <span className="font-medium">{selectedDept?.name}</span>
                </div>
              </div>

              {enrollModalCourse.requiresKey && (
                <div className="space-y-1.5">
                  <label className="font-semibold text-slate-800 dark:text-slate-200 block">
                    Course Enrolment Key (Required):
                  </label>
                  <Input
                    placeholder="Enter key e.g. CS405-SPRING26"
                    value={enrolmentKeyInput}
                    onChange={(e) => setEnrolmentKeyInput(e.target.value)}
                    className="text-xs font-mono"
                  />
                  <p className="text-[11px] text-slate-400">
                    This key is provided by your department or instructor for this semester.
                  </p>
                </div>
              )}

              {enrolmentError && (
                <p className="text-xs text-red-600 font-medium">{enrolmentError}</p>
              )}

              {enrolmentSuccess && (
                <div className="p-2.5 rounded bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Enrolment successful! Adding to your course list...</span>
                </div>
              )}
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEnrollModalCourse(null)}
                disabled={enrolmentSuccess}
              >
                Cancel
              </Button>
              <Button
                size="sm"
                variant="default"
                onClick={handleEnroll}
                disabled={enrolmentSuccess}
                className="bg-blue-600 hover:bg-blue-700 text-white"
              >
                {enrolmentSuccess ? 'Enrolled!' : 'Confirm Enrolment'}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
};
