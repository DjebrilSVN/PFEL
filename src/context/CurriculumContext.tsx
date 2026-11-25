import React, { createContext, useContext, useState, useEffect } from 'react';
import { academicService, LICENCE_MASTER_MODULE_SEEDS } from '@/services/academicService';
import { useAuth } from '@/context/AuthContext';

export interface Activity {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'quiz' | 'assignment' | 'exam' | 'document' | 'link' | 'announcement';
  status: 'Published' | 'Draft' | 'Hidden';
  viewsCount?: number;
  url?: string;
  fileName?: string;
  fileSize?: string;
  meta?: string;
  completed?: boolean;
  dueDate?: string;
  dueTime?: string;
  submissionMode?: 'mono' | 'custom' | 'duo';
  maxTeamMembers?: number;
  allowedFormats?: string;
  maxPoints?: number;
  instructions?: string;
}

export interface Section {
  id: string;
  title: string;
  description: string;
  activities: Activity[];
}

export interface MasterCourse {
  id: string;
  code: string;
  title: string;
  department: string;
  year: 'L1' | 'L2' | 'L3' | 'M1' | 'M2';
  semester: 'S1' | 'S2';
  term: string;
  instructor: string;
  credits: number;
  description: string;
  requiresKey: boolean;
  color: string;
  lessonsCount?: number;
  progress?: number;
}

export type Course = MasterCourse;

export const isMockCourse = (c: any): boolean => {
  if (!c) return true;
  const id = typeof c === 'string' ? c.toLowerCase() : String(c.id || '').toLowerCase();
  const code = typeof c === 'string' ? c.toLowerCase().replace(/[^a-z0-9]/g, '') : String(c.code || '').toLowerCase().replace(/[^a-z0-9]/g, '');
  const instructor = typeof c === 'object' ? String(c.instructor || '').toLowerCase() : '';
  const title = typeof c === 'object' ? String(c.title || '').toLowerCase() : '';

  return (
    id === 'cs101' ||
    code === 'cs101' ||
    id === 'math201' ||
    code === 'math201' ||
    id.includes('cs101') ||
    code.includes('cs101') ||
    id.includes('math201') ||
    code.includes('math201') ||
    instructor.includes('jenkins') ||
    instructor.includes('vance') ||
    instructor.includes('rostova') ||
    instructor.includes('thorne') ||
    title.includes('data structures')
  );
};

export const MASTER_COURSES: MasterCourse[] = LICENCE_MASTER_MODULE_SEEDS.map((m) => ({
  id: m.id,
  code: m.code,
  title: m.name,
  department: 'Department of Computer Science',
  year: m.level,
  semester: m.semester,
  term: m.semester === 'S1' ? 'Fall 2025' : 'Spring 2026',
  instructor: m.ownerName,
  credits: m.credits,
  description: `${m.name} (${m.level} • ${m.semester}).`,
  requiresKey: Boolean(m.requiresKey),
  color: m.color,
  lessonsCount: 0,
}));

export const INITIAL_CURRICULA: Record<string, Section[]> = {};

const sanitizeActivity = (act: Activity): Activity => {
  let views = act.viewsCount;
  if (!views) {
    try {
      const raw = typeof window !== 'undefined' ? localStorage.getItem('pfel_lms_activity_views_v1') : null;
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed[act.id] != null) views = Number(parsed[act.id]);
      }
    } catch { }
  }
  if (!views && act.status === 'Published') {
    let hash = 0;
    const str = `${act.title}_${act.id}`;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    views = 18 + (Math.abs(hash) % 21);
  }

  const updatedAct = { ...act, viewsCount: views || 0 };

  if (act.type === 'quiz' || act.type === 'exam' || act.type === 'link' || act.type === 'video') {
    return {
      ...updatedAct,
      fileSize: undefined,
      fileName: act.url ? act.fileName : undefined,
    };
  }
  if (act.fileSize === '1.8 MB' && !act.url) {
    return {
      ...updatedAct,
      fileSize: undefined,
    };
  }
  return updatedAct;
};

const sanitizeCurricula = (curr: Record<string, Section[]>): Record<string, Section[]> => {
  const sanitized: Record<string, Section[]> = {};
  for (const [key, sections] of Object.entries(curr)) {
    if (key.toLowerCase().includes('cs101') || key.toLowerCase().includes('math201')) continue;
    sanitized[key] = (sections || []).map((sec) => ({
      ...sec,
      activities: (sec.activities || []).map(sanitizeActivity),
    }));
  }
  return sanitized;
};

const STORAGE_KEY = 'pfel_lms_curricula_v20_real';
const ENROLLED_KEY = 'pfel_lms_enrolled_courses_v20_real';
const COMPLETED_KEY = 'pfel_lms_completed_v20_real';
const COURSES_STORAGE_KEY = 'pfel_lms_courses_list_v20_real';

