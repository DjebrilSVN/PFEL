import React, { useState, useEffect } from 'react';
import {
  Users,
  Search,
  Filter,
  GraduationCap,
  Shield,
  Briefcase,
  Mail,
  UserCheck,
  CheckCircle2,
  Calendar,
  Building,
  RefreshCw,
  Eye,
  UserPlus,
  Download,
  Ban,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { academicService, DepartmentRecord, ProgramRecord } from '@/services/academicService';
import { useAuth } from '@/context/AuthContext';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';

interface ProfileRecord {
  id: string;
  fullName: string;
  firstName: string;
  lastName: string;
  email: string;
  role: 'student' | 'teacher' | 'admin';
  matriculationId: string;
  department: string;
  program: string;
  status: 'active' | 'suspended' | 'pending';
  createdAt: string;
  avatarUrl?: string;
}

const ADMIN_USER_OVERRIDES_KEY = 'pfel_admin_user_overrides_v1';
const ADMIN_PROVISIONED_USERS_KEY = 'pfel_admin_provisioned_users_v1';

export const AdminUsersView: React.FC = () => {
  const { profile: adminProfile } = useAuth();
  const [users, setUsers] = useState<ProfileRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'ALL' | 'student' | 'teacher' | 'admin'>('ALL');
  const [statusFilter, setStatusFilter] = useState<'ALL' | 'active' | 'suspended'>('ALL');
  const [selectedUser, setSelectedUser] = useState<ProfileRecord | null>(null);

  // Provision User Modal
  const [isProvisionOpen, setIsProvisionOpen] = useState(false);
  const [newFullName, setNewFullName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<'student' | 'teacher' | 'admin'>('student');
  const [newDept, setNewDept] = useState('Department of Computer Science');
  const [newProgram, setNewProgram] = useState('Licence in Computer Science');
  const [newMatriculationId, setNewMatriculationId] = useState('');
  const [departments, setDepartments] = useState<DepartmentRecord[]>([]);
  const [programs, setPrograms] = useState<ProgramRecord[]>([]);

  const loadUsers = async () => {
    setIsLoading(true);
    try {
      const data = await academicService.getAllProfilesFromDB();
      let overrides: Record<string, { role?: ProfileRecord['role']; status?: ProfileRecord['status'] }> = {};
      let provisioned: ProfileRecord[] = [];
      try {
        const rawOv = localStorage.getItem(ADMIN_USER_OVERRIDES_KEY);
        if (rawOv) overrides = JSON.parse(rawOv);
        const rawProv = localStorage.getItem(ADMIN_PROVISIONED_USERS_KEY);
        if (rawProv) provisioned = JSON.parse(rawProv);
      } catch {}

      const merged = [...provisioned, ...data];
      const seenEmails = new Set<string>();
      const deduped: ProfileRecord[] = [];
      merged.forEach((u) => {
        const em = u.email.toLowerCase();
        if (seenEmails.has(em)) return;
        seenEmails.add(em);
        const ov = overrides[u.id] || overrides[em];
        deduped.push({
          ...u,
          role: ov?.role || u.role,
          status: ov?.status || u.status,
        });
      });
      setUsers(deduped);
    } catch (e) {
      console.warn('Failed to load users from DB:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    Promise.all([academicService.getDepartmentsList(), academicService.getProgramsList()])
      .then(([depts, progs]) => {
        setDepartments(depts);
        setPrograms(progs);
      })
      .catch(() => {});
  }, []);

  const updateUserGovernance = async (
    target: ProfileRecord,
    updates: { role?: ProfileRecord['role']; status?: ProfileRecord['status'] }
  ) => {
    try {
      const rawOv = localStorage.getItem(ADMIN_USER_OVERRIDES_KEY);
      const overrides = rawOv ? JSON.parse(rawOv) : {};
      overrides[target.id] = { ...(overrides[target.id] || {}), ...updates };
      overrides[target.email.toLowerCase()] = { ...(overrides[target.email.toLowerCase()] || {}), ...updates };
      localStorage.setItem(ADMIN_USER_OVERRIDES_KEY, JSON.stringify(overrides));
    } catch {}

    if (isSupabaseConfigured && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(target.id)) {
      try {
        if (updates.role) {
          await (supabase.from('profiles') as any).update({ role: updates.role }).eq('id', target.id);
        }
      } catch {}
    }

    setUsers((prev) => prev.map((u) => (u.id === target.id ? { ...u, ...updates } : u)));
    setSelectedUser((prev) => (prev && prev.id === target.id ? { ...prev, ...updates } : prev));

    await academicService.logAuditEventInDB({
      user: adminProfile.fullName || 'System Administrator',
      userRole: 'admin',
      action: updates.role
        ? `Changed role of ${target.fullName} to ${updates.role.toUpperCase()}`
        : `Set account status of ${target.fullName} to ${updates.status?.toUpperCase()}`,
      component: 'User Governance',
      context: target.email,
      severity: updates.status === 'suspended' || updates.role === 'admin' ? 'security' : 'info',
    });
  };

  const handleProvisionUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFullName.trim() || !newEmail.trim()) return;
    const parts = newFullName.trim().split(' ');
    const generatedId =
      newMatriculationId.trim().toUpperCase() ||
      (newRole === 'teacher'
        ? `FAC-ENG-CS-${Math.floor(100 + Math.random() * 899)}`
        : newRole === 'admin'
          ? `ADMIN-SYS-${Math.floor(100 + Math.random() * 899)}`
          : `MUT-2026-CS-${Math.floor(10000 + Math.random() * 89999)}`);

    const newRecord: ProfileRecord = {
      id: `usr-${Date.now()}`,
      fullName: newFullName.trim(),
      firstName: parts[0] || newFullName.trim(),
      lastName: parts.slice(1).join(' ') || 'Member',
      email: newEmail.trim().toLowerCase(),
      role: newRole,
      matriculationId: generatedId,
      department: newDept,
      program: newRole === 'teacher' ? 'Faculty of Engineering' : newRole === 'admin' ? 'Central Administration' : newProgram,
      status: 'active',
      createdAt: new Date().toISOString(),
    };

    try {
      const rawProv = localStorage.getItem(ADMIN_PROVISIONED_USERS_KEY);
      const existingProv = rawProv ? JSON.parse(rawProv) : [];
      localStorage.setItem(ADMIN_PROVISIONED_USERS_KEY, JSON.stringify([newRecord, ...existingProv]));
    } catch {}

    if (newRole === 'student') {
      academicService.registerStudentInDirectory({
        id: newRecord.id,
        fullName: newRecord.fullName,
        matriculationId: newRecord.matriculationId,
        email: newRecord.email,
        department: newRecord.department,
        program: newRecord.program,
      });
    }

    await academicService.logAuditEventInDB({
      user: adminProfile.fullName || 'System Administrator',
      userRole: 'admin',
      action: `Provisioned ${newRole.toUpperCase()} account: ${newRecord.fullName}`,
      component: 'User Governance',
      context: `${newRecord.email} (${newRecord.matriculationId})`,
      severity: newRole === 'admin' ? 'security' : 'info',
    });

    setUsers((prev) => [newRecord, ...prev]);
    setIsProvisionOpen(false);
    setNewFullName('');
    setNewEmail('');
    setNewMatriculationId('');
  };

  const handleExportCsv = () => {
    const header = ['Matriculation/Staff ID', 'Full Name', 'Email', 'Role', 'Department', 'Program', 'Status'];
    const rows = filteredUsers.map((u) => [
      u.matriculationId,
      `"${u.fullName.replace(/"/g, '""')}"`,
      u.email,
      u.role,
      `"${u.department.replace(/"/g, '""')}"`,
      `"${u.program.replace(/"/g, '""')}"`,
      u.status,
    ]);
    const csv = [header.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `university_users_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const filteredUsers = users.filter((u) => {
    const q = searchQuery.toLowerCase().trim();
    const matchesQuery =
      !q ||
      u.fullName.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.matriculationId.toLowerCase().includes(q) ||
      u.department.toLowerCase().includes(q);

    const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;
    const matchesStatus = statusFilter === 'ALL' || u.status === statusFilter;

    return matchesQuery && matchesRole && matchesStatus;
  });

  const studentCount = users.filter((u) => u.role === 'student').length;
  const teacherCount = users.filter((u) => u.role === 'teacher').length;
  const adminCount = users.filter((u) => u.role === 'admin').length;

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Page Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="h-6 w-6 text-purple-600" />
            <span>Institutional User Directory</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real-time synchronization with Supabase &bull; Verified university accounts and roles
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            onClick={() => setIsProvisionOpen(true)}
            className="bg-purple-600 hover:bg-purple-700 text-white text-xs gap-1.5 h-8"
          >
            <UserPlus className="h-3.5 w-3.5" />
            <span>Provision Account</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleExportCsv}
            className="text-xs gap-1.5 h-8 border-slate-300 dark:border-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export CSV</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={loadUsers}
            disabled={isLoading}
            className="text-xs gap-1.5 h-8 border-slate-300 dark:border-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>
        </div>
      </div>

      {/* Real Live Metrics Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800 shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Users</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">
                {users.length}
              </p>
              <span className="text-[10px] text-slate-400 font-mono">Live DB records</span>
            </div>
            <div className="h-10 w-10 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-300 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Enrolled Students</p>
              <p className="text-2xl font-bold text-blue-600 dark:text-blue-400 mt-1">
                {studentCount}
              </p>
              <span className="text-[10px] text-blue-500/80 font-mono">Undergrad & Master</span>
            </div>
            <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-300 flex items-center justify-center">
              <GraduationCap className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Faculty Professors</p>
              <p className="text-2xl font-bold text-amber-600 dark:text-amber-400 mt-1">
                {teacherCount}
              </p>
              <span className="text-[10px] text-amber-600/80 font-mono">Department Leads</span>
            </div>
            <div className="h-10 w-10 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-300 flex items-center justify-center">
              <Briefcase className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800 shadow-xs">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">System Administrators</p>
              <p className="text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-1">
                {adminCount}
              </p>
              <span className="text-[10px] text-emerald-600/80 font-mono">Full Permissions</span>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 flex items-center justify-center">
              <Shield className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
            <Input
              placeholder="Search by name, matriculation ID, email, or department..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs pl-9 h-8 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 flex items-center gap-1 mr-1">
              <Filter className="h-3 w-3" /> Role:
            </span>
            {(['ALL', 'student', 'teacher', 'admin'] as const).map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all ${
                  roleFilter === r
                    ? 'bg-purple-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {r === 'ALL'
                  ? `All (${users.length})`
                  : r === 'student'
                  ? `Students (${studentCount})`
                  : r === 'teacher'
                  ? `Faculty (${teacherCount})`
                  : `Admins (${adminCount})`}
              </button>
            ))}

            <span className="text-xs text-slate-500 ml-2 mr-1">Status:</span>
            {(['ALL', 'active', 'suspended'] as const).map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all capitalize ${
                  statusFilter === st
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {st === 'ALL' ? 'All' : st}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Users Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
              Institutional Users ({filteredUsers.length} shown)
            </CardTitle>
            <CardDescription className="text-xs">
              Live user roster registered in university authentication and profile records
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                <TableHead className="py-3">User & Identity</TableHead>
                <TableHead className="py-3">Role</TableHead>
                <TableHead className="py-3">Matriculation / Staff ID</TableHead>
                <TableHead className="py-3">Department & Faculty</TableHead>
                <TableHead className="py-3">Account Status</TableHead>
                <TableHead className="py-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredUsers.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="text-center py-10 text-xs text-slate-500">
                    No users matching criteria "{searchQuery}"
                  </TableCell>
                </TableRow>
              ) : (
                filteredUsers.map((u) => (
                  <TableRow
                    key={u.id}
                    className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors cursor-pointer"
                    onClick={() => setSelectedUser(u)}
                  >
                    <TableCell className="py-3">
                      <div className="flex items-center space-x-3">
                        <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                          {u.firstName?.[0] || u.fullName?.[0] || 'U'}
                        </div>
                        <div>
                          <div className="font-semibold text-xs text-slate-900 dark:text-white">
                            {u.fullName}
                          </div>
                          <div className="text-[11px] text-slate-500 font-mono flex items-center gap-1">
                            <Mail className="h-3 w-3 text-slate-400" />
                            <span>{u.email}</span>
                          </div>
                        </div>
                      </div>
                    </TableCell>

                    <TableCell className="py-3">
                      <Badge
                        variant="outline"
                        className={`text-[10px] py-0.5 px-2 font-medium flex items-center gap-1 w-fit ${
                          u.role === 'admin'
                            ? 'border-purple-300 text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40'
                            : u.role === 'teacher'
                            ? 'border-amber-300 text-amber-700 dark:text-amber-300 bg-amber-50 dark:bg-amber-950/40'
                            : 'border-blue-300 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40'
                        }`}
                      >
                        {u.role === 'admin' && <Shield className="h-3 w-3" />}
                        {u.role === 'teacher' && <Briefcase className="h-3 w-3" />}
                        {u.role === 'student' && <GraduationCap className="h-3 w-3" />}
                        <span className="capitalize">{u.role === 'teacher' ? 'Faculty' : u.role}</span>
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3 font-mono text-xs font-semibold text-slate-700 dark:text-slate-300">
                      {u.matriculationId}
                    </TableCell>

                    <TableCell className="py-3 text-xs text-slate-600 dark:text-slate-400">
                      <div>{u.department}</div>
                      <div className="text-[10px] text-slate-400">{u.program}</div>
                    </TableCell>

                    <TableCell className="py-3">
                      <Badge
                        className={`text-[9px] py-0 px-1.5 flex items-center gap-1 w-fit ${
                          u.status === 'suspended'
                            ? 'bg-red-600 text-white'
                            : 'bg-emerald-600 text-white'
                        }`}
                      >
                        {u.status === 'suspended' ? <Ban className="h-2.5 w-2.5" /> : <CheckCircle2 className="h-2.5 w-2.5" />}
                        <span className="capitalize">{u.status}</span>
                      </Badge>
                    </TableCell>

                    <TableCell className="py-3 text-right" onClick={(e) => e.stopPropagation()}>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs text-purple-700 dark:text-purple-300 hover:bg-purple-50 dark:hover:bg-purple-950/40 gap-1 px-2"
                        onClick={() => setSelectedUser(u)}
                      >
                        <Eye className="h-3.5 w-3.5" />
                        <span>Inspect</span>
                      </Button>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* User Details Modal */}
      {selectedUser && (
        <Dialog open={Boolean(selectedUser)} onOpenChange={() => setSelectedUser(null)}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-purple-600" />
                <span>Account Profile Details</span>
              </DialogTitle>
              <DialogDescription className="text-xs">
                Official verified identity recorded in university records
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-4 py-2 text-xs">
              <div className="flex items-center space-x-3 p-3 bg-slate-50 dark:bg-slate-900 border rounded-lg">
                <div className="h-12 w-12 rounded-full bg-gradient-to-tr from-purple-700 to-indigo-600 text-white font-bold text-base flex items-center justify-center shrink-0">
                  {selectedUser.firstName?.[0] || 'U'}
                </div>
                <div>
                  <h4 className="font-bold text-sm text-slate-900 dark:text-white">
                    {selectedUser.fullName}
                  </h4>
                  <p className="text-slate-500 font-mono text-[11px]">{selectedUser.email}</p>
                  <Badge variant="outline" className="text-[10px] mt-1 capitalize">
                    {selectedUser.role}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-900 border">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">
                    Matriculation / Staff ID
                  </span>
                  <span className="font-semibold font-mono text-slate-800 dark:text-slate-200">
                    {selectedUser.matriculationId}
                  </span>
                </div>

                <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-900 border">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">
                    Account Status
                  </span>
                  <span className={`font-semibold capitalize ${selectedUser.status === 'suspended' ? 'text-red-600 dark:text-red-400' : 'text-emerald-600 dark:text-emerald-400'}`}>
                    {selectedUser.status}
                  </span>
                </div>

                <div className="p-2.5 rounded bg-slate-50 dark:bg-slate-900 border col-span-2">
                  <span className="text-[10px] text-slate-400 block uppercase font-mono">
                    Department &amp; Program
                  </span>
                  <span className="font-semibold text-slate-800 dark:text-slate-200">
                    {selectedUser.department} &bull; {selectedUser.program}
                  </span>
                </div>
              </div>

              {/* Admin Governance Controls */}
              <div className="p-3 rounded-lg border border-purple-200 dark:border-purple-900/50 bg-purple-50/40 dark:bg-purple-950/20 space-y-2.5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-purple-800 dark:text-purple-300 block">
                  Role &amp; Access Governance
                </span>
                <div className="flex items-center justify-between gap-2">
                  <label className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Assigned Role:
                  </label>
                  <select
                    value={selectedUser.role}
                    onChange={(e) =>
                      updateUserGovernance(selectedUser, {
                        role: e.target.value as ProfileRecord['role'],
                      })
                    }
                    className="h-8 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2"
                  >
                    <option value="student">Student</option>
                    <option value="teacher">Faculty / Instructor</option>
                    <option value="admin">System Administrator</option>
                  </select>
                </div>
                <div className="flex items-center justify-between gap-2 pt-1">
                  <span className="text-xs font-medium text-slate-700 dark:text-slate-300">
                    Account Access:
                  </span>
                  <Button
                    size="sm"
                    variant={selectedUser.status === 'suspended' ? 'default' : 'destructive'}
                    className="h-7 text-xs gap-1"
                    onClick={() =>
                      updateUserGovernance(selectedUser, {
                        status: selectedUser.status === 'suspended' ? 'active' : 'suspended',
                      })
                    }
                  >
                    {selectedUser.status === 'suspended' ? (
                      <>
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        <span>Restore Access</span>
                      </>
                    ) : (
                      <>
                        <Ban className="h-3.5 w-3.5" />
                        <span>Suspend Account</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      )}

      {/* Provision New Account Modal */}
      <Dialog open={isProvisionOpen} onOpenChange={setIsProvisionOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <UserPlus className="h-5 w-5 text-purple-600" />
              <span>Provision University Account</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Create a verified Student, Faculty, or Administrator record in the university directory.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleProvisionUser} className="space-y-3 text-xs pt-1">
            <div>
              <label className="font-semibold block mb-1">Full Name *</label>
              <Input
                value={newFullName}
                onChange={(e) => setNewFullName(e.target.value)}
                placeholder="Full name"
                className="text-xs"
                required
              />
            </div>
            <div>
              <label className="font-semibold block mb-1">Institutional Email *</label>
              <Input
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="Institutional email"
                className="text-xs"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-semibold block mb-1">Account Role</label>
                <select
                  value={newRole}
                  onChange={(e) => setNewRole(e.target.value as any)}
                  className="w-full h-9 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2"
                >
                  <option value="student">Student</option>
                  <option value="teacher">Faculty</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <div>
                <label className="font-semibold block mb-1">Matriculation / Staff ID</label>
                <Input
                  value={newMatriculationId}
                  onChange={(e) => setNewMatriculationId(e.target.value)}
                  placeholder="Auto-generated if blank"
                  className="text-xs font-mono"
                />
              </div>
            </div>
            <div>
              <label className="font-semibold block mb-1">Department</label>
              <select
                value={newDept}
                onChange={(e) => {
                  const selectedDept = e.target.value;
                  setNewDept(selectedDept);
                  const matchingPrograms = programs.filter((p) => p.departmentName === selectedDept);
                  if (matchingPrograms.length > 0) {
                    const formatProg = (p: ProgramRecord) =>
                      `${p.degreeType === 'master' ? 'Master' : p.degreeType === 'doctorate' ? 'Doctorate' : 'Licence'} in ${p.name}`;
                    if (!matchingPrograms.some((p) => formatProg(p) === newProgram)) {
                      setNewProgram(formatProg(matchingPrograms[0]));
                    }
                  }
                }}
                className="w-full h-9 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2"
              >
                {departments.length > 0 ? (
                  departments.map((d) => (
                    <option key={d.id} value={d.name}>
                      {d.name}
                    </option>
                  ))
                ) : (
                  <>
                    <option value="Department of Computer Science">Department of Computer Science</option>
                    <option value="Software Engineering Institute">Software Engineering Institute</option>
                  </>
                )}
              </select>
            </div>
            {newRole === 'student' && (
              <div>
                <label className="font-semibold block mb-1">Degree Program</label>
                <select
                  value={newProgram}
                  onChange={(e) => setNewProgram(e.target.value)}
                  className="w-full h-9 text-xs rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2"
                >
                  {(() => {
                    const deptPrograms = programs.filter((p) => p.departmentName === newDept);
                    const list = deptPrograms.length > 0 ? deptPrograms : programs;
                    if (list.length === 0) {
                      return (
                        <>
                          <option value="Licence in Computer Science">Licence in Computer Science</option>
                          <option value="Master in Computer Science (Artificial Intelligence)">
                            Master in Computer Science (Artificial Intelligence)
                          </option>
                        </>
                      );
                    }
                    return list.map((p) => {
                      const label = `${p.degreeType === 'master' ? 'Master' : p.degreeType === 'doctorate' ? 'Doctorate' : 'Licence'} in ${p.name}`;
                      return (
                        <option key={p.id} value={label}>
                          {label}
                        </option>
                      );
                    });
                  })()}
                </select>
              </div>
            )}
            <DialogFooter className="pt-2">
              <Button type="button" variant="outline" size="sm" onClick={() => setIsProvisionOpen(false)} className="text-xs">
                Cancel
              </Button>
              <Button type="submit" size="sm" className="bg-purple-600 hover:bg-purple-700 text-white text-xs">
                Create Account
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
