import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GraduationCap,
  BookOpen,
  Calendar,
  Award,
  Bell,
  BellOff,
  Check,
  X,
  Users,
  Search,
  User,
  LogOut,
  Moon,
  Sun,
  LayoutDashboard,
  Compass,
  LogIn,
  Megaphone,
  FileText,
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
import { teamService, type TeamInvitation } from '@/services/teamService';
import { academicService } from '@/services/academicService';

interface StudentLayoutProps {
  children: React.ReactNode;
}

export const StudentLayout: React.FC<StudentLayoutProps> = ({ children }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [isDark, setIsDark] = React.useState(false);
  const { profile, signOut, openAuthModal, user } = useAuth();

  const [pendingInvitations, setPendingInvitations] = React.useState<TeamInvitation[]>([]);
  const [courseNotifications, setCourseNotifications] = React.useState<Array<{
    id: string;
    title: string;
    message: string;
    resourceType?: string;
    actionUrl?: string;
    isRead: boolean;
    createdAt: string;
  }>>([]);

  const refreshNotifications = React.useCallback(async () => {
    const studentName = profile.fullName || (user?.user_metadata?.full_name as string) || '';
    const studentEmail = profile.email || user?.email || '';
    const studentId = profile.studentIdNumber || '';
    const invs = teamService.getPendingInvitationsForStudent(studentName || studentId, studentEmail);
    setPendingInvitations(invs);

    const notifs = await academicService.getStudentNotifications(profile.id || user?.id, studentEmail);
    setCourseNotifications(notifs);
  }, [profile, user]);

  React.useEffect(() => {
    refreshNotifications();
    const handleUpdate = () => {
      void refreshNotifications();
    };
    window.addEventListener('pfel_team_invitations_update', handleUpdate);
    window.addEventListener('pfel_student_notifications_update', handleUpdate);
    return () => {
      window.removeEventListener('pfel_team_invitations_update', handleUpdate);
      window.removeEventListener('pfel_student_notifications_update', handleUpdate);
    };
  }, [refreshNotifications]);

  const handleAccept = (id: string) => {
    teamService.respondToInvitation(id, true);
    void refreshNotifications();
  };

  const handleDecline = (id: string) => {
    teamService.respondToInvitation(id, false);
    void refreshNotifications();
  };

  const handleOpenNotification = async (notif: { id: string; actionUrl?: string }) => {
    await academicService.markStudentNotificationRead(notif.id);
    await refreshNotifications();
    if (notif.actionUrl) {
      navigate(notif.actionUrl);
    }
  };

  const handleMarkAllRead = async () => {
    const studentEmail = profile.email || user?.email || '';
    await academicService.markAllStudentNotificationsRead(profile.id || user?.id, studentEmail);
    await refreshNotifications();
  };

  const unreadCourseCount = courseNotifications.filter((n) => !n.isRead).length;
  const totalUnreadCount = pendingInvitations.length + unreadCourseCount;

  const toggleTheme = () => {
    setIsDark(!isDark);
    document.documentElement.classList.toggle('dark');
  };

  const navItems = [
    { label: 'Dashboard', path: '/student', icon: LayoutDashboard },
    { label: 'My Courses', path: '/student/courses', icon: BookOpen },
    { label: 'Course Catalog', path: '/student/catalog', icon: Compass },
    { label: 'Calendar', path: '/student/assessments', icon: Calendar },
    { label: 'Grades', path: '/student/grades', icon: Award },
  ];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 flex flex-col font-sans">
      {/* Clean Modern LMS Header (Moodle / Canvas Style) */}
      <header className="sticky top-0 z-40 w-full border-b bg-white dark:bg-slate-900 shadow-sm">
        <div className="container flex h-14 items-center justify-between px-4 sm:px-8 max-w-7xl">
          {/* Logo & Navigation */}
          <div className="flex items-center space-x-6">
            <Link to="/student" className="flex items-center space-x-2">
              <div className="flex h-8 w-8 items-center justify-center rounded bg-blue-600 text-white font-bold">
                <GraduationCap className="h-5 w-5" />
              </div>
              <span className="text-base font-bold text-slate-900 dark:text-white tracking-tight">
                UniLearn
              </span>
            </Link>

            <nav className="hidden md:flex items-center space-x-1">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  location.pathname === item.path ||
                  (item.path !== '/student' && location.pathname.startsWith(item.path));
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    className={`flex items-center space-x-1.5 px-3 py-1.5 rounded-md text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400 font-semibold'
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

          {/* Right Utilities */}
          <div className="flex items-center space-x-2">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8 text-slate-500 hover:text-slate-700 dark:text-slate-400"
              onClick={toggleTheme}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>

            {/* Notifications Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button
                  type="button"
                  className="h-8 w-8 relative flex items-center justify-center rounded-md text-slate-500 hover:text-slate-700 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800 transition-colors outline-none"
                  title="Team invitations & notifications"
                >
                  <Bell className="h-4 w-4" />
                  {totalUnreadCount > 0 && (
                    <span className="absolute top-1 right-1 flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                    </span>
                  )}
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80 sm:w-96 p-0 shadow-lg border-slate-200 dark:border-slate-800">
                <div className="p-3 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                  <div className="flex items-center gap-1.5">
                    <Bell className="h-4 w-4 text-blue-600" />
                    <span className="text-xs font-bold text-slate-900 dark:text-white">Notifications</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {unreadCourseCount > 0 && (
                      <button
                        type="button"
                        onClick={handleMarkAllRead}
                        className="text-[10px] font-medium text-blue-600 hover:text-blue-700 dark:text-blue-400"
                      >
                        Mark all read
                      </button>
                    )}
                    {totalUnreadCount > 0 ? (
                      <span className="text-[10px] font-semibold text-blue-700 dark:text-blue-300 bg-blue-100 dark:bg-blue-950 px-2 py-0.5 rounded-full">
                        {totalUnreadCount} unread
                      </span>
                    ) : (
                      <span className="text-[10px] text-slate-400">All caught up</span>
                    )}
                  </div>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
                  {pendingInvitations.length === 0 && courseNotifications.length === 0 ? (
                    <div className="p-6 text-center text-xs text-slate-400 space-y-1.5">
                      <BellOff className="h-6 w-6 text-slate-300 dark:text-slate-600 mx-auto" />
                      <p className="font-medium text-slate-600 dark:text-slate-300">No new notifications</p>
                      <p className="text-[11px] text-slate-400">
                        Course announcements, new resources, and team invitations will appear here.
                      </p>
                    </div>
                  ) : (
                    <>
                      {courseNotifications.map((notif) => (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => handleOpenNotification(notif)}
                          className={`w-full text-left p-3 hover:bg-slate-50/80 dark:hover:bg-slate-800/60 transition-colors flex items-start gap-2.5 ${
                            !notif.isRead ? 'bg-blue-50/40 dark:bg-blue-950/20' : ''
                          }`}
                        >
                          <div
                            className={`h-8 w-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                              notif.resourceType === 'announcement'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400'
                                : 'bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400'
                            }`}
                          >
                            {notif.resourceType === 'announcement' ? (
                              <Megaphone className="h-4 w-4" />
                            ) : (
                              <FileText className="h-4 w-4" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-xs font-semibold text-slate-900 dark:text-white truncate">
                                {notif.title}
                              </p>
                              {!notif.isRead && (
                                <span className="h-2 w-2 rounded-full bg-blue-600 shrink-0" />
                              )}
                            </div>
                            <p className="text-[11px] text-slate-600 dark:text-slate-300 line-clamp-2 mt-0.5">
                              {notif.message}
                            </p>
                            <span className="text-[10px] text-slate-400 mt-0.5 block">
                              {new Date(notif.createdAt).toLocaleString()}
                            </span>
                          </div>
                        </button>
                      ))}
                      {pendingInvitations.map((inv) => (
                      <div key={inv.id} className="p-3 hover:bg-slate-50/80 dark:hover:bg-slate-850 transition-colors space-y-2">
                        <div className="flex items-start space-x-2.5">
                          <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0 mt-0.5">
                            {inv.fromStudentName
                              .split(' ')
                              .map((n) => n[0])
                              .slice(0, 2)
                              .join('')
                              .toUpperCase()}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-xs text-slate-800 dark:text-slate-200 leading-tight">
                              <span className="font-bold text-slate-900 dark:text-white">{inv.fromStudentName}</span> has invited you to collaborate as a team.
                            </p>
                            <p className="text-[11px] text-blue-600 dark:text-blue-400 font-medium truncate mt-0.5">
                              {inv.assignmentTitle}
                            </p>
                            <span className="text-[10px] text-slate-400 font-mono">
                              ID: {inv.fromStudentId}
                            </span>
                          </div>
                        </div>

                        <div className="flex items-center gap-2 pl-10">
                          <Button
                            size="sm"
                            className="h-7 text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium gap-1"
                            onClick={() => handleAccept(inv.id)}
                          >
                            <Check className="h-3.5 w-3.5" />
                            <span>Approve</span>
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            className="h-7 text-xs text-slate-600 dark:text-slate-300 gap-1"
                            onClick={() => handleDecline(inv.id)}
                          >
                            <X className="h-3.5 w-3.5" />
                            <span>Decline</span>
                          </Button>
                        </div>
                      </div>
                    ))}
                    </>
                  )}
                </div>
              </DropdownMenuContent>
            </DropdownMenu>

            {/* Profile Dropdown */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="flex items-center space-x-2 p-1 rounded-full hover:bg-slate-100 dark:hover:bg-slate-800 outline-none">
                  {profile.avatarUrl && !profile.avatarUrl.includes('images.unsplash.com') ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.fullName}
                      className="h-8 w-8 rounded-full object-cover border border-slate-300"
                    />
                  ) : (
                    <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-semibold text-xs flex items-center justify-center tracking-wider">
                      {(() => {
                        const fn = (profile.firstName || profile.fullName?.split(' ')?.[0] || '').trim();
                        const ln = (profile.lastName || profile.fullName?.split(' ')?.slice(1).join(' ') || '').trim();
                        if (fn && ln) return `${fn[0].toUpperCase()}${ln[0].toUpperCase()}`;
                        if (fn) return fn.slice(0, 2).toUpperCase();
                        return 'ST';
                      })()}
                    </div>
                  )}
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-200 hidden sm:inline">
                    {profile.fullName || 'Student'}
                  </span>
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-52">
                <DropdownMenuLabel>
                  <p className="text-xs font-semibold">{profile.fullName || 'Student'}</p>
                  <p className="text-[11px] text-muted-foreground font-mono">
                    ID: {profile.studentIdNumber || 'N/A'}
                  </p>
                  <p className="text-[10px] text-blue-600 font-medium">
                    {profile.level || 'L3 • S2'}
                  </p>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/student/profile" className="cursor-pointer text-xs">
                    <User className="mr-2 h-4 w-4 text-blue-600" />
                    <span>My Profile & Settings</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => signOut()} className="text-destructive cursor-pointer text-xs">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="flex-1 container px-4 sm:px-8 py-6 max-w-7xl">
        {children}
      </main>

      {/* Minimal Clean LMS Footer */}
      <footer className="border-t bg-white dark:bg-slate-900 py-4 text-center text-xs text-slate-500">
        UniLearn Platform &bull; Powered by Open LMS Architecture
      </footer>
    </div>
  );
};
