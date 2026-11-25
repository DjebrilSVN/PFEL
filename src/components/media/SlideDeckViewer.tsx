import React, { useState, useRef } from 'react';
import {
  Presentation,
  Download,
  ExternalLink,
  Maximize2,
  Minimize2,
  CheckCircle2,
  AlertCircle,
  Loader2,
  FileText,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Activity } from '@/context/CurriculumContext';

interface SlideDeckViewerProps {
  activity: Activity;
  courseId?: string;
  isCompleted?: boolean;
  onToggleComplete?: () => void;
  onClose?: () => void;
  isTeacherPreview?: boolean;
}

export const SlideDeckViewer: React.FC<SlideDeckViewerProps> = ({
  activity,
  courseId = 'CS-302',
  isCompleted = false,
  onToggleComplete,
  onClose,
  isTeacherPreview = false,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const containerRef = useRef<HTMLDivElement>(null);

  const fileUrl = activity.url || '';
  const isOnlineUrl = fileUrl.startsWith('http://') || fileUrl.startsWith('https://');

  // Google Slides / Google Docs Viewer embed URL
  const googleSlidesUrl = isOnlineUrl
    ? `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}&embedded=true`
    : fileUrl;

  const toggleFullscreen = () => {
    if (!containerRef.current) return;
    if (!document.fullscreenElement) {
      containerRef.current
        .requestFullscreen()
        .then(() => setIsFullscreen(true))
        .catch(() => {});
    } else {
      document.exitFullscreen()
        .then(() => setIsFullscreen(false))
        .catch(() => {});
    }
  };

  return (
    <div
      ref={containerRef}
      className={`bg-slate-950 text-white flex flex-col ${
        isFullscreen
          ? 'fixed inset-0 z-50 p-4 h-screen w-screen'
          : 'rounded-b-xl overflow-hidden'
      }`}
    >
      {/* Top Google Slides Toolbar */}
      <div className="px-4 py-2.5 bg-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2.5">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded bg-blue-600 text-white font-bold text-xs shadow-xs">
            <Presentation className="h-3.5 w-3.5" />
            <span>Google Slides</span>
          </div>

          <span className="font-semibold text-slate-200 truncate max-w-xs sm:max-w-md">
            {activity.title}
          </span>

          {activity.fileSize && (
            <Badge variant="outline" className="text-[10px] font-mono text-slate-400 border-slate-700">
              {activity.fileSize}
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          {fileUrl && (
            <>
              <a
                href={isOnlineUrl ? `https://docs.google.com/viewer?url=${encodeURIComponent(fileUrl)}` : fileUrl}
                target="_blank"
                rel="noreferrer"
                className="text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 flex items-center gap-1.5 transition-colors"
                title="Open presentation in full Google Slides window"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Open in New Tab</span>
              </a>

              <a
                href={fileUrl}
                download={activity.fileName || 'presentation.pptx'}
                className="text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 flex items-center gap-1.5 transition-colors"
                title="Download original PPTX file"
              >
                <Download className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Download</span>
              </a>
            </>
          )}

          <Button
            size="sm"
            variant="ghost"
            onClick={toggleFullscreen}
            className="h-7 w-7 p-0 text-slate-400 hover:text-white"
            title="Toggle Fullscreen"
          >
            {isFullscreen ? <Minimize2 className="h-3.5 w-3.5" /> : <Maximize2 className="h-3.5 w-3.5" />}
          </Button>

          {onClose && (
            <button
              onClick={onClose}
              className="text-xs text-slate-300 hover:text-white px-2.5 py-1 rounded bg-slate-800 hover:bg-slate-700 font-medium ml-1 transition-colors"
            >
              Close Viewer
            </button>
          )}
        </div>
      </div>

      {/* Embedded Google Slides Frame */}
      <div className="relative w-full h-[650px] bg-slate-900 flex items-center justify-center overflow-hidden">
        {isLoading && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-2 bg-slate-950/80 text-slate-400 text-xs">
            <Loader2 className="h-6 w-6 animate-spin text-blue-500" />
            <span>Loading Google Slides presentation...</span>
          </div>
        )}

        {fileUrl ? (
          <iframe
            src={googleSlidesUrl}
            onLoad={() => setIsLoading(false)}
            className="w-full h-full border-0 bg-white"
            title={activity.title || 'Google Slides Viewer'}
            allow="fullscreen"
          />
        ) : (
          <div className="p-8 text-center space-y-3 max-w-md mx-auto text-slate-400 text-xs">
            <Presentation className="h-10 w-10 text-amber-500 mx-auto" />
            <h3 className="font-bold text-white text-sm">No Slide URL Available</h3>
            <p className="leading-relaxed">
              This presentation file has been recorded in the course syllabus. Please download or upload the original PPTX file to view.
            </p>
          </div>
        )}
      </div>

      {/* Bottom Completion & Status Bar */}
      <div className="p-3 bg-slate-900 border-t border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-2 text-slate-400 font-mono text-[11px]">
          <span>{courseId}</span>
          <span>&bull;</span>
          <span className="truncate max-w-[280px]">{activity.fileName || 'lecture_slides.pptx'}</span>
        </div>

        <div className="flex items-center gap-2">
          {!isTeacherPreview && onToggleComplete && (
            <Button
              size="sm"
              variant={isCompleted ? 'default' : 'outline'}
              className={`text-xs gap-1.5 h-8 ${
                isCompleted
                  ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                  : 'text-slate-300 border-slate-700 hover:text-white'
              }`}
              onClick={onToggleComplete}
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              <span>{isCompleted ? 'Completed' : 'Mark as Read'}</span>
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};
