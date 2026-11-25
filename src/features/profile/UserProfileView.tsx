import React, { useState, useEffect, useRef } from 'react';
import {
  User,
  Mail,
  Phone,
  Shield,
  GraduationCap,
  Building2,
  Calendar,
  CheckCircle2,
  Edit3,
  Camera,
  Save,
  RotateCcw,
  Sparkles,
  School,
  Lock,
  Layers,
  ArrowRight,
  BookOpen,
  Loader2,
  Trash2,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { useCurriculum } from '@/context/CurriculumContext';
import { academicService, type DepartmentRecord, type ProgramRecord } from '@/services/academicService';
import { storageService } from '@/services/storageService';

const getInitials = (fn?: string, ln?: string, fallbackName?: string): string => {
  const f = (fn || '').trim();
  const l = (ln || '').trim();
  if (f && l) {
    return `${f[0].toUpperCase()}${l[0].toUpperCase()}`;
  }
  if (f) {
    return f.slice(0, 2).toUpperCase();
  }
  if (fallbackName) {
    const parts = fallbackName.trim().split(/\s+/);
    if (parts.length >= 2) {
      return `${parts[0][0].toUpperCase()}${parts[1][0].toUpperCase()}`;
    }
    return parts[0].slice(0, 2).toUpperCase();
  }
  return 'MZ';
};

const isCustomUploadedAvatar = (url?: string): boolean => {
  if (!url) return false;
  if (url.includes('images.unsplash.com')) return false;
  return true;
};

export const UserProfileView: React.FC = () => {
  const { profile, updateProfile, activeRole } = useAuth();
  const { enrolledCourses } = useCurriculum();

  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Dynamic DB Options
  const [departmentsList, setDepartmentsList] = useState<DepartmentRecord[]>([]);
  const [programsList, setProgramsList] = useState<ProgramRecord[]>([]);

  // Form State
  const [firstName, setFirstName] = useState(profile.firstName || profile.fullName.split(' ')[0] || '');
  const [lastName, setLastName] = useState(profile.lastName || profile.fullName.split(' ').slice(1).join(' ') || '');
  const [email, setEmail] = useState(profile.email || '');
  const [phone, setPhone] = useState(profile.phone || '+213 (0) 555-0192');
  const [department, setDepartment] = useState(profile.department || 'Department of Computer Science');
  const [program, setProgram] = useState(profile.program || 'Licence in Computer Science');
  const [level, setLevel] = useState(profile.level || (profile.role === 'teacher' ? 'Faculty Professor' : 'L3 • S2'));
  const [avatarUrl, setAvatarUrl] = useState<string>(
    isCustomUploadedAvatar(profile.avatarUrl) ? (profile.avatarUrl as string) : ''
  );
  const [avatarUploading, setAvatarUploading] = useState(false);
  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Load live departments and degree programs from database
  useEffect(() => {
    const loadAcademicHierarchy = async () => {
      try {
        const [depts, progs] = await Promise.all([
          academicService.getDepartmentsList(),
          academicService.getProgramsList(),
        ]);
        if (depts && depts.length > 0) setDepartmentsList(depts);
        if (progs && progs.length > 0) setProgramsList(progs);
      } catch {
        // Fallback
      }
    };
    loadAcademicHierarchy();
  }, []);

  // Sync state if profile loads asynchronously or updates in auth context
  useEffect(() => {
    setFirstName(profile.firstName || profile.fullName.split(' ')[0] || '');
    setLastName(profile.lastName || profile.fullName.split(' ').slice(1).join(' ') || '');
    setEmail(profile.email || '');
    setPhone(profile.phone || '+213 (0) 555-0192');
    setDepartment(profile.department || 'Department of Computer Science');
    setProgram(profile.program || 'Licence in Computer Science');
    setLevel(profile.level || (profile.role === 'teacher' ? 'Faculty Professor' : 'L3 • S2'));
    setAvatarUrl(isCustomUploadedAvatar(profile.avatarUrl) ? (profile.avatarUrl as string) : '');
  }, [profile]);

  const handleAvatarUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setAvatarUploading(true);
      try {
        const res = await storageService.uploadAvatar(file, profile.id);
        if (res.url) {
          setAvatarUrl(res.url);
          setFeedback({ type: 'success', message: 'Photo uploaded! Click "Save Profile Changes" to persist.' });
        }
      } catch (err: any) {
        setFeedback({ type: 'error', message: err?.message || 'Failed to upload photo.' });
      } finally {
        setAvatarUploading(false);
      }
    }
  };

  const handleRemoveAvatar = () => {
    setAvatarUrl('');
    if (avatarInputRef.current) {
      avatarInputRef.current.value = '';
    }
    setFeedback({ type: 'success', message: 'Custom photo removed. Your 2-letter initials will be used.' });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSaving(true);
    setFeedback(null);

    const fullName = `${firstName.trim()} ${lastName.trim()}`.trim();
    if (!fullName) {
      setFeedback({ type: 'error', message: 'Full name cannot be empty.' });
      setIsSaving(false);
      return;
    }

    const res = await updateProfile({
      fullName,
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      email: email.trim(),
      phone: phone.trim(),
      department: department.trim(),
      program: profile.role === 'teacher' ? '' : program.trim(),
      level: level.trim(),
      avatarUrl: avatarUrl ? avatarUrl.trim() : '',
    });

    setIsSaving(false);

    if (res.success) {
      setFeedback({ type: 'success', message: 'Your profile has been successfully updated and saved.' });
      setIsEditing(false);
    } else {
      setFeedback({ type: 'error', message: res.error || 'Failed to update profile.' });
    }
  };

  const handleCancel = () => {
    setFirstName(profile.firstName || profile.fullName.split(' ')[0] || '');
    setLastName(profile.lastName || profile.fullName.split(' ').slice(1).join(' ') || '');
    setEmail(profile.email || '');
    setPhone(profile.phone || '+213 (0) 555-0192');
    setDepartment(profile.department || 'Department of Computer Science');
    setProgram(profile.program || 'Licence in Computer Science');
    setLevel(profile.level || (profile.role === 'teacher' ? 'Faculty Professor' : 'L3 • S2'));
    setAvatarUrl(isCustomUploadedAvatar(profile.avatarUrl) ? (profile.avatarUrl as string) : '');
    setIsEditing(false);
    setFeedback(null);
  };

  const roleBadgeColor =
    profile.role === 'admin'
      ? 'bg-purple-600 text-white'
      : profile.role === 'teacher'
      ? 'bg-amber-600 text-white'
      : 'bg-blue-600 text-white';

  const roleTitle =
    profile.role === 'admin'
      ? 'Institutional Administrator'
      : profile.role === 'teacher'
      ? 'Faculty Member & Instructor'
      : 'Registered University Student';

  // Current active initials
  const currentInitials = getInitials(
    isEditing ? firstName : profile.firstName,
    isEditing ? lastName : profile.lastName,
    profile.fullName
  );

  const displayAvatar = isEditing
    ? avatarUrl
    : (isCustomUploadedAvatar(profile.avatarUrl) ? profile.avatarUrl : '');

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Page Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Institutional Profile & Identity
            </h1>
            <Badge className={`${roleBadgeColor} text-xs font-mono uppercase`}>
              {profile.role}
            </Badge>
          </div>
          <p className="text-sm text-slate-500 mt-0.5">
            Metropolitan University Official Academic Record & Portal Preferences
          </p>
        </div>

        <div className="flex items-center gap-2">
          {!isEditing ? (
            <Button
              onClick={() => setIsEditing(true)}
              size="sm"
              className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5"
            >
              <Edit3 className="h-4 w-4" />
              <span>Edit Profile</span>
            </Button>
          ) : (
            <Button
              onClick={handleCancel}
              size="sm"
              variant="outline"
              className="text-xs"
            >
              Cancel Editing
            </Button>
          )}
        </div>
      </div>

      {/* Feedback Alert */}
      {feedback && (
        <div
          className={`p-4 rounded-lg text-xs font-medium flex items-center justify-between border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs underline hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Main Profile Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Identity Card & Avatar */}
        <div className="space-y-6">
          <Card className="border-slate-200 dark:border-slate-800 overflow-hidden shadow-sm">
            <div className="h-28 bg-gradient-to-r from-blue-700 via-indigo-700 to-purple-800 relative">
              <span className="absolute top-3 right-3 text-[10px] font-mono uppercase bg-black/30 backdrop-blur-sm text-white px-2 py-0.5 rounded border border-white/20">
                Verified Identity
              </span>
            </div>

            <CardContent className="pt-0 relative px-6 pb-6 text-center space-y-3">
              <div className="relative -mt-14 mb-3 inline-block">
                {displayAvatar ? (
                  <img
                    src={displayAvatar}
                    alt={profile.fullName}
                    className="h-24 w-24 rounded-full object-cover border-4 border-white dark:border-slate-900 shadow-md mx-auto"
                  />
                ) : (
                  <div className="h-24 w-24 rounded-full bg-gradient-to-tr from-amber-600 to-orange-600 text-white font-extrabold text-2xl flex items-center justify-center border-4 border-white dark:border-slate-900 shadow-md mx-auto tracking-wider">
                    {currentInitials}
                  </div>
                )}
                <span className="absolute bottom-1 right-1 h-5 w-5 rounded-full bg-emerald-500 border-2 border-white dark:border-slate-900" title="Account Active" />
              </div>

              <div>
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">
                  {profile.fullName}
                </h2>
                <p className="text-xs font-medium text-slate-500 mt-0.5">
                  {roleTitle}
                </p>
                <div className="mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-slate-100 dark:bg-slate-800 border font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  <Shield className="h-3 w-3 text-blue-600" />
                  <span>ID: {profile.studentIdNumber || 'FAC-ENG-CS-104'}</span>
                </div>
              </div>

              <div className="pt-3 border-t text-left space-y-2 text-xs text-slate-600 dark:text-slate-300">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{profile.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span>{profile.phone || '+213 (0) 555-0192'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Building2 className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                  <span className="truncate">{profile.department || 'Department of Computer Science'}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Institutional Affiliation Summary */}
          <Card className="border-slate-200 dark:border-slate-800 shadow-sm p-4 space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 font-mono">
              Academic Standing
            </h3>
            <div className="space-y-2 text-xs">
              <div className="flex items-center justify-between py-1 border-b">
                <span className="text-slate-500">
                  {profile.role === 'teacher' ? 'Academic Rank:' : 'Degree Stage:'}
                </span>
                <span className="font-semibold text-slate-900 dark:text-white">{profile.level || (profile.role === 'teacher' ? 'Faculty Professor' : 'L3 • S2')}</span>
              </div>
              {profile.role !== 'teacher' && (
                <div className="flex items-center justify-between py-1 border-b">
                  <span className="text-slate-500">Curricular Track:</span>
                  <span className="font-semibold text-slate-900 dark:text-white truncate max-w-[170px]">{profile.program || 'Licence in Computer Science'}</span>
                </div>
              )}
              <div className="flex items-center justify-between py-1 border-b">
                <span className="text-slate-500">Institution:</span>
                <span className="font-semibold text-slate-900 dark:text-white">Metropolitan Univ.</span>
              </div>
              <div className="flex items-center justify-between py-1">
                <span className="text-slate-500">Account Status:</span>
                <Badge variant="success" className="text-[10px]">
                  Active &bull; Validated
                </Badge>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column (2/3): Profile Details or Edit Form */}
        <div className="lg:col-span-2 space-y-6">
          {!isEditing ? (
            /* View Mode */
            <div className="space-y-6">
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="border-b bg-slate-50/50 dark:bg-slate-900/50 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-base font-bold text-slate-900 dark:text-white">
                        Personal & Contact Information
                      </CardTitle>
                      <CardDescription className="text-xs">
                        Official records used for grading deliberations, transcripts, and faculty communication.
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent className="p-6 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-900/50 space-y-1">
                      <span className="text-[11px] text-slate-500 block">First Name</span>
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {profile.firstName || profile.fullName.split(' ')[0]}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-900/50 space-y-1">
                      <span className="text-[11px] text-slate-500 block">Last Name</span>
                      <span className="font-semibold text-sm text-slate-900 dark:text-white">
                        {profile.lastName || profile.fullName.split(' ').slice(1).join(' ')}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-900/50 space-y-1">
                      <span className="text-[11px] text-slate-500 block">Institutional Email</span>
                      <span className="font-semibold text-slate-900 dark:text-white font-mono">
                        {profile.email}
                      </span>
                    </div>

                    <div className="p-3 rounded-lg border bg-slate-50 dark:bg-slate-900/50 space-y-1">
                      <span className="text-[11px] text-slate-500 block">Phone Number</span>
                      <span className="font-semibold text-slate-900 dark:text-white">
                        {profile.phone || '+213 (0) 555-0192'}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Departmental Affiliation */}
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="border-b bg-slate-50/50 dark:bg-slate-900/50 p-4">
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 text-blue-600" />
                    <span>Academic Curriculum & Cohort Allocation</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="p-6 space-y-4 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1">
                      <span className="text-slate-500 block">Department</span>
                      <p className="font-semibold text-slate-900 dark:text-white text-sm">
                        {profile.department || 'Department of Computer Science'}
                      </p>
                    </div>

                    {profile.role !== 'teacher' && (
                      <div className="space-y-1">
                        <span className="text-slate-500 block">Program of Study / Specialty</span>
                        <p className="font-semibold text-slate-900 dark:text-white text-sm">
                          {profile.program || 'Licence in Computer Science'}
                        </p>
                      </div>
                    )}

                    <div className="space-y-1">
                      <span className="text-slate-500 block">
                        {profile.role === 'teacher' ? 'Faculty Academic Rank' : 'Academic Level / Stage'}
                      </span>
                      <p className="font-mono font-semibold text-slate-900 dark:text-white">
                        {profile.level || (profile.role === 'teacher' ? 'Faculty Professor' : 'L3 • S2')}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <span className="text-slate-500 block">
                        {profile.role === 'teacher' ? 'Faculty Staff Number' : 'Matriculation Number'}
                      </span>
                      <p className="font-mono font-bold text-blue-600 text-sm">
                        {profile.studentIdNumber || (profile.role === 'teacher' ? 'FAC-ENG-CS-104' : 'MUT-2026-CS-84920')}
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          ) : (
            /* Edit Mode Form */
            <form onSubmit={handleSave} className="space-y-6">
              <Card className="border-slate-200 dark:border-slate-800 shadow-sm">
                <CardHeader className="border-b bg-slate-50/50 dark:bg-slate-900/50 p-4">
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
                    <Edit3 className="h-4 w-4 text-blue-600" />
                    <span>Edit Profile Details</span>
                  </CardTitle>
                  <CardDescription className="text-xs">
                    Update your identity, institutional credentials, and profile photo.
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-6 space-y-6">
                  {/* Name Fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        First Name *
                      </label>
                      <Input
                        type="text"
                        value={firstName}
                        onChange={(e) => setFirstName(e.target.value)}
                        placeholder="e.g. Mohmoud"
                        className="text-xs h-10"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Last Name *
                      </label>
                      <Input
                        type="text"
                        value={lastName}
                        onChange={(e) => setLastName(e.target.value)}
                        placeholder="e.g. Zennaki"
                        className="text-xs h-10"
                        required
                      />
                    </div>
                  </div>

                  {/* Email & Phone */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Institutional Email *
                      </label>
                      <Input
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        className="text-xs h-10 font-mono"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Phone Number
                      </label>
                      <Input
                        type="text"
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="+213 (0) 555-0192"
                        className="text-xs h-10"
                      />
                    </div>
                  </div>

                  {/* Department & Program Dropdowns from Database */}
                  <div className={`grid grid-cols-1 ${profile.role !== 'teacher' ? 'sm:grid-cols-2' : ''} gap-4`}>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Department *
                      </label>
                      <select
                        value={department}
                        onChange={(e) => {
                          const newDept = e.target.value;
                          setDepartment(newDept);
                          const matching = programsList.filter(
                            (p) => p.departmentName?.toLowerCase() === newDept.toLowerCase()
                          );
                          if (matching.length > 0) {
                            setProgram(matching[0].name);
                          }
                        }}
                        className="w-full text-xs h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-900 dark:text-slate-100"
                        required
                      >
                        {departmentsList.map((d) => (
                          <option key={d.id} value={d.name}>
                            {d.name}
                          </option>
                        ))}
                        {department && !departmentsList.some((d) => d.name === department) && (
                          <option value={department}>{department}</option>
                        )}
                      </select>
                    </div>

                    {profile.role !== 'teacher' && (
                      <div>
                        <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                          Program / Specialty *
                        </label>
                        <select
                          value={program}
                          onChange={(e) => setProgram(e.target.value)}
                          className="w-full text-xs h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-900 dark:text-slate-100"
                          required
                        >
                          {(() => {
                            const filtered = programsList.filter(
                              (p) => !department || p.departmentName?.toLowerCase() === department.toLowerCase()
                            );
                            const listToUse = filtered.length > 0 ? filtered : programsList;
                            return listToUse.map((p) => (
                              <option key={p.id} value={p.name}>
                                {p.name} {p.code ? `(${p.code})` : ''}
                              </option>
                            ));
                          })()}
                          {program && !programsList.some((p) => p.name === program) && (
                            <option value={program}>{program}</option>
                          )}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* Academic Level / Cohort Stage Dropdown */}
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Academic Level / Cohort Stage *
                    </label>
                    <select
                      value={level}
                      onChange={(e) => setLevel(e.target.value)}
                      className="w-full text-xs h-10 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 text-slate-900 dark:text-slate-100 font-medium"
                      required
                    >
                      {profile.role === 'teacher' ? (
                        <optgroup label="Faculty & Academic Teaching Ranks">
                          <option value="Faculty Professor">Faculty Professor</option>
                          <option value="Associate Professor">Associate Professor</option>
                          <option value="Assistant Professor">Assistant Professor</option>
                          <option value="Department Chair">Department Chair</option>
                          <option value="Senior Lecturer">Senior Lecturer</option>
                          <option value="Lecturer / Instructor">Lecturer / Instructor</option>
                          <option value="Adjunct Professor">Adjunct Professor</option>
                          <option value="Visiting Academic / Researcher">Visiting Academic / Researcher</option>
                        </optgroup>
                      ) : profile.role === 'admin' ? (
                        <optgroup label="Institutional Governance & Administration">
                          <option value="Institutional Administrator">Institutional Administrator</option>
                          <option value="System Administrator">System Administrator</option>
                          <option value="Academic Registrar">Academic Registrar</option>
                          <option value="Dean of Faculty">Dean of Faculty</option>
                          <option value="Department Coordinator">Department Coordinator</option>
                        </optgroup>
                      ) : (
                        <optgroup label="Undergraduate & Graduate Student Cohorts">
                          <option value="L1 (Licence 1st Year)">L1 (Licence 1st Year)</option>
                          <option value="L2 (Licence 2nd Year)">L2 (Licence 2nd Year)</option>
                          <option value="L3 (Licence 3rd Year)">L3 (Licence 3rd Year)</option>
                          <option value="L3 • S2">L3 • S2 (Licence 3rd Year - Spring)</option>
                          <option value="M1 (Master 1st Year)">M1 (Master 1st Year)</option>
                          <option value="M1 • S2">M1 • S2 (Master 1st Year - Spring)</option>
                          <option value="M2 (Master 2nd Year)">M2 (Master 2nd Year)</option>
                          <option value="Doctorate / Ph.D.">Doctorate / Ph.D.</option>
                        </optgroup>
                      )}
                      {level && (
                        <option value={level} className="hidden">{level}</option>
                      )}
                    </select>
                  </div>

                  {/* Profile Photo Upload Section */}
                  <div className="space-y-3 pt-2">
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                      Profile Photo
                    </label>
                    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/50">
                      <div className="relative shrink-0">
                        {avatarUrl ? (
                          <img
                            src={avatarUrl}
                            alt="Profile Preview"
                            className="h-20 w-20 rounded-full object-cover border-2 border-amber-500 shadow-sm"
                          />
                        ) : (
                          <div className="h-20 w-20 rounded-full bg-gradient-to-tr from-amber-600 to-orange-600 text-white font-extrabold text-xl flex items-center justify-center shadow-sm tracking-wider">
                            {currentInitials}
                          </div>
                        )}
                        {avatarUploading && (
                          <div className="absolute inset-0 rounded-full bg-black/60 flex items-center justify-center text-white">
                            <Loader2 className="h-5 w-5 animate-spin" />
                          </div>
                        )}
                      </div>

                      <div className="space-y-1.5 text-center sm:text-left flex-1">
                        <p className="text-xs font-semibold text-slate-900 dark:text-white">
                          {avatarUrl ? 'Custom Photo Uploaded' : 'Default Initials Avatar'}
                        </p>
                        <p className="text-[11px] text-slate-500">
                          {avatarUrl
                            ? 'Your uploaded photo is displayed across the university portal.'
                            : `Displaying your 2-letter initials (${currentInitials}) based on your first and last name.`}
                        </p>
                        <div className="flex flex-wrap items-center gap-2 pt-1 justify-center sm:justify-start">
                          <input
                            type="file"
                            ref={avatarInputRef}
                            accept="image/png, image/jpeg, image/jpg, image/webp"
                            onChange={handleAvatarUpload}
                            className="hidden"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            onClick={() => avatarInputRef.current?.click()}
                            disabled={avatarUploading}
                            className="text-xs gap-1.5 h-8 bg-white dark:bg-slate-900"
                          >
                            <Camera className="h-3.5 w-3.5 text-slate-600 dark:text-slate-300" />
                            <span>{avatarUrl ? 'Change Photo' : 'Upload Photo'}</span>
                          </Button>
                          {avatarUrl && (
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={handleRemoveAvatar}
                              className="text-xs text-red-600 hover:text-red-700 hover:bg-red-50 dark:hover:bg-red-950/40 h-8"
                            >
                              Remove (Use Initials)
                            </Button>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="p-4 border-t flex items-center justify-between bg-slate-50/50 dark:bg-slate-900/50">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={handleCancel}
                    size="sm"
                    className="text-xs"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    disabled={isSaving || avatarUploading}
                    size="sm"
                    className="bg-blue-600 hover:bg-blue-700 text-white text-xs gap-1.5 shadow-sm"
                  >
                    <Save className="h-3.5 w-3.5" />
                    <span>{isSaving ? 'Saving Changes...' : 'Save Profile Changes'}</span>
                  </Button>
                </CardFooter>
              </Card>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
