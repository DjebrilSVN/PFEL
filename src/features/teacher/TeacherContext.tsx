import React, { createContext, useContext, useState, useEffect } from 'react';
import { academicService, LICENCE_MASTER_MODULE_SEEDS } from '@/services/academicService';
import { useAuth } from '@/context/AuthContext';

export interface TeacherCourse {
  id: string;
  code: string;
  title: string;
  year: 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
  semester: 'S1' | 'S2';
  term: string;
  department: string;
  enrolledStudents: number;
  pendingGradingCount: number;
  classAverage: number; // out of 20
  topicsCount: number;
  color: string;
  ownerId?: string;
}

export const INITIAL_TEACHER_COURSES: TeacherCourse[] = [
  {
    id: 'cs302',
    code: 'CS 302',
    title: 'Database Management Systems',
    year: 'L3',
    semester: 'S2',
    term: 'Spring 2026',
    department: 'Department of Computer Science',
    enrolledStudents: 0,
    pendingGradingCount: 0,
    classAverage: 0,
    topicsCount: 0,
    color: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'cs405',
    code: 'CS 405',
    title: 'Distributed Cloud Architectures',
    year: 'M1',
    semester: 'S2',
    term: 'Spring 2026',
    department: 'Department of Computer Science',
    enrolledStudents: 0,
    pendingGradingCount: 0,
    classAverage: 0,
    topicsCount: 0,
    color: 'from-indigo-600 to-purple-700',
  },
  {
    id: 'swe201',
    code: 'SWE 201',
    title: 'Software Engineering & Architecture',
    year: 'L3',
    semester: 'S1',
    term: 'Fall 2025',
    department: 'Department of Computer Science',
    enrolledStudents: 0,
    pendingGradingCount: 0,
    classAverage: 0,
    topicsCount: 0,
    color: 'from-sky-600 to-cyan-700',
  },
];

const TEACHER_COURSES_KEY = 'pfel_teacher_courses_v19_db';
const TEACHER_ACTIVE_COURSE_KEY = 'pfel_teacher_active_course_v19_db';

interface TeacherContextType {
  courses: TeacherCourse[];
  activeCourseId: string;
  activeCourse: TeacherCourse;
  setActiveCourseId: (id: string) => void;
  createTeacherCourse: (course: TeacherCourse) => void;
  deleteTeacherCourse: (id: string) => void;
  totalStudents: number;
  totalPendingGrading: number;
}

const TeacherContext = createContext<TeacherContextType | undefined>(undefined);

const DEFAULT_SEEDED_TEACHER_ID = '0f595f41-ae26-4927-9c52-47f30787d966';
const SEEDED_COURSE_IDS = new Set(LICENCE_MASTER_MODULE_SEEDS.filter((m) => m.degreeStage === 'licence').map((m) => m.id));
const MASTER_SEED_COURSE_IDS = new Set(LICENCE_MASTER_MODULE_SEEDS.filter((m) => m.degreeStage === 'master').map((m) => m.id));
const getTeacherCoursesStorageKey = (tid: string) =>
  tid ? `pfel_teacher_courses_v4_${tid}` : 'pfel_teacher_courses_anon';
const getTeacherActiveStorageKey = (tid: string) =>
  tid ? `pfel_teacher_active_v4_${tid}` : 'pfel_teacher_active_anon';

