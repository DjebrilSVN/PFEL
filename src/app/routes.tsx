import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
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
import { ModuleBuilderView } from '@/features/teacher/ModuleBuilderView';
import { TeacherStudentRosterView } from '@/features/teacher/TeacherStudentRosterView';
import { TeacherDeliberationMatrix } from '@/features/teacher/TeacherDeliberationMatrix';

// Admin Pages
import { AdminDashboard } from '@/features/admin/AdminDashboard';
import { AdminUsersView } from '@/features/admin/AdminUsersView';
import { AdminAcademicStructure } from '@/features/admin/AdminAcademicStructure';
import { AdminAccessKeys } from '@/features/admin/AdminAccessKeys';
import { AdminGradesBoard } from '@/features/admin/AdminGradesBoard';
import { AdminAuditLogs } from '@/features/admin/AdminAuditLogs';

// Design System Showcase
import { DesignSystemShowcase } from '@/pages/DesignSystemShowcase';
import { UniversityPortalHome } from '@/pages/UniversityPortalHome';
import { UserProfileView } from '@/features/profile/UserProfileView';

const ProtectedRoute: React.FC<{
  children: React.ReactNode;
  requiredRole?: 'student' | 'teacher' | 'admin';
}> = ({ children, requiredRole }) => {
  const { isAuthenticated, activeRole, isLoading } = useAuth();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <div className="flex items-center gap-2 text-sm text-slate-500 font-mono">
          <span className="h-4 w-4 rounded-full border-2 border-blue-600 border-t-transparent animate-spin" />
          <span>Authenticating Session...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (requiredRole && activeRole !== requiredRole) {
    return <Navigate to={`/${activeRole}`} replace />;
  }

  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  const { isAuthenticated, activeRole } = useAuth();

  return (
    <Routes>
      {/* University Institutional Home & Authentication Portals */}
      <Route path="/" element={<UniversityPortalHome />} />
      <Route path="/login" element={<UniversityPortalHome initialMode="login" />} />
      <Route path="/register" element={<UniversityPortalHome initialMode="register" />} />

      {/* Student Portal Routes */}
      <Route path="/student" element={<ProtectedRoute requiredRole="student"><StudentLayout><StudentDashboard /></StudentLayout></ProtectedRoute>} />
      <Route path="/student/courses" element={<ProtectedRoute requiredRole="student"><StudentLayout><StudentCourses /></StudentLayout></ProtectedRoute>} />
      <Route path="/student/catalog" element={<ProtectedRoute requiredRole="student"><StudentLayout><StudentCourseCatalog /></StudentLayout></ProtectedRoute>} />
      <Route path="/student/learn/:courseId" element={<ProtectedRoute requiredRole="student"><StudentLayout><StudentLearningView /></StudentLayout></ProtectedRoute>} />
      <Route path="/student/assessments" element={<ProtectedRoute requiredRole="student"><StudentLayout><StudentAssessments /></StudentLayout></ProtectedRoute>} />
      <Route path="/student/grades" element={<ProtectedRoute requiredRole="student"><StudentLayout><StudentGrades /></StudentLayout></ProtectedRoute>} />
      <Route path="/student/certificates" element={<ProtectedRoute requiredRole="student"><StudentLayout><StudentCertificates /></StudentLayout></ProtectedRoute>} />
      <Route path="/student/profile" element={<ProtectedRoute requiredRole="student"><StudentLayout><UserProfileView /></StudentLayout></ProtectedRoute>} />

      {/* Teacher Workspace Routes */}
      <Route path="/teacher" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherDashboard /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/courses" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherCourses /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/courses/create" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><ModuleBuilderView onCancel={() => window.location.href = '/teacher/courses'} onSuccess={() => window.location.href = '/teacher/courses'} /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/modules/create" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><ModuleBuilderView onCancel={() => window.location.href = '/teacher/courses'} onSuccess={() => window.location.href = '/teacher/courses'} /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/questions" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherQuestions /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/assessments" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherQuestions /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/grading" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherGrading /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/students" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherStudentRosterView /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/analytics" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherDeliberationMatrix /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/announcements" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><TeacherDashboard /></TeacherLayout></ProtectedRoute>} />
      <Route path="/teacher/profile" element={<ProtectedRoute requiredRole="teacher"><TeacherLayout><UserProfileView /></TeacherLayout></ProtectedRoute>} />

      {/* Admin Governance Routes */}
      <Route path="/admin" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminDashboard /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminUsersView /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/academic" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminAcademicStructure /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/access-keys" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminAccessKeys /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/enrollments" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminAcademicStructure /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/grades-board" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminGradesBoard /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/certificates" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminGradesBoard /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/audit-logs" element={<ProtectedRoute requiredRole="admin"><AdminLayout><AdminAuditLogs /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute requiredRole="admin"><AdminLayout><UserProfileView /></AdminLayout></ProtectedRoute>} />
      <Route path="/admin/profile" element={<ProtectedRoute requiredRole="admin"><AdminLayout><UserProfileView /></AdminLayout></ProtectedRoute>} />

      {/* Developer Component Showcase */}
      <Route path="/design-system" element={<DesignSystemShowcase />} />

      {/* Catch-All */}
      <Route path="*" element={isAuthenticated ? <Navigate to={`/${activeRole}`} replace /> : <Navigate to="/login" replace />} />
    </Routes>
  );
};
