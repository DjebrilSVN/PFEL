import React, { useState, useRef } from 'react';
import {
  FileText,
  Video,
  Download,
  ExternalLink,
  Maximize2,
  CheckCircle2,
  HelpCircle,
  FolderDown,
  Play,
  Pause,
  Upload,
  FileCheck,
  Sparkles,
  RotateCcw,
  Presentation,
  AlertCircle,
  Eye,
  Clock,
  Calendar,
  Users,
  User,
  Info,
  Search,
  UserPlus,
  Check,
  X,
  ShieldCheck,
  UserCheck,
  Megaphone,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { storageService } from '@/services/storageService';
import { SlideDeckViewer } from './SlideDeckViewer';
import { academicService } from '@/services/academicService';
import { teamService, type TeamInvitation } from '@/services/teamService';
import { useAuth } from '@/context/AuthContext';
import type { Activity } from '@/context/CurriculumContext';

interface CourseMediaViewerProps {
  activity: Activity;
  courseId?: string;
  onClose: () => void;
  isCompleted?: boolean;
  onToggleComplete?: () => void;
  isTeacherPreview?: boolean;
}

export const CourseMediaViewer: React.FC<CourseMediaViewerProps> = ({
  activity,
  courseId,
  onClose,
  isCompleted = false,
  onToggleComplete,
  isTeacherPreview = false,
}) => {
  const { profile } = useAuth();
  // Video Controls State
  const [videoPlaybackRate, setVideoPlaybackRate] = useState(1);
  const videoRef = useRef<HTMLVideoElement>(null);

  // Assignment Submission State
  const [submissionFile, setSubmissionFile] = useState<File | null>(null);
  const [isSubmittingWork, setIsSubmittingWork] = useState(false);
  const [submissionSuccess, setSubmissionSuccess] = useState(false);
  const [partnerName, setPartnerName] = useState('');
  const [submissionError, setSubmissionError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Team Collaboration State
  const isCustomMode = activity.submissionMode === 'custom' || activity.submissionMode === 'duo';
  const maxTeamMembers = activity.maxTeamMembers || (activity.submissionMode === 'duo' ? 2 : 3);
  const [teamMode, setTeamMode] = useState<'solo' | 'team'>('solo');
  const [classmateSearch, setClassmateSearch] = useState('');
  const [enrolledStudents, setEnrolledStudents] = useState<Array<{
    id: string;
    fullName: string;
    matriculationId: string;
    email: string;
    department: string;
    program: string;
  }>>([]);
  const [activeTeamInvs, setActiveTeamInvs] = useState<TeamInvitation[]>([]);
  const [teamNotice, setTeamNotice] = useState<string | null>(null);

  const refreshTeamStatus = () => {
    const invs = teamService.getActiveInvitations(
      courseId || 'cs302',
      activity.id,
      profile?.fullName || '',
      profile?.email
    );
    setActiveTeamInvs(invs);
    if (invs.length > 0) {
      setTeamMode('team');
      const accepted = invs.filter((i) => i.status === 'accepted');
      if (accepted.length > 0) {
        const partners = accepted.map((inv) => {
          const isFromMe =
            (profile?.email && inv.fromStudentEmail?.toLowerCase() === profile.email.toLowerCase()) ||
            (profile?.fullName && inv.fromStudentName.toLowerCase() === profile.fullName.toLowerCase());
          return isFromMe
            ? `${inv.toStudentName} (${inv.toStudentId})`
            : `${inv.fromStudentName} (${inv.fromStudentId})`;
        });
        setPartnerName(partners.join(', '));
      } else {
        setPartnerName('');
      }
    } else {
      setPartnerName('');
    }
  };

  React.useEffect(() => {
    academicService.getEnrolledStudentsForCourse(courseId || 'cs302').then((list) => {
      const myId = profile?.id || '';
      const myName = (profile?.fullName || '').toLowerCase().trim();
      const myEmail = (profile?.email || '').toLowerCase().trim();
      const filtered = list.filter((s) => {
        const isMe =
          (myId && s.id === myId) ||
          (myEmail && s.email.toLowerCase() === myEmail) ||
          (myName && s.fullName.toLowerCase() === myName);
        return !isMe;
      });
      setEnrolledStudents(filtered);
    });
  }, [profile, courseId]);

  React.useEffect(() => {
    refreshTeamStatus();
    const handleTeamUpdate = () => refreshTeamStatus();
    window.addEventListener('pfel_team_invitations_update', handleTeamUpdate);
    return () => window.removeEventListener('pfel_team_invitations_update', handleTeamUpdate);
  }, [courseId, activity.id, profile]);

  const handleInviteStudent = (student: typeof enrolledStudents[0]) => {
    const acceptedCount = activeTeamInvs.filter((i) => i.status === 'accepted').length;
    const pendingCount = activeTeamInvs.filter((i) => i.status === 'pending').length;
    if (acceptedCount + pendingCount + 1 >= maxTeamMembers) {
      setTeamNotice(`Team is at maximum capacity (${maxTeamMembers} members).`);
      return;
    }

    teamService.sendInvitation({
      courseId: courseId || 'cs302',
      assignmentId: activity.id,
      assignmentTitle: activity.title,
      fromStudentId: profile?.studentIdNumber || profile?.id || 'MUT-CURRENT',
      fromStudentName: profile?.fullName || 'Current Student',
      fromStudentEmail: profile?.email,
      toStudentId: student.matriculationId,
      toStudentName: student.fullName,
      toStudentEmail: student.email,
    });
    setClassmateSearch('');
    setTeamNotice(`Team invitation sent to ${student.fullName}! Waiting for approval.`);
    refreshTeamStatus();
  };

  const handleAcceptInvitation = (invId: string) => {
    teamService.respondToInvitation(invId, true);
    refreshTeamStatus();
  };

  const handleDeclineInvitation = (invId: string) => {
    teamService.respondToInvitation(invId, false);
    refreshTeamStatus();
  };

  const handleCancelInvitation = (invId: string) => {
    teamService.cancelInvitation(invId);
    refreshTeamStatus();
  };

  // Quiz State
  const [quizAnswers, setQuizAnswers] = useState<Record<number, number>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(false);
  const [quizScore, setQuizScore] = useState<number | null>(null);

  const isPptx =
    activity.fileName?.toLowerCase().endsWith('.pptx') ||
    activity.fileName?.toLowerCase().endsWith('.ppt') ||
    activity.title.toLowerCase().includes('pptx') ||
    activity.title.toLowerCase().includes('slides') ||
    activity.meta?.toLowerCase().includes('slide') ||
    activity.meta?.toLowerCase().includes('presentation');

  const isPdf =
    activity.type === 'pdf' ||
    activity.fileName?.toLowerCase().endsWith('.pdf') ||
    activity.title.toLowerCase().includes('.pdf');

  // Determine media URL or provide fallback
  const pdfUrl =
    activity.url ||
    'https://raw.githubusercontent.com/mozilla/pdf.js/master/web/compressed.tracemonkey-pldi-09.pdf';

  const videoUrl =
    activity.url ||
    'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4';

  const isYoutube =
    activity.url &&
    (activity.url.includes('youtube.com') || activity.url.includes('youtu.be'));

  const getYoutubeEmbedUrl = (url: string) => {
    if (url.includes('youtu.be/')) {
      const id = url.split('youtu.be/')[1].split('?')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    if (url.includes('watch?v=')) {
      const id = url.split('watch?v=')[1].split('&')[0];
      return `https://www.youtube.com/embed/${id}`;
    }
    return url;
  };

  const handleSpeedChange = (spd: number) => {
    setVideoPlaybackRate(spd);
    if (videoRef.current) {
      videoRef.current.playbackRate = spd;
    }
  };

  const isPastDeadline = Boolean(
    activity.dueDate &&
    new Date(`${activity.dueDate}T${activity.dueTime || '23:59'}:00`).getTime() < Date.now()
  );

  const handleAssignmentFileSelect = (file: File) => {
    const rawAllowed = activity.allowedFormats || '.pdf,.zip';
    if (rawAllowed !== 'any') {
      const allowedExts = rawAllowed
        .toLowerCase()
        .split(',')
        .map((ext) => ext.trim());
      const fileNameLower = file.name.toLowerCase();
      const matches = allowedExts.some((ext) => fileNameLower.endsWith(ext));
      if (!matches) {
        setSubmissionError(
          `Document format not accepted. This assignment requires: ${rawAllowed.toUpperCase()}`
        );
        setSubmissionFile(null);
        return;
      }
    }
    setSubmissionError(null);
    setSubmissionFile(file);
  };

  const handleUploadAssignment = async () => {
    if (!submissionFile) return;

    const acceptedInvs = activeTeamInvs.filter((i) => i.status === 'accepted');

    if (isCustomMode && teamMode === 'team') {
      if (activeTeamInvs.length === 0) {
        setSubmissionError('Please select and invite at least one classmate to your team, or switch to Work Solo.');
        return;
      }
      if (acceptedInvs.length === 0) {
        setSubmissionError(
          'Your invited team partner(s) have not approved the invitation yet. At least one partner must accept before submitting as a team, or switch to Work Solo.'
        );
        return;
      }
    }

    setIsSubmittingWork(true);
    setSubmissionError(null);
    try {
      const uploadRes = await storageService.uploadStudentSubmission(submissionFile, activity.id);

      const studentName = profile?.fullName || 'Enrolled Student';
      const studentId = profile?.studentIdNumber || 'MUT-2026-CS-84920';

      const resolvedPartner =
        isCustomMode && teamMode === 'team' && acceptedInvs.length > 0
          ? acceptedInvs
            .map((inv) => {
              const isFromMe =
                (profile?.email && inv.fromStudentEmail?.toLowerCase() === profile.email.toLowerCase()) ||
                (profile?.fullName && inv.fromStudentName.toLowerCase() === profile.fullName.toLowerCase());
              return isFromMe
                ? `${inv.toStudentName} (${inv.toStudentId})`
                : `${inv.fromStudentName} (${inv.fromStudentId})`;
            })
            .join(', ')
          : activity.submissionMode === 'duo' && partnerName.trim()
            ? partnerName.trim()
            : undefined;

      await academicService.submitStudentAssignment({
        courseId: courseId || 'cs302',
        assignmentId: activity.id,
        assignmentTitle: activity.title,
        studentName,
        studentId,
        studentProfileId: profile?.id,
        fileName: submissionFile.name,
        fileSize: `${(submissionFile.size / (1024 * 1024)).toFixed(1)} MB`,
        fileUrl: uploadRes?.url,
        partnerName: resolvedPartner,
        studentNotes: resolvedPartner
          ? `Team project submission with co-author ${resolvedPartner}.`
          : 'Individual student submission uploaded for evaluation.',
      });

      setSubmissionSuccess(true);
      if (onToggleComplete && !isCompleted) {
        onToggleComplete();
      }
      setIsSubmittingWork(false);
    } catch (err: any) {
      setSubmissionError(err?.message || 'Failed to submit assignment.');
      setIsSubmittingWork(false);
    }
  };

  const sampleQuizQuestions = [
    {
      id: 1,
      question: 'Which relational algebra operator performs a Cartesian Product followed by a selection condition?',
      options: ['Natural Join (⋈)', 'Theta Join (⋈_θ)', 'Union (∪)', 'Projection (π)'],
      correctIndex: 1,
    },
    {
      id: 2,
      question: 'A relational schema is in Boyce-Codd Normal Form (BCNF) if and only if for every non-trivial functional dependency X → Y:',
      options: ['Y is a prime attribute', 'X is a superkey', 'X is part of candidate key', 'Y is not transitive'],
      correctIndex: 1,
    },
    {
      id: 3,
      question: 'What is the primary advantage of a B+ Tree over a standard B Tree for database disk storage?',
      options: [
        'All keys and data records are stored exclusively in internal nodes',
        'Leaf nodes are linked in a sequential doubly-linked list enabling rapid range scans',
        'B+ Trees have zero disk seeks',
        'B+ Trees consume less RAM than hash tables',
      ],
      correctIndex: 1,
    },
  ];

  const handleQuizAnswer = (qIndex: number, optionIndex: number) => {
    setQuizAnswers((prev) => ({ ...prev, [qIndex]: optionIndex }));
  };

  const handleQuizSubmit = () => {
    let score = 0;
    sampleQuizQuestions.forEach((q, idx) => {
      if (quizAnswers[idx] === q.correctIndex) {
        score += 1;
      }
    });
    setQuizScore(score);
    setQuizSubmitted(true);
    if (onToggleComplete && !isCompleted) {
      onToggleComplete();
    }
  };

  return (
    <div className="border border-slate-300 dark:border-slate-700 rounded-xl shadow-xl overflow-hidden bg-white dark:bg-slate-900 transition-all">
      {/* Top Header Toolbar (SlideDeckViewer provides its own unified Google Slides toolbar when isPptx is true) */}
      {!isPptx && (
        <div className="p-3.5 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-2 border-b border-slate-800">
          <div className="flex items-center space-x-2 text-xs">
            {activity.type === 'video' && <Video className="h-4 w-4 text-blue-400 shrink-0" />}
            {(activity.type === 'pdf' || activity.type === 'document') && <FileText className="h-4 w-4 text-red-400 shrink-0" />}
            {activity.type === 'link' && <ExternalLink className="h-4 w-4 text-cyan-400 shrink-0" />}
            {activity.type === 'assignment' && <FolderDown className="h-4 w-4 text-emerald-400 shrink-0" />}
            {activity.type === 'quiz' && <HelpCircle className="h-4 w-4 text-purple-400 shrink-0" />}
            {activity.type === 'announcement' && <Megaphone className="h-4 w-4 text-amber-400 shrink-0" />}
            <span className="font-semibold text-white truncate max-w-sm sm:max-w-md">
              {activity.title}
            </span>
            {activity.fileSize && activity.fileSize !== '1.8 MB' && (
              <Badge variant="outline" className="text-[10px] font-mono text-slate-300 border-slate-700">
                {activity.fileSize}
              </Badge>
            )}
            {isTeacherPreview && (
              <Badge variant="outline" className="text-[10px] bg-amber-950/60 text-amber-300 border-amber-800">
                Instructor Preview
              </Badge>
            )}
          </div>

          <div className="flex items-center space-x-2">
            {activity.url && (
              <>
                <a
                  href={activity.url}
                  target="_blank"
                  rel="noreferrer"
                  title="Open in new window"
                  className="text-xs text-slate-300 hover:text-white px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 flex items-center gap-1"
                >
                  <ExternalLink className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Open Tab</span>
                </a>

                <a
                  href={activity.url}
                  download={activity.fileName || 'download'}
                  title="Download file"
                  className="text-xs text-slate-300 hover:text-white px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 flex items-center gap-1"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Download</span>
                </a>
              </>
            )}

            <button
              onClick={onClose}
              className="text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 font-medium"
            >
              Close Viewer
            </button>
          </div>
        </div>
      )}

      {/* 1. Real PDF & Document Viewer */}
      {(activity.type === 'pdf' || activity.type === 'document') && !isPptx && (
        <div className="bg-slate-950 flex flex-col items-center">
          {activity.url ? (
            <div className="w-full h-[640px] bg-slate-900 relative">
              <iframe
                src={`${activity.url}#toolbar=1&navpanes=1&view=FitH`}
                className="w-full h-full border-0"
                title={activity.title}
              />
            </div>
          ) : (
            <div className="p-8 text-center space-y-4 max-w-lg mx-auto">
              <div className="h-16 w-16 mx-auto rounded-full bg-red-950 text-red-400 flex items-center justify-center">
                <FileText className="h-8 w-8" />
              </div>
              <h3 className="text-base font-bold text-white">{activity.title}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">
                This academic PDF document was registered in the curriculum. Download or view the full contents using the buttons below.
              </p>
              <div className="pt-2 flex justify-center gap-2">
                <Button size="sm" variant="default" className="text-xs gap-1.5 bg-red-600 hover:bg-red-700 text-white">
                  <Download className="h-3.5 w-3.5" />
                  <span>Download PDF Document</span>
                </Button>
              </div>
            </div>
          )}

          {/* Student Status Strip */}
          {!isTeacherPreview && onToggleComplete && (
            <div className="w-full p-3 bg-slate-900 border-t border-slate-800 flex items-center justify-between text-xs">
              <span className="text-slate-400">Mark your learning progress:</span>
              <Button
                size="sm"
                variant={isCompleted ? 'default' : 'outline'}
                className={`text-xs gap-1.5 h-7 ${isCompleted ? 'bg-emerald-600 hover:bg-emerald-700 text-white' : 'text-slate-300 border-slate-700 hover:text-white'}`}
                onClick={onToggleComplete}
              >
                <CheckCircle2 className={`h-3.5 w-3.5 ${isCompleted ? 'text-white' : 'text-emerald-400'}`} />
                <span>{isCompleted ? 'Completed' : 'Mark as Read'}</span>
              </Button>
            </div>
          )}
        </div>
      )}

      {/* 2. PPTX Presentation Slide Viewer */}
      {(activity.type === 'pdf' || activity.type === 'document') && isPptx && (
        <SlideDeckViewer
          activity={activity}
          courseId={courseId}
          isCompleted={isCompleted}
          onToggleComplete={onToggleComplete}
          onClose={onClose}
          isTeacherPreview={isTeacherPreview}
        />
      )}

      {/* 3. Real Video Player */}
      {activity.type === 'video' && (
        <div className="bg-black text-white">
          <div className="relative aspect-video max-h-[500px] mx-auto flex items-center justify-center bg-black">
            {isYoutube ? (
              <iframe
                src={getYoutubeEmbedUrl(activity.url!)}
                className="w-full h-full border-0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
                title={activity.title}
              />
            ) : (
              <video
                ref={videoRef}
                src={videoUrl}
                className="w-full h-full object-contain"
                controls
              />
            )}
          </div>

          {!isYoutube && (
            <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
              <div className="flex items-center space-x-2">
                <span className="text-slate-400">Playback Speed:</span>
                {[0.75, 1, 1.25, 1.5, 2].map((spd) => (
                  <button
                    key={spd}
                    onClick={() => handleSpeedChange(spd)}
                    className={`px-2 py-0.5 rounded text-[11px] font-mono ${videoPlaybackRate === spd
                      ? 'bg-blue-600 text-white font-bold'
                      : 'bg-slate-800 text-slate-300 hover:bg-slate-700'
                      }`}
                  >
                    {spd}x
                  </button>
                ))}
              </div>

              {!isTeacherPreview && onToggleComplete && (
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs h-7 gap-1 border-slate-700 text-slate-300 hover:text-white"
                  onClick={onToggleComplete}
                >
                  <CheckCircle2 className={`h-3.5 w-3.5 ${isCompleted ? 'text-emerald-400' : ''}`} />
                  <span>{isCompleted ? 'Completed' : 'Mark as Completed'}</span>
                </Button>
              )}
            </div>
          )}
        </div>
      )}

      {/* 4. Student Assignment Dropper with Deadlines, Mono/Duo & Allowed Format Controls */}
      {activity.type === 'assignment' && (
        <div className="p-6 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-2xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5 shadow-sm">
            {/* Header / Summary */}
            <div className="border-b border-slate-100 dark:border-slate-800 pb-4 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-bold text-slate-900 dark:text-white">
                  {activity.title}
                </h3>
                <div className="flex items-center gap-1.5 flex-wrap">
                  <Badge
                    variant="outline"
                    className={`text-xs font-medium ${isCustomMode
                      ? 'border-purple-300 text-purple-700 dark:text-purple-300 bg-purple-50 dark:bg-purple-950/40'
                      : 'border-blue-300 text-blue-700 dark:text-blue-300 bg-blue-50 dark:bg-blue-950/40'
                      }`}
                  >
                    {isCustomMode ? (
                      <span className="flex items-center gap-1">
                        <Users className="h-3 w-3" /> Custom (Solo or Team &bull; Max {maxTeamMembers})
                      </span>
                    ) : (
                      <span className="flex items-center gap-1">
                        <User className="h-3 w-3" /> Mono (Individual)
                      </span>
                    )}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`text-xs font-medium ${isPastDeadline
                      ? 'border-red-300 text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-950/40'
                      : 'border-emerald-300 text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-950/40'
                      }`}
                  >
                    <Clock className="h-3 w-3 mr-1" />
                    {isPastDeadline ? 'Deadline Passed' : 'Submission Open'}
                  </Badge>
                </div>
              </div>

              {/* Assignment Meta Details Bar */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-2 text-xs">
                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-0.5">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-amber-500" /> Deadline Date & Time
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 font-mono text-xs">
                    {activity.dueDate ? `${activity.dueDate} at ${activity.dueTime || '23:59'}` : 'Open / Unset'}
                  </p>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-0.5">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block flex items-center gap-1">
                    <FileText className="h-3 w-3 text-blue-500" /> Required Format
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 font-mono text-xs uppercase">
                    {activity.allowedFormats || '.PDF, .ZIP'}
                  </p>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/60 space-y-0.5">
                  <span className="text-[10px] uppercase font-mono text-slate-400 block flex items-center gap-1">
                    <CheckCircle2 className="h-3 w-3 text-emerald-500" /> Academic Mark
                  </span>
                  <p className="font-semibold text-slate-800 dark:text-slate-200 font-mono text-xs">
                    Max {activity.maxPoints || 20}.0 pts (LMD Scale)
                  </p>
                </div>
              </div>
            </div>

            {/* Assignment Instructions / Prompt */}
            {activity.instructions && (
              <div className="p-3.5 bg-blue-50/50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/60 rounded-lg space-y-1">
                <span className="text-xs font-bold text-blue-900 dark:text-blue-300 flex items-center gap-1.5">
                  <Info className="h-3.5 w-3.5 text-blue-600" /> Instructions & Deliverables
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">
                  {activity.instructions}
                </p>
              </div>
            )}

            {isTeacherPreview && (
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-900/60 rounded-lg text-xs text-amber-800 dark:text-amber-200 flex items-center gap-2">
                <Info className="h-4 w-4 text-amber-600 shrink-0" />
                <span>
                  <strong>Instructor Live Preview:</strong> Students enrolled in this module will see this workspace, their submission mode restriction, and the file upload dropzone.
                </span>
              </div>
            )}

            {submissionSuccess ? (
              <div className="p-5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg text-center space-y-2">
                <FileCheck className="h-10 w-10 text-emerald-600 mx-auto" />
                <h4 className="text-base font-bold text-emerald-900 dark:text-emerald-200">
                  Deliverable Successfully Submitted!
                </h4>
                <p className="text-xs text-emerald-700 dark:text-emerald-300">
                  Your work <span className="font-mono font-semibold">{submissionFile?.name}</span> is registered in university storage and queued for professor evaluation.
                  {activity.submissionMode === 'duo' && partnerName && (
                    <span className="block mt-1 font-medium text-emerald-800 dark:text-emerald-200">
                      Co-author / Binôme: {partnerName}
                    </span>
                  )}
                </p>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs mt-2 border-emerald-300 text-emerald-700 hover:bg-emerald-100"
                  onClick={() => {
                    setSubmissionSuccess(false);
                    setSubmissionFile(null);
                    setPartnerName('');
                  }}
                >
                  Submit Revised Version
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                {/* Custom Assignment: Choose Solo vs Team */}
                {isCustomMode && (
                  <div className="p-3.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50/80 dark:bg-slate-900/60 space-y-3">
                    <div className="flex items-center justify-between">
                      <label className="text-xs font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5">
                        <Users className="h-4 w-4 text-purple-600" />
                        Submission Mode: Work Solo or Form Team
                      </label>
                      <span className="text-[10px] text-purple-700 dark:text-purple-400 font-mono bg-purple-50 dark:bg-purple-950 px-2 py-0.5 rounded">
                        Max {maxTeamMembers} Members
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setTeamMode('solo');
                          setPartnerName('');
                        }}
                        className={`p-2.5 rounded-lg border text-left flex items-center gap-2 text-xs transition-all ${teamMode === 'solo'
                          ? 'border-blue-600 bg-white dark:bg-slate-900 text-blue-900 dark:text-blue-200 font-semibold ring-1 ring-blue-500 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-white/50'
                          }`}
                      >
                        <div className="h-7 w-7 rounded-full bg-blue-100 dark:bg-blue-950 flex items-center justify-center shrink-0 text-blue-600">
                          <User className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-xs">Work Solo</div>
                          <div className="text-[10px] text-slate-500">Individual student solution</div>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setTeamMode('team')}
                        className={`p-2.5 rounded-lg border text-left flex items-center gap-2 text-xs transition-all ${teamMode === 'team'
                          ? 'border-purple-600 bg-white dark:bg-slate-900 text-purple-900 dark:text-purple-200 font-semibold ring-1 ring-purple-500 shadow-xs'
                          : 'border-slate-200 dark:border-slate-800 text-slate-600 dark:text-slate-400 hover:bg-white/50'
                          }`}
                      >
                        <div className="h-7 w-7 rounded-full bg-purple-100 dark:bg-purple-950 flex items-center justify-center shrink-0 text-purple-600">
                          <Users className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="font-semibold text-xs">Form a Team</div>
                          <div className="text-[10px] text-slate-500">Add partner classmate</div>
                        </div>
                      </button>
                    </div>

                    {teamNotice && (
                      <div className="p-2 bg-blue-50 text-blue-800 text-xs rounded border border-blue-200 flex items-center justify-between">
                        <span>{teamNotice}</span>
                        <button onClick={() => setTeamNotice(null)} className="text-blue-600 font-bold">&times;</button>
                      </div>
                    )}

                    {/* Team Workspace Details when Team mode is chosen */}
                    {teamMode === 'team' && (() => {
                      const acceptedInvs = activeTeamInvs.filter((i) => i.status === 'accepted');
                      const pendingInvs = activeTeamInvs.filter((i) => i.status === 'pending');
                      const canInviteMore = acceptedInvs.length + pendingInvs.length + 1 < maxTeamMembers;

                      return (
                        <div className="space-y-3 pt-2 border-t border-slate-200 dark:border-slate-800">
                          {/* Team Members Header */}
                          <div className="flex items-center justify-between text-xs text-slate-600 dark:text-slate-300">
                            <div className="flex items-center gap-1.5">
                              <Users className="h-3.5 w-3.5 text-purple-600" />
                              <span>
                                Team Roster: <strong className="text-slate-900 dark:text-white">{1 + acceptedInvs.length}</strong> / {maxTeamMembers} Students
                              </span>
                            </div>
                            {!canInviteMore ? (
                              <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300 border-amber-300">
                                Team Capacity Reached
                              </Badge>
                            ) : (
                              <span className="text-[11px] text-slate-400">
                                {maxTeamMembers - (1 + acceptedInvs.length + pendingInvs.length)} slot(s) available
                              </span>
                            )}
                          </div>

                          {/* 1. Host / You */}
                          <div className="p-2.5 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-between text-xs">
                            <div className="flex items-center gap-2">
                              <div className="h-7 w-7 rounded-full bg-blue-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                <User className="h-3.5 w-3.5" />
                              </div>
                              <div>
                                <div className="font-semibold text-slate-900 dark:text-white">
                                  {profile?.fullName || 'Current Student'} (You)
                                </div>
                                <div className="text-[10px] text-slate-500 font-mono">
                                  ID: {profile?.studentIdNumber || profile?.id || 'MUT-CURRENT'}
                                </div>
                              </div>
                            </div>
                            <Badge className="bg-blue-600 text-white text-[9px] py-0 px-1.5">
                              Author
                            </Badge>
                          </div>

                          {/* 2. Accepted Teammates */}
                          {acceptedInvs.map((inv) => {
                            const isFromMe =
                              (profile?.email && inv.fromStudentEmail?.toLowerCase() === profile.email.toLowerCase()) ||
                              (profile?.fullName && inv.fromStudentName.toLowerCase() === profile.fullName.toLowerCase());
                            const teammateName = isFromMe ? inv.toStudentName : inv.fromStudentName;
                            const teammateId = isFromMe ? inv.toStudentId : inv.fromStudentId;
                            return (
                              <div
                                key={inv.id}
                                className="p-2.5 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-lg flex items-center justify-between gap-2 text-xs"
                              >
                                <div className="flex items-center gap-2">
                                  <div className="h-7 w-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                    <CheckCircle2 className="h-3.5 w-3.5" />
                                  </div>
                                  <div>
                                    <div className="font-bold text-emerald-900 dark:text-emerald-200 flex items-center gap-1.5">
                                      <span>Teammate: {teammateName}</span>
                                      <Badge className="bg-emerald-600 text-white text-[9px] py-0 px-1.5">
                                        Approved
                                      </Badge>
                                    </div>
                                    <p className="text-[10px] text-emerald-700 dark:text-emerald-300 font-mono">
                                      Partner ID: {teammateId}
                                    </p>
                                  </div>
                                </div>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="text-xs text-red-600 hover:bg-red-50 dark:hover:bg-red-950 h-6 px-2"
                                  onClick={() => handleCancelInvitation(inv.id)}
                                >
                                  Leave / Remove
                                </Button>
                              </div>
                            );
                          })}

                          {/* 3. Pending Invitations */}
                          {pendingInvs.map((inv) => {
                            const isFromMe =
                              (profile?.email && inv.fromStudentEmail?.toLowerCase() === profile.email.toLowerCase()) ||
                              (profile?.fullName && inv.fromStudentName.toLowerCase() === profile.fullName.toLowerCase());
                            if (isFromMe) {
                              return (
                                <div
                                  key={inv.id}
                                  className="p-2.5 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-lg flex items-center justify-between gap-2 text-xs"
                                >
                                  <div className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-amber-600 shrink-0 animate-pulse" />
                                    <div>
                                      <div className="font-bold text-amber-900 dark:text-amber-200">
                                        Invitation Sent to {inv.toStudentName} ({inv.toStudentId})
                                      </div>
                                      <p className="text-[10px] text-amber-700 dark:text-amber-300">
                                        Waiting for approval via notifications
                                      </p>
                                    </div>
                                  </div>
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="text-xs border-amber-300 text-amber-800 hover:bg-amber-100 h-6 px-2"
                                    onClick={() => handleCancelInvitation(inv.id)}
                                  >
                                    Cancel
                                  </Button>
                                </div>
                              );
                            } else {
                              return (
                                <div
                                  key={inv.id}
                                  className="p-2.5 bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 rounded-lg space-y-1.5 text-xs"
                                >
                                  <div className="flex items-center gap-2">
                                    <UserPlus className="h-4 w-4 text-blue-600 shrink-0" />
                                    <div>
                                      <div className="font-bold text-blue-900 dark:text-blue-200">
                                        {inv.fromStudentName} invited you to team up!
                                      </div>
                                      <p className="text-[10px] text-blue-700 dark:text-blue-300 font-mono">
                                        ID: {inv.fromStudentId}
                                      </p>
                                    </div>
                                  </div>
                                  <div className="flex items-center gap-2">
                                    <Button
                                      size="sm"
                                      className="h-6 text-xs bg-blue-600 hover:bg-blue-700 text-white font-medium px-2.5"
                                      onClick={() => handleAcceptInvitation(inv.id)}
                                    >
                                      <Check className="h-3 w-3 mr-1" /> Approve
                                    </Button>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      className="h-6 text-xs text-slate-600 dark:text-slate-300 px-2"
                                      onClick={() => handleDeclineInvitation(inv.id)}
                                    >
                                      <X className="h-3 w-3 mr-1" /> Decline
                                    </Button>
                                  </div>
                                </div>
                              );
                            }
                          })}

                          {/* 4. Search and Invite Classmates if capacity allows */}
                          {canInviteMore ? (
                            <div className="space-y-2 pt-1">
                              <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                                <span>Search Enrolled Classmates:</span>
                                <span className="text-[10px] text-slate-400 font-normal">
                                  Type name or ID (e.g. "zai" or "Houcine")
                                </span>
                              </label>
                              <div className="relative">
                                <Search className="h-3.5 w-3.5 absolute left-2.5 top-2.5 text-slate-400" />
                                <Input
                                  placeholder="Type classmate name or student ID (e.g. zai, Houcine Zair, MUT-2026)..."
                                  value={classmateSearch}
                                  onChange={(e) => setClassmateSearch(e.target.value)}
                                  className="text-xs pl-8 bg-white dark:bg-slate-900"
                                />
                                {classmateSearch && (
                                  <button
                                    type="button"
                                    onClick={() => setClassmateSearch('')}
                                    className="absolute right-2.5 top-2 text-xs text-slate-400 hover:text-slate-600"
                                  >
                                    &times;
                                  </button>
                                )}
                              </div>

                              {classmateSearch.trim().length > 0 && (
                                <div className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-900 shadow-md divide-y divide-slate-100 dark:divide-slate-800 max-h-56 overflow-y-auto">
                                  {enrolledStudents
                                    .filter((st) => {
                                      const q = classmateSearch.toLowerCase().trim();
                                      return (
                                        st.fullName.toLowerCase().includes(q) ||
                                        st.matriculationId.toLowerCase().includes(q) ||
                                        st.email.toLowerCase().includes(q)
                                      );
                                    })
                                    .length === 0 ? (
                                    <div className="p-3 text-center text-xs text-slate-500">
                                      No enrolled students matching "<span className="font-semibold">{classmateSearch}</span>"
                                    </div>
                                  ) : (
                                    enrolledStudents
                                      .filter((st) => {
                                        const q = classmateSearch.toLowerCase().trim();
                                        return (
                                          st.fullName.toLowerCase().includes(q) ||
                                          st.matriculationId.toLowerCase().includes(q) ||
                                          st.email.toLowerCase().includes(q)
                                        );
                                      })
                                      .map((st) => {
                                        const isAlreadyInvited = activeTeamInvs.some(
                                          (inv) =>
                                            inv.toStudentId === st.matriculationId ||
                                            inv.toStudentEmail?.toLowerCase() === st.email.toLowerCase() ||
                                            inv.fromStudentId === st.matriculationId ||
                                            inv.fromStudentEmail?.toLowerCase() === st.email.toLowerCase()
                                        );
                                        return (
                                          <div
                                            key={st.id}
                                            className="p-2.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/60 transition-colors"
                                          >
                                            <div className="flex items-center space-x-2.5">
                                              <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-purple-600 to-indigo-600 text-white font-bold text-xs flex items-center justify-center shrink-0">
                                                {st.fullName
                                                  .split(' ')
                                                  .map((n) => n[0])
                                                  .slice(0, 2)
                                                  .join('')
                                                  .toUpperCase()}
                                              </div>
                                              <div>
                                                <div className="text-xs font-semibold text-slate-900 dark:text-white">
                                                  {st.fullName}
                                                </div>
                                                <div className="text-[10px] text-slate-500 font-mono">
                                                  {st.matriculationId} &bull; {st.email}
                                                </div>
                                              </div>
                                            </div>

                                            {isAlreadyInvited ? (
                                              <Button
                                                size="sm"
                                                type="button"
                                                disabled
                                                variant="outline"
                                                className="h-7 text-xs text-slate-400 font-medium gap-1"
                                              >
                                                <Check className="h-3 w-3" />
                                                <span>Invited</span>
                                              </Button>
                                            ) : (
                                              <Button
                                                size="sm"
                                                type="button"
                                                className="h-7 text-xs bg-purple-600 hover:bg-purple-700 text-white font-medium gap-1"
                                                onClick={() => handleInviteStudent(st)}
                                              >
                                                <UserPlus className="h-3 w-3" />
                                                <span>Invite to Team</span>
                                              </Button>
                                            )}
                                          </div>
                                        );
                                      })
                                  )}
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="p-3 bg-purple-50/70 dark:bg-purple-950/30 border border-purple-200 dark:border-purple-800/60 rounded-lg text-xs text-purple-900 dark:text-purple-200 flex items-center gap-2">
                              <Users className="h-4 w-4 text-purple-600 shrink-0" />
                              <span>
                                Maximum team capacity reached ({maxTeamMembers} students including yourself). All member slots for this assignment are filled.
                              </span>
                            </div>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* File Dropzone */}
                <div>
                  <input
                    type="file"
                    ref={fileInputRef}
                    accept={activity.allowedFormats || '.pdf,.zip'}
                    className="hidden"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        handleAssignmentFileSelect(e.target.files[0]);
                      }
                    }}
                  />

                  <div
                    onClick={() => fileInputRef.current?.click()}
                    className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors ${submissionFile
                      ? 'border-emerald-500 bg-emerald-50/20'
                      : 'border-slate-300 dark:border-slate-700 hover:border-emerald-500 hover:bg-emerald-50/10'
                      }`}
                  >
                    <Upload className="h-7 w-7 text-emerald-600 mx-auto mb-2" />
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {submissionFile ? submissionFile.name : `Click or drop your solution (${(activity.allowedFormats || '.pdf,.zip').toUpperCase()})`}
                    </p>
                    <p className="text-[10px] text-slate-400 mt-1">
                      {submissionFile
                        ? `${(submissionFile.size / (1024 * 1024)).toFixed(2)} MB &bull; Ready for submission`
                        : `Permitted file extensions: ${(activity.allowedFormats || '.pdf, .zip').toUpperCase()} &bull; Max 50 MB`}
                    </p>
                  </div>
                </div>

                {submissionError && (
                  <div className="p-2.5 bg-red-50 text-red-800 text-xs rounded border border-red-200 flex items-center gap-1.5">
                    <AlertCircle className="h-4 w-4 text-red-600 shrink-0" />
                    <span>{submissionError}</span>
                  </div>
                )}

                <Button
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white text-xs gap-1.5 shadow-sm"
                  disabled={!submissionFile || isSubmittingWork || (isPastDeadline && !isTeacherPreview)}
                  onClick={handleUploadAssignment}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>
                    {isSubmittingWork
                      ? 'Submitting to Supabase Storage...'
                      : isPastDeadline && !isTeacherPreview
                        ? 'Deadline Passed (Submissions Closed)'
                        : isCustomMode && teamMode === 'team' && activeTeamInvs.some((i) => i.status === 'accepted')
                          ? `Turn In Team Assignment (${1 + activeTeamInvs.filter((i) => i.status === 'accepted').length} Authors)`
                          : isCustomMode && teamMode === 'solo'
                            ? 'Turn In Solo Assignment'
                            : 'Turn In Assignment'}
                  </span>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 5. Interactive Quiz Runner */}
      {activity.type === 'quiz' && (
        <div className="p-6 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-5 space-y-5">
            <div className="border-b pb-3 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {activity.title}
                </h3>
                <p className="text-xs text-slate-500">Timed Online Knowledge Check &bull; Instant Grading</p>
              </div>
              <Badge variant="outline" className="text-xs font-mono text-purple-700 border-purple-300">
                3 Questions
              </Badge>
            </div>

            {quizSubmitted ? (
              <div className="p-5 bg-purple-50 dark:bg-purple-950/40 border border-purple-200 dark:border-purple-800 rounded-lg text-center space-y-3">
                <Sparkles className="h-8 w-8 text-purple-600 mx-auto" />
                <h4 className="text-base font-bold text-purple-900 dark:text-purple-200">
                  Quiz Completed & Evaluated!
                </h4>
                <div className="space-y-1">
                  <p className="text-xs text-purple-700 dark:text-purple-300">
                    Official Mark (Max 20.00):
                  </p>
                  <p className="text-xl font-bold font-mono text-purple-900 dark:text-white">
                    {Number((((quizScore || 0) / sampleQuizQuestions.length) * 20).toFixed(2))} / 20.00
                  </p>
                  <div className="pt-1">
                    <Badge
                      className={`text-xs font-mono ${Number((((quizScore || 0) / sampleQuizQuestions.length) * 20).toFixed(2)) >= 10.0
                        ? 'bg-emerald-600 text-white'
                        : 'bg-red-600 text-white'
                        }`}
                    >
                      {Number((((quizScore || 0) / sampleQuizQuestions.length) * 20).toFixed(2)) >= 10.0
                        ? 'Validated (≥ 10.00)'
                        : 'Failed (< 10.00)'}
                    </Badge>
                  </div>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  className="text-xs text-purple-700 border-purple-300 mt-2"
                  onClick={() => {
                    setQuizSubmitted(false);
                    setQuizAnswers({});
                  }}
                >
                  <RotateCcw className="h-3.5 w-3.5 mr-1" />
                  Retake Quiz
                </Button>
              </div>
            ) : (
              <div className="space-y-6">
                {sampleQuizQuestions.map((q, qIdx) => (
                  <div key={q.id} className="space-y-2.5">
                    <p className="text-xs font-semibold text-slate-800 dark:text-slate-200">
                      {qIdx + 1}. {q.question}
                    </p>
                    <div className="space-y-1.5">
                      {q.options.map((opt, optIdx) => (
                        <label
                          key={optIdx}
                          className={`flex items-center space-x-2.5 p-2.5 rounded border text-xs cursor-pointer transition-colors ${quizAnswers[qIdx] === optIdx
                            ? 'border-purple-600 bg-purple-50/60 dark:bg-purple-950/30 text-purple-900 dark:text-purple-200 font-medium'
                            : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300'
                            }`}
                        >
                          <input
                            type="radio"
                            name={`question-${qIdx}`}
                            checked={quizAnswers[qIdx] === optIdx}
                            onChange={() => handleQuizAnswer(qIdx, optIdx)}
                            className="text-purple-600 focus:ring-purple-500"
                          />
                          <span>{opt}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                ))}

                <Button
                  className="w-full bg-purple-600 hover:bg-purple-700 text-white text-xs gap-1.5"
                  onClick={handleQuizSubmit}
                  disabled={Object.keys(quizAnswers).length < sampleQuizQuestions.length}
                >
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  <span>Submit Answers & Calculate Grade</span>
                </Button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* 6. Course Announcement Viewer */}
      {activity.type === 'announcement' && (
        <div className="p-6 bg-slate-50 dark:bg-slate-950">
          <div className="max-w-xl mx-auto bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-900/60 rounded-lg p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-amber-100 dark:border-amber-900/40 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="h-9 w-9 rounded-lg bg-amber-100 dark:bg-amber-950 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                  <Megaphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                    {activity.title}
                  </h3>
                  <p className="text-[11px] text-amber-700 dark:text-amber-400">
                    Course Announcement &bull; Instructor Notice
                  </p>
                </div>
              </div>
              <Badge variant="outline" className="text-[10px] border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40 dark:text-amber-300">
                Announcement
              </Badge>
            </div>
            <div className="text-xs text-slate-700 dark:text-slate-300 whitespace-pre-wrap leading-relaxed">
              {activity.instructions || 'No additional details provided.'}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