export const TeacherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, user } = useAuth();
  const currentTeacherId = profile?.id || user?.id || '';
  const currentTeacherEmail = (profile?.email || user?.email || '').toLowerCase();
  const currentTeacherName = (profile?.fullName || '').trim().toLowerCase();

  const isSeededPrimaryTeacher =
    currentTeacherId === DEFAULT_SEEDED_TEACHER_ID ||
    currentTeacherEmail === 'djebrilchennoufi2005@gmail.com';
  const isBendahmanMasterTeacher =
    currentTeacherEmail === 'djebrilcoursera@gmail.com';

  const [courses, setCourses] = useState<TeacherCourse[]>(() => {
    try {
      // Purge legacy shared teacher course cache
      localStorage.removeItem(TEACHER_COURSES_KEY);
      localStorage.removeItem(TEACHER_ACTIVE_COURSE_KEY);
    } catch {}
    if (!currentTeacherId) return [];
    try {
      const saved = localStorage.getItem(getTeacherCoursesStorageKey(currentTeacherId));
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          return parsed.filter(
            (c: any) =>
              c.id !== 'cs101' &&
              c.code !== 'CS 101' &&
              !c.title?.toLowerCase().includes('data structures')
          );
        }
      }
    } catch {}
    return isSeededPrimaryTeacher ? INITIAL_TEACHER_COURSES : [];
  });

  const [activeCourseId, setActiveCourseIdState] = useState<string>(() => {
    if (!currentTeacherId) return '';
    try {
      const savedActive = localStorage.getItem(getTeacherActiveStorageKey(currentTeacherId));
      if (savedActive) return savedActive;
    } catch {}
    return isSeededPrimaryTeacher ? INITIAL_TEACHER_COURSES[0]?.id || '' : '';
  });

  const setActiveCourseId = (id: string) => {
    setActiveCourseIdState(id);
    if (!currentTeacherId) return;
    try {
      localStorage.setItem(getTeacherActiveStorageKey(currentTeacherId), id);
    } catch {}
  };

  // Keep activeCourseId valid if courses change or load
  useEffect(() => {
    if (courses.length > 0) {
      if (!activeCourseId || !courses.some((c) => c.id === activeCourseId)) {
        setActiveCourseId(courses[0].id);
      }
    } else if (activeCourseId !== '') {
      setActiveCourseIdState('');
    }
  }, [courses, activeCourseId]);

  useEffect(() => {
    if (!currentTeacherId || profile?.role !== 'teacher') return;
    try {
      const ownedOnly = courses.filter((c) => !c.ownerId || c.ownerId === currentTeacherId);
      localStorage.setItem(getTeacherCoursesStorageKey(currentTeacherId), JSON.stringify(ownedOnly));
    } catch {}
  }, [courses, currentTeacherId, profile?.role]);

  // Load ONLY courses owned by / assigned to the currently authenticated teacher
  useEffect(() => {
    if (!currentTeacherId || profile?.role !== 'teacher') {
      setCourses([]);
      setActiveCourseIdState('');
      return;
    }

    let cancelled = false;

    // Load locally saved modules for this specific teacher first
    let localTeacherCourses: TeacherCourse[] = [];
    try {
      const saved = localStorage.getItem(getTeacherCoursesStorageKey(currentTeacherId));
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          localTeacherCourses = parsed.filter((c: any) => {
            if (
              c.id === 'cs101' ||
              c.code === 'CS 101' ||
              c.title?.toLowerCase().includes('data structures')
            ) {
              return false;
            }
            if (c.ownerId && c.ownerId !== currentTeacherId) {
              return false;
            }
            const cleanCId = String(c.id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
            if (!isSeededPrimaryTeacher && SEEDED_COURSE_IDS.has(cleanCId)) {
              return false;
            }
            return true;
          });
        }
      }
    } catch {}

    // Reset immediately so courses from a previous account never linger during async fetch
    setCourses(localTeacherCourses);

    Promise.all([
      academicService.getCoursesFromDB(),
      academicService.getSubmissionsFromDB(),
      academicService.getTeacherAssignments(),
      academicService.getModules(),
    ]).then(([dbCourses, dbSubmissions, assignments, allModules]) => {
      if (cancelled) return;

      const myAssignments = (assignments || []).filter((a) => a.teacherId === currentTeacherId);
      const assignedModuleCodes = new Set(
        myAssignments.map((a) => a.moduleCode?.toLowerCase().replace(/[^a-z0-9]/g, ''))
      );

      const clean = (dbCourses || []).filter((c) => {
        if (
          c.id === 'cs101' ||
          c.code === 'CS 101' ||
          c.title?.toLowerCase().includes('data structures') ||
          c.instructor?.toLowerCase().includes('jenkins')
        ) {
          return false;
        }
        const normCode = c.code?.toLowerCase().replace(/[^a-z0-9]/g, '');
        const cleanCId = c.id.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (isSeededPrimaryTeacher) {
          return !MASTER_SEED_COURSE_IDS.has(cleanCId);
        }
        if (isBendahmanMasterTeacher && MASTER_SEED_COURSE_IDS.has(cleanCId)) {
          return true;
        }
        if (
          !isSeededPrimaryTeacher &&
          SEEDED_COURSE_IDS.has(cleanCId) &&
          !assignedModuleCodes.has(normCode) &&
          !assignedModuleCodes.has(cleanCId)
        ) {
          return false;
        }
        const isOwnedByTeacher =
          c.leadTeacherId === currentTeacherId ||
          assignedModuleCodes.has(normCode) ||
          assignedModuleCodes.has(cleanCId);
        return isOwnedByTeacher;
      });

      const subs = dbSubmissions || [];
      const mappedFromDb: TeacherCourse[] = clean.map((c) => {
        const courseSubs = subs.filter((s) => s.courseId === c.id);
        const pending = courseSubs.filter((s) => s.status === 'Needs Grading').length;
        const graded = courseSubs.filter((s) => s.status === 'Graded');
        const avg =
          graded.length > 0
            ? graded.reduce((acc, s) => acc + (parseFloat(s.currentGrade) || 0), 0) / graded.length
            : 0;

        return {
          id: c.id,
          code: c.code,
          title: c.title,
          year: c.year,
          semester: c.semester,
          term: c.term,
          department: c.department,
          enrolledStudents: academicService.getEnrolledStudentCount(c.id),
          pendingGradingCount: pending,
          classAverage: Number(avg.toFixed(1)),
          topicsCount: 0,
          color: c.color,
          ownerId: c.leadTeacherId || currentTeacherId,
        };
      });

      // Merge DB-owned courses with locally created courses and teacher assignments
      // Exclude seeded courses (cs302, cs405, swe201) for non-primary teachers unless explicitly assigned
      const mergedMap = new Map<string, TeacherCourse>();
      mappedFromDb.forEach((c) => mergedMap.set(c.id, c));

      localTeacherCourses.forEach((c) => {
        const cleanCId = c.id.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!isSeededPrimaryTeacher && SEEDED_COURSE_IDS.has(cleanCId) && !assignedModuleCodes.has(cleanCId)) {
          return;
        }
        if (!mergedMap.has(c.id)) {
          const courseSubs = subs.filter((s) => s.courseId === c.id || s.courseId === cleanCId);
          const pending = courseSubs.filter((s) => s.status === 'Needs Grading').length;
          const graded = courseSubs.filter((s) => s.status === 'Graded');
          const avg =
            graded.length > 0
              ? graded.reduce((acc, s) => acc + (parseFloat(s.currentGrade) || 0), 0) / graded.length
              : 0;
          mergedMap.set(c.id, {
            ...c,
            enrolledStudents: academicService.getEnrolledStudentCount(c.id),
            pendingGradingCount: pending,
            classAverage: Number(avg.toFixed(1)),
            ownerId: c.ownerId || currentTeacherId,
          });
        }
      });

      // Reconstruct any module explicitly assigned to / created by this teacher that wasn't in DB or v3 cache
      myAssignments.forEach((assign) => {
        const normCode = (assign.moduleCode || '').toLowerCase().replace(/[^a-z0-9]/g, '');
        if (!normCode) return;
        if (!isSeededPrimaryTeacher && SEEDED_COURSE_IDS.has(normCode)) {
          return;
        }
        const alreadyPresent = Array.from(mergedMap.values()).some(
          (c) =>
            c.id.toLowerCase().replace(/[^a-z0-9]/g, '') === normCode ||
            c.code.toLowerCase().replace(/[^a-z0-9]/g, '') === normCode
        );
        if (alreadyPresent) return;

        const modMeta = (allModules || []).find(
          (m) => m.code?.toLowerCase().replace(/[^a-z0-9]/g, '') === normCode
        );
        const courseSubs = subs.filter((s) => s.courseId === normCode);
        const pending = courseSubs.filter((s) => s.status === 'Needs Grading').length;
        const graded = courseSubs.filter((s) => s.status === 'Graded');
        const avg =
          graded.length > 0
            ? graded.reduce((acc, s) => acc + (parseFloat(s.currentGrade) || 0), 0) / graded.length
            : 0;

        mergedMap.set(normCode, {
          id: normCode,
          code: assign.moduleCode || modMeta?.code || normCode.toUpperCase(),
          title: assign.moduleTitle || assign.moduleName || modMeta?.name || 'Academic Module',
          year: modMeta?.level || 'L3',
          semester: modMeta?.semester || 'S2',
          term: modMeta?.semester === 'S1' ? 'Fall 2025' : 'Spring 2026',
          department: assign.department || modMeta?.departmentName || 'Department of Computer Science',
          enrolledStudents: academicService.getEnrolledStudentCount(normCode),
          pendingGradingCount: pending,
          classAverage: Number(avg.toFixed(1)),
          topicsCount: 0,
          color: 'from-blue-600 to-indigo-700',
          ownerId: currentTeacherId,
        });
      });

      // Ensure Zennaki has all 18 Licence modules (L1-L3) and Bendahman has all 12 Master modules (M1-M2)
      if (isSeededPrimaryTeacher || isBendahmanMasterTeacher) {
        const targetStage = isSeededPrimaryTeacher ? 'licence' : 'master';
        LICENCE_MASTER_MODULE_SEEDS.filter((m) => m.degreeStage === targetStage).forEach((m) => {
          if (!mergedMap.has(m.id)) {
            const courseSubs = subs.filter((s) => s.courseId === m.id);
            const pending = courseSubs.filter((s) => s.status === 'Needs Grading').length;
            const graded = courseSubs.filter((s) => s.status === 'Graded');
            const avg =
              graded.length > 0
                ? graded.reduce((acc, s) => acc + (parseFloat(s.currentGrade) || 0), 0) / graded.length
                : 0;
            mergedMap.set(m.id, {
              id: m.id,
              code: m.code,
              title: m.name,
              year: m.level,
              semester: m.semester,
              term: m.semester === 'S1' ? 'Fall 2025' : 'Spring 2026',
              department: 'Department of Computer Science',
              enrolledStudents: academicService.getEnrolledStudentCount(m.id),
              pendingGradingCount: pending,
              classAverage: Number(avg.toFixed(1)),
              topicsCount: 0,
              color: m.color,
              ownerId: currentTeacherId,
            });
          }
        });
      }

      setCourses(Array.from(mergedMap.values()));
    });

    return () => {
      cancelled = true;
    };
  }, [currentTeacherId, currentTeacherEmail, profile?.role, isSeededPrimaryTeacher]);

  const createTeacherCourse = (newCourse: TeacherCourse) => {
    const ownedCourse: TeacherCourse = {
      ...newCourse,
      ownerId: newCourse.ownerId || currentTeacherId,
    };
    setCourses((prev) => {
      const exists = prev.some((c) => c.id === ownedCourse.id || c.code.toLowerCase() === ownedCourse.code.toLowerCase());
      if (exists) {
        return prev.map((c) => (c.id === ownedCourse.id ? ownedCourse : c));
      }
      return [ownedCourse, ...prev];
    });
    setActiveCourseId(ownedCourse.id);
  };

  const deleteTeacherCourse = (id: string) => {
    setCourses((prev) => {
      const remaining = prev.filter((c) => c.id !== id);
      if (activeCourseId === id && remaining.length > 0) {
        setActiveCourseId(remaining[0].id);
      }
      return remaining;
    });
  };

  const activeCourse = courses.find((c) => c.id === activeCourseId) || courses[0] || {
    id: 'empty',
    code: 'N/A',
    title: 'No Course Selected',
    year: 'L1',
    semester: 'S1',
    term: 'Spring 2026',
    department: 'General',
    enrolledStudents: 0,
    pendingGradingCount: 0,
    classAverage: 0,
    topicsCount: 0,
    color: 'from-slate-600 to-slate-800',
  };
  const totalStudents = courses.reduce((sum, c) => sum + c.enrolledStudents, 0);
  const totalPendingGrading = courses.reduce((sum, c) => sum + c.pendingGradingCount, 0);

  return (
    <TeacherContext.Provider
      value={{
        courses,
        activeCourseId,
        activeCourse,
        setActiveCourseId,
        createTeacherCourse,
        deleteTeacherCourse,
        totalStudents,
        totalPendingGrading,
      }}
    >
      {children}
    </TeacherContext.Provider>
  );
};

export const useTeacher = (): TeacherContextType => {
  const context = useContext(TeacherContext);
  if (!context) {
    throw new Error('useTeacher must be used within a TeacherProvider');
  }
  return context;
};
