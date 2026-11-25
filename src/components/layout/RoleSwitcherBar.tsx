import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Shield,
  Database,
  User,
  LogIn,
  LogOut,
  Sparkles,
  School,
} from 'lucide-react';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

export const RoleSwitcherBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { profile, activeRole, setActiveRole, openAuthModal, signOut, user } = useAuth();

  const isStudent = location.pathname.startsWith('/student');
  const isTeacher = location.pathname.startsWith('/teacher');
  const isAdmin = location.pathname.startsWith('/admin');

  const handleRoleSelect = (role: 'student' | 'teacher' | 'admin') => {
    setActiveRole(role);
    if (role === 'student') navigate('/student');
    if (role === 'teacher') navigate('/teacher');
    if (role === 'admin') navigate('/admin');
  };

  return (
    <div className="bg-slate-900 text-slate-200 text-xs px-4 py-1.5 flex items-center justify-between border-b border-slate-800">
      <div className="flex items-center space-x-2">
        <button
          onClick={() => navigate('/')}
          className="font-bold text-white tracking-wide hover:text-blue-400 transition-colors flex items-center gap-1.5"
          title="Return to Institutional Portal Home"
        >
          <School className="h-3.5 w-3.5 text-blue-400" />
          <span>University Portal</span>
        </button>
        <span className="text-slate-500">|</span>
        <div className="flex items-center gap-1.5 px-2 py-0.5 rounded bg-slate-800/80 border border-slate-700/80">
          <Database className={`h-3 w-3 ${isSupabaseConfigured ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="text-[11px] font-mono text-slate-300">
            {isSupabaseConfigured ? 'Supabase Live' : 'Seed Active'}
          </span>
        </div>

        {/* Current Active User Profile Badge */}
        <div className="hidden lg:flex items-center gap-1.5 pl-2 text-slate-400">
          <span>Active Identity:</span>
          <span className="font-semibold text-slate-200">{profile.fullName}</span>
          <span className="text-[10px] font-mono px-1 rounded bg-slate-800 text-slate-300 uppercase">
            {profile.role}
          </span>
        </div>
      </div>

      <div className="flex items-center space-x-2">
        {/* Role Switcher Buttons */}
        <div className="flex items-center space-x-1 bg-slate-950/70 p-0.5 rounded-lg border border-slate-800">
          <button
            onClick={() => handleRoleSelect('student')}
            className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              isStudent
                ? 'bg-blue-600 text-white font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <GraduationCap className="h-3.5 w-3.5" />
            <span>Student</span>
          </button>

          <button
            onClick={() => handleRoleSelect('teacher')}
            className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              isTeacher
                ? 'bg-amber-600 text-white font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <BookOpen className="h-3.5 w-3.5" />
            <span>Instructor</span>
          </button>

          <button
            onClick={() => handleRoleSelect('admin')}
            className={`px-2.5 py-0.5 rounded text-xs font-medium transition-colors flex items-center gap-1 ${
              isAdmin
                ? 'bg-purple-600 text-white font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            <Shield className="h-3.5 w-3.5" />
            <span>Site Admin</span>
          </button>
        </div>

        {/* Auth / Account Trigger */}
        <button
          onClick={() => openAuthModal('login')}
          className="px-2.5 py-1 rounded text-xs font-semibold bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 flex items-center gap-1.5 transition-colors"
          title="Sign in or register a new account"
        >
          <LogIn className="h-3 w-3 text-blue-400" />
          <span>{user ? 'My Account' : 'Sign In'}</span>
        </button>
      </div>
    </div>
  );
};
