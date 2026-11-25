import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import {
  Shield,
  Layers,
  Key,
  Award,
  Activity,
  LogOut,
  Moon,
  Sun,
  LayoutDashboard,
  LogIn,
  User,
  Users,
  Menu,
  X,
  ChevronRight,
  Settings,
  Lock,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useAuth } from '@/context/AuthContext';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const [isDark, setIsDark] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const { profile, signOut, openAuthModal } = useAuth();

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const navGroups = [
    {
      title: 'Executive Command',
      items: [
        { label: 'Command Overview', path: '/admin', icon: LayoutDashboard },
        { label: 'Audit & Security Logs', path: '/admin/audit-logs', icon: Activity },
      ],
    },
    {
      title: 'People & Access',
      items: [
        { label: 'User Directory & Roles', path: '/admin/users', icon: Users },
        { label: 'Enrolment Keys & Tokens', path: '/admin/access-keys', icon: Key },
      ],
    },
    {
      title: 'Academic Governance',
      items: [
        { label: 'Academic Structure', path: '/admin/academic', icon: Layers },
        { label: 'University Gradebook', path: '/admin/grades-board', icon: Award },
      ],
    },
    {
      title: 'System',
      items: [
        { label: 'Admin Profile & Security', path: '/admin/settings', icon: Settings },
      ],
    },
  ];

  const adminName = profile.fullName || 'University Administrator';
  const adminInitials = (() => {
    const fn = (profile.firstName || adminName.split(' ')[0] || '').trim();
    const ln = (profile.lastName || adminName.split(' ').slice(1).join(' ') || '').trim();
    if (fn && ln) return `${fn[0].toUpperCase()}${ln[0].toUpperCase()}`;
    if (fn) return fn.slice(0, 2).toUpperCase();
    return 'AD';
  })();

  return (
    <div className="min-h-screen w-full bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col font-sans transition-colors">
      {/* Top Executive Governance Header */}
      <header className="sticky top-0 z-40 w-full border-b border-slate-200 dark:border-slate-800 bg-white/95 dark:bg-slate-900/95 backdrop-blur shadow-xs">
        <div className="w-full flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          {/* Brand & Mobile Toggle */}
          <div className="flex items-center space-x-3">
            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Toggle navigation"
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>

            <Link to="/admin" className="flex items-center space-x-2.5">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-tr from-purple-700 via-indigo-700 to-slate-900 flex items-center justify-center text-white shadow-md shadow-purple-700/20">
                <Shield className="h-5 w-5" />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-extrabold text-base tracking-tight text-slate-900 dark:text-white">
                    University Governance
                  </span>
                  <span className="hidden md:inline-flex text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-purple-50 dark:bg-purple-950/60 text-purple-700 dark:text-purple-300 border border-purple-200 dark:border-purple-800">
                    Central Admin
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 hidden sm:block">
                  Metropolitan University of Technology &bull; LMD Suite
                </p>
              </div>
            </Link>
          </div>

          {/* Right Utilities */}
          <div className="flex items-center space-x-2.5">
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/60 text-[10px] font-mono text-emerald-800 dark:text-emerald-300 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>System Operational</span>
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="h-9 w-9 text-slate-500 hover:text-slate-700 dark:text-slate-400"
              onClick={toggleTheme}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="flex items-center space-x-2 p-1 pr-2 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 outline-none transition-colors"
                >
                  {profile.avatarUrl && !profile.avatarUrl.includes('images.unsplash.com') ? (
                    <img
                      src={profile.avatarUrl}
                      alt={adminName}
                      className="h-8 w-8 rounded-full object-cover border border-purple-300"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold text-xs flex items-center justify-center tracking-wider">
                      {adminInitials}
                    </div>
                  )}
                  <div className="hidden sm:block text-left">
                    <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-none">
                      {adminName}
                    </p>
                    <p className="text-[10px] text-purple-600 dark:text-purple-400 font-mono mt-0.5">
                      System Administrator
                    </p>
                  </div>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>
                  <p className="text-xs font-semibold">{adminName}</p>
                  <p className="text-[11px] text-muted-foreground truncate">
                    {profile.email || 'admin@university.edu'}
                  </p>
                  <p className="text-[10px] text-purple-700 dark:text-purple-400 font-mono font-medium mt-0.5">
                    ID: {profile.studentIdNumber || 'ADMIN-SYS-001'}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/admin/profile" className="cursor-pointer text-xs">
                    <User className="mr-2 h-4 w-4 text-purple-600" />
                    <span>My Profile & Security</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem onClick={() => openAuthModal('login')} className="cursor-pointer text-xs">
                  <LogIn className="mr-2 h-4 w-4 text-purple-500" />
                  <span>Switch Account / Sign In</span>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()} className="text-destructive cursor-pointer text-xs">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Sign out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Layout Body: Left Governance Sidebar + Content Area */}
      <div className="flex-1 flex relative">
        {/* Desktop Sidebar */}
        <aside className="hidden lg:flex w-64 flex-col border-r border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 shrink-0">
          <div className="p-4 flex-1 space-y-6 overflow-y-auto">
            {navGroups.map((group) => (
              <div key={group.title} className="space-y-1.5">
                <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                  {group.title}
                </p>
                <nav className="space-y-1">
                  {group.items.map((item) => {
                    const Icon = item.icon;
                    const isActive = location.pathname === item.path;
                    return (
                      <Link
                        key={item.path}
                        to={item.path}
                        className={`flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all ${
                          isActive
                            ? 'bg-purple-600 text-white shadow-sm shadow-purple-600/20 font-semibold'
                            : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800/70'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className={`h-4 w-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                          <span>{item.label}</span>
                        </div>
                        {isActive && <ChevronRight className="h-3.5 w-3.5 opacity-80" />}
                      </Link>
                    );
                  })}
                </nav>
              </div>
            ))}
          </div>

          <div className="p-4 border-t border-slate-200 dark:border-slate-800">
            <div className="rounded-xl bg-gradient-to-br from-slate-900 to-purple-950 text-white p-3.5 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono uppercase tracking-wider text-purple-300">
                  Governance Mode
                </span>
                <Lock className="h-3.5 w-3.5 text-purple-300" />
              </div>
              <p className="text-xs font-bold">Academic Year 2026/2027</p>
              <p className="text-[10px] text-slate-300">
                RLS &amp; Audit Logging Enforced
              </p>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
              onClick={() => setIsMobileMenuOpen(false)}
            />
            <aside className="relative w-72 max-w-[80vw] bg-white dark:bg-slate-900 h-full shadow-2xl p-4 flex flex-col z-10 overflow-y-auto">
              <div className="flex items-center justify-between pb-4 border-b border-slate-200 dark:border-slate-800 mb-4">
                <span className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
                  <Shield className="h-4 w-4 text-purple-600" />
                  University Governance
                </span>
                <button
                  type="button"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="space-y-5 flex-1">
                {navGroups.map((group) => (
                  <div key={group.title} className="space-y-1">
                    <p className="px-2 text-[10px] font-bold uppercase tracking-wider text-slate-400">
                      {group.title}
                    </p>
                    {group.items.map((item) => {
                      const Icon = item.icon;
                      const isActive = location.pathname === item.path;
                      return (
                        <Link
                          key={item.path}
                          to={item.path}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={`flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-medium ${
                            isActive
                              ? 'bg-purple-600 text-white font-semibold'
                              : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                          }`}
                        >
                          <Icon className="h-4 w-4" />
                          <span>{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                ))}
              </div>
            </aside>
          </div>
        )}

        {/* Main Workspace Content */}
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {children}
        </main>
      </div>
    </div>
  );
};
