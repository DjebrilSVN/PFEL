import React from 'react';
import { Layers, PlusCircle, Edit3, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const AdminAcademicStructure: React.FC = () => {
  const courses = [
    {
      code: 'CS 101',
      name: 'Data Structures & Algorithms',
      category: 'Computer Science',
      credits: 4.0,
      instructor: 'Prof. Sarah Jenkins',
      enrolled: 140,
    },
    {
      code: 'CS 302',
      name: 'Database Management Systems',
      category: 'Computer Science',
      credits: 4.0,
      instructor: 'Dr. Robert Vance',
      enrolled: 84,
    },
    {
      code: 'SWE 201',
      name: 'Software Engineering & Architecture',
      category: 'Software Engineering',
      credits: 3.0,
      instructor: 'Dr. Marcus Thorne',
      enrolled: 62,
    },
    {
      code: 'MATH 201',
      name: 'Discrete Mathematics & Logic',
      category: 'Mathematics',
      credits: 3.0,
      instructor: 'Dr. Elena Rostova',
      enrolled: 95,
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Course Categories & Courses
          </h1>
          <p className="text-sm text-slate-500">
            Site Administration &bull; Faculty of Engineering &bull; Spring Term 2026
          </p>
        </div>

        <Button size="sm" variant="default" className="gap-1.5 text-xs font-semibold">
          <PlusCircle className="h-4 w-4" />
          <span>Create New Course</span>
        </Button>
      </div>

      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader className="p-4 pb-3 border-b">
          <CardTitle className="text-base text-slate-900 dark:text-white">
            Active University Courses
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40">
                <TableHead>Course Code</TableHead>
                <TableHead>Course Title</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="text-center">Credits</TableHead>
                <TableHead>Assigned Instructor</TableHead>
                <TableHead className="text-center">Enrolled</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {courses.map((c) => (
                <TableRow key={c.code} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell className="font-mono text-xs font-bold text-blue-600">
                    {c.code}
                  </TableCell>
                  <TableCell className="font-semibold text-xs text-slate-900 dark:text-white">
                    {c.name}
                  </TableCell>
                  <TableCell className="text-xs text-slate-500">{c.category}</TableCell>
                  <TableCell className="text-center font-mono text-xs">{c.credits.toFixed(1)}</TableCell>
                  <TableCell className="text-xs text-slate-700 dark:text-slate-300">{c.instructor}</TableCell>
                  <TableCell className="text-center font-mono text-xs">{c.enrolled}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-slate-500">
                        <Edit3 className="h-3.5 w-3.5" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-7 w-7 text-red-500">
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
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
