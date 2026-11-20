import React from 'react';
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

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const location = useLocation();
  const [isDark, setIsDark] = React.useState(false);

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const navItems = [
    { label: 'Site Administration', path: '/admin', icon: LayoutDashboard },
    { label: 'Courses & Categories', path: '/admin/academic', icon: Layers },
    { label: 'Enrolment Keys', path: '/admin/access-keys', icon: Key },
    { label: 'Gradebook Settings', path: '/admin/grades-board', icon: Award },
    { label: 'Site Logs', path: '/admin/audit-logs', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      {/* Moodle Site Administration Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-white dark:bg-slate-900 shadow-sm">
        <div className="container flex h-14 items-center justify-between px-4 sm:px-8 max-w-7xl">
          <div className="flex items-center space-x-6">
            <Link to="/admin" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-purple-600 text-white font-bold">
                <Shield className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                UniLearn &bull; Site Administration
              </span>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-purple-50 text-purple-900 dark:bg-purple-950/60 dark:text-purple-300 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-500 hover:text-slate-700"
              onClick={toggleTheme}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center space-x-2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 outline-none">
                  <div className="h-8 w-8 rounded-full bg-purple-600 text-white font-semibold text-xs flex items-center justify-center">
                    AD
                  </div>
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200 hidden sm:inline">
                    Admin User
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>
                  <p className="text-xs font-semibold">System Administrator</p>
                  <p className="text-[11px] text-muted-foreground">Superuser Access</p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem className="text-destructive cursor-pointer text-xs">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      <main className="flex-1 container px-4 sm:px-8 py-6 max-w-7xl">
        {children}
      </main>

      <footer className="border-t bg-white dark:bg-slate-900 py-4 text-center text-xs text-slate-500">
        UniLearn Platform &bull; System Administration Console
      </footer>
    </div>
  );
};
