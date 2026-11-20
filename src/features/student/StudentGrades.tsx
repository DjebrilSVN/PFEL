import React from 'react';
import { Award, Download, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

export const StudentGrades: React.FC = () => {
  const gradeItems = [
    {
      item: 'Assignment 1: Relational Schema Design',
      category: 'Assignments (30%)',
      weight: '15.0%',
      grade: '92.00',
      range: '0–100',
      percentage: '92.0%',
      letter: 'A',
      feedback: 'Well-structured ER diagram and correctly identified dependencies.',
    },
    {
      item: 'Assignment 2: Schema Normalization & BCNF',
      category: 'Assignments (30%)',
      weight: '15.0%',
      grade: '88.50',
      range: '0–100',
      percentage: '88.5%',
      letter: 'B+',
      feedback: 'Good decomposition. Minor edge case in 3NF synthesis.',
    },
    {
      item: 'Quiz 1: SQL Queries & Relational Algebra',
      category: 'Quizzes (20%)',
      weight: '10.0%',
      grade: '95.00',
      range: '0–100',
      percentage: '95.0%',
      letter: 'A',
      feedback: 'All queries optimized correctly.',
    },
    {
      item: 'Quiz 2: B+ Trees & Disk Indexing',
      category: 'Quizzes (20%)',
      weight: '10.0%',
      grade: '85.00',
      range: '0–100',
      percentage: '85.0%',
      letter: 'B',
      feedback: 'Check tree node splitting algorithm.',
    },
    {
      item: 'Midterm Examination',
      category: 'Examinations (50%)',
      weight: '25.0%',
      grade: '89.00',
      range: '0–100',
      percentage: '89.0%',
      letter: 'B+',
      feedback: 'Strong understanding of transaction isolation levels.',
    },
    {
      item: 'Final Comprehensive Exam',
      category: 'Examinations (50%)',
      weight: '25.0%',
      grade: '—',
      range: '0–100',
      percentage: '—',
      letter: 'In Progress',
      feedback: 'Scheduled for finals week.',
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Gradebook &bull; User Report
          </h1>
          <p className="text-sm text-slate-500">
            CS 302: Database Management Systems &bull; Spring Term 2026
          </p>
        </div>

        <Button variant="outline" size="sm" className="gap-1.5 text-xs">
          <Download className="h-4 w-4" />
          <span>Download Grade Summary</span>
        </Button>
      </div>

      {/* Moodle Grade Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-base text-slate-900 dark:text-white">
              Course Grade Items
            </CardTitle>
            <CardDescription className="text-xs">
              Student: Alex Morgan (ID: 2026-84920)
            </CardDescription>
          </div>

          <Badge variant="success" className="text-xs font-mono">
            Current Running Total: 90.1% (Grade A-)
          </Badge>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40">
                <TableHead className="w-[30%]">Grade Item</TableHead>
                <TableHead className="text-center">Weight</TableHead>
                <TableHead className="text-center font-bold">Grade</TableHead>
                <TableHead className="text-center">Range</TableHead>
                <TableHead className="text-center">Percentage</TableHead>
                <TableHead className="text-center">Letter</TableHead>
                <TableHead className="w-[30%]">Feedback</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {gradeItems.map((g, idx) => (
                <TableRow key={idx} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell className="font-medium text-xs text-slate-900 dark:text-slate-100">
                    <span className="block font-semibold">{g.item}</span>
                    <span className="text-[11px] text-slate-500">{g.category}</span>
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs text-slate-600 dark:text-slate-400">
                    {g.weight}
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs font-bold text-blue-600 dark:text-blue-400">
                    {g.grade}
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs text-slate-500">
                    {g.range}
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs">
                    {g.percentage}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant={g.letter.startsWith('A') ? 'success' : g.letter.startsWith('B') ? 'default' : 'outline'} className="text-[10px]">
                      {g.letter}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-xs text-slate-600 dark:text-slate-400">
                    {g.feedback}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>

        <CardFooter className="p-4 border-t bg-slate-50 dark:bg-slate-900/50 flex justify-between text-xs text-slate-600 dark:text-slate-400 font-medium">
          <span>Overall Course Standing: Excellent</span>
          <span>Last calculation: Today at 14:15</span>
        </CardFooter>
      </Card>
    </div>
  );
};
