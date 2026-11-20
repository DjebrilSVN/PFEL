import React, { useState } from 'react';
import { PlusCircle, Search, HelpCircle, Edit3, Trash2, CheckCircle2, Layers } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { useTeacher } from '@/features/teacher/TeacherContext';

interface QuestionItem {
  id: string;
  courseId: string;
  prompt: string;
  type: 'Multiple Choice' | 'Short Answer' | 'True / False' | 'Code / Query';
  points: number;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
}

const ALL_QUESTIONS: QuestionItem[] = [
  // CS 302 Questions
  {
    id: 'q-cs302-1',
    courseId: 'cs302',
    prompt: 'Which of the following normal forms guarantees the elimination of all transitive functional dependencies?',
    type: 'Multiple Choice',
    points: 2.0,
    category: 'Database Normalization',
    difficulty: 'Medium',
  },
  {
    id: 'q-cs302-2',
    courseId: 'cs302',
    prompt: 'Explain the difference between a dense index and a sparse index in B+ tree disk file organization.',
    type: 'Short Answer',
    points: 5.0,
    category: 'Storage & Indexing',
    difficulty: 'Hard',
  },
  {
    id: 'q-cs302-3',
    courseId: 'cs302',
    prompt: 'True or False: In a relational database, every relation that satisfies BCNF is also in 3NF.',
    type: 'True / False',
    points: 1.0,
    category: 'Relational Formalisms',
    difficulty: 'Easy',
  },
  {
    id: 'q-cs302-4',
    courseId: 'cs302',
    prompt: 'Write an SQL query using window functions (e.g., OVER (PARTITION BY ...)) to compute the 7-day moving average of student submissions.',
    type: 'Code / Query',
    points: 6.0,
    category: 'SQL Optimization',
    difficulty: 'Hard',
  },

  // CS 101 Questions
  {
    id: 'q-cs101-1',
    courseId: 'cs101',
    prompt: 'What is the amortized time complexity of inserting n elements into an initially empty dynamic array with doubling resize factor?',
    type: 'Multiple Choice',
    points: 2.0,
    category: 'Asymptotic Analysis',
    difficulty: 'Medium',
  },
  {
    id: 'q-cs101-2',
    courseId: 'cs101',
    prompt: 'Under what specific subtree balance factor condition is a Left-Right (LR) double rotation required in an AVL Tree?',
    type: 'Short Answer',
    points: 4.0,
    category: 'Balanced Trees',
    difficulty: 'Hard',
  },
  {
    id: 'q-cs101-3',
    courseId: 'cs101',
    prompt: 'True or False: Dijkstra shortest-path algorithm can accurately compute minimum weights on graphs containing negative edge weights if no negative cycle exists.',
    type: 'True / False',
    points: 1.0,
    category: 'Graph Algorithms',
    difficulty: 'Medium',
  },

  // CS 405 Questions
  {
    id: 'q-cs405-1',
    courseId: 'cs405',
    prompt: 'Under the CAP Theorem, why can a distributed system not simultaneously guarantee both linearizable Consistency (C) and high Availability (A) during a network partition (P)?',
    type: 'Short Answer',
    points: 5.0,
    category: 'Distributed Foundations',
    difficulty: 'Hard',
  },
  {
    id: 'q-cs405-2',
    courseId: 'cs405',
    prompt: 'In the Raft consensus algorithm, how does a candidate node determine that it has achieved a legitimate quorum during leader election?',
    type: 'Multiple Choice',
    points: 3.0,
    category: 'Consensus Protocols',
    difficulty: 'Medium',
  },
];

export const TeacherQuestions: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId } = useTeacher();
  const [searchTerm, setSearchTerm] = useState('');

  // Questions filtered by active course
  const courseQuestions = ALL_QUESTIONS.filter((q) => q.courseId === activeCourseId);
  const filteredQuestions = courseQuestions.filter((q) =>
    q.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Multi-Course Switcher Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Question Bank Course:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {courses.map((course) => {
              const isSelected = course.id === activeCourseId;
              const count = ALL_QUESTIONS.filter((q) => q.courseId === course.id).length;
              return (
                <button
                  key={course.id}
                  onClick={() => setActiveCourseId(course.id)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-amber-600 text-white font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{course.code}</span>
                  <span className="opacity-80 font-normal truncate max-w-[130px] hidden md:inline">
                    &bull; {course.title}
                  </span>
                  <Badge
                    variant={isSelected ? 'outline' : 'secondary'}
                    className={`text-[10px] ml-1 px-1.5 py-0 h-4 ${isSelected ? 'border-white text-white' : ''}`}
                  >
                    {count} items
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {activeCourse.code}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Question Bank &bull; {activeCourse.title}
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Reusable questions, exercises, and timed examination problems.
          </p>
        </div>

        <Button size="sm" variant="default" className="gap-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white">
          <PlusCircle className="h-4 w-4" />
          <span>Create New Question</span>
        </Button>
      </div>

      {/* Filter and Search */}
      <div className="flex gap-3">
        <Input
          placeholder={`Search ${activeCourse.code} question prompts or categories...`}
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="max-w-md text-xs"
        />
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {filteredQuestions.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs border rounded-lg border-dashed">
            No questions found matching your search.
          </div>
        ) : (
          filteredQuestions.map((q) => (
            <Card key={q.id} className="p-4 border-slate-200 dark:border-slate-800 hover:border-slate-300 transition-colors">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="text-[10px]">
                      {q.type}
                    </Badge>
                    <span className="text-xs text-slate-500 font-medium">
                      {q.category} &bull; {q.points.toFixed(1)} points
                    </span>
                    <Badge
                      variant={
                        q.difficulty === 'Easy'
                          ? 'success'
                          : q.difficulty === 'Medium'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className="text-[10px] py-0 px-1.5 h-4"
                    >
                      {q.difficulty}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                    {q.prompt}
                  </h3>
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-slate-500" title="Edit Question">
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button variant="ghost" size="icon" className="h-8 w-8 text-red-500" title="Delete Question">
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>
    </div>
  );
};
