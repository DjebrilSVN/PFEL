import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  BookOpen,
  Clock,
  Calendar as CalendarIcon,
  CheckCircle2,
  FileText,
  AlertCircle,
  ArrowRight,
  TrendingUp,
  MoreVertical,
  Layers,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export const StudentDashboard: React.FC = () => {
  const [courseFilter, setCourseFilter] = useState<'all' | 'in_progress' | 'completed'>('in_progress');

  const courses = [
    {
      id: 'cs302',
      code: 'CS 302',
      title: 'Database Management Systems',
      term: 'Spring 2026',
      instructor: 'Dr. Robert Vance',
      progress: 68,
      color: 'from-blue-600 to-indigo-700',
      nextActivity: 'Module 3: Relational Normalization & B-Trees',
    },
    {
      id: 'cs101',
      code: 'CS 101',
      title: 'Data Structures & Algorithms',
      term: 'Spring 2026',
      instructor: 'Prof. Sarah Jenkins',
      progress: 84,
      color: 'from-emerald-600 to-teal-700',
      nextActivity: 'Binary Search Trees & Graph Traversal',
    },
    {
      id: 'swe201',
      code: 'SWE 201',
      title: 'Software Engineering & Architecture',
      term: 'Spring 2026',
      instructor: 'Dr. Marcus Thorne',
      progress: 45,
      color: 'from-purple-600 to-violet-800',
      nextActivity: 'Microservices & RESTful API Contracts',
    },
  ];

  const timelineItems = [
    {
      id: 't1',
      course: 'CS 302',
      title: 'Assignment 2: Database Schema Normalization',
      due: 'Tomorrow, 11:59 PM',
      type: 'Assignment',
      urgent: true,
    },
    {
      id: 't2',
      course: 'CS 101',
      title: 'Quiz 4: Dynamic Programming & Recursion',
      due: 'Sunday, 8:00 PM',
      type: 'Quiz',
      urgent: false,
    },
    {
      id: 't3',
      course: 'SWE 201',
      title: 'Project Milestone 1: Architectural Blueprint',
      due: 'Next Wednesday, 5:00 PM',
      type: 'Submission',
      urgent: false,
    },
  ];

  return (
    <div className="space-y-6">
      {/* Clean Welcoming Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b pb-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Welcome back, Alex
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Computer Science Undergraduate &bull; Academic Term 2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="outline" className="text-xs font-medium py-1">
            Current GPA: 3.65 / 4.0
          </Badge>
          <Button asChild size="sm" variant="default" className="text-xs">
            <Link to="/student/courses">Explore Courses</Link>
          </Button>
        </div>
      </div>

      {/* Main 2-Column Moodle Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Course Overview */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recently Accessed Courses */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Recently Accessed Courses
              </h2>
              <Link to="/student/courses" className="text-xs text-blue-600 hover:underline">
                View all courses
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {courses.slice(0, 2).map((course) => (
                <Card
                  key={course.id}
                  className="overflow-hidden hover:shadow-md transition-shadow border-slate-200 dark:border-slate-800"
                >
                  <div className={`h-24 bg-gradient-to-r ${course.color} p-4 text-white flex flex-col justify-between`}>
                    <span className="text-xs font-semibold uppercase tracking-wider bg-black/20 w-fit px-2 py-0.5 rounded">
                      {course.code}
                    </span>
                    <span className="text-xs text-white/90 truncate">{course.instructor}</span>
                  </div>

                  <CardContent className="p-4 space-y-3">
                    <h3 className="font-semibold text-sm text-slate-900 dark:text-white line-clamp-1">
                      {course.title}
                    </h3>

                    <div className="space-y-1">
                      <div className="flex justify-between text-xs text-slate-500">
                        <span>Progress</span>
                        <span>{course.progress}%</span>
                      </div>
                      <Progress value={course.progress} className="h-1.5" />
                    </div>

                    <Button asChild variant="outline" size="sm" className="w-full text-xs">
                      <Link to={`/student/learn/${course.id}`}>Go to Course</Link>
                    </Button>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>

          {/* Course Overview Block */}
          <div className="space-y-3">
            <div className="flex items-center justify-between border-b pb-2">
              <h2 className="text-base font-bold text-slate-800 dark:text-slate-100">
                Course Overview
              </h2>

              <div className="flex items-center space-x-1 text-xs">
                <button
                  onClick={() => setCourseFilter('in_progress')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    courseFilter === 'in_progress'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  In Progress
                </button>
                <button
                  onClick={() => setCourseFilter('all')}
                  className={`px-2.5 py-1 rounded transition-colors ${
                    courseFilter === 'all'
                      ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-semibold'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  All
                </button>
              </div>
            </div>

            <div className="space-y-3">
              {courses.map((course) => (
                <Card
                  key={course.id}
                  className="p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors"
                >
                  <div className="flex items-center space-x-3.5">
                    <div className={`h-12 w-12 rounded bg-gradient-to-br ${course.color} text-white flex items-center justify-center font-bold text-xs shrink-0`}>
                      {course.code.split(' ')[0]}
                    </div>
                    <div>
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {course.code} &bull; {course.term}
                      </span>
                      <h3 className="text-sm font-semibold text-slate-900 dark:text-white">
                        {course.title}
                      </h3>
                      <p className="text-xs text-slate-500">Instructor: {course.instructor}</p>
                    </div>
                  </div>

                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-2">
                    <div className="text-xs text-slate-500">
                      <span className="font-semibold text-slate-800 dark:text-slate-200">{course.progress}%</span> completed
                    </div>
                    <Button asChild size="sm" variant="default" className="text-xs">
                      <Link to={`/student/learn/${course.id}`}>Enter Course</Link>
                    </Button>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>

        {/* Right Column (1/3): Moodle Blocks (Timeline & Calendar) */}
        <div className="space-y-6">
          {/* Timeline Block */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 pb-2 border-b">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <Clock className="h-4 w-4 text-blue-600" />
                Timeline (Due Soon)
              </CardTitle>
            </CardHeader>
            <CardContent className="p-4 space-y-3">
              {timelineItems.map((item) => (
                <div key={item.id} className="p-3 rounded-lg border bg-slate-50/50 dark:bg-slate-900/50 space-y-1">
                  <div className="flex items-center justify-between">
                    <Badge variant={item.urgent ? 'destructive' : 'secondary'} className="text-[10px]">
                      {item.type}
                    </Badge>
                    <span className="text-[11px] font-medium text-slate-500 font-mono">
                      {item.course}
                    </span>
                  </div>
                  <h4 className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                    {item.title}
                  </h4>
                  <p className="text-[11px] text-slate-500 flex items-center gap-1">
                    <CalendarIcon className="h-3 w-3" /> Due {item.due}
                  </p>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Mini Calendar Block */}
          <Card className="border-slate-200 dark:border-slate-800">
            <CardHeader className="p-4 pb-2 border-b flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-slate-900 dark:text-white flex items-center gap-2">
                <CalendarIcon className="h-4 w-4 text-blue-600" />
                Calendar
              </CardTitle>
              <span className="text-xs text-slate-500">November 2026</span>
            </CardHeader>
            <CardContent className="p-4 text-center">
              <div className="grid grid-cols-7 gap-1 text-[11px] font-medium text-slate-400 mb-2">
                <span>Mo</span><span>Tu</span><span>We</span><span>Th</span><span>Fr</span><span>Sa</span><span>Su</span>
              </div>
              <div className="grid grid-cols-7 gap-1 text-xs">
                {Array.from({ length: 30 }).map((_, i) => {
                  const day = i + 1;
                  const hasEvent = day === 21 || day === 24 || day === 28;
                  const isToday = day === 20;
                  return (
                    <div
                      key={day}
                      className={`h-7 rounded flex items-center justify-center font-mono ${
                        isToday
                          ? 'bg-blue-600 text-white font-bold'
                          : hasEvent
                          ? 'bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-300 font-bold'
                          : 'text-slate-700 dark:text-slate-300 hover:bg-slate-100'
                      }`}
                    >
                      {day}
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};
