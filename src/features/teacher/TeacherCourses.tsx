import React, { useState } from 'react';
import {
  PlusCircle,
  FileText,
  Video,
  Edit3,
  Trash2,
  CheckCircle2,
  Lock,
  Eye,
  EyeOff,
  Layers,
  Sparkles,
  HelpCircle,
  CheckSquare,
  FileSpreadsheet,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useTeacher } from '@/features/teacher/TeacherContext';

interface Activity {
  id: string;
  title: string;
  type: 'pdf' | 'video' | 'quiz' | 'assignment' | 'exam';
  status: 'Published' | 'Draft' | 'Hidden';
  viewsCount?: number;
}

interface Section {
  id: string;
  title: string;
  description: string;
  activities: Activity[];
}

const COURSE_CURRICULA: Record<string, Section[]> = {
  cs302: [
    {
      id: 'sec-cs302-1',
      title: 'Topic 1: Relational Data Model & SQL Queries',
      description: 'Formal relational algebra, tuple relational calculus, and advanced query formulations.',
      activities: [
        { id: 'a1', title: 'Lecture 1: Relational Algebra & Constraints (PDF)', type: 'pdf', status: 'Published', viewsCount: 82 },
        { id: 'a2', title: 'Video: Advanced SQL Joins, Aggregations & Subqueries', type: 'video', status: 'Published', viewsCount: 79 },
        { id: 'a3', title: 'Quiz 1: Relational Operations & Query Trees (Timed)', type: 'quiz', status: 'Published', viewsCount: 84 },
      ],
    },
    {
      id: 'sec-cs302-2',
      title: 'Topic 2: Schema Normalization (3NF & BCNF)',
      description: 'Functional dependencies, Armstrong axioms, lossless joins, and dependency preservation.',
      activities: [
        { id: 'a4', title: 'Lecture 2: Normalization Algorithms & Proofs (PDF)', type: 'pdf', status: 'Published', viewsCount: 76 },
        { id: 'a5', title: 'Assignment 2: Schema Normalization & BCNF Decomposition', type: 'assignment', status: 'Published', viewsCount: 80 },
      ],
    },
    {
      id: 'sec-cs302-3',
      title: 'Topic 3: Storage, B+ Trees & Disk Indexing',
      description: 'File organization, dense and sparse indexing, B+ tree split and merge operations.',
      activities: [
        { id: 'a6', title: 'Lecture 3: Physical Database Organization & B+ Trees', type: 'pdf', status: 'Published', viewsCount: 65 },
        { id: 'a7', title: 'Video: B+ Tree Insertion & Deletion Walkthrough', type: 'video', status: 'Published', viewsCount: 61 },
      ],
    },
    {
      id: 'sec-cs302-4',
      title: 'Topic 4: Concurrency Control & ACID Transactions',
      description: 'Serializability, two-phase locking (2PL), multi-version concurrency control (MVCC).',
      activities: [
        { id: 'a8', title: 'Lecture 4: Transaction Isolation Levels & Deadlocks (PDF)', type: 'pdf', status: 'Draft', viewsCount: 0 },
        { id: 'a9', title: 'Midterm Examination: Comprehensive Database Systems', type: 'exam', status: 'Draft', viewsCount: 0 },
      ],
    },
  ],

  cs101: [
    {
      id: 'sec-cs101-1',
      title: 'Topic 1: Asymptotic Complexity & Linear Data Structures',
      description: 'Big-O notation, amortized analysis, dynamic arrays, singly and doubly linked lists.',
      activities: [
        { id: 'b1', title: 'Lecture 1: Time and Space Complexity Formalisms (PDF)', type: 'pdf', status: 'Published', viewsCount: 138 },
        { id: 'b2', title: 'Video: Dynamic Array Resizing & Pointer Manipulation', type: 'video', status: 'Published', viewsCount: 132 },
        { id: 'b3', title: 'Assignment 1: Custom Singly Linked List Implementation in C++', type: 'assignment', status: 'Published', viewsCount: 136 },
      ],
    },
    {
      id: 'sec-cs101-2',
      title: 'Topic 2: Stacks, Queues & Priority Queues (Heaps)',
      description: 'LIFO/FIFO abstractions, circular buffers, binary heaps, and heap sort.',
      activities: [
        { id: 'b4', title: 'Lecture 2: Binary Heap Properties & Heapify Operations', type: 'pdf', status: 'Published', viewsCount: 125 },
        { id: 'b5', title: 'Quiz 2: Min-Heap and Max-Heap Operations', type: 'quiz', status: 'Published', viewsCount: 120 },
      ],
    },
    {
      id: 'sec-cs101-3',
      title: 'Topic 3: Balanced Search Trees & AVL Rotations',
      description: 'Binary search tree invariants, AVL tree balancing, Red-Black tree properties.',
      activities: [
        { id: 'b6', title: 'Lecture 3: Tree Balancing & Single/Double Rotations', type: 'pdf', status: 'Published', viewsCount: 110 },
        { id: 'b7', title: 'Lab 4: Red-Black Tree Balancing & Deletion', type: 'assignment', status: 'Published', viewsCount: 115 },
      ],
    },
    {
      id: 'sec-cs101-4',
      title: 'Topic 4: Graph Traversals & Shortest Paths',
      description: 'Adjacency lists/matrices, BFS, DFS, Dijkstra algorithm, Bellman-Ford.',
      activities: [
        { id: 'b8', title: 'Lecture 4: Graph Representation & Dijkstra Algorithm', type: 'pdf', status: 'Draft', viewsCount: 0 },
        { id: 'b9', title: 'Problem Set 3: Dynamic Programming & Shortest Paths', type: 'assignment', status: 'Draft', viewsCount: 0 },
      ],
    },
  ],

  cs405: [
    {
      id: 'sec-cs405-1',
      title: 'Topic 1: Distributed Systems Foundations & CAP Theorem',
      description: 'Consistency, Availability, Partition tolerance, network latency, fallacies of distributed computing.',
      activities: [
        { id: 'c1', title: 'Lecture 1: The CAP Theorem & PACELC Model (PDF)', type: 'pdf', status: 'Published', viewsCount: 44 },
        { id: 'c2', title: 'Video: Eventual Consistency vs Strong Consistency Patterns', type: 'video', status: 'Published', viewsCount: 42 },
        { id: 'c3', title: 'Assignment 1: Distributed Key-Value Store Architecture', type: 'assignment', status: 'Published', viewsCount: 45 },
      ],
    },
    {
      id: 'sec-cs405-2',
      title: 'Topic 2: Consensus Protocols (Raft & Paxos)',
      description: 'Leader election, log replication, safety guarantees, split-brain mitigation.',
      activities: [
        { id: 'c4', title: 'Lecture 2: The Raft Consensus Algorithm in Detail', type: 'pdf', status: 'Published', viewsCount: 41 },
        { id: 'c5', title: 'Milestone 2: Raft Consensus Election Protocol', type: 'assignment', status: 'Published', viewsCount: 43 },
      ],
    },
    {
      id: 'sec-cs405-3',
      title: 'Topic 3: Cloud Microservices & Scalability Patterns',
      description: 'Service mesh, circuit breakers, event-driven streaming with Kafka, and horizontal scaling.',
      activities: [
        { id: 'c6', title: 'Lecture 3: Event Sourcing & CQRS Pattern (PDF)', type: 'pdf', status: 'Draft', viewsCount: 0 },
        { id: 'c7', title: 'Final Term Project: Resilient Distributed Microservices', type: 'exam', status: 'Draft', viewsCount: 0 },
      ],
    },
  ],
};

