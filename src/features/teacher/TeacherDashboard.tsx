import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Users,
  CheckSquare,
  BookOpen,
  PlusCircle,
  ArrowRight,
  Sparkles,
  Layers,
  HelpCircle,
  GraduationCap,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useTeacher, TeacherCourse } from '@/features/teacher/TeacherContext';

export const TeacherDashboard: React.FC = () => {
  const { courses, activeCourseId, setActiveCourseId, totalStudents, totalPendingGrading } = useTeacher();
  const navigate = useNavigate();

  const handleSelectCourse = (courseId: string, destination: string) => {
    setActiveCourseId(courseId);
    navigate(destination);
  };

  const pendingGradingQueue = [
    {
      id: 'sub-1',
      student: 'Alex Morgan',
      assignment: 'Assignment 2: Schema Normalization & BCNF',
      courseId: 'cs302',
      courseCode: 'CS 302',
      courseTitle: 'Database Management Systems',
      submitted: 'Today at 14:20',
      type: 'PDF & SQL Schema',
    },
    {
      id: 'sub-2',
      student: 'Elena Gomez',
      assignment: 'Lab 4: Red-Black Tree Balancing & Deletion',
      courseId: 'cs101',
      courseCode: 'CS 101',
      courseTitle: 'Data Structures & Algorithms',
      submitted: 'Today at 11:45',
      type: 'C++ Source Code',
    },
    {
      id: 'sub-3',
      student: 'Liam Davis',
      assignment: 'Assignment 2: Schema Normalization & BCNF',
      courseId: 'cs302',
      courseCode: 'CS 302',
      courseTitle: 'Database Management Systems',
      submitted: 'Yesterday at 18:05',
      type: 'Archive ZIP',
    },
    {
      id: 'sub-4',
      student: 'Marcus Vance Jr.',
      assignment: 'Milestone 2: Raft Consensus Election Protocol',
      courseId: 'cs405',
      courseCode: 'CS 405',
      courseTitle: 'Distributed Cloud Architectures',
      submitted: 'Yesterday at 16:10',
      type: 'GitHub Repository & Report',
    },
    {
      id: 'sub-5',
      student: 'Sofia Chen',
      assignment: 'Problem Set 3: Dynamic Programming Algorithms',
      courseId: 'cs101',
      courseCode: 'CS 101',
      courseTitle: 'Data Structures & Algorithms',
      submitted: 'Nov 18, 09:20',
      type: 'PDF Solution',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Instructor Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Instructor Overview
          </h1>
          <p className="text-sm text-slate-500">
            Welcome, Dr. Robert Vance &bull; Department of Computer Science &bull; Spring Term 2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            size="sm"
            variant="default"
            className="text-xs gap-1.5 bg-amber-600 hover:bg-amber-700 text-white"
            onClick={() => handleSelectCourse(activeCourseId, '/teacher/courses')}
          >
            <PlusCircle className="h-4 w-4" />
            <span>Manage Curriculum</span>
          </Button>
        </div>
      </div>

      {/* Aggregate KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Enrolled Students</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{totalStudents}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Across {courses.length} assigned courses</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center shrink-0">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Pending Submissions</p>
              <p className="text-2xl font-bold text-amber-600 mt-1">{totalPendingGrading}</p>
              <p className="text-[11px] text-amber-500 mt-0.5 font-medium">Requires instructor review</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-950 dark:text-amber-400 flex items-center justify-center shrink-0">
              <CheckSquare className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Assigned Courses</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">{courses.length}</p>
              <p className="text-[11px] text-slate-400 mt-0.5">Undergraduate & Graduate</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 flex items-center justify-center shrink-0">
              <BookOpen className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Overall Class Avg</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">15.4 <span className="text-xs text-slate-400">/ 20</span></p>
              <p className="text-[11px] text-emerald-600 mt-0.5 font-medium">Good academic standing</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center shrink-0">
              <GraduationCap className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Multi-Course Management Grid */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <Layers className="h-4 w-4 text-amber-600" />
              My Teaching Assignments ({courses.length} Courses)
            </h2>
            <p className="text-xs text-slate-500">
              Select any course to manage its curriculum, question bank, or grade student submissions.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {courses.map((course) => {
            const isCurrentlyActive = course.id === activeCourseId;
            return (
              <Card
                key={course.id}
                className={`transition-all border ${
                  isCurrentlyActive
                    ? 'border-amber-500 ring-2 ring-amber-500/20 shadow-sm'
                    : 'border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                }`}
              >
                <div className={`h-3 bg-gradient-to-r ${course.color} rounded-t-lg`} />
                <CardHeader className="p-4 pb-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-900 dark:text-white">
                        {course.code}
                      </span>
                      <span className="font-mono text-[10px] font-semibold bg-amber-50 text-amber-800 dark:bg-amber-950 dark:text-amber-300 px-1.5 py-0.5 rounded">
                        {course.year} &bull; {course.semester}
                      </span>
                    </div>
                    {isCurrentlyActive ? (
                      <Badge variant="default" className="bg-amber-600 hover:bg-amber-700 text-[10px]">
                        Currently Managing
                      </Badge>
                    ) : (
                      <span className="text-[11px] text-slate-400">{course.term}</span>
                    )}
                  </div>
                  <CardTitle className="text-base font-bold text-slate-900 dark:text-white pt-1 line-clamp-1">
                    {course.title}
                  </CardTitle>
                  <CardDescription className="text-xs text-slate-500">
                    {course.department}
                  </CardDescription>
                </CardHeader>

                <CardContent className="p-4 pt-1 space-y-2 text-xs">
                  <div className="grid grid-cols-3 gap-2 py-2 border-y border-slate-100 dark:border-slate-800 text-center">
                    <div>
                      <p className="text-slate-400 text-[10px]">Enrolled</p>
                      <p className="font-bold text-slate-900 dark:text-white text-sm">{course.enrolledStudents}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px]">To Grade</p>
                      <p className={`font-bold text-sm ${course.pendingGradingCount > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                        {course.pendingGradingCount}
                      </p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[10px]">Class Avg</p>
                      <p className="font-bold text-emerald-600 text-sm">{course.classAverage}/20</p>
                    </div>
                  </div>
                </CardContent>

                <CardFooter className="p-4 pt-0 flex gap-2">
                  <Button
                    size="sm"
                    variant={isCurrentlyActive ? 'default' : 'outline'}
                    className={`text-xs flex-1 ${isCurrentlyActive ? 'bg-amber-600 hover:bg-amber-700 text-white' : ''}`}
                    onClick={() => handleSelectCourse(course.id, '/teacher/courses')}
                  >
                    <BookOpen className="h-3.5 w-3.5 mr-1.5" />
                    Curriculum
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    className="text-xs"
                    onClick={() => handleSelectCourse(course.id, '/teacher/grading')}
                  >
                    <CheckSquare className="h-3.5 w-3.5 mr-1 text-amber-600" />
                    Grade ({course.pendingGradingCount})
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-xs px-2"
                    title="Question Bank"
                    onClick={() => handleSelectCourse(course.id, '/teacher/questions')}
                  >
                    <HelpCircle className="h-3.5 w-3.5" />
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Cross-Course Pending Submissions Queue */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader className="p-4 pb-3 border-b flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base text-slate-900 dark:text-white flex items-center gap-2">
              <CheckSquare className="h-4 w-4 text-amber-600" />
              Submissions Requiring Grading Across All Courses
            </CardTitle>
            <CardDescription className="text-xs text-slate-500">
              Student assignments awaiting evaluation, feedback, and grade recording.
            </CardDescription>
          </div>
          <Badge variant="outline" className="text-xs">
            {pendingGradingQueue.length} shown of {totalPendingGrading} total
          </Badge>
        </CardHeader>

        <CardContent className="p-0">
          <div className="divide-y divide-slate-100 dark:divide-slate-800 text-xs">
            {pendingGradingQueue.map((item) => (
              <div
                key={item.id}
                className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-slate-900 dark:text-white text-sm">
                      {item.student}
                    </span>
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {item.courseCode}
                    </Badge>
                    <Badge variant="secondary" className="text-[10px]">
                      {item.type}
                    </Badge>
                  </div>
                  <p className="text-slate-600 dark:text-slate-400 font-medium">
                    {item.assignment} &bull; <span className="text-slate-500">{item.courseTitle}</span>
                  </p>
                  <p className="text-[11px] text-slate-400">Submitted {item.submitted}</p>
                </div>

                <Button
                  size="sm"
                  variant="default"
                  className="text-xs bg-amber-600 hover:bg-amber-700 text-white shrink-0"
                  onClick={() => handleSelectCourse(item.courseId, '/teacher/grading')}
                >
                  Grade Submission
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
