import React, { createContext, useContext, useState } from 'react';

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
    enrolledStudents: 84,
    pendingGradingCount: 4,
    classAverage: 14.8,
    topicsCount: 4,
    color: 'from-blue-600 to-indigo-700',
  },
  {
    id: 'cs101',
    code: 'CS 101',
    title: 'Data Structures & Algorithms',
    year: 'L1',
    semester: 'S2',
    term: 'Spring 2026',
    department: 'Department of Computer Science',
    enrolledStudents: 140,
    pendingGradingCount: 8,
    classAverage: 15.2,
    topicsCount: 6,
    color: 'from-emerald-600 to-teal-700',
  },
  {
    id: 'cs405',
    code: 'CS 405',
    title: 'Distributed Cloud Architectures',
    year: 'M1',
    semester: 'S2',
    term: 'Spring 2026',
    department: 'Department of Computer Science',
    enrolledStudents: 45,
    pendingGradingCount: 1,
    classAverage: 16.1,
    topicsCount: 3,
    color: 'from-purple-600 to-violet-800',
  },
];

interface TeacherContextType {
  courses: TeacherCourse[];
  activeCourseId: string;
  activeCourse: TeacherCourse;
  setActiveCourseId: (id: string) => void;
  totalStudents: number;
  totalPendingGrading: number;
}

const TeacherContext = createContext<TeacherContextType | undefined>(undefined);

export const TeacherProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [courses] = useState<TeacherCourse[]>(INITIAL_TEACHER_COURSES);
  const [activeCourseId, setActiveCourseId] = useState<string>('cs302');

  const activeCourse = courses.find((c) => c.id === activeCourseId) || courses[0];
  const totalStudents = courses.reduce((sum, c) => sum + c.enrolledStudents, 0);
  const totalPendingGrading = courses.reduce((sum, c) => sum + c.pendingGradingCount, 0);

  return (
    <TeacherContext.Provider
      value={{
        courses,
        activeCourseId,
        activeCourse,
        setActiveCourseId,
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
