import React from 'react';
import { Calendar as CalendarIcon, Clock, CheckCircle2, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const StudentAssessments: React.FC = () => {
  const upcomingAssessments = [
    {
      id: 'a1',
      title: 'Assignment 2: Database Schema Normalization (3NF & BCNF)',
      course: 'CS 302: Database Management Systems',
      due: 'Tomorrow at 11:59 PM',
      type: 'Assignment Drop',
      status: 'pending',
    },
    {
      id: 'a2',
      title: 'Quiz 4: Dynamic Programming & Memoization',
      course: 'CS 101: Data Structures & Algorithms',
      due: 'Sunday at 8:00 PM',
      type: 'Online Quiz (Timed)',
      status: 'pending',
    },
    {
      id: 'a3',
      title: 'Midterm Comprehensive Examination',
      course: 'SWE 201: Software Engineering & Architecture',
      due: 'Nov 28 at 10:00 AM',
      type: 'Proctored Exam',
      status: 'upcoming',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Upcoming Deadlines & Assessments
          </h1>
          <p className="text-sm text-slate-500">
            Calendar view of online quizzes, assignments, and formal examinations
          </p>
        </div>

        <Badge variant="outline" className="text-xs">
          Term: Spring 2026
        </Badge>
      </div>

      <div className="space-y-4">
        {upcomingAssessments.map((item) => (
          <Card key={item.id} className="p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge variant="outline" className="text-[10px]">
                    {item.type}
                  </Badge>
                  <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                    {item.course}
                  </span>
                </div>
                <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                  {item.title}
                </h3>
                <p className="text-xs text-slate-500 flex items-center gap-1.5">
                  <Clock className="h-3.5 w-3.5 text-slate-400" />
                  Due: <span className="font-semibold text-slate-700 dark:text-slate-300">{item.due}</span>
                </p>
              </div>

              <Button size="sm" variant="default" className="text-xs shrink-0 gap-1.5">
                <span>Open Activity</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
};
