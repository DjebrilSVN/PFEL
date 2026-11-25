import React, { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import {
  ChevronLeft,
  ChevronRight,
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  HelpCircle,
  Layers,
  ArrowRight,
  ExternalLink,
  Award,
} from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface CalendarEvent {
  id: string;
  title: string;
  courseCode: string;
  courseTitle?: string;
  courseId: string;
  date: string; // YYYY-MM-DD
  time?: string; // e.g. '23:59'
  type: 'assignment' | 'quiz' | 'exam' | 'deliverable' | 'deadline';
  status?: 'pending' | 'submitted' | 'graded';
  grade?: string;
  urgent?: boolean;
  maxPoints?: number;
}

interface AcademicCalendarProps {
  events: CalendarEvent[];
  initialDate?: Date;
  onSelectDate?: (dateStr: string) => void;
  className?: string;
}

const MONTH_NAMES = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

const DAY_LABELS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];

export const AcademicCalendar: React.FC<AcademicCalendarProps> = ({
  events = [],
  initialDate,
  onSelectDate,
  className = '',
}) => {
  // Current view date (year & month)
  const [viewDate, setViewDate] = useState<Date>(() => {
    if (initialDate) return new Date(initialDate);
    if (events && events.length > 0 && events[0].date) {
      const parts = events[0].date.split('-');
      if (parts.length >= 2) {
        const y = parseInt(parts[0], 10);
        const m = parseInt(parts[1], 10) - 1;
        if (!isNaN(y) && !isNaN(m)) return new Date(y, m, 1);
      }
    }
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth(), 1);
  });

  const [selectedDayStr, setSelectedDayStr] = useState<string | null>(null);

  const viewYear = viewDate.getFullYear();
  const viewMonth = viewDate.getMonth();

  // Navigation handlers
  const handlePrevMonth = () => {
    setViewDate(new Date(viewYear, viewMonth - 1, 1));
    setSelectedDayStr(null);
  };

  const handleNextMonth = () => {
    setViewDate(new Date(viewYear, viewMonth + 1, 1));
    setSelectedDayStr(null);
  };

  const handleToday = () => {
    const today = new Date();
    setViewDate(new Date(today.getFullYear(), today.getMonth(), 1));
    const m = String(today.getMonth() + 1).padStart(2, '0');
    const d = String(today.getDate()).padStart(2, '0');
    setSelectedDayStr(`${today.getFullYear()}-${m}-${d}`);
  };

  // Compute calendar days
  const calendarGrid = useMemo(() => {
    const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
    // getDay returns 0 for Sunday. Adjust so Monday is 0
    let startDayOfWeek = firstDayOfMonth.getDay() - 1;
    if (startDayOfWeek === -1) startDayOfWeek = 6;

    const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
    const daysInPrevMonth = new Date(viewYear, viewMonth, 0).getDate();

    const cells: Array<{
      dayNumber: number;
      dateStr: string;
      isCurrentMonth: boolean;
      isToday: boolean;
    }> = [];

    // Leading days from previous month
    for (let i = startDayOfWeek - 1; i >= 0; i--) {
      const dayNum = daysInPrevMonth - i;
      const prevDate = new Date(viewYear, viewMonth - 1, dayNum);
      const m = String(prevDate.getMonth() + 1).padStart(2, '0');
      const d = String(dayNum).padStart(2, '0');
      cells.push({
        dayNumber: dayNum,
        dateStr: `${prevDate.getFullYear()}-${m}-${d}`,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    // Days in current month
    const today = new Date();
    const todayStr = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

    for (let day = 1; day <= daysInMonth; day++) {
      const m = String(viewMonth + 1).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      const dateStr = `${viewYear}-${m}-${d}`;
      const isToday = dateStr === todayStr;

      cells.push({
        dayNumber: day,
        dateStr,
        isCurrentMonth: true,
        isToday,
      });
    }

    // Trailing days to fill the 7-column grid
    const remainingCells = (7 - (cells.length % 7)) % 7;
    for (let day = 1; day <= remainingCells; day++) {
      const nextDate = new Date(viewYear, viewMonth + 1, day);
      const m = String(nextDate.getMonth() + 1).padStart(2, '0');
      const d = String(day).padStart(2, '0');
      cells.push({
        dayNumber: day,
        dateStr: `${nextDate.getFullYear()}-${m}-${d}`,
        isCurrentMonth: false,
        isToday: false,
      });
    }

    return cells;
  }, [viewYear, viewMonth]);

  // Index events by date string (YYYY-MM-DD)
  const eventsByDate = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    events.forEach((ev) => {
      // Normalize date if needed (e.g. 2026-11-24 or Nov 24)
      let cleanDate = ev.date;
      if (cleanDate && cleanDate.length === 10) {
        // Standard YYYY-MM-DD
      } else if (cleanDate && cleanDate.includes('/')) {
        // MM/DD/YYYY
        const parts = cleanDate.split('/');
        if (parts.length === 3) {
          cleanDate = `${parts[2]}-${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}`;
        }
      }
      if (!map.has(cleanDate)) {
        map.set(cleanDate, []);
      }
      map.get(cleanDate)!.push(ev);
    });
    return map;
  }, [events]);

  // Events occurring in current view month
  const currentMonthEvents = useMemo(() => {
    const monthPrefix = `${viewYear}-${String(viewMonth + 1).padStart(2, '0')}`;
    return events.filter((ev) => ev.date.startsWith(monthPrefix));
  }, [events, viewYear, viewMonth]);

  // Selected date events
  const selectedEvents = useMemo(() => {
    if (!selectedDayStr) return [];
    return eventsByDate.get(selectedDayStr) || [];
  }, [selectedDayStr, eventsByDate]);

  const handleCellClick = (dateStr: string) => {
    setSelectedDayStr(dateStr === selectedDayStr ? null : dateStr);
    if (onSelectDate) onSelectDate(dateStr);
  };

  return (
    <Card className={`border-slate-200 dark:border-slate-800 shadow-sm ${className}`}>
      {/* Calendar Header with Navigation */}
      <CardHeader className="p-3.5 pb-2.5 border-b flex flex-row items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <CalendarIcon className="h-4 w-4 text-blue-600" />
          <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
            Academic Calendar
          </CardTitle>
          {currentMonthEvents.length > 0 && (
            <Badge variant="secondary" className="text-[10px] px-1.5 py-0 h-4">
              {currentMonthEvents.length} event{currentMonthEvents.length !== 1 ? 's' : ''}
            </Badge>
          )}
        </div>

        {/* Month Selector & Switcher Arrows */}
        <div className="flex items-center gap-1">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={handlePrevMonth}
            title="Previous Month"
          >
            <ChevronLeft className="h-4 w-4" />
          </Button>

          <span className="text-xs font-semibold text-slate-800 dark:text-slate-200 min-w-[105px] text-center">
            {MONTH_NAMES[viewMonth]} {viewYear}
          </span>

          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
            onClick={handleNextMonth}
            title="Next Month"
          >
            <ChevronRight className="h-4 w-4" />
          </Button>

          <Button
            variant="outline"
            size="sm"
            className="h-6 text-[10px] px-1.5 ml-1 text-slate-600 dark:text-slate-400"
            onClick={handleToday}
            title="Jump to today"
          >
            Today
          </Button>
        </div>
      </CardHeader>

      <CardContent className="p-3.5 space-y-3">
        {/* Day of Week Headers */}
        <div className="grid grid-cols-7 gap-1 text-[11px] font-semibold text-slate-400 text-center">
          {DAY_LABELS.map((d) => (
            <span key={d}>{d}</span>
          ))}
        </div>

        {/* Calendar Grid Days */}
        <div className="grid grid-cols-7 gap-1 text-xs">
          {calendarGrid.map((cell) => {
            const dayEvents = eventsByDate.get(cell.dateStr) || [];
            const hasEvents = dayEvents.length > 0;
            const isSelected = selectedDayStr === cell.dateStr;

            // Determine highest priority event type for coloring
            const hasExam = dayEvents.some((e) => e.type === 'exam');
            const hasQuiz = dayEvents.some((e) => e.type === 'quiz');
            const hasGraded = dayEvents.some((e) => e.status === 'graded');

            let eventBadgeColor = 'bg-blue-500';
            if (hasExam) eventBadgeColor = 'bg-red-500';
            else if (hasGraded) eventBadgeColor = 'bg-emerald-500';
            else if (hasQuiz) eventBadgeColor = 'bg-purple-500';

            return (
              <button
                key={cell.dateStr}
                type="button"
                onClick={() => handleCellClick(cell.dateStr)}
                className={`h-8 rounded-lg flex flex-col items-center justify-center font-mono relative transition-all group ${
                  !cell.isCurrentMonth
                    ? 'text-slate-300 dark:text-slate-600 hover:bg-slate-50 dark:hover:bg-slate-900'
                    : isSelected
                    ? 'bg-blue-600 text-white font-bold ring-2 ring-blue-400 shadow-sm'
                    : hasEvents
                    ? 'bg-blue-50/80 text-blue-900 dark:bg-blue-950/40 dark:text-blue-200 font-semibold border border-blue-200 dark:border-blue-900 hover:bg-blue-100'
                    : cell.isToday
                    ? 'font-bold text-blue-600 dark:text-blue-400 ring-1 ring-blue-300 dark:ring-blue-700 bg-slate-50 dark:bg-slate-900'
                    : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <span>{cell.dayNumber}</span>

                {/* Event Dot Indicators */}
                {hasEvents && (
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      isSelected ? 'bg-white' : eventBadgeColor
                    } absolute bottom-1`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center justify-between text-[10px] text-slate-500 pt-1 border-t border-slate-100 dark:border-slate-800 gap-2">
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-blue-500" />
            <span>Assignment</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-purple-500" />
            <span>Quiz</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-red-500" />
            <span>Exam</span>
          </div>
          <div className="flex items-center gap-1">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span>Graded</span>
          </div>
        </div>

        {/* Interactive Selected Day Inspector */}
        {selectedDayStr ? (
          <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5 text-blue-600" />
                Deadlines for {selectedDayStr}:
              </span>
              <button
                onClick={() => setSelectedDayStr(null)}
                className="text-[10px] text-slate-400 hover:text-slate-600"
              >
                Close
              </button>
            </div>

            {selectedEvents.length === 0 ? (
              <p className="text-xs text-slate-400 italic py-2">
                No assessments or deliverable deadlines scheduled for this date.
              </p>
            ) : (
              <div className="space-y-2">
                {selectedEvents.map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2.5 rounded-lg border bg-slate-50/70 dark:bg-slate-900/50 space-y-1.5 text-xs"
                  >
                    <div className="flex items-center justify-between gap-1">
                      <span className="font-mono font-bold text-[10px] text-blue-700 dark:text-blue-300">
                        {ev.courseCode}
                      </span>
                      {ev.status === 'graded' ? (
                        <Badge className="bg-emerald-600 text-white text-[9px] py-0 px-1.5">
                          Graded: {ev.grade}/20
                        </Badge>
                      ) : ev.status === 'submitted' ? (
                        <Badge variant="outline" className="text-[9px] text-amber-700 border-amber-300">
                          Submitted (In Review)
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-[9px] text-blue-700 border-blue-300">
                          Due {ev.time || '23:59'}
                        </Badge>
                      )}
                    </div>

                    <h4 className="font-semibold text-slate-900 dark:text-slate-100 line-clamp-1">
                      {ev.title}
                    </h4>

                    <div className="flex items-center justify-between pt-1">
                      <span className="text-[11px] text-slate-500">
                        {ev.type.toUpperCase()} &bull; Max {ev.maxPoints || 20} pts
                      </span>
                      <Link
                        to={`/student/learn/${ev.courseId}`}
                        className="text-[11px] font-semibold text-blue-600 hover:underline flex items-center gap-0.5"
                      >
                        <span>Open</span>
                        <ArrowRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        ) : (
          /* When no day is clicked: show quick upcoming deadlines preview for this month */
          currentMonthEvents.length > 0 && (
            <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-2">
              <span className="text-xs font-bold text-slate-800 dark:text-slate-200 block">
                {MONTH_NAMES[viewMonth]} Deadlines & Milestones ({currentMonthEvents.length}):
              </span>
              <div className="space-y-1.5 max-h-36 overflow-y-auto">
                {currentMonthEvents.slice(0, 3).map((ev) => (
                  <div
                    key={ev.id}
                    className="p-2 rounded-md border text-[11px] bg-slate-50/50 dark:bg-slate-900/40 flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-800 dark:text-slate-200 truncate">
                        {ev.title}
                      </p>
                      <p className="text-[10px] text-slate-500 font-mono">
                        {ev.courseCode} &bull; Due {ev.date}
                      </p>
                    </div>

                    {ev.status === 'graded' ? (
                      <span className="text-[10px] font-bold font-mono text-emerald-600">
                        {ev.grade}/20
                      </span>
                    ) : (
                      <Link
                        to={`/student/learn/${ev.courseId}`}
                        className="text-[10px] font-semibold text-blue-600 shrink-0"
                      >
                        View &rarr;
                      </Link>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )
        )}
      </CardContent>
    </Card>
  );
};
