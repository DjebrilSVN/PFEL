import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  FileText,
  Video,
  CheckCircle2,
  HelpCircle,
  FolderDown,
  ArrowLeft,
  Play,
  Pause,
  Download,
  ExternalLink,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface Activity {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'quiz' | 'assignment';
  meta: string;
  completed: boolean;
}

interface Section {
  id: string;
  title: string;
  description: string;
  activities: Activity[];
}

export const StudentLearningView: React.FC = () => {
  const [activeMedia, setActiveMedia] = useState<Activity | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [completedItems, setCompletedItems] = useState<Record<string, boolean>>({
    'a1': true,
    'a2': true,
    'a3': true,
  });

  const toggleComplete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setCompletedItems((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const sections: Section[] = [
    {
      id: 'sec-0',
      title: 'General & Course Information',
      description: 'Course guidelines, syllabus, and announcements from the teaching team.',
      activities: [
        { id: 'a1', title: 'Course Syllabus & Grading Policy (Spring 2026)', type: 'pdf', meta: 'PDF Document &bull; 8 pages', completed: true },
        { id: 'a2', title: 'Course Welcome & Term Expectations', type: 'video', meta: 'Video &bull; 12 mins', completed: true },
      ],
    },
    {
      id: 'sec-1',
      title: 'Topic 1: Relational Data Model & SQL Formalisms',
      description: 'Relational algebra, calculus, and fundamental schema integrity constraints.',
      activities: [
        { id: 'a3', title: 'Lecture 1: Relational Algebra & Constraints', type: 'pdf', meta: 'Slides &bull; 34 pages', completed: true },
        { id: 'a4', title: 'Video Lecture: Complex SQL Joins & Subqueries', type: 'video', meta: 'Video &bull; 28 mins', completed: false },
        { id: 'a5', title: 'Practice Quiz: SQL Queries & Relational Algebra', type: 'quiz', meta: 'Quiz &bull; 15 questions &bull; 20 mins', completed: false },
      ],
    },
    {
      id: 'sec-2',
      title: 'Topic 2: Schema Normalization & BCNF Decomposition',
      description: 'Functional dependencies, 1NF to BCNF algorithms, and lossless join verification.',
      activities: [
        { id: 'a6', title: 'Lecture 2: Normalization Fundamentals (1NF, 2NF, 3NF)', type: 'pdf', meta: 'Slides &bull; 26 pages', completed: false },
        { id: 'a7', title: 'Assignment 1: Real-World Database Decomposition', type: 'assignment', meta: 'Assignment &bull; Due Nov 24, 11:59 PM', completed: false },
      ],
    },
    {
      id: 'sec-3',
      title: 'Topic 3: Storage Engines & Indexing Architectures',
      description: 'B+ Tree indexing, hash indexing, and disk buffer management.',
      activities: [
        { id: 'a8', title: 'Lecture 3: B+ Trees & Disk Index Structures', type: 'pdf', meta: 'Slides &bull; 40 pages', completed: false },
        { id: 'a9', title: 'Quiz 2: B+ Tree Insertion & Splitting Algorithms', type: 'quiz', meta: 'Quiz &bull; 10 questions', completed: false },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      {/* Course Header Banner */}
      <div className="border-b pb-4">
        <div className="flex items-center space-x-2 text-xs text-slate-500 mb-2">
          <Link to="/student/courses" className="hover:underline flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Courses</span>
          </Link>
          <span>/</span>
          <span>CS 302</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
                CS 302: Database Management Systems
              </h1>
              <span className="font-mono text-xs font-semibold bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 px-2 py-0.5 rounded">
                L3 &bull; S2
              </span>
            </div>
            <p className="text-sm text-slate-500 mt-1">
              Department of Computer Science &bull; Spring Term 2026 &bull; Instructor: Dr. Robert Vance
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Badge variant="outline" className="text-xs">
              4.0 Credits
            </Badge>
          </div>
        </div>
      </div>

      {/* Embedded Activity Viewer (if opened) */}
      {activeMedia && (
        <Card className="border-blue-200 dark:border-blue-900 shadow-md overflow-hidden bg-slate-900 text-white">
          <div className="p-3 bg-slate-800 flex items-center justify-between border-b border-slate-700">
            <div className="flex items-center space-x-2 text-xs">
              {activeMedia.type === 'video' ? <Video className="h-4 w-4 text-blue-400" /> : <FileText className="h-4 w-4 text-amber-400" />}
              <span className="font-semibold text-white">{activeMedia.title}</span>
            </div>
            <button
              onClick={() => setActiveMedia(null)}
              className="text-xs text-slate-400 hover:text-white px-2 py-0.5 rounded bg-slate-700"
            >
              Close Viewer
            </button>
          </div>

          <div className="p-6 flex flex-col items-center justify-center min-h-[300px] text-center bg-slate-950">
            {activeMedia.type === 'video' ? (
              <div className="space-y-4 max-w-md">
                <div
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="h-16 w-16 mx-auto rounded-full bg-blue-600 text-white flex items-center justify-center cursor-pointer hover:scale-105 transition-transform"
                >
                  {isPlaying ? <Pause className="h-7 w-7" /> : <Play className="h-7 w-7 ml-1" />}
                </div>
                <h3 className="text-sm font-semibold text-white">{activeMedia.title}</h3>
                <p className="text-xs text-slate-400">Streamed from Secure Media Server (1080p HD)</p>
                <div className="h-1.5 w-64 mx-auto bg-slate-700 rounded-full overflow-hidden">
                  <div className="h-full bg-blue-500 rounded-full" style={{ width: '45%' }} />
                </div>
              </div>
            ) : (
              <div className="space-y-4 max-w-md">
                <FileText className="h-12 w-12 mx-auto text-amber-400" />
                <h3 className="text-sm font-semibold text-white">{activeMedia.title}</h3>
                <p className="text-xs text-slate-400">PDF Reader Ready &bull; Authorized University Copy</p>
                <Button size="sm" variant="default" className="text-xs gap-1.5">
                  <Download className="h-4 w-4" />
                  <span>Download Document</span>
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      {/* Moodle Classic Course Sections */}
      <div className="space-y-6">
        {sections.map((sec) => (
          <div key={sec.id} className="rounded-lg border bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
            <div className="p-4 bg-slate-50 dark:bg-slate-800/50 border-b border-slate-200 dark:border-slate-800">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                {sec.title}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{sec.description}</p>
            </div>

            <div className="divide-y divide-slate-100 dark:divide-slate-800">
              {sec.activities.map((act) => {
                const isItemCompleted = completedItems[act.id] ?? act.completed;
                return (
                  <div
                    key={act.id}
                    onClick={() => setActiveMedia(act)}
                    className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors cursor-pointer group"
                  >
                    <div className="flex items-center space-x-3">
                      {/* Moodle Activity Icon */}
                      <div className="h-8 w-8 rounded flex items-center justify-center shrink-0">
                        {act.type === 'pdf' && (
                          <div className="h-8 w-8 rounded bg-red-100 text-red-700 dark:bg-red-950 dark:text-red-400 flex items-center justify-center">
                            <FileText className="h-4 w-4" />
                          </div>
                        )}
                        {act.type === 'video' && (
                          <div className="h-8 w-8 rounded bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center">
                            <Video className="h-4 w-4" />
                          </div>
                        )}
                        {act.type === 'quiz' && (
                          <div className="h-8 w-8 rounded bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center">
                            <HelpCircle className="h-4 w-4" />
                          </div>
                        )}
                        {act.type === 'assignment' && (
                          <div className="h-8 w-8 rounded bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center">
                            <FolderDown className="h-4 w-4" />
                          </div>
                        )}
                      </div>

                      <div>
                        <h4 className="text-sm font-medium text-slate-900 dark:text-slate-100 group-hover:text-blue-600 dark:group-hover:text-blue-400">
                          {act.title}
                        </h4>
                        <p className="text-[11px] text-slate-500" dangerouslySetInnerHTML={{ __html: act.meta }} />
                      </div>
                    </div>

                    {/* Moodle Completion Checkbox */}
                    <button
                      onClick={(e) => toggleComplete(act.id, e)}
                      title={isItemCompleted ? 'Mark as not done' : 'Mark as done'}
                      className={`h-6 w-6 rounded border flex items-center justify-center transition-colors ${
                        isItemCompleted
                          ? 'border-emerald-500 bg-emerald-50 text-emerald-600 dark:bg-emerald-950'
                          : 'border-slate-300 text-transparent hover:border-slate-400'
                      }`}
                    >
                      <CheckCircle2 className="h-4 w-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
