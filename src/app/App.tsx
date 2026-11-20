import React from 'react';
import { BrowserRouter } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppRoutes } from './routes';
import { TooltipProvider } from '@/components/ui/tooltip';
import { RoleSwitcherBar } from '@/components/layout/RoleSwitcherBar';
import { TeacherProvider } from '@/features/teacher/TeacherContext';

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
          <TeacherProvider>
            <RoleSwitcherBar />
            <AppRoutes />
          </TeacherProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};
