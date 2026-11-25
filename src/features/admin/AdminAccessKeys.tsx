import React, { useState, useEffect } from 'react';
import {
  Key,
  PlusCircle,
  Copy,
  Trash2,
  Check,
  Search,
  RefreshCw,
  Layers,
  Clock,
  ShieldAlert,
  CheckCircle2,
  Calendar,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import { academicService } from '@/services/academicService';

interface AccessKeyRecord {
  id: string;
  code: string;
  courseCode: string;
  courseTitle: string;
  role: 'Student' | 'Teaching Assistant';
  maxUses: number;
  usedCount: number;
  expiresAt: string;
  status: 'Active' | 'Exhausted' | 'Revoked';
}

interface CourseOption {
  id: string;
  code: string;
  title: string;
  level?: string;
  semester?: string;
}

export const AdminAccessKeys: React.FC = () => {
  const [keys, setKeys] = useState<AccessKeyRecord[]>([]);
  const [courses, setCourses] = useState<CourseOption[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  // Generate Key Modal State
  const [isGenerateModalOpen, setIsGenerateModalOpen] = useState(false);
  const [newKeyCode, setNewKeyCode] = useState('');
  const [selectedCourseId, setSelectedCourseId] = useState('');
  const [coursePickerSearch, setCoursePickerSearch] = useState('');
  const [coursePickerStage, setCoursePickerStage] = useState<'ALL' | 'L1' | 'L2' | 'L3' | 'M1' | 'M2'>('ALL');
  const [newKeyRole, setNewKeyRole] = useState<'Student' | 'Teaching Assistant'>('Student');
  const [newKeyMaxUses, setNewKeyMaxUses] = useState(100);
  const [newKeyExpiry, setNewKeyExpiry] = useState('2026-06-30');
  const [isGenerating, setIsGenerating] = useState(false);

  const loadData = async () => {
    setIsLoading(true);
    try {
      const [keysData, modulesData] = await Promise.all([
        academicService.getAccessCodesFromDB(),
        academicService.getModules(),
      ]);
      setKeys(keysData);
      const mappedCourses: CourseOption[] = modulesData.map((m) => ({
        id: m.id,
        code: m.code,
        title: m.name,
        level: m.level,
        semester: m.semester,
      }));
      setCourses(mappedCourses);
      if (mappedCourses.length > 0) {
        setSelectedCourseId(mappedCourses[0].id);
        setNewKeyCode(`${mappedCourses[0].code.replace(/[^a-zA-Z0-9]/g, '')}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
      }
    } catch (e) {
      console.warn('Failed to load access keys data:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(code);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleRevoke = async (id: string) => {
    await academicService.revokeAccessCodeInDB(id);
    setKeys((prev) =>
      prev.map((k) => (k.id === id ? { ...k, status: 'Revoked' as const } : k))
    );
  };

  const handleDelete = async (id: string) => {
    await academicService.deleteAccessCodeInDB(id);
    setKeys((prev) => prev.filter((k) => k.id !== id));
  };

  const handleGenerateKey = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newKeyCode.trim()) return;

    setIsGenerating(true);
    const targetCourse = courses.find((c) => c.id === selectedCourseId) || {
      code: 'GEN-101',
      title: 'General University Course',
    };

    const res = await academicService.createAccessCodeInDB({
      code: newKeyCode.trim().toUpperCase(),
      courseCode: targetCourse.code,
      courseTitle: targetCourse.title,
      role: newKeyRole,
      maxUses: Number(newKeyMaxUses) || 50,
      expiresAt: newKeyExpiry,
    });

    if (res.success && res.data) {
      setKeys((prev) => [res.data, ...prev]);
      setIsGenerateModalOpen(false);
    }
    setIsGenerating(false);
  };

  const filteredKeys = keys.filter((k) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      k.code.toLowerCase().includes(q) ||
      k.courseCode.toLowerCase().includes(q) ||
      k.courseTitle.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Key className="h-6 w-6 text-emerald-600" />
            <span>Course Enrolment Keys & Tokens</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Real self-enrolment access tokens bound to verified database modules and cohorts
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="outline"
            onClick={loadData}
            disabled={isLoading}
            className="text-xs gap-1.5 h-8 border-slate-300 dark:border-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>

          <Button
            size="sm"
            onClick={() => setIsGenerateModalOpen(true)}
            className="text-xs gap-1.5 h-8 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold shadow-xs"
          >
            <PlusCircle className="h-4 w-4" />
            <span>Generate Enrolment Key</span>
          </Button>
        </div>
      </div>

      {/* Search and Summary */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md w-full">
          <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
          <Input
            placeholder="Search by key code, course code, or title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="text-xs pl-9 h-8 bg-slate-50 dark:bg-slate-950"
          />
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-mono">
          <span>Active Keys: <strong className="text-emerald-600">{keys.filter((k) => k.status === 'Active').length}</strong></span>
          <span>&bull;</span>
          <span>Total Issued: <strong className="text-slate-800 dark:text-slate-200">{keys.length}</strong></span>
        </div>
      </div>

      {/* Keys Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50">
          <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
            Enrolment Token Register ({filteredKeys.length})
          </CardTitle>
          <CardDescription className="text-xs">
            Students enter these keys during course registration to self-enrol into restricted syllabi
          </CardDescription>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                <TableHead className="py-3">Enrolment Key</TableHead>
                <TableHead className="py-3">Target Course</TableHead>
                <TableHead className="py-3">Assigned Role</TableHead>
                <TableHead className="py-3">Usage Capacity</TableHead>
                <TableHead className="py-3">Expires</TableHead>
                <TableHead className="py-3">Status</TableHead>
                <TableHead className="py-3 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredKeys.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-xs text-slate-500">
                    No enrolment keys found matching "{searchQuery}"
                  </TableCell>
                </TableRow>
              ) : (
                filteredKeys.map((k) => {
                  const percentage = Math.min(100, Math.round((k.usedCount / k.maxUses) * 100));
                  return (
                    <TableRow
                      key={k.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <TableCell className="py-3">
                        <div className="flex items-center space-x-2">
                          <code className="text-xs font-mono font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-purple-900 dark:text-purple-300">
                            {k.code}
                          </code>
                          <button
                            type="button"
                            onClick={() => handleCopy(k.code)}
                            title="Copy key to clipboard"
                            className="p-1 rounded text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                          >
                            {copiedKey === k.code ? (
                              <Check className="h-3.5 w-3.5 text-emerald-600" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <div className="font-semibold text-xs text-slate-900 dark:text-white">
                          {k.courseCode}
                        </div>
                        <div className="text-[11px] text-slate-500 truncate max-w-[200px]">
                          {k.courseTitle}
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <Badge
                          variant="outline"
                          className="text-[10px] font-medium border-slate-300 text-slate-700 dark:text-slate-300"
                        >
                          {k.role}
                        </Badge>
                      </TableCell>

                      <TableCell className="py-3 min-w-[140px]">
                        <div className="space-y-1">
                          <div className="flex justify-between text-[10px] font-mono">
                            <span>{k.usedCount} used</span>
                            <span className="text-slate-400">max {k.maxUses}</span>
                          </div>
                          <Progress value={percentage} className="h-1.5" />
                        </div>
                      </TableCell>

                      <TableCell className="py-3 font-mono text-xs text-slate-600 dark:text-slate-400">
                        {k.expiresAt}
                      </TableCell>

                      <TableCell className="py-3">
                        <Badge
                          className={`text-[9px] py-0 px-1.5 font-medium ${
                            k.status === 'Active'
                              ? 'bg-emerald-600 text-white'
                              : k.status === 'Exhausted'
                              ? 'bg-amber-600 text-white'
                              : 'bg-red-600 text-white'
                          }`}
                        >
                          {k.status}
                        </Badge>
                      </TableCell>

                      <TableCell className="py-3 text-right">
                        <div className="flex items-center justify-end space-x-1">
                          {k.status === 'Active' && (
                            <Button
                              size="sm"
                              variant="ghost"
                              className="h-6 text-[11px] text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950 px-2"
                              onClick={() => handleRevoke(k.id)}
                            >
                              Revoke
                            </Button>
                          )}
                          <Button
                            size="sm"
                            variant="ghost"
                            className="h-6 text-[11px] text-red-500 hover:bg-red-50 dark:hover:bg-red-950 px-1.5"
                            onClick={() => handleDelete(k.id)}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Generate Enrolment Key Modal */}
      <Dialog open={isGenerateModalOpen} onOpenChange={setIsGenerateModalOpen}>
        <DialogContent className="max-w-md">
          <form onSubmit={handleGenerateKey}>
            <DialogHeader>
              <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Key className="h-5 w-5 text-emerald-600" />
                <span>Generate Cohort Enrolment Key</span>
              </DialogTitle>
              <DialogDescription className="text-xs">
                Creates a self-registration token tied to a course in the university database
              </DialogDescription>
            </DialogHeader>

            <div className="space-y-3.5 py-3 text-xs">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Target Course / Module *
                  </label>
                  <span className="text-[10px] font-mono text-slate-400">
                    {courses.length} modules
                  </span>
                </div>

                {/* Stage filter pills + search */}
                <div className="space-y-2 mb-2">
                  <div className="flex flex-wrap gap-1">
                    {(['ALL', 'L1', 'L2', 'L3', 'M1', 'M2'] as const).map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() => setCoursePickerStage(st)}
                        className={`px-2 py-0.5 rounded text-[10px] font-semibold transition-colors ${
                          coursePickerStage === st
                            ? 'bg-emerald-600 text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                        }`}
                      >
                        {st === 'ALL' ? 'All' : st}
                      </button>
                    ))}
                  </div>
                  <div className="relative">
                    <Search className="h-3.5 w-3.5 absolute left-2.5 top-2 text-slate-400" />
                    <Input
                      value={coursePickerSearch}
                      onChange={(e) => setCoursePickerSearch(e.target.value)}
                      placeholder="Filter module code or title..."
                      className="text-xs h-7.5 pl-8 bg-slate-50 dark:bg-slate-950"
                    />
                  </div>
                </div>

                {/* Scrollable module list */}
                <div className="max-h-40 overflow-y-auto rounded-lg border border-slate-200 dark:border-slate-700 divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900">
                  {(() => {
                    const cq = coursePickerSearch.trim().toLowerCase();
                    const filteredCourses = courses.filter((c) => {
                      const matchStage = coursePickerStage === 'ALL' || c.level === coursePickerStage;
                      const matchQ =
                        !cq ||
                        c.code.toLowerCase().includes(cq) ||
                        c.title.toLowerCase().includes(cq);
                      return matchStage && matchQ;
                    });
                    if (filteredCourses.length === 0) {
                      return (
                        <div className="py-4 text-center text-[11px] text-slate-400">
                          No modules match your filter.
                        </div>
                      );
                    }
                    return filteredCourses.map((c) => {
                      const isSel = c.id === selectedCourseId;
                      return (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => {
                            setSelectedCourseId(c.id);
                            setNewKeyCode(`${c.code.replace(/[^a-zA-Z0-9]/g, '')}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                          }}
                          className={`w-full px-2.5 py-2 text-left flex items-center justify-between gap-2 transition-colors ${
                            isSel
                              ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-900 dark:text-emerald-200'
                              : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200'
                          }`}
                        >
                          <div className="min-w-0 flex items-center gap-2">
                            <span className="font-mono font-bold text-[11px] text-emerald-700 dark:text-emerald-400 shrink-0">
                              {c.code}
                            </span>
                            {(c.level || c.semester) && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 shrink-0">
                                {[c.level, c.semester].filter(Boolean).join('•')}
                              </span>
                            )}
                            <span className="truncate text-xs">{c.title}</span>
                          </div>
                          {isSel && <Check className="h-3.5 w-3.5 text-emerald-600 shrink-0" />}
                        </button>
                      );
                    });
                  })()}
                </div>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-semibold text-slate-700 dark:text-slate-300">
                    Enrolment Key Code *
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      const sel = courses.find((c) => c.id === selectedCourseId) || { code: 'REG' };
                      setNewKeyCode(`${sel.code.replace(/[^a-zA-Z0-9]/g, '')}-S26-${Math.random().toString(36).slice(2, 6).toUpperCase()}`);
                    }}
                    className="text-[10px] text-purple-600 hover:underline flex items-center gap-1"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>Generate Random</span>
                  </button>
                </div>
                <Input
                  value={newKeyCode}
                  onChange={(e) => setNewKeyCode(e.target.value.toUpperCase())}
                  placeholder="Enter or generate key code"
                  className="text-xs h-8 font-mono bg-white dark:bg-slate-900 uppercase font-bold"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Assigned Role *
                  </label>
                  <select
                    value={newKeyRole}
                    onChange={(e) => setNewKeyRole(e.target.value as any)}
                    className="w-full text-xs h-8 rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 text-slate-900 dark:text-slate-100"
                  >
                    <option value="Student">Student</option>
                    <option value="Teaching Assistant">Teaching Assistant</option>
                  </select>
                </div>

                <div>
                  <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                    Maximum Uses *
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={1000}
                    value={newKeyMaxUses}
                    onChange={(e) => setNewKeyMaxUses(Number(e.target.value))}
                    className="text-xs h-8 bg-white dark:bg-slate-900"
                  />
                </div>
              </div>

              <div>
                <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                  Expiration Date *
                </label>
                <Input
                  type="date"
                  value={newKeyExpiry}
                  onChange={(e) => setNewKeyExpiry(e.target.value)}
                  className="text-xs h-8 bg-white dark:bg-slate-900"
                />
              </div>
            </div>

            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={() => setIsGenerateModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isGenerating || !newKeyCode.trim()}
                className="text-xs bg-emerald-600 hover:bg-emerald-700 text-white font-semibold"
              >
                {isGenerating ? 'Creating in Database...' : 'Save & Publish Key'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};
