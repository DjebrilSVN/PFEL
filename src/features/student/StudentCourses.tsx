import React from 'react';
import { Link } from 'react-router-dom';
import { User, BookOpen, Clock, ArrowRight, Compass } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

export const StudentCourses: React.FC = () => {
  const courses = [
    {
      id: 'cs302',
      code: 'CS 302',
      title: 'Database Management Systems',
      department: 'Department of Computer Science',
      year: 'L3',
      semester: 'S2',
      term: 'Spring 2026',
      instructor: 'Dr. Robert Vance',
      credits: 4.0,
      progress: 68,
      lessonsCount: 16,
      color: 'from-blue-600 to-indigo-700',
    },
    {
      id: 'cs101',
      code: 'CS 101',
      title: 'Data Structures & Algorithms',
      department: 'Department of Computer Science',
      year: 'L1',
      semester: 'S2',
      term: 'Spring 2026',
      instructor: 'Prof. Sarah Jenkins',
      credits: 4.0,
      progress: 84,
      lessonsCount: 22,
      color: 'from-emerald-600 to-teal-700',
    },
    {
      id: 'swe201',
      code: 'SWE 201',
      title: 'Software Engineering & Architecture',
      department: 'Software Engineering Institute',
      semester: 'S1',
      term: 'Fall 2025',
      instructor: 'Dr. Marcus Thorne',
      credits: 3.0,
      progress: 45,
      lessonsCount: 14,
      color: 'from-purple-600 to-violet-800',
    },
    {
      id: 'math201',
      code: 'MATH 201',
      title: 'Discrete Mathematics & Logic',
      department: 'Department of Mathematics',
      year: 'L2',
      semester: 'S2',
      term: 'Spring 2026',
      instructor: 'Dr. Elena Rostova',
      credits: 3.0,
      progress: 90,
      lessonsCount: 18,
      color: 'from-amber-600 to-orange-700',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Enrolled Courses
          </h1>
          <p className="text-sm text-slate-500">
            Enrolled Academic Courses &bull; Term Spring 2026
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Badge variant="outline" className="text-xs font-mono">
            Total Credits: 14.0 ECTS
          </Badge>
          <Button asChild size="sm" variant="default" className="text-xs gap-1.5 bg-blue-600 hover:bg-blue-700">
            <Link to="/student/catalog">
              <Compass className="h-4 w-4" />
              <span>Explore Course Catalog</span>
            </Link>
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {courses.map((course) => (
          <Card key={course.id} className="flex flex-col justify-between hover:shadow-md transition-shadow overflow-hidden border-slate-200 dark:border-slate-800">
            <div>
              <div className={`h-28 bg-gradient-to-r ${course.color} p-4 text-white flex flex-col justify-between`}>
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-mono font-semibold bg-white/20 px-1.5 py-0.5 rounded">
                      {course.year} - {course.semester}
                    </span>
                  </div>
                  <span className="text-xs font-mono text-white/90">
                    {course.credits.toFixed(1)} Credits
                  </span>
                </div>
                <p className="text-xs text-white/80">{course.term}</p>
              </div>

              <CardHeader className="pb-2">
                <CardTitle className="text-base text-slate-900 dark:text-white line-clamp-1">
                  {course.title}
                </CardTitle>
                <p className="text-xs text-slate-500 flex items-center gap-1.5 pt-1">
                  <User className="h-3.5 w-3.5" /> {course.instructor}
                </p>
              </CardHeader>

              <CardContent className="space-y-3 pt-1">
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>{course.progress}% completed</span>
                    <span>{course.lessonsCount} lessons</span>
                  </div>
                  <Progress value={course.progress} className="h-1.5" />
                </div>
              </CardContent>
            </div>

            <CardFooter className="pt-2 border-t">
              <Button asChild className="w-full text-xs font-semibold gap-1.5" size="sm">
                <Link to={`/student/learn/${course.id}`}>
                  <span>Enter Course</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </Button>
            </CardFooter>
          </Card>
        ))}
      </div>
    </div>
  );
};
