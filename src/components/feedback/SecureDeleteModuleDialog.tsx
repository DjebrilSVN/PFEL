import React, { useState, useEffect } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertTriangle, Trash2, CheckCircle2, ShieldAlert, Loader2 } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface SecureDeleteModuleDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  moduleCode: string;
  moduleTitle: string;
  department?: string;
  onConfirm: () => Promise<void> | void;
}

export const SecureDeleteModuleDialog: React.FC<SecureDeleteModuleDialogProps> = ({
  open,
  onOpenChange,
  moduleCode,
  moduleTitle,
  department,
  onConfirm,
}) => {
  const [typedConfirmation, setTypedConfirmation] = useState('');
  const [acknowledged, setAcknowledged] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // Reset inputs when opened
  useEffect(() => {
    if (open) {
      setTypedConfirmation('');
      setAcknowledged(false);
      setIsDeleting(false);
    }
  }, [open]);

  // Expected confirmation is either the exact module code or the word DELETE
  const cleanCode = (moduleCode || '').trim();
  const normalizedTyped = typedConfirmation.trim().toUpperCase();
  const isCodeMatch =
    normalizedTyped.length > 0 &&
    (normalizedTyped === cleanCode.toUpperCase() ||
      normalizedTyped === cleanCode.replace(/\s+/g, '').toUpperCase() ||
      normalizedTyped === 'DELETE');

  const canDelete = isCodeMatch && acknowledged && !isDeleting;

  const handleDelete = async () => {
    if (!canDelete) return;
    setIsDeleting(true);
    try {
      await onConfirm();
      onOpenChange(false);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={(val) => !isDeleting && onOpenChange(val)}>
      <DialogContent className="sm:max-w-[500px] border-red-200 dark:border-red-900/60 p-0 overflow-hidden shadow-2xl">
        {/* Warning Banner Header */}
        <div className="bg-red-50 dark:bg-red-950/50 p-6 border-b border-red-200 dark:border-red-900/40">
          <div className="flex items-start gap-4">
            <div className="h-12 w-12 rounded-2xl bg-red-100 dark:bg-red-900/60 border border-red-300 dark:border-red-800 text-red-600 dark:text-red-400 flex items-center justify-center shrink-0 shadow-sm">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <div>
              <DialogTitle className="text-base sm:text-lg font-bold text-red-900 dark:text-red-200 leading-tight">
                Permanent Curricular Module Deletion
              </DialogTitle>
              <DialogDescription className="text-xs text-red-700 dark:text-red-400/90 mt-1">
                This destructive action cannot be reversed. Please read the consequences carefully before confirming.
              </DialogDescription>
            </div>
          </div>
        </div>

        <div className="p-6 space-y-4 text-xs">
          {/* Target Module Summary Box */}
          <div className="p-3.5 bg-slate-50 dark:bg-slate-900/80 rounded-xl border border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-2 mb-1">
              <Badge variant="outline" className="font-mono text-xs font-bold bg-white dark:bg-slate-800 border-red-300 text-red-700 dark:text-red-300">
                {moduleCode || 'UNTITLED'}
              </Badge>
              <span className="font-bold text-slate-800 dark:text-slate-100 text-sm truncate">
                {moduleTitle || 'Curricular Module'}
              </span>
            </div>
            {department && (
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                Department: {department}
              </p>
            )}
          </div>

          {/* List of Consequences */}
          <div className="space-y-2 p-3 bg-red-50/50 dark:bg-red-950/20 rounded-xl border border-red-100 dark:border-red-900/30">
            <p className="font-bold text-red-900 dark:text-red-300 text-[11px] uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="h-3.5 w-3.5 text-red-600" />
              The following will be permanently removed:
            </p>
            <ul className="space-y-1 text-slate-600 dark:text-slate-300 text-[11px] pl-5 list-disc">
              <li>All syllabus sections, lectures, and pedagogical modules</li>
              <li>Uploaded documents, slide decks, video streams, and resources</li>
              <li>Student course enrollments, submissions, and continuous evaluation marks</li>
              <li>Curricular accreditation alignments and ECTS credit mappings</li>
            </ul>
          </div>

          {/* Verification Step: Type to Confirm */}
          <div className="space-y-2 pt-1">
            <label className="block font-semibold text-slate-700 dark:text-slate-300">
              To verify deletion, type <span className="font-mono font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-1.5 py-0.5 rounded border border-red-200 dark:border-red-900">{moduleCode}</span> or <span className="font-mono font-bold text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/60 px-1.5 py-0.5 rounded border border-red-200 dark:border-red-900">DELETE</span> below:
            </label>
            <div className="relative">
              <Input
                type="text"
                value={typedConfirmation}
                onChange={(e) => setTypedConfirmation(e.target.value)}
                placeholder={`Type "${moduleCode}" or "DELETE"`}
                className={`text-xs h-9 font-mono pr-8 ${
                  isCodeMatch
                    ? 'border-emerald-500 focus-visible:ring-emerald-500 bg-emerald-50/20'
                    : 'border-slate-300 dark:border-slate-700'
                }`}
                disabled={isDeleting}
                autoFocus
              />
              {isCodeMatch && (
                <CheckCircle2 className="h-4 w-4 text-emerald-600 absolute right-2.5 top-2.5" />
              )}
            </div>
          </div>

          {/* Checkbox confirmation */}
          <label className="flex items-start gap-2.5 cursor-pointer pt-1 select-none">
            <input
              type="checkbox"
              checked={acknowledged}
              onChange={(e) => setAcknowledged(e.target.checked)}
              disabled={isDeleting}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-red-600 focus:ring-red-500"
            />
            <span className="text-[11px] text-slate-600 dark:text-slate-400 leading-tight">
              I understand that this action is irreversible and will permanently delete this module and its entire academic contents.
            </span>
          </label>
        </div>

        {/* Footer Actions */}
        <DialogFooter className="p-4 bg-slate-50 dark:bg-slate-900/60 border-t border-slate-200 dark:border-slate-800 flex items-center justify-end gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => onOpenChange(false)}
            disabled={isDeleting}
            className="text-xs"
          >
            Cancel & Keep Module
          </Button>

          <Button
            type="button"
            size="sm"
            onClick={handleDelete}
            disabled={!canDelete}
            className={`text-xs gap-1.5 transition-all ${
              canDelete
                ? 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/20'
                : 'bg-slate-200 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
            }`}
          >
            {isDeleting ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Deleting Module...</span>
              </>
            ) : (
              <>
                <Trash2 className="h-3.5 w-3.5" />
                <span>Confirm Permanent Deletion</span>
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};
