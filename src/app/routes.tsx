import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { StudentLayout } from '@/components/layout/StudentLayout';
import { TeacherLayout } from '@/components/layout/TeacherLayout';
import { AdminLayout } from '@/components/layout/AdminLayout';

// Student Pages
import { StudentDashboard } from '@/features/student/StudentDashboard';
import { StudentCourses } from '@/features/student/StudentCourses';
import { StudentCourseCatalog } from '@/features/student/StudentCourseCatalog';
import { StudentLearningView } from '@/features/student/StudentLearningView';
import { StudentAssessments } from '@/features/student/StudentAssessments';
import { StudentGrades } from '@/features/student/StudentGrades';
import { StudentCertificates } from '@/features/student/StudentCertificates';

// Teacher Pages
import { TeacherDashboard } from '@/features/teacher/TeacherDashboard';
import { TeacherCourses } from '@/features/teacher/TeacherCourses';
import { TeacherQuestions } from '@/features/teacher/TeacherQuestions';
import { TeacherGrading } from '@/features/teacher/TeacherGrading';

// Admin Pages
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { AdminAcademicStructure } from '@/features/admin/AdminAcademicStructure';
import { AdminAccessKeys } from '@/features/admin/AdminAccessKeys';
import { AdminGradesBoard } from '@/features/admin/AdminGradesBoard';
import { AdminAuditLogs } from '@/features/admin/AdminAuditLogs';

// Design System Showcase
import { DesignSystemShowcase } from '@/pages/DesignSystemShowcase';

export const AppRoutes: React.FC = () => {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/student" replace />} />

      {/* Student Portal Routes */}
      <Route path="/student" element={<StudentLayout><StudentDashboard /></StudentLayout>} />
      <Route path="/student/courses" element={<StudentLayout><StudentCourses /></StudentLayout>} />
      <Route path="/student/catalog" element={<StudentLayout><StudentCourseCatalog /></StudentLayout>} />
      <Route path="/student/learn/:courseId" element={<StudentLayout><StudentLearningView /></StudentLayout>} />
      <Route path="/student/assessments" element={<StudentLayout><StudentAssessments /></StudentLayout>} />
      <Route path="/student/grades" element={<StudentLayout><StudentGrades /></StudentLayout>} />
      <Route path="/student/certificates" element={<StudentLayout><StudentCertificates /></StudentLayout>} />
      <Route path="/student/profile" element={<StudentLayout><StudentDashboard /></StudentLayout>} />

      {/* Teacher Workspace Routes */}
      <Route path="/teacher" element={<TeacherLayout><TeacherDashboard /></TeacherLayout>} />
      <Route path="/teacher/courses" element={<TeacherLayout><TeacherCourses /></TeacherLayout>} />
      <Route path="/teacher/questions" element={<TeacherLayout><TeacherQuestions /></TeacherLayout>} />
      <Route path="/teacher/assessments" element={<TeacherLayout><TeacherQuestions /></TeacherLayout>} />
      <Route path="/teacher/grading" element={<TeacherLayout><TeacherGrading /></TeacherLayout>} />
      <Route path="/teacher/students" element={<TeacherLayout><TeacherDashboard /></TeacherLayout>} />
      <Route path="/teacher/analytics" element={<TeacherLayout><TeacherDashboard /></TeacherLayout>} />
      <Route path="/teacher/announcements" element={<TeacherLayout><TeacherDashboard /></TeacherLayout>} />
      <Route path="/teacher/profile" element={<TeacherLayout><TeacherDashboard /></TeacherLayout>} />

      {/* Admin Governance Routes */}
      <Route path="/admin" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
      <Route path="/admin/academic" element={<AdminLayout><AdminAcademicStructure /></AdminLayout>} />
      <Route path="/admin/users" element={<AdminLayout><AdminDashboard /></AdminLayout>} />
      <Route path="/admin/access-keys" element={<AdminLayout><AdminAccessKeys /></AdminLayout>} />
      <Route path="/admin/enrollments" element={<AdminLayout><AdminAcademicStructure /></AdminLayout>} />
      <Route path="/admin/grades-board" element={<AdminLayout><AdminGradesBoard /></AdminLayout>} />
      <Route path="/admin/certificates" element={<AdminLayout><AdminGradesBoard /></AdminLayout>} />
      <Route path="/admin/audit-logs" element={<AdminLayout><AdminAuditLogs /></AdminLayout>} />
      <Route path="/admin/settings" element={<AdminLayout><AdminAuditLogs /></AdminLayout>} />

      {/* Developer Component Showcase */}
      <Route path="/design-system" element={<DesignSystemShowcase />} />

      <Route path="*" element={<Navigate to="/student" replace />} />
    </Routes>
  );
};
