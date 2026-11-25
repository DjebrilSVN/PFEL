import React, { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Shield,
  KeyRound,
  Lock,
  Mail,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  Loader2,
  School,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth, DEMO_PROFILES } from '@/context/AuthContext';

export const AuthModal: React.FC = () => {
  const {
    isAuthModalOpen,
    closeAuthModal,
    authModalTab,
    openAuthModal,
    signIn,
    signUp,
    isLoading,
    switchDemoUser,
  } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [selectedRole, setSelectedRole] = useState<'student' | 'teacher'>('student');
  const [accessCode, setAccessCode] = useState('');
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email || !password) {
      setErrorMessage('Please fill in both email and password.');
      return;
    }

    const res = await signIn(email, password);
    if (!res.success) {
      setErrorMessage(res.error || 'Authentication failed. Please verify your credentials.');
    } else {
      setSuccessMessage('Successfully signed in!');
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setSuccessMessage(null);

    if (!email || !password || !fullName) {
      setErrorMessage('Please complete all required fields.');
      return;
    }

    const res = await signUp({
      email,
      pass: password,
      fullName,
      role: selectedRole,
      accessCode: accessCode.trim() || undefined,
    });

    if (!res.success) {
      setErrorMessage(res.error || 'Account creation failed.');
    } else {
      setSuccessMessage('Account registered and profile provisioned!');
    }
  };

  const handleSelectDemo = (role: 'student' | 'teacher' | 'admin') => {
    switchDemoUser(role);
    closeAuthModal();
  };

  return (
    <Dialog open={isAuthModalOpen} onOpenChange={(open) => !open && closeAuthModal()}>
      <DialogContent className="sm:max-w-[460px] p-0 overflow-hidden border-slate-200 dark:border-slate-800">
        {/* Modal Header */}
        <div className="bg-slate-900 p-6 text-white text-center border-b border-slate-800">
          <div className="h-10 w-10 mx-auto rounded-xl bg-blue-600/30 border border-blue-500/40 text-blue-400 flex items-center justify-center mb-2">
            <School className="h-5 w-5 text-blue-400" />
          </div>
          <DialogTitle className="text-lg font-bold text-white">
            Metropolitan University Portal
          </DialogTitle>
          <DialogDescription className="text-xs text-slate-400 mt-1">
            Official Higher Education Academic LMS & Deliberation Platform
          </DialogDescription>

          {/* Tab Switcher */}
          <div className="mt-4 grid grid-cols-2 p-1 bg-slate-800/80 rounded-lg text-xs font-semibold">
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                openAuthModal('login');
              }}
              className={`py-1.5 rounded-md transition-all ${
                authModalTab === 'login'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Sign In
            </button>
            <button
              type="button"
              onClick={() => {
                setErrorMessage(null);
                openAuthModal('register');
              }}
              className={`py-1.5 rounded-md transition-all ${
                authModalTab === 'register'
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Register Account
            </button>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6 space-y-4">
          {errorMessage && (
            <div className="p-3 bg-red-50 dark:bg-red-950/40 border border-red-200 dark:border-red-800 rounded-lg text-xs text-red-700 dark:text-red-300 flex items-center gap-2">
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
              <span>{errorMessage}</span>
            </div>
          )}

          {successMessage && (
            <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-xs text-emerald-700 dark:text-emerald-300 flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
              <span>{successMessage}</span>
            </div>
          )}

          {authModalTab === 'login' ? (
            <form onSubmit={handleSignIn} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <Input
                    type="email"
                    placeholder="student@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-8 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => alert('Password reset link sent to your institutional email.')}
                    className="text-[11px] text-blue-600 hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-8 text-xs"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5 h-9"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Signing in...</span>
                  </>
                ) : (
                  <>
                    <span>Sign In to University Portal</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </Button>
            </form>
          ) : (
            <form onSubmit={handleSignUp} className="space-y-3.5">
              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Full Name
                </label>
                <div className="relative">
                  <User className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <Input
                    type="text"
                    placeholder="e.g., Alex Morgan"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="pl-8 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Institutional Email
                </label>
                <div className="relative">
                  <Mail className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <Input
                    type="email"
                    placeholder="alex.morgan@university.edu"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-8 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Password (min 6 characters)
                </label>
                <div className="relative">
                  <Lock className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
                  <Input
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-8 text-xs"
                    required
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Primary Role
                </label>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedRole('student')}
                    className={`p-2 rounded border text-left flex items-center gap-2 transition-colors ${
                      selectedRole === 'student'
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/40 text-blue-900 dark:text-blue-200 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                    <span>Student</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedRole('teacher')}
                    className={`p-2 rounded border text-left flex items-center gap-2 transition-colors ${
                      selectedRole === 'teacher'
                        ? 'border-amber-600 bg-amber-50 dark:bg-amber-950/40 text-amber-900 dark:text-amber-200 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <BookOpen className="h-4 w-4 text-amber-600" />
                    <span>Faculty / Teacher</span>
                  </button>
                </div>
              </div>

              {/* Access Key Input */}
              {selectedRole === 'student' && (
                <div className="space-y-1 pt-1">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Registration Access Key (Optional)
                    </label>
                    <span className="text-[10px] text-slate-400">Bootstrap Key</span>
                  </div>
                  <div className="relative">
                    <KeyRound className="h-4 w-4 text-slate-400 absolute left-2.5 top-2.5" />
                    <Input
                      type="text"
                      placeholder="e.g. REG-2026-CS-SPRING-KEY"
                      value={accessCode}
                      onChange={(e) => setAccessCode(e.target.value)}
                      className="pl-8 text-xs font-mono"
                    />
                  </div>
                  <p className="text-[10px] text-slate-400">
                    If provided, auto-enrolls you directly into your academic program & year.
                  </p>
                </div>
              )}

              <Button
                type="submit"
                disabled={isLoading}
                className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5 h-9"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Creating Account...</span>
                  </>
                ) : (
                  <>
                    <span>Complete Registration</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </>
                )}
              </Button>
            </form>
          )}

          {/* Quick Institutional Credentials */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between mb-2">
              <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                <Sparkles className="h-3 w-3 text-blue-500" />
                Quick Institutional Access
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-xs">
              <button
                type="button"
                onClick={() => {
                  setEmail('djebrilchennoufi05@gmail.com');
                  setPassword('161818');
                  if (authModalTab !== 'login') openAuthModal('login');
                }}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-blue-400 hover:bg-blue-50/50 dark:hover:bg-blue-950/30 text-left transition-colors"
              >
                <div className="flex items-center gap-1 text-blue-600 dark:text-blue-400 font-bold text-[11px]">
                  <GraduationCap className="h-3.5 w-3.5" />
                  <span>Student</span>
                </div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                  Djebril (L3 • S2)
                </p>
                <p className="text-[9px] text-slate-400 font-mono">161818</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEmail('djebrilchennoufi2005@gmail.com');
                  setPassword('161818');
                  if (authModalTab !== 'login') openAuthModal('login');
                }}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-amber-400 hover:bg-amber-50/50 dark:hover:bg-amber-950/30 text-left transition-colors"
              >
                <div className="flex items-center gap-1 text-amber-600 dark:text-amber-400 font-bold text-[11px]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>Instructor</span>
                </div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                  Prof. Djebril
                </p>
                <p className="text-[9px] text-slate-400 font-mono">161818</p>
              </button>

              <button
                type="button"
                onClick={() => {
                  setEmail('ADMIN');
                  setPassword('ADMINADMIN');
                  if (authModalTab !== 'login') openAuthModal('login');
                }}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-800 hover:border-purple-400 hover:bg-purple-50/50 dark:hover:bg-purple-950/30 text-left transition-colors"
              >
                <div className="flex items-center gap-1 text-purple-600 dark:text-purple-400 font-bold text-[11px]">
                  <Shield className="h-3.5 w-3.5" />
                  <span>Admin</span>
                </div>
                <p className="text-[10px] text-slate-600 dark:text-slate-400 truncate mt-0.5">
                  Governance
                </p>
                <p className="text-[9px] text-slate-400 font-mono">ADMINADMIN</p>
              </button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
