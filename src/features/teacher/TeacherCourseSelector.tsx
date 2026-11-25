import React, { useState } from 'react';
import { Input } from '@/components/ui/input';
import type { TeacherCourse } from './TeacherContext';

interface TeacherCourseSelectorProps {
  label: string;
  courses: TeacherCourse[];
  activeCourseId: string;
  onSelectCourse: (id: string) => void;
  getBadge?: (course: TeacherCourse) => string;
  rightSlot?: React.ReactNode;
}

/**
 * Shared stage/semester-filtered module selector for Faculty Studio views.
 */
export const TeacherCourseSelector: React.FC<TeacherCourseSelectorProps> = ({
  label,
  courses,
  activeCourseId,
  onSelectCourse,
  getBadge,
  rightSlot,
}) => {
  const [stageFilter, setStageFilter] = useState<'ALL' | 'L1' | 'L2' | 'L3' | 'M1' | 'M2'>('ALL');
  const [semFilter, setSemFilter] = useState<'ALL' | 'S1' | 'S2'>('ALL');
  const [search, setSearch] = useState('');

  const availableYears = (['L1', 'L2', 'L3', 'M1', 'M2'] as const).filter((yr) =>
    courses.some((c) => c.year === yr)
  );

  const q = search.trim().toLowerCase();
  const filteredCourses = courses.filter((c) => {
    const matchStage = stageFilter === 'ALL' || c.year === stageFilter;
    const matchSem = semFilter === 'ALL' || c.semester === semFilter;
    const matchSearch = !q || c.code.toLowerCase().includes(q) || c.title.toLowerCase().includes(q);
    return matchStage && matchSem && matchSearch;
  });

  return (
    <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3 shadow-xs">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 uppercase tracking-wider mr-1">
            {label} ({courses.length}):
          </span>
          <div className="flex items-center gap-1 flex-wrap">
            {(['ALL', ...availableYears] as const).map((yr) => (
              <button
                key={yr}
                type="button"
                onClick={() => setStageFilter(yr)}
                className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all ${
                  stageFilter === yr
                    ? 'bg-amber-600 text-white shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {yr === 'ALL' ? 'All Years' : yr}
              </button>
            ))}
          </div>

          <span className="text-slate-300 dark:text-slate-700">|</span>

          <div className="flex items-center gap-1">
            {(['ALL', 'S1', 'S2'] as const).map((sem) => (
              <button
                key={sem}
                type="button"
                onClick={() => setSemFilter(sem)}
                className={`text-xs px-2.5 py-1 rounded-md font-semibold transition-all ${
                  semFilter === sem
                    ? 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {sem === 'ALL' ? 'All Semesters' : sem}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter module code or title..."
            className="text-xs h-8 w-full sm:w-52 bg-slate-50 dark:bg-slate-950"
          />
          {rightSlot}
        </div>
      </div>

      {courses.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-1">No modules assigned yet.</p>
      ) : filteredCourses.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-1">
          No modules match the selected year/semester filter.
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 pt-1">
          {filteredCourses.map((course) => {
            const isSelected = course.id === activeCourseId;
            const extraBadge = getBadge ? getBadge(course) : null;
            return (
              <button
                key={course.id}
                type="button"
                onClick={() => onSelectCourse(course.id)}
                className={`flex items-center justify-between gap-2 px-3 py-2 rounded-lg text-xs font-medium text-left transition-all border ${
                  isSelected
                    ? 'bg-amber-600 border-amber-600 text-white font-bold shadow-sm'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-200 hover:border-amber-300 hover:bg-amber-50/40 dark:hover:bg-slate-800'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className="font-mono font-bold shrink-0">{course.code}</span>
                  <span className="truncate">{course.title}</span>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {extraBadge && (
                    <span
                      className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                        isSelected
                          ? 'bg-white/20 text-white'
                          : 'bg-slate-200/80 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      {extraBadge}
                    </span>
                  )}
                  <span
                    className={`text-[10px] font-mono px-1.5 py-0.5 rounded ${
                      isSelected
                        ? 'bg-amber-700 text-white'
                        : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {course.year}&bull;{course.semester}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