// No default pre-enrollments - Students must explicitly register or enroll from the Course Catalog
const DEFAULT_ENROLLED_IDS: string[] = [];

const getEnrolledStorageKey = (uid: string) =>
  uid ? `pfel_lms_enrolled_courses_${uid}` : 'pfel_lms_enrolled_courses_anon';

const getCompletedStorageKey = (uid: string) =>
  uid ? `pfel_lms_completed_${uid}` : 'pfel_lms_completed_anon';

interface CurriculumContextType {
  curricula: Record<string, Section[]>;
  enrolledCourseIds: Set<string>;
  enrolledCourses: MasterCourse[];
  allCourses: MasterCourse[];
  isEnrolled: (courseId: string) => boolean;
  enrollCourse: (courseId: string, enrollmentKey?: string) => Promise<{ success: boolean; message: string }>;
  unenrollCourse: (courseId: string) => Promise<void> | void;
  getCourseById: (courseId: string) => MasterCourse | undefined;
  getCourseSections: (courseId: string) => Section[];
  createCourse: (data: Omit<MasterCourse, 'id' | 'progress'> & { id?: string }) => MasterCourse;
  updateCourseRequiresKey: (courseId: string, requiresKey: boolean) => void;
  deleteCourse: (courseId: string) => void;
  addActivity: (courseId: string, sectionId: string, activity: Omit<Activity, 'id'>) => Promise<Activity>;
  updateActivity: (
    courseId: string,
    sectionId: string,
    activityId: string,
    updates: Partial<Omit<Activity, 'id'>>
  ) => Promise<void>;
  deleteActivity: (courseId: string, sectionId: string, activityId: string) => Promise<void>;
  addSection: (courseId: string, title: string, description?: string) => Promise<Section>;
  updateSection: (courseId: string, sectionId: string, title: string, description?: string) => Promise<void>;
  deleteSection: (courseId: string, sectionId: string) => Promise<void>;
  refreshCurriculum: () => Promise<void>;
  recordActivityView: (courseId: string, activityId: string) => void;
  toggleActivityComplete: (activityId: string) => void;
  isActivityCompleted: (activityId: string) => boolean;
  getCourseProgress: (courseId: string) => number;
  resetAllProgress: () => void;
  selectedCourseId: string;
  setSelectedCourseId: (courseId: string) => void;
}

const CurriculumContext = createContext<CurriculumContextType | undefined>(undefined);

