import React, { useState } from 'react';
import { Key, PlusCircle, Copy, Trash2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const AdminAccessKeys: React.FC = () => {
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const keys = [
    {
      id: 'k1',
      code: 'CS302-SPRING26-KEY',
      course: 'CS 302: Database Management Systems',
      role: 'Student',
      maxUses: 100,
      usedCount: 84,
      expires: '30 Apr 2026',
      status: 'Active',
    },
    {
      id: 'k2',
      code: 'CS101-COHORT-A26',
      course: 'CS 101: Data Structures & Algorithms',
      role: 'Student',
      maxUses: 150,
      usedCount: 140,
      expires: '30 Apr 2026',
      status: 'Active',
    },
    {
      id: 'k3',
      code: 'TA-FACULTY-ACCESS-2026',
      course: 'Faculty Teaching Assistant Group',
      role: 'Teaching Assistant',
      maxUses: 10,
      usedCount: 7,
      expires: '31 Dec 2026',
      status: 'Active',
    },
  ];

  const handleCopy = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedKey(code);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Course Enrolment Keys
          </h1>
          <p className="text-sm text-slate-500">
            Self-enrolment tokens and cohort access keys for students & teaching assistants
          </p>
        </div>

        <Button size="sm" variant="default" className="gap-1.5 text-xs font-semibold">
          <PlusCircle className="h-4 w-4" />
          <span>Generate Enrolment Key</span>
        </Button>
      </div>

      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader className="p-4 pb-3 border-b">
          <CardTitle className="text-base text-slate-900 dark:text-white">
            Active Enrolment Keys
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40">
                <TableHead>Enrolment Key</TableHead>
                <TableHead>Target Course / Cohort</TableHead>
                <TableHead className="text-center">Assigned Role</TableHead>
                <TableHead className="text-center">Usage Count</TableHead>
                <TableHead className="text-center">Expiration</TableHead>
                <TableHead className="text-center">Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {keys.map((k) => (
                <TableRow key={k.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30">
                  <TableCell className="font-mono text-xs font-bold text-slate-900 dark:text-white">
                    <div className="flex items-center space-x-2">
                      <span>{k.code}</span>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 text-slate-400 hover:text-slate-700"
                        onClick={() => handleCopy(k.code)}
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </TableCell>
                  <TableCell className="text-xs font-medium">{k.course}</TableCell>
                  <TableCell className="text-center">
                    <Badge variant="outline" className="text-[10px]">{k.role}</Badge>
                  </TableCell>
                  <TableCell className="text-center font-mono text-xs">
                    {k.usedCount} / {k.maxUses}
                  </TableCell>
                  <TableCell className="text-center text-xs text-slate-500 font-mono">
                    {k.expires}
                  </TableCell>
                  <TableCell className="text-center">
                    <Badge variant="success" className="text-[10px]">{k.status}</Badge>
                  </TableCell>
                  <TableCell className="text-right">
                    <Button variant="ghost" size="sm" className="text-red-600 hover:bg-red-50 text-xs">
                      Revoke
                    </Button>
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
