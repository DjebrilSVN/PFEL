import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRoutes } from './routes';
import { TooltipProvider } from '@/components/ui/tooltip';
import { TeacherProvider } from '@/features/teacher/TeacherContext';
import { CurriculumProvider } from '@/context/CurriculumContext';
import { AuthProvider } from '@/context/AuthContext';
import { AuthModal } from '@/features/auth/AuthModal';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 5 * 60 * 1000,
    },
  },
});

export const App: React.FC = () => {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <BrowserRouter>
          <AuthProvider>
            <TeacherProvider>
              <CurriculumProvider>
                <AppRoutes />
                <AuthModal />
              </CurriculumProvider>
            </TeacherProvider>
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};
