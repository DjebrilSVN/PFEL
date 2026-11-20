import React from 'react';
import { Award, Lock, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const AdminGradesBoard: React.FC = () => {
  const students = [
    {
      id: 'st-1',
      student: 'Alex Morgan',
      idNumber: '2026-84920',
      course: 'CS 302',
      finalScore: 90.1,
      letterGrade: 'A-',
      credits: 4.0,
      status: 'Passed',
    },
    {
      id: 'st-2',
      student: 'Emma Watson',
      idNumber: '2026-84925',
      course: 'CS 302',
      finalScore: 94.5,
      letterGrade: 'A',
      credits: 4.0,
      status: 'Passed',
    },
    {
      id: 'st-3',
      student: 'Liam Davis',
      idNumber: '2026-84931',
      course: 'CS 302',
      finalScore: 82.0,
      letterGrade: 'B',
      credits: 4.0,
      status: 'Passed',
    },
    {
      id: 'st-4',
      student: 'Jordan Lee',
      idNumber: '2026-84940',
      course: 'CS 302',
      finalScore: 68.5,
      letterGrade: 'D+',
      credits: 4.0,
      status: 'Conditional Pass',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Gradebook &bull; Official Final Grades
          </h1>
          <p className="text-sm text-slate-500">
            CS 302: Database Management Systems &bull; Term: Spring 2026
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button size="sm" variant="default" className="text-xs gap-1.5">
            <Lock className="h-4 w-4" />
            <span>Lock & Publish Grades</span>
          </Button>
          <Button size="sm" variant="outline" className="text-xs gap-1.5">
            <Download className="h-4 w-4" />
            <span>Export CSV</span>
          </Button>
        </div>
      </div>

      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader className="p-4 pb-3 border-b">
          <CardTitle className="text-base text-slate-900 dark:text-white">
            Course Roster & Final Grade Aggregations
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40">
                <TableHead>Student Name</TableHead>
                <TableHead>Student ID</TableHead>
                <TableHead>Course</TableHead>
                <TableHead className="text-center font-bold">Total Score</TableHead>
                <TableHead className="text-center">Letter Grade</TableHead>
                <TableHead className="text-center">Credits Awarded</TableHead>
                <TableHead className="text-right">Academic Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {students.map((s) => (
                <TableRow key={s.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell className="font-semibold text-xs text-slate-900 dark:text-white">
                    {s.student}
                  </TableCell>
                  <TableCell className="font-mono text-xs text-slate-500">{s.idNumber}</TableCell>
                  <TableCell className="text-xs text-slate-600 dark:text-slate-400">{s.course}</TableCell>
                  <TableCell className="text-center font-mono font-bold text-blue-600 text-sm">
                    {s.finalScore.toFixed(1)}%
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-xs font-bold">
                      {s.letterGrade}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs">{s.credits.toFixed(1)}</TableCell>
                  <TableCell className="text-right">
                    <Badge variant={s.status === 'Passed' ? 'success' : 'warning'} className="text-[10px]">
                      {s.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