export const TeacherCourses: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId } = useTeacher();
  const [editingMode, setEditingMode] = useState(false);
  const [isAddActivityOpen, setIsAddActivityOpen] = useState(false);
  const [newActivityTitle, setNewActivityTitle] = useState('');
  const [newActivityType, setNewActivityType] = useState<'pdf' | 'video' | 'assignment' | 'quiz'>('pdf');
  const [activeSectionId, setActiveSectionId] = useState<string | null>(null);

  // Fallback to active course curriculum
  const sections = COURSE_CURRICULA[activeCourseId] || COURSE_CURRICULA['cs302'];

  const handleOpenAdd = (sectionId: string) => {
    setActiveSectionId(sectionId);
    setNewActivityTitle('');
    setIsAddActivityOpen(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Multi-Course Switcher Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg p-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Assigned Courses:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {courses.map((course) => {
              const isSelected = course.id === activeCourseId;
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
                  <span className={`text-[10px] font-mono px-1 rounded ${isSelected ? 'bg-amber-700 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-300'}`}>
                    {course.year}-{course.semester}
                  </span>
                  <span className="opacity-80 font-normal truncate max-w-[140px] hidden sm:inline">
                    &bull; {course.title}
                  </span>
                  <span
                    className={`ml-1 text-[10px] px-1.5 py-0.5 rounded-full ${
                      isSelected ? 'bg-amber-800 text-white' : 'bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300'
                    }`}
                  >
                    {course.enrolledStudents} students
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Course Curriculum Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded">
              {activeCourse.code}
            </span>
            <span className="font-mono font-semibold text-xs bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-2 py-0.5 rounded">
              Level: {activeCourse.year} &bull; {activeCourse.semester}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              {activeCourse.title}
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            {activeCourse.department} &bull; Term: {activeCourse.term} &bull; Enrolled Students: {activeCourse.enrolledStudents} &bull; Class Average: {activeCourse.classAverage}/20
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant={editingMode ? 'destructive' : 'default'}
            onClick={() => setEditingMode(!editingMode)}
            className={`text-xs ${!editingMode ? 'bg-amber-600 hover:bg-amber-700 text-white' : ''}`}
          >
            {editingMode ? 'Turn Editing Off' : 'Turn Editing On'}
          </Button>
          <Button size="sm" variant="outline" className="text-xs gap-1.5">
            <PlusCircle className="h-4 w-4" />
            <span>Add Topic</span>
          </Button>
        </div>
      </div>

      {/* Editing Mode Notice */}
      {editingMode && (
        <div className="p-3 rounded-md bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Edit3 className="h-4 w-4 text-amber-600" />
            <strong>Editing Mode Active:</strong> You can reorder topics, publish or hide activities, and attach course materials.
          </span>
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setEditingMode(false)}
            className="text-xs h-7 text-amber-800 dark:text-amber-300 hover:bg-amber-100 dark:hover:bg-amber-900"
          >
            Done
          </Button>
        </div>
      )}

      {/* Sections List (Moodle 4.x / Canvas Course Syllabus) */}
      <div className="space-y-4">
        {sections.map((sec, idx) => (
          <Card key={sec.id} className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 pb-2 border-b bg-slate-50/60 dark:bg-slate-900/60 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base text-slate-900 dark:text-white font-bold">
                  {sec.title}
                </CardTitle>
                <CardDescription className="text-xs text-slate-500 mt-0.5">
                  {sec.description}
                </CardDescription>
              </div>

              {editingMode && (
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-xs text-amber-700 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/60 gap-1 h-7"
                  onClick={() => handleOpenAdd(sec.id)}
                >
                  <PlusCircle className="h-3.5 w-3.5" />
                  <span>Add Activity or Resource</span>
                </Button>
              )}
            </CardHeader>

            <CardContent className="p-0">
              <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
                {sec.activities.map((act) => (
                  <div
                    key={act.id}
                    className="p-3.5 flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800/30 transition-colors"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="h-7 w-7 rounded bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-600 dark:text-slate-300">
                        {act.type === 'video' && <Video className="h-3.5 w-3.5 text-blue-600" />}
                        {act.type === 'pdf' && <FileText className="h-3.5 w-3.5 text-red-600" />}
                        {act.type === 'quiz' && <HelpCircle className="h-3.5 w-3.5 text-purple-600" />}
                        {act.type === 'assignment' && <CheckSquare className="h-3.5 w-3.5 text-emerald-600" />}
                        {act.type === 'exam' && <CheckCircle2 className="h-3.5 w-3.5 text-amber-600" />}
                      </div>
                      <div>
                        <span className="font-medium text-slate-900 dark:text-slate-100">
                          {act.title}
                        </span>
                        {act.viewsCount !== undefined && act.viewsCount > 0 && (
                          <span className="text-[11px] text-slate-400 ml-2">
                            &bull; {act.viewsCount} student accesses
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="flex items-center space-x-2">
                      <Badge
                        variant={act.status === 'Published' ? 'success' : 'outline'}
                        className="text-[10px]"
                      >
                        {act.status}
                      </Badge>
                      {editingMode && (
                        <div className="flex items-center space-x-1">
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500" title="Edit Item">
                            <Edit3 className="h-3.5 w-3.5" />
                          </Button>
                          <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500" title="Delete Item">
                            <Trash2 className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Add Activity Modal Dialog */}
      <Dialog open={isAddActivityOpen} onOpenChange={setIsAddActivityOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold">Add an Activity or Resource</DialogTitle>
            <DialogDescription className="text-xs">
              Attach educational media or interactive assignments to this course section.
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-2 text-xs">
            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Activity Title
              </label>
              <Input
                placeholder="e.g., Lecture 5: Query Optimization Rules"
                value={newActivityTitle}
                onChange={(e) => setNewActivityTitle(e.target.value)}
                className="text-xs"
              />
            </div>

            <div>
              <label className="font-semibold text-slate-700 dark:text-slate-300 block mb-1">
                Resource Type
              </label>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'pdf', label: 'PDF Lecture / Notes', icon: FileText },
                  { type: 'video', label: 'Video Lecture', icon: Video },
                  { type: 'assignment', label: 'Student Assignment', icon: CheckSquare },
                  { type: 'quiz', label: 'Timed Quiz', icon: HelpCircle },
                ].map((item) => (
                  <button
                    key={item.type}
                    type="button"
                    onClick={() => setNewActivityType(item.type as any)}
                    className={`flex items-center space-x-2 p-2.5 rounded border text-left transition-colors ${
                      newActivityType === item.type
                        ? 'border-amber-600 bg-amber-50/50 dark:bg-amber-950/30 text-amber-900 dark:text-amber-200 font-semibold'
                        : 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <item.icon className="h-4 w-4 text-amber-600 shrink-0" />
                    <span>{item.label}</span>
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setIsAddActivityOpen(false)}>
              Cancel
            </Button>
            <Button
              size="sm"
              className="bg-amber-600 hover:bg-amber-700 text-white"
              onClick={() => setIsAddActivityOpen(false)}
            >
              Add to Course
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
