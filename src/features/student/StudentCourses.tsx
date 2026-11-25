import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { User, BookOpen, Clock, ArrowRight, Compass, GraduationCap, Trash2, AlertCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { useCurriculum, type Course } from '@/context/CurriculumContext';

export const StudentCourses: React.FC = () => {
  const { enrolledCourses, unenrollCourse } = useCurriculum();
  const [unenrollTarget, setUnenrollTarget] = useState<Course | null>(null);

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            My Enrolled Courses
          </h1>
          <p className="text-sm text-slate-500">
            Registered semester modules, pedagogical syllabi, and learning progression
          </p>
        </div>

        <div className="flex items-center space-x-2">
          <Button asChild size="sm" variant="default" className="text-xs gap-1.5 bg-blue-600 hover:bg-blue-700 text-white">
            <Link to="/student/catalog">
              <Compass className="h-4 w-4" />
              <span>Explore Course Catalog</span>
            </Link>
          </Button>
        </div>
      </div>

      {/* Course Cards Grid */}
      {enrolledCourses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrolledCourses.map((course) => (
            <Card
              key={course.id}
              className="overflow-hidden flex flex-col justify-between border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow group"
            >
              <div>
                <div className={`h-24 bg-gradient-to-r ${course.color} p-4 text-white flex flex-col justify-between`}>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="bg-white/20 text-white border-transparent text-[10px] font-mono">
                      {course.year} &bull; {course.semester}
                    </Badge>
                    <span className="text-[10px] font-mono opacity-80">{course.credits} ECTS</span>
                  </div>
                  <h3 className="font-bold text-base leading-tight drop-shadow-sm group-hover:underline">
                    {course.code}
                  </h3>
                </div>

                <CardHeader className="p-4 pb-2">
                  <CardTitle className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1">
                    {course.title}
                  </CardTitle>
                  <p className="text-xs text-slate-500 flex items-center gap-1 mt-1">
                    <User className="h-3 w-3" />
                    <span>{course.instructor}</span>
                  </p>
                </CardHeader>

                <CardContent className="p-4 pt-0 space-y-3">
                  <p className="text-xs text-slate-500 line-clamp-2">
                    {course.description}
                  </p>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] text-slate-500 font-medium">
                      <span>Course Progress</span>
                      <span>{course.progress ?? 0}%</span>
                    </div>
                    <Progress value={course.progress ?? 0} className="h-1.5" />
                  </div>
                </CardContent>
              </div>

              <CardFooter className="p-4 pt-0 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 bg-slate-50/50 dark:bg-slate-900/50">
                <span className="flex items-center gap-1 text-[11px]">
                  <BookOpen className="h-3.5 w-3.5" />
                  <span>{course.lessonsCount ?? 12} Lessons</span>
                </span>

                <div className="flex items-center gap-1.5">
                  <Button
                    onClick={() => setUnenrollTarget(course)}
                    size="sm"
                    variant="ghost"
                    className="text-xs h-7 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/40 px-2 gap-1"
                    title="Unenroll from this course"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Unenroll</span>
                  </Button>
                  <Button asChild size="sm" variant="outline" className="text-xs gap-1 h-7">
                    <Link to={`/student/learn/${course.id}`}>
                      <span>Enter Course</span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                </div>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-3">
          <GraduationCap className="h-10 w-10 text-slate-400 mx-auto" />
          <h3 className="text-base font-bold text-slate-800 dark:text-slate-200">
            No courses enrolled yet
          </h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            You haven't enrolled in any courses for this academic year. Browse the university course catalog to enroll.
          </p>
          <Button asChild size="sm" className="bg-blue-600 hover:bg-blue-700 text-white text-xs">
            <Link to="/student/catalog">Browse Academic Catalog</Link>
          </Button>
        </div>
      )}

      {/* Unenroll Confirmation Modal */}
      <Dialog open={!!unenrollTarget} onOpenChange={(open) => !open && setUnenrollTarget(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-slate-900 dark:text-white flex items-center gap-2">
              <AlertCircle className="h-5 w-5 text-red-500" />
              Unenroll from Course?
            </DialogTitle>
            <DialogDescription className="text-xs text-slate-500 pt-1">
              Are you sure you want to unenroll from <strong className="text-slate-900 dark:text-white">{unenrollTarget?.code}: {unenrollTarget?.title}</strong>? You can re-enroll at any time from the Course Catalog.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2 sm:gap-0">
            <Button variant="outline" size="sm" onClick={() => setUnenrollTarget(null)} className="text-xs">
              Cancel
            </Button>
            <Button
              variant="destructive"
              size="sm"
              className="text-xs gap-1.5 bg-red-600 hover:bg-red-700 text-white"
              onClick={() => {
                if (unenrollTarget) {
                  unenrollCourse(unenrollTarget.id);
                  setUnenrollTarget(null);
                }
              }}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Confirm Unenroll</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
