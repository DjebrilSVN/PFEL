import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { GraduationCap, BookOpen, Shield, ChevronRight } from 'lucide-react';

export const RoleSwitcherBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();

  const isStudent = location.pathname.startsWith('/student');
  const isTeacher = location.pathname.startsWith('/teacher');
  const isAdmin = location.pathname.startsWith('/admin');

  return (
    <div className="bg-slate-800 text-slate-200 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-700">
      <div className="flex items-center space-x-2">
        <span className="font-semibold text-white">University Portal (Moodle Mode)</span>
        <span className="text-slate-400">|</span>
        <span className="text-slate-300 hidden sm:inline">Switch Role:</span>
      </div>

      <div className="flex items-center space-x-1">
        <button
          onClick={() => navigate('/student')}
          className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
            isStudent
              ? 'bg-blue-600 text-white'
              : 'text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5" />
          <span>Student</span>
        </button>

        <button
          onClick={() => navigate('/teacher')}
          className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
            isTeacher
              ? 'bg-amber-600 text-white'
              : 'text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" />
          <span>Instructor</span>
        </button>

        <button
          onClick={() => navigate('/admin')}
          className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
            isAdmin
              ? 'bg-purple-600 text-white'
              : 'text-slate-300 hover:bg-slate-700 hover:text-white'
          }`}
        >
          <Shield className="h-3.5 w-3.5" />
          <span>Site Admin</span>
        </button>
      </div>
    </div>
  );
};