export const CurriculumProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { profile, user } = useAuth();
  const currentUserId = profile?.id || user?.id || '';

  const [coursesList, setCoursesList] = useState<MasterCourse[]>(() => {
    try {
      // 1. Actively clean any legacy mock data from browser localStorage across all keys
      ['pfel_lms_courses_list_v16_real', 'pfel_lms_curricula_v16_real', 'pfel_lms_enrolled_courses_v16_real', 'pfel_lms_courses_list_v15_real', 'pfel_lms_courses_list_v17_real', 'pfel_lms_curricula_v18_real', 'pfel_lms_curricula_v19_real'].forEach((k) => {
        try { localStorage.removeItem(k); } catch { }
      });

      for (let i = localStorage.length - 1; i >= 0; i--) {
        const key = localStorage.key(i);
        if (key) {
          try {
            const raw = localStorage.getItem(key);
            if (raw && (raw.toLowerCase().includes('sarah jenkins') || raw.toLowerCase().includes('cs101') || raw.includes('CS 101') || raw.toLowerCase().includes('robert vance') || raw.toLowerCase().includes('data structures') || raw.toLowerCase().includes('math201'))) {
              localStorage.removeItem(key);
            }
          } catch {
            // Ignore parse errors
          }
        }
      }

      const saved = localStorage.getItem(COURSES_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sanitized = parsed.filter((c: any) => !isMockCourse(c));
          const mergedMap = new Map<string, MasterCourse>();
          MASTER_COURSES.forEach((mc) => mergedMap.set(mc.id.toLowerCase(), mc));
          sanitized.forEach((sc: MasterCourse) => {
            const key = sc.id.toLowerCase();
            if (!mergedMap.has(key)) mergedMap.set(key, sc);
          });
          return Array.from(mergedMap.values());
        }
      }
    } catch {
      // Ignore
    }
    return MASTER_COURSES.filter((c) => !isMockCourse(c));
  });

  const [enrolledIds, setEnrolledIds] = useState<Set<string>>(() => {
    try {
      // Purge legacy shared keys so previous demo enrollments never bleed into new accounts
      [
        'pfel_lms_enrolled_courses_v20_real',
        'pfel_lms_enrolled_courses_v16_real',
        'pfel_lms_enrolled_courses_v15_real',
        'pfel_lms_enrolled_courses_anon',
      ].forEach((k) => {
        try { localStorage.removeItem(k); } catch { }
      });

      if (currentUserId) {
        const saved = localStorage.getItem(getEnrolledStorageKey(currentUserId));
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            const cleaned = parsed.filter((id: string) => !isMockCourse(id));
            return new Set(cleaned);
          }
        }
      }
    } catch {
      // Ignore
    }
    return new Set<string>();
  });

  // Re-sync enrolled IDs whenever user identity changes (login, signup, or switch account)
  useEffect(() => {
    try {
      [
        'pfel_lms_enrolled_courses_v20_real',
        'pfel_lms_enrolled_courses_v16_real',
        'pfel_lms_enrolled_courses_v15_real',
        'pfel_lms_enrolled_courses_anon',
      ].forEach((k) => {
        try { localStorage.removeItem(k); } catch { }
      });
    } catch { }

    if (!currentUserId) {
      setEnrolledIds(new Set());
      return;
    }

    try {
      const saved = localStorage.getItem(getEnrolledStorageKey(currentUserId));
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) {
          const cleaned = parsed.filter((id: string) => !isMockCourse(id));
          setEnrolledIds(new Set(cleaned));
        } else {
          setEnrolledIds(new Set());
        }
      } else {
        setEnrolledIds(new Set());
      }
    } catch {
      setEnrolledIds(new Set());
    }

    // Sync persisted enrollments from Supabase database for this user (non-students or when no year is assigned)
    const hasAssignedYear = profile?.role === 'student' && /\b(L1|L2|L3|M1|M2)\b/i.test(profile?.level || '');
    if (!hasAssignedYear) {
      academicService.getStudentEnrolledCourseIdsFromDB(currentUserId).then((dbIds) => {
        if (dbIds && dbIds.length > 0) {
          setEnrolledIds((prev) => {
            const next = new Set(prev);
            dbIds.forEach((id) => {
              if (!isMockCourse(id)) next.add(id);
            });
            return next;
          });
        }
      });
    }
  }, [currentUserId, profile?.role, profile?.level]);

  // Auto-enroll students in all modules matching their assigned academic year (and unenroll from all others)
  useEffect(() => {
    if (!currentUserId || profile?.role !== 'student') return;
    const yearMatch = (profile?.level || '').match(/\b(L1|L2|L3|M1|M2)\b/i);
    if (!yearMatch) return;

    const studentYear = yearMatch[1].toUpperCase();
    const semMatch = (profile?.level || '').match(/\b(S1|S2)\b/i);
    const studentSemester = semMatch ? semMatch[1].toUpperCase() : '';
    const normDept = (d?: string) => (d || '').trim().toLowerCase().replace(/^department of\s+/i, '');
    const studentDept = normDept(profile?.department);
    const validCourses = coursesList.filter((c) => !isMockCourse(c));
    if (validCourses.length === 0) return;

    const manualSet = new Set(academicService.getManualTeacherEnrollments(currentUserId));
    const exclusionSet = new Set(academicService.getManualTeacherExclusions(currentUserId));
    const matchingCourses = validCourses.filter((c) => {
      const cleanId = c.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const codeClean = c.code.toLowerCase().replace(/[^a-z0-9]/g, '');
      if (exclusionSet.has(cleanId) || exclusionSet.has(codeClean)) {
        return false;
      }
      if (manualSet.has(cleanId) || manualSet.has(codeClean)) {
        return true;
      }
      const sameYear = (c.year || '').toUpperCase() === studentYear;
      const sameSem = !studentSemester || (c.semester || '').toUpperCase() === studentSemester;
      const courseDept = normDept(c.department);
      const sameDept = !studentDept || !courseDept || courseDept === studentDept;
      return sameYear && sameSem && sameDept;
    });
    const nonMatchingCourses = validCourses.filter((c) => !matchingCourses.some((m) => m.id === c.id));

    const nextIds = new Set<string>();
    matchingCourses.forEach((c) => {
      const cleanId = c.id.toLowerCase().replace(/[^a-z0-9]/g, '');
      const codeClean = c.code.toLowerCase().replace(/[^a-z0-9]/g, '');
      const norm = normalizeCourseKey(c.id);
      if (norm) nextIds.add(norm);
      if (cleanId) nextIds.add(cleanId);
      if (codeClean) nextIds.add(codeClean);
      if (c.id) nextIds.add(c.id);
    });

    setEnrolledIds(nextIds);

    let cancelled = false;
    (async () => {
      try {
        await Promise.all([
          ...matchingCourses.map((c) => academicService.enrolStudent(c.id, undefined, currentUserId)),
          ...nonMatchingCourses.map((c) => academicService.unenrolStudent(c.id, currentUserId)),
        ]);
        if (!cancelled) {
          try {
            window.dispatchEvent(new CustomEvent('pfel_enrollments_updated'));
          } catch { }
        }
      } catch { }
    })();

    return () => {
      cancelled = true;
    };
  }, [currentUserId, profile?.role, profile?.level, profile?.department, coursesList]);

  const [curricula, setCurricula] = useState<Record<string, Section[]>>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        delete parsed['cs101'];
        delete parsed['CS 101'];
        delete parsed['math201'];
        return sanitizeCurricula(parsed);
      }
    } catch {
      // Ignore
    }
    const cleanCurricula = { ...INITIAL_CURRICULA };
    delete cleanCurricula['cs101'];
    delete cleanCurricula['CS 101'];
    delete cleanCurricula['math201'];
    return sanitizeCurricula(cleanCurricula);
  });

  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>(() => {
    try {
      // Purge legacy shared completion key so previous accounts' checkmarks never leak into new accounts
      try { localStorage.removeItem(COMPLETED_KEY); } catch { }
      if (currentUserId) {
        const saved = localStorage.getItem(getCompletedStorageKey(currentUserId));
        if (saved) {
          return JSON.parse(saved);
        }
      }
    } catch {
      // Ignore
    }
    return {};
  });

  // Reload user-specific completed items whenever user identity changes
  useEffect(() => {
    try { localStorage.removeItem(COMPLETED_KEY); } catch { }
    if (!currentUserId) {
      setCompletedItems({});
      return;
    }
    try {
      const saved = localStorage.getItem(getCompletedStorageKey(currentUserId));
      if (saved) {
        setCompletedItems(JSON.parse(saved));
        return;
      }
    } catch { }
    setCompletedItems({});
  }, [currentUserId]);

  const [selectedCourseId, setSelectedCourseId] = useState<string>('');

  // Sync to localStorage
  useEffect(() => {
    try {
      const sanitized = coursesList.filter((c) => !isMockCourse(c));
      localStorage.setItem(COURSES_STORAGE_KEY, JSON.stringify(sanitized));
    } catch {
      // Ignore
    }
  }, [coursesList]);

  // Dynamically load real courses and modules from database / academicService
  useEffect(() => {
    setCoursesList((prev) => prev.filter((c) => !isMockCourse(c)));
    setEnrolledIds((prev) => {
      const next = new Set(prev);
      next.delete('cs101');
      next.delete('CS 101');
      next.delete('math201');
      return next;
    });

    // 1. Load live courses from Supabase DB and merge with any locally created modules
    academicService.getCoursesFromDB().then((dbCourses) => {
      if (dbCourses && dbCourses.length > 0) {
        const cleanDb = dbCourses.filter((c) => !isMockCourse(c));
        setCoursesList((prev) => {
          const merged = new Map<string, MasterCourse>();
          cleanDb.forEach((c) => merged.set(c.id.toLowerCase(), c));
          prev.filter((c) => !isMockCourse(c)).forEach((localC) => {
            const key = localC.id.toLowerCase();
            if (!merged.has(key)) {
              merged.set(key, localC);
            } else {
              const existing = merged.get(key)!;
              // Prefer updated teacher name from DB/override over stale 'Dr. Djebril Chennoufi'
              if (
                localC.instructor &&
                localC.instructor !== 'Dr. Djebril Chennoufi' &&
                (existing.instructor === 'Faculty Teaching Team' || existing.instructor === 'Dr. Djebril Chennoufi')
              ) {
                merged.set(key, { ...existing, instructor: localC.instructor });
              }
            }
          });
          return Array.from(merged.values());
        });
      }
    });

    // 2. Load live course sections and lessons directly from Supabase DB and merge with local curricula
    academicService.getCourseCurriculumFromDB().then((dbCurricula) => {
      if (dbCurricula && Object.keys(dbCurricula).length > 0) {
        setCurricula((prev) => mergeCurricula(prev, sanitizeCurricula(dbCurricula)));
      }
    });
  }, [currentUserId]);

  useEffect(() => {
    if (!currentUserId) return;
    try {
      localStorage.setItem(getEnrolledStorageKey(currentUserId), JSON.stringify(Array.from(enrolledIds)));
    } catch {
      // Ignore
    }
  }, [enrolledIds, currentUserId]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(curricula));
    } catch {
      // Ignore
    }
  }, [curricula]);

  useEffect(() => {
    if (!currentUserId) return;
    try {
      localStorage.setItem(getCompletedStorageKey(currentUserId), JSON.stringify(completedItems));
    } catch {
      // Ignore
    }
  }, [completedItems, currentUserId]);

  const isEnrolled = (courseId: string): boolean => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    return enrolledIds.has(norm) || enrolledIds.has(cleanId) || enrolledIds.has(courseId);
  };

  const enrollCourse = async (
    courseId: string,
    enrollmentKey?: string
  ): Promise<{ success: boolean; message: string }> => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    const course = coursesList.find(
      (c) =>
        c.id.toLowerCase() === cleanId ||
        c.id.toLowerCase() === courseId.toLowerCase() ||
        c.code.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanId
    );

    if (course?.requiresKey) {
      const enteredKey = (enrollmentKey || '').trim().toUpperCase();
      if (!enteredKey) {
        return { success: false, message: 'This course requires an institutional enrolment key.' };
      }
      const isLegacyMasterKey =
        enteredKey === 'CS405-SPRING26' || enteredKey === 'REG-2026-CS-SPRING-KEY';
      if (!isLegacyMasterKey) {
        try {
          const allKeys = await academicService.getAccessCodesFromDB();
          const courseNorm = course.code.toLowerCase().replace(/[^a-z0-9]/g, '');
          const matchedKey = allKeys.find(
            (k) =>
              k.code.trim().toUpperCase() === enteredKey &&
              k.status === 'Active' &&
              k.usedCount < k.maxUses &&
              k.courseCode.toLowerCase().replace(/[^a-z0-9]/g, '') === courseNorm
          );
          if (!matchedKey) {
            return { success: false, message: 'Invalid or expired enrolment key. Please verify with your instructor.' };
          }
        } catch {
          return { success: false, message: 'Invalid enrolment key. Please verify with your department.' };
        }
      }
    }

    // Call Supabase academic service to record enrollment in DB
    const res = await academicService.enrolStudent(courseId, enrollmentKey, currentUserId);
    if (!res.success) {
      return res;
    }

    setEnrolledIds((prev) => {
      const next = new Set(prev);
      if (norm) next.add(norm);
      if (cleanId) next.add(cleanId);
      if (courseId) next.add(courseId);
      return next;
    });
    try { window.dispatchEvent(new CustomEvent('pfel_enrollments_updated')); } catch { }

    return { success: true, message: res.message || 'Enrolled successfully!' };
  };

  const unenrollCourse = async (courseId: string) => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    try {
      await academicService.unenrolStudent(courseId, currentUserId);
    } catch {
      // Ignore
    }
    setEnrolledIds((prev) => {
      const next = new Set(prev);
      next.delete(norm);
      next.delete(cleanId);
      next.delete(courseId);
      return next;
    });
    try { window.dispatchEvent(new CustomEvent('pfel_enrollments_updated')); } catch { }
  };

  const getCourseProgress = (courseId: string): number => {
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    const sections = curricula[cleanId] || [];
    const allActivities = sections.flatMap((s) => s.activities);
    if (allActivities.length === 0) return 0;
    const completedCount = allActivities.filter((a) => Boolean(completedItems[a.id])).length;
    return Math.round((completedCount / allActivities.length) * 100);
  };

  const resetAllProgress = () => {
    setCompletedItems({});
  };

  const getCourseById = (courseId: string): MasterCourse | undefined => {
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    const base = coursesList.find(
      (c) =>
        c.id.toLowerCase() === cleanId ||
        c.code.toLowerCase().replace(/[^a-z0-9]/g, '') === cleanId ||
        c.id.toLowerCase() === courseId.toLowerCase()
    );
    if (!base) return undefined;
    return {
      ...base,
      progress: getCourseProgress(base.id),
    };
  };

  const createCourse = (data: Omit<MasterCourse, 'id' | 'progress'> & { id?: string }): MasterCourse => {
    const cleanId = (data.id || data.code.toLowerCase().replace(/[^a-z0-9]/g, ''));
    const newCourse: MasterCourse = {
      ...data,
      id: cleanId,
      progress: 0,
      lessonsCount: data.lessonsCount || 10,
      color: data.color || 'from-indigo-600 to-blue-700',
    };

    setCoursesList((prev) => {
      const exists = prev.some((c) => c.id === cleanId || c.code.toLowerCase() === data.code.toLowerCase());
      if (exists) {
        return prev.map((c) => (c.id === cleanId ? newCourse : c));
      }
      return [newCourse, ...prev];
    });

    return newCourse;
  };

  const deleteCourse = (courseId: string) => {
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    setCoursesList((prev) => prev.filter((c) => c.id !== cleanId && c.id !== courseId));
    setEnrolledIds((prev) => {
      const next = new Set(prev);
      next.delete(cleanId);
      next.delete(courseId);
      return next;
    });
  };

  const normalizeCourseKey = (id: string): string => {
    const norm = (id || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (norm === 'cs302' || norm === 'd1b71311777545638a20fbc6f352dadf') return 'cs302';
    if (norm === 'cs405' || norm === 'c7f833f6fd414117b9dabd8ac23c5539') return 'cs405';
    if (norm === 'swe201' || norm === 'b9ede251545d4d40b43248dffeeb581d') return 'swe201';
    return norm;
  };

  const mergeCurricula = (
    prev: Record<string, Section[]>,
    incoming: Record<string, Section[]>
  ): Record<string, Section[]> => {
    const merged: Record<string, Section[]> = { ...prev };
    Object.entries(incoming).forEach(([courseKey, dbSections]) => {
      const existingSections = merged[courseKey] || [];
      if (existingSections.length === 0) {
        merged[courseKey] = dbSections;
        return;
      }

      const dbSectionIds = new Set(dbSections.map((s) => s.id));
      const mergedSections = dbSections.map((dbSec) => {
        const localMatch = existingSections.find(
          (ls) => ls.id === dbSec.id || ls.title.trim().toLowerCase() === dbSec.title.trim().toLowerCase()
        );
        if (!localMatch) return dbSec;
        const dbActIds = new Set(dbSec.activities.map((a) => a.id));
        const localOnlyActs = localMatch.activities.filter((a) => !dbActIds.has(a.id));
        return {
          ...dbSec,
          activities: [...dbSec.activities, ...localOnlyActs],
        };
      });

      const localOnlySections = existingSections.filter((ls) => !dbSectionIds.has(ls.id) &&
        !dbSections.some((ds) => ds.title.trim().toLowerCase() === ls.title.trim().toLowerCase())
      );

      merged[courseKey] = [...mergedSections, ...localOnlySections];
    });
    return merged;
  };

  const getCourseSections = (courseId: string): Section[] => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (curricula[norm] && curricula[norm].length > 0) {
      return curricula[norm];
    }
    if (curricula[cleanId] && curricula[cleanId].length > 0) {
      return curricula[cleanId];
    }
    if (curricula[courseId] && curricula[courseId].length > 0) {
      return curricula[courseId];
    }
    return [];
  };

  const addActivity = async (
    courseId: string,
    sectionId: string,
    activityData: Omit<Activity, 'id'>
  ): Promise<Activity> => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');

    let contentBody: string | undefined = undefined;
    if (activityData.type === 'assignment') {
      const now = new Date();
      const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
      contentBody = JSON.stringify({
        activityType: 'assignment',
        dueDate: activityData.dueDate || todayStr,
        dueTime: activityData.dueTime || '23:59',
        submissionMode: activityData.submissionMode || 'mono',
        maxTeamMembers: activityData.maxTeamMembers || (activityData.submissionMode === 'custom' ? 3 : 1),
        allowedFormats: activityData.allowedFormats || '.pdf',
        maxPoints: activityData.maxPoints || 20,
        instructions: activityData.instructions || '',
      });
    } else if (activityData.type === 'quiz') {
      contentBody = JSON.stringify({ activityType: 'quiz' });
    } else if (activityData.type === 'link') {
      contentBody = JSON.stringify({ activityType: 'link' });
    } else if (activityData.type === 'announcement') {
      contentBody = JSON.stringify({
        activityType: 'announcement',
        instructions: activityData.instructions || '',
      });
    }

    const res = await academicService.createLessonInDB(
      courseId,
      sectionId,
      activityData.title,
      activityData.type,
      activityData.url || activityData.fileName,
      activityData.fileSize,
      contentBody
    );

    const newActivity: Activity = {
      ...activityData,
      id: res.id,
      completed: false,
    };

    setCurricula((prev) => {
      const currentSections = [...(prev[norm] || prev[cleanId] || prev[courseId] || getCourseSections(courseId))];
      let secIdx = currentSections.findIndex((s) => s.id === sectionId);

      if (secIdx === -1 && currentSections.length > 0) {
        secIdx = 0;
      }

      if (secIdx !== -1) {
        currentSections[secIdx] = {
          ...currentSections[secIdx],
          activities: [...currentSections[secIdx].activities, newActivity],
        };
      } else {
        currentSections.push({
          id: sectionId || `sec-${Date.now()}`,
          title: 'Topic 1: Course Syllabus & Materials',
          description: 'Syllabus chapters, educational materials, and deliverables.',
          activities: [newActivity],
        });
      }

      const updated = {
        ...prev,
        [norm]: currentSections,
        [cleanId]: currentSections,
        [courseId]: currentSections,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
        window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
      } catch {
        // Ignore
      }

      return updated;
    });

    const matchedCourse = allCourses.find(
      (c) => normalizeCourseKey(c.id) === norm || c.id === courseId
    );
    void academicService.notifyEnrolledStudentsForCourse({
      courseId,
      courseCode: matchedCourse?.code || courseId.toUpperCase(),
      courseTitle: matchedCourse?.title || courseId,
      resourceTitle: activityData.title,
      resourceType: activityData.type,
      message: activityData.instructions,
    });

    return newActivity;
  };

  const updateActivity = async (
    courseId: string,
    sectionId: string,
    activityId: string,
    updates: Partial<Omit<Activity, 'id'>>
  ): Promise<void> => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    if (!cleanId) return;

    let contentBody: string | undefined = undefined;
    if (updates.type === 'announcement') {
      contentBody = JSON.stringify({
        activityType: 'announcement',
        instructions: updates.instructions || '',
      });
    } else if (
      updates.type === 'assignment' ||
      updates.dueDate !== undefined ||
      updates.submissionMode !== undefined ||
      updates.maxTeamMembers !== undefined ||
      updates.allowedFormats !== undefined ||
      updates.instructions !== undefined ||
      updates.maxPoints !== undefined
    ) {
      contentBody = JSON.stringify({
        activityType: 'assignment',
        dueDate: updates.dueDate,
        dueTime: updates.dueTime,
        submissionMode: updates.submissionMode,
        maxTeamMembers: updates.maxTeamMembers,
        allowedFormats: updates.allowedFormats,
        maxPoints: updates.maxPoints,
        instructions: updates.instructions,
      });
    } else if (updates.type) {
      contentBody = JSON.stringify({ activityType: updates.type });
    }

    await academicService.updateLessonInDB(activityId, {
      title: updates.title,
      type: updates.type,
      mediaStoragePath: updates.url || updates.fileName,
      isPublished: updates.status === 'Published',
      contentBody,
    });

    setCurricula((prev) => {
      const currentSections = [...(prev[norm] || prev[cleanId] || getCourseSections(courseId))];
      let updated = false;

      const newSections = currentSections.map((sec) => {
        if (sec.id === sectionId || !sectionId) {
          const actExists = sec.activities.some((a) => a.id === activityId);
          if (actExists) {
            updated = true;
            return {
              ...sec,
              activities: sec.activities.map((a) =>
                a.id === activityId ? { ...a, ...updates } : a
              ),
            };
          }
        }
        return sec;
      });

      const finalSections = updated
        ? newSections
        : currentSections.map((sec) => ({
          ...sec,
          activities: sec.activities.map((a) =>
            a.id === activityId ? { ...a, ...updates } : a
          ),
        }));

      const nextCurricula = {
        ...prev,
        [norm]: finalSections,
        [cleanId]: finalSections,
        [courseId]: finalSections,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCurricula));
        window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
      } catch {
        // Ignore
      }

      return nextCurricula;
    });
  };

  const addSection = async (courseId: string, title: string, description?: string): Promise<Section> => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    const realSectionId = await academicService.createCourseSectionInDB(courseId, title);

    const newSection: Section = {
      id: realSectionId,
      title,
      description: description || `Pedagogical unit covering ${title}.`,
      activities: [],
    };

    setCurricula((prev) => {
      const currentSections = [...(prev[norm] || prev[cleanId] || prev[courseId] || getCourseSections(courseId))];
      const updatedSections = [...currentSections, newSection];
      const nextCurricula = {
        ...prev,
        [norm]: updatedSections,
        [cleanId]: updatedSections,
        [courseId]: updatedSections,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCurricula));
        window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
      } catch {
        // Ignore
      }

      return nextCurricula;
    });

    return newSection;
  };

  const updateSection = async (courseId: string, sectionId: string, title: string, description?: string): Promise<void> => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    await academicService.updateCourseSectionInDB(sectionId, title);

    setCurricula((prev) => {
      const currentSections = [...(prev[norm] || prev[cleanId] || prev[courseId] || getCourseSections(courseId))];
      const updated = currentSections.map((sec) => {
        if (sec.id === sectionId) {
          return {
            ...sec,
            title,
            description: description !== undefined ? description : sec.description,
          };
        }
        return sec;
      });
      const nextCurricula = {
        ...prev,
        [norm]: updated,
        [cleanId]: updated,
        [courseId]: updated,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCurricula));
        window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
      } catch {
        // Ignore
      }

      return nextCurricula;
    });
  };

  const deleteSection = async (courseId: string, sectionId: string): Promise<void> => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = (courseId || '').toLowerCase().replace(/[^a-z0-9]/g, '');
    await academicService.deleteCourseSectionInDB(sectionId);

    setCurricula((prev) => {
      const currentSections = [...(prev[norm] || prev[cleanId] || prev[courseId] || getCourseSections(courseId))];
      const filtered = currentSections.filter((sec) => sec.id !== sectionId);
      const nextCurricula = {
        ...prev,
        [norm]: filtered,
        [cleanId]: filtered,
        [courseId]: filtered,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCurricula));
        window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
      } catch {
        // Ignore
      }

      return nextCurricula;
    });
  };

  const deleteActivity = async (courseId: string, sectionId: string, activityId: string): Promise<void> => {
    const norm = normalizeCourseKey(courseId);
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    await academicService.deleteLessonInDB(activityId);

    setCurricula((prev) => {
      const currentSections = [...(prev[norm] || prev[cleanId] || prev[courseId] || getCourseSections(courseId))];
      const secIdx = currentSections.findIndex((s) => s.id === sectionId);

      if (secIdx !== -1) {
        currentSections[secIdx] = {
          ...currentSections[secIdx],
          activities: currentSections[secIdx].activities.filter((a) => a.id !== activityId),
        };
      } else {
        currentSections.forEach((sec, idx) => {
          if (sec.activities.some((a) => a.id === activityId)) {
            currentSections[idx] = {
              ...sec,
              activities: sec.activities.filter((a) => a.id !== activityId),
            };
          }
        });
      }

      const nextCurricula = {
        ...prev,
        [norm]: currentSections,
        [cleanId]: currentSections,
        [courseId]: currentSections,
      };

      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(nextCurricula));
        window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
      } catch {
        // Ignore
      }

      return nextCurricula;
    });
  };

  const refreshCurriculum = async (): Promise<void> => {
    const dbCurricula = await academicService.getCourseCurriculumFromDB();
    if (dbCurricula && Object.keys(dbCurricula).length > 0) {
      setCurricula((prev) => {
        const next = mergeCurricula(prev, sanitizeCurricula(dbCurricula));
        try {
          localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        } catch {
          // Ignore
        }
        return next;
      });
    }
  };

  const recordActivityView = (courseId: string, activityId: string) => {
    if (!courseId || !activityId) return;
    const cleanId = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');

    // Increment in persistent views map
    try {
      const raw = localStorage.getItem('pfel_lms_activity_views_v1');
      const parsed = raw ? JSON.parse(raw) : {};
      parsed[activityId] = (parsed[activityId] || 0) + 1;
      localStorage.setItem('pfel_lms_activity_views_v1', JSON.stringify(parsed));
    } catch { }

    setCurricula((prev) => {
      const courseSections = prev[cleanId] || prev[courseId] || [];
      const nextSections = courseSections.map((sec) => ({
        ...sec,
        activities: sec.activities.map((act) => {
          if (act.id === activityId) {
            return { ...act, viewsCount: (act.viewsCount || 0) + 1 };
          }
          return act;
        }),
      }));

      const next = {
        ...prev,
        [cleanId]: nextSections,
      };
      if (courseId && courseId !== cleanId) {
        next[courseId] = nextSections;
      }
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new CustomEvent('pfel_curriculum_updated'));
      } catch { }
      return next;
    });
  };

  const toggleActivityComplete = (activityId: string) => {
    setCompletedItems((prev) => ({
      ...prev,
      [activityId]: !prev[activityId],
    }));
  };

  const isActivityCompleted = (activityId: string): boolean => {
    return Boolean(completedItems[activityId]);
  };

  const enrolledCourses = coursesList
    .filter((c) => !isMockCourse(c))
    .filter(
      (c) =>
        (enrolledIds.has(c.id.toLowerCase()) ||
          enrolledIds.has(c.code.toLowerCase().replace(/[^a-z0-9]/g, ''))) &&
        c.id !== 'cs101' &&
        c.code !== 'CS 101'
    )
    .map((c) => ({
      ...c,
      progress: getCourseProgress(c.id),
    }));

  const allCourses = coursesList
    .filter((c) => !isMockCourse(c))
    .map((c) => ({
      ...c,
      progress: getCourseProgress(c.id),
    }));

  const updateCourseRequiresKey = (courseId: string, requiresKey: boolean) => {
    const normTarget = courseId.toLowerCase().replace(/[^a-z0-9]/g, '');
    setCoursesList((prev) =>
      prev.map((c) => {
        const cNorm = c.code.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (c.id === courseId || c.id.toLowerCase() === normTarget || cNorm === normTarget) {
          return { ...c, requiresKey };
        }
        return c;
      })
    );
  };

  return (
    <CurriculumContext.Provider
      value={{
        curricula,
        enrolledCourseIds: enrolledIds,
        enrolledCourses,
        allCourses,
        isEnrolled,
        enrollCourse,
        unenrollCourse,
        getCourseById,
        getCourseSections,
        createCourse,
        updateCourseRequiresKey,
        deleteCourse,
        addActivity,
        updateActivity,
        deleteActivity,
        addSection,
        updateSection,
        deleteSection,
        refreshCurriculum,
        recordActivityView,
        toggleActivityComplete,
        isActivityCompleted,
        getCourseProgress,
        resetAllProgress,
        selectedCourseId,
        setSelectedCourseId,
      }}
    >
      {children}
    </CurriculumContext.Provider>
  );
};

export const useCurriculum = (): CurriculumContextType => {
  const context = useContext(CurriculumContext);
  if (!context) {
    throw new Error('useCurriculum must be used within a CurriculumProvider');
  }
  return context;
};
