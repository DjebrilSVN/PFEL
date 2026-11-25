import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Layers,
  Users,
  Key,
  Award,
  Activity,
  CheckCircle2,
  TrendingUp,
  Shield,
  Database,
  ArrowRight,
  RefreshCw,
  Clock,
  GraduationCap,
  Briefcase,
  FileCheck,
  Megaphone,
  Lock,
  Unlock,
  UserPlus,
  Send,
  Building2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { academicService } from '@/services/academicService';
import { useCurriculum } from '@/context/CurriculumContext';
import { useAuth } from '@/context/AuthContext';

interface GovernanceControls {
  selfRegistrationOpen: boolean;
  enrollmentWindowActive: boolean;
  deliberationsLocked: boolean;
}

const GOVERNANCE_CONTROLS_KEY = 'pfel_admin_governance_controls_v1';

export const AdminDashboard: React.FC = () => {
  const { curricula } = useCurriculum();
  const { profile } = useAuth();
  const [isLoading, setIsLoading] = useState(true);
  const [usersCount, setUsersCount] = useState(0);
  const [studentsCount, setStudentsCount] = useState(0);
  const [teachersCount, setTeachersCount] = useState(0);
  const [coursesCount, setCoursesCount] = useState(0);
  const [submissionsCount, setSubmissionsCount] = useState(0);
  const [keysCount, setKeysCount] = useState(0);
  const [passRate, setPassRate] = useState('—');
  const [recentLogs, setRecentLogs] = useState<any[]>([]);
  const [deptStats, setDeptStats] = useState<Array<{ name: string; users: number; courses: number }>>([]);

  // Governance policy toggles
  const [controls, setControls] = useState<GovernanceControls>(() => {
    try {
      const raw = localStorage.getItem(GOVERNANCE_CONTROLS_KEY);
      if (raw) return JSON.parse(raw);
    } catch {}
    return {
      selfRegistrationOpen: true,
      enrollmentWindowActive: true,
      deliberationsLocked: false,
    };
  });

  // Institutional Broadcast Modal
  const [isBroadcastOpen, setIsBroadcastOpen] = useState(false);
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMessage, setBroadcastMessage] = useState('');
  const [isSendingBroadcast, setIsSendingBroadcast] = useState(false);
  const [broadcastFeedback, setBroadcastFeedback] = useState<string | null>(null);

  const loadDashboardData = async () => {
    setIsLoading(true);
    try {
      const [profiles, courses, submissions, keys, logs, grades] = await Promise.all([
        academicService.getAllProfilesFromDB(),
        academicService.getCoursesFromDB(),
        academicService.getSubmissionsFromDB(),
        academicService.getAccessCodesFromDB(),
        academicService.getAuditLogsFromDB(),
        academicService.getRealDeliberationGrades(),
      ]);

      setUsersCount(profiles.length);
      setStudentsCount(profiles.filter((p) => p.role === 'student').length);
      setTeachersCount(profiles.filter((p) => p.role === 'teacher').length);
      setCoursesCount(courses.length);
      setSubmissionsCount(submissions.length);
      setKeysCount(keys.filter((k) => k.status === 'Active').length);
      setRecentLogs(logs.slice(0, 6));

      if (grades.length > 0) {
        const validated = grades.filter((g) => g.finalGrade >= 10.0).length;
        const rate = ((validated / grades.length) * 100).toFixed(1);
        setPassRate(`${rate}%`);
      }

      const deptMap = new Map<string, { users: number; courses: number }>();
      profiles.forEach((p) => {
        const dept = p.department || 'Department of Computer Science';
        const cur = deptMap.get(dept) || { users: 0, courses: 0 };
        cur.users += 1;
        deptMap.set(dept, cur);
      });
      courses.forEach((c) => {
        const dept = c.department || 'Department of Computer Science';
        const cur = deptMap.get(dept) || { users: 0, courses: 0 };
        cur.courses += 1;
        deptMap.set(dept, cur);
      });
      setDeptStats(
        Array.from(deptMap.entries()).map(([name, counts]) => ({
          name,
          ...counts,
        }))
      );
    } catch (e) {
      console.warn('Failed to load admin dashboard data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [curricula]);

  const toggleGovernanceControl = async (key: keyof GovernanceControls, label: string) => {
    const next = { ...controls, [key]: !controls[key] };
    setControls(next);
    try {
      localStorage.setItem(GOVERNANCE_CONTROLS_KEY, JSON.stringify(next));
    } catch {}
    await academicService.logAuditEventInDB({
      user: profile.fullName || 'System Administrator',
      userRole: 'admin',
      action: `${label} set to ${next[key] ? 'ENABLED' : 'DISABLED'}`,
      component: 'Governance Policy',
      context: `System Control: ${key}`,
      severity: key === 'deliberationsLocked' ? 'security' : 'info',
    });
    const logs = await academicService.getAuditLogsFromDB();
    setRecentLogs(logs.slice(0, 6));
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle.trim() || !broadcastMessage.trim()) return;
    setIsSendingBroadcast(true);
    try {
      const courses = await academicService.getCoursesFromDB();
      await Promise.all(
        courses.map((c) =>
          academicService.notifyEnrolledStudentsForCourse({
            courseId: c.id,
            courseCode: c.code,
            courseTitle: c.title,
            resourceTitle: broadcastTitle.trim(),
            resourceType: 'announcement',
            message: broadcastMessage.trim(),
          })
        )
      );
      await academicService.logAuditEventInDB({
        user: profile.fullName || 'System Administrator',
        userRole: 'admin',
        action: `Published University Broadcast: "${broadcastTitle.trim()}"`,
        component: 'Notifications',
        context: `${courses.length} active modules notified`,
        severity: 'info',
      });
      setBroadcastFeedback('University-wide notice published to all enrolled students.');
      setBroadcastTitle('');
      setBroadcastMessage('');
      setTimeout(() => {
        setIsBroadcastOpen(false);
        setBroadcastFeedback(null);
      }, 900);
      loadDashboardData();
    } finally {
      setIsSendingBroadcast(false);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Executive Command Hero Banner */}
      <div className="rounded-2xl bg-gradient-to-r from-slate-900 via-purple-950 to-indigo-950 text-white p-6 shadow-lg border border-purple-800/40">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-purple-500/20 text-purple-200 border border-purple-400/30">
                <Shield className="h-3 w-3" />
                Executive Governance Console
              </span>
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-200 border border-emerald-400/30">
                <CheckCircle2 className="h-3 w-3" />
                All Services Operational
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              Welcome, {profile.fullName || 'University Administrator'}
            </h1>
            <p className="text-xs sm:text-sm text-purple-200/80">
              Academic Year 2026/2027 &bull; Central Higher Education Information System (LMD Framework)
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              onClick={() => setIsBroadcastOpen(true)}
              className="bg-purple-600 hover:bg-purple-500 text-white text-xs gap-1.5 h-9 shadow-md"
            >
              <Megaphone className="h-3.5 w-3.5" />
              <span>University Broadcast</span>
            </Button>
            <Button
              asChild
              size="sm"
              variant="secondary"
              className="bg-white/10 hover:bg-white/20 text-white border border-white/15 text-xs gap-1.5 h-9"
            >
              <Link to="/admin/users">
                <UserPlus className="h-3.5 w-3.5" />
                <span>Manage Users</span>
              </Link>
            </Button>
            <Button
              size="sm"
              variant="outline"
              onClick={loadDashboardData}
              disabled={isLoading}
              className="bg-transparent border-white/20 text-white hover:bg-white/10 text-xs gap-1.5 h-9"
            >
              <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Sync</span>
            </Button>
          </div>
        </div>
      </div>

      {/* Interactive Executive KPI Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <Link to="/admin/users" className="block group">
          <Card className="border-slate-200 dark:border-slate-800 shadow-xs group-hover:border-purple-400 transition-all h-full">
            <CardContent className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-medium">Total Users</span>
                <Users className="h-4 w-4 text-purple-600" />
              </div>
              <p className="text-2xl font-bold text-slate-900 dark:text-white font-mono">
                {usersCount}
              </p>
              <p className="text-[10px] text-slate-400 font-mono">Verified Profiles</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/users" className="block group">
          <Card className="border-slate-200 dark:border-slate-800 shadow-xs group-hover:border-blue-400 transition-all h-full">
            <CardContent className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-medium">Students</span>
                <GraduationCap className="h-4 w-4 text-blue-600" />
              </div>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 font-mono">
                {studentsCount}
              </p>
              <p className="text-[10px] text-blue-500/80 font-mono">LMD Enrolled</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/users" className="block group">
          <Card className="border-slate-200 dark:border-slate-800 shadow-xs group-hover:border-amber-400 transition-all h-full">
            <CardContent className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-medium">Faculty</span>
                <Briefcase className="h-4 w-4 text-amber-600" />
              </div>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 font-mono">
                {teachersCount}
              </p>
              <p className="text-[10px] text-amber-600/80 font-mono">Instructors</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/academic" className="block group">
          <Card className="border-slate-200 dark:border-slate-800 shadow-xs group-hover:border-indigo-400 transition-all h-full">
            <CardContent className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-medium">Modules</span>
                <Layers className="h-4 w-4 text-indigo-600" />
              </div>
              <p className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 font-mono">
                {coursesCount}
              </p>
              <p className="text-[10px] text-indigo-500/80 font-mono">Published Syllabi</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/access-keys" className="block group">
          <Card className="border-slate-200 dark:border-slate-800 shadow-xs group-hover:border-emerald-400 transition-all h-full">
            <CardContent className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-medium">Active Keys</span>
                <Key className="h-4 w-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 font-mono">
                {keysCount}
              </p>
              <p className="text-[10px] text-emerald-600/80 font-mono">{submissionsCount} Submissions</p>
            </CardContent>
          </Card>
        </Link>

        <Link to="/admin/grades-board" className="block group">
          <Card className="border-slate-200 dark:border-slate-800 shadow-xs group-hover:border-cyan-400 transition-all h-full">
            <CardContent className="p-3.5 space-y-1">
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[11px] font-medium">Pass Rate</span>
                <TrendingUp className="h-4 w-4 text-cyan-600" />
              </div>
              <p className="text-2xl font-bold text-cyan-600 dark:text-cyan-400 font-mono">
                {passRate}
              </p>
              <p className="text-[10px] text-cyan-600/80 font-mono">Marks &ge; 10.00</p>
            </CardContent>
          </Card>
        </Link>
      </div>

      {/* Main Administrative Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2/3: Portals + Audit Trail */}
        <div className="lg:col-span-2 space-y-6">
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Shield className="h-4 w-4 text-purple-600" />
                <span>Central Governance Portals</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Manage institutional accounts, academic hierarchy, access tokens, and official deliberations
              </CardDescription>
            </CardHeader>

            <CardContent className="p-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <Link
                to="/admin/users"
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-purple-400 bg-white dark:bg-slate-900 hover:bg-purple-50/30 dark:hover:bg-purple-950/20 transition-all flex items-start space-x-3 group"
              >
                <div className="h-9 w-9 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>User Directory &amp; Roles</span>
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Provision accounts, change roles, suspend/activate users, and export rosters.
                  </p>
                </div>
              </Link>

              <Link
                to="/admin/academic"
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-indigo-400 bg-white dark:bg-slate-900 hover:bg-indigo-50/30 dark:hover:bg-indigo-950/20 transition-all flex items-start space-x-3 group"
              >
                <div className="h-9 w-9 rounded-lg bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 flex items-center justify-center shrink-0">
                  <Layers className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>Academic Structure</span>
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Configure departments, LMD programs, faculty allocations, and modules.
                  </p>
                </div>
              </Link>

              <Link
                to="/admin/access-keys"
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-emerald-400 bg-white dark:bg-slate-900 hover:bg-emerald-50/30 dark:hover:bg-emerald-950/20 transition-all flex items-start space-x-3 group"
              >
                <div className="h-9 w-9 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center shrink-0">
                  <Key className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>Enrolment Keys &amp; Tokens</span>
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Issue cohort access codes, monitor usage limits, and revoke expired keys.
                  </p>
                </div>
              </Link>

              <Link
                to="/admin/grades-board"
                className="p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 bg-white dark:bg-slate-900 hover:bg-blue-50/30 dark:hover:bg-blue-950/20 transition-all flex items-start space-x-3 group"
              >
                <div className="h-9 w-9 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center shrink-0">
                  <Award className="h-4 w-4" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-xs font-bold text-slate-900 dark:text-white flex items-center justify-between">
                    <span>University Gradebook</span>
                    <ArrowRight className="h-3 w-3 opacity-0 group-hover:opacity-100 transition-opacity" />
                  </h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">
                    Review LMD deliberations, lock official grades, and export CSV ledgers.
                  </p>
                </div>
              </Link>
            </CardContent>
          </Card>

          {/* Live Audit Trail */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Activity className="h-4 w-4 text-purple-600" />
                  <span>Real-Time Audit &amp; Security Stream</span>
                </CardTitle>
                <CardDescription className="text-xs">
                  Latest administrative actions, role changes, and grading events
                </CardDescription>
              </div>
              <Button asChild variant="ghost" size="sm" className="h-7 text-xs text-purple-600">
                <Link to="/admin/audit-logs">Full Trail &rarr;</Link>
              </Button>
            </CardHeader>

            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {recentLogs.length === 0 ? (
                  <div className="p-6 text-center text-xs text-slate-400">
                    No recent audit events recorded yet.
                  </div>
                ) : (
                  recentLogs.map((log) => (
                    <div
                      key={log.id}
                      className="p-3.5 flex items-center justify-between hover:bg-slate-50/80 dark:hover:bg-slate-900/50 transition-colors text-xs"
                    >
                      <div className="flex items-center space-x-3 min-w-0">
                        <div
                          className={`h-7 w-7 rounded-full flex items-center justify-center shrink-0 ${
                            log.severity === 'security'
                              ? 'bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-300'
                              : log.severity === 'warning'
                                ? 'bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-slate-900 dark:text-white truncate">
                            {log.action}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1.5 truncate">
                            <span>{log.user}</span>
                            <span>&bull;</span>
                            <span className="text-slate-400">{log.context}</span>
                          </div>
                        </div>
                      </div>

                      <div className="text-right shrink-0 ml-2">
                        <Badge variant="outline" className="text-[9px] font-mono py-0">
                          {log.component}
                        </Badge>
                        <span className="block text-[10px] text-slate-400 font-mono mt-0.5">
                          {log.severity || 'info'}
                        </span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right 1/3: Governance Policy Switches + Department Distribution + Infrastructure */}
        <div className="space-y-6">
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Lock className="h-4 w-4 text-purple-600" />
                <span>Institutional Policy Controls</span>
              </CardTitle>
              <CardDescription className="text-xs">
                Live governance switches logged to the security audit trail
              </CardDescription>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Self-Registration Gate</p>
                  <p className="text-[10px] text-slate-500">Allow new student &amp; faculty signups</p>
                </div>
                <Button
                  size="sm"
                  variant={controls.selfRegistrationOpen ? 'default' : 'outline'}
                  className={`h-7 text-[11px] ${controls.selfRegistrationOpen ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : ''}`}
                  onClick={() => toggleGovernanceControl('selfRegistrationOpen', 'Self-Registration Gate')}
                >
                  {controls.selfRegistrationOpen ? 'Open' : 'Restricted'}
                </Button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Enrollment Window</p>
                  <p className="text-[10px] text-slate-500">Module registration for Spring 2026</p>
                </div>
                <Button
                  size="sm"
                  variant={controls.enrollmentWindowActive ? 'default' : 'outline'}
                  className={`h-7 text-[11px] ${controls.enrollmentWindowActive ? 'bg-blue-600 hover:bg-blue-700 text-white' : ''}`}
                  onClick={() => toggleGovernanceControl('enrollmentWindowActive', 'Enrollment Window')}
                >
                  {controls.enrollmentWindowActive ? 'Active' : 'Closed'}
                </Button>
              </div>

              <div className="flex items-center justify-between p-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/60 dark:bg-slate-900/50">
                <div>
                  <p className="font-semibold text-slate-900 dark:text-white">Deliberation Grade Lock</p>
                  <p className="text-[10px] text-slate-500">Freeze official LMD semester scores</p>
                </div>
                <Button
                  size="sm"
                  variant={controls.deliberationsLocked ? 'destructive' : 'outline'}
                  className="h-7 text-[11px] gap-1"
                  onClick={() => toggleGovernanceControl('deliberationsLocked', 'Deliberation Grade Lock')}
                >
                  {controls.deliberationsLocked ? <Lock className="h-3 w-3" /> : <Unlock className="h-3 w-3" />}
                  <span>{controls.deliberationsLocked ? 'Locked' : 'Unlocked'}</span>
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Department Breakdown */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Building2 className="h-4 w-4 text-indigo-600" />
                <span>Department Breakdown</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3 text-xs">
              {deptStats.length === 0 ? (
                <p className="text-slate-400 text-center py-2">No department metrics available.</p>
              ) : (
                deptStats.map((d) => (
                  <div key={d.name} className="space-y-1">
                    <div className="flex items-center justify-between font-medium">
                      <span className="truncate text-slate-800 dark:text-slate-200">{d.name}</span>
                      <span className="font-mono text-[11px] text-slate-500 shrink-0 ml-2">
                        {d.users} users &bull; {d.courses} modules
                      </span>
                    </div>
                    <div className="h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(15, (d.users / Math.max(1, usersCount)) * 100))}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </CardContent>
          </Card>

          {/* Infrastructure Health */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
            <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Database className="h-4 w-4 text-emerald-600" />
                <span>Infrastructure Status</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-2.5 text-xs">
              {[
                { name: 'Supabase Auth & RLS', status: 'Healthy' },
                { name: 'Academic Storage Buckets', status: 'Online' },
                { name: 'LMD Deliberation Engine', status: 'Active' },
              ].map((svc) => (
                <div key={svc.name} className="flex items-center justify-between">
                  <span className="text-slate-600 dark:text-slate-300">{svc.name}</span>
                  <Badge variant="outline" className="text-[10px] border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40 dark:text-emerald-300">
                    {svc.status}
                  </Badge>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* University-Wide Broadcast Modal */}
      <Dialog open={isBroadcastOpen} onOpenChange={setIsBroadcastOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Megaphone className="h-5 w-5 text-purple-600" />
              <span>Publish University-Wide Notice</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Send an official administrative announcement to all enrolled students across active modules.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSendBroadcast} className="space-y-3 text-xs pt-1">
            {broadcastFeedback && (
              <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 font-medium">
                {broadcastFeedback}
              </div>
            )}
            <div>
              <label className="font-semibold block mb-1">Announcement Title *</label>
              <Input
                value={broadcastTitle}
                onChange={(e) => setBroadcastTitle(e.target.value)}
                placeholder="e.g., Spring 2026 Exam Schedule & Deliberation Dates"
                className="text-xs"
                required
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Official Message *</label>
              <textarea
                rows={4}
                value={broadcastMessage}
                onChange={(e) => setBroadcastMessage(e.target.value)}
                placeholder="Write the official notice for all university cohorts..."
                className="w-full rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-purple-500"
                required
              />
            </div>
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsBroadcastOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSendingBroadcast || !broadcastTitle.trim() || !broadcastMessage.trim()}
                className="bg-purple-600 hover:bg-purple-700 text-white text-xs gap-1.5"
              >
                <Send className="h-3.5 w-3.5" />
                <span>{isSendingBroadcast ? 'Publishing...' : 'Publish Notice'}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
