import React from 'react';
import { Activity, Clock } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';

export const AdminAuditLogs: React.FC = () => {
  const logs = [
    {
      id: 'l1',
      time: 'Nov 20, 17:45:10',
      user: 'Dr. Robert Vance',
      event: 'Grade submitted',
      component: 'mod_assign',
      context: 'CS 302: Assignment 2',
      ip: '192.168.1.45',
    },
    {
      id: 'l2',
      time: 'Nov 20, 16:30:22',
      user: 'Alex Morgan',
      event: 'Course module viewed',
      component: 'mod_resource',
      context: 'CS 302: Lecture 2 Slides',
      ip: '192.168.1.88',
    },
    {
      id: 'l3',
      time: 'Nov 20, 15:10:05',
      user: 'Admin User',
      event: 'Enrolment key generated',
      component: 'enrol_self',
      context: 'CS 101: Cohort A',
      ip: '10.0.0.1',
    },
    {
      id: 'l4',
      time: 'Nov 20, 14:00:15',
      user: 'Sarah Jenkins',
      event: 'Course updated',
      component: 'core_course',
      context: 'CS 101: Data Structures',
      ip: '192.168.1.12',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Site Logs & Activity
          </h1>
          <p className="text-sm text-slate-500">
            Audit trail of all course views, submissions, grade entries, and authentication events
          </p>
        </div>

        <Badge variant="outline" className="text-xs">
          Logging: Enabled
        </Badge>
      </div>

      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader className="p-4 pb-3 border-b">
          <CardTitle className="text-base text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="h-4 w-4 text-purple-600" />
            Live System Event Log
          </CardTitle>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40">
                <TableHead>Time</TableHead>
                <TableHead>User Full Name</TableHead>
                <TableHead>Event Context</TableHead>
                <TableHead>Component</TableHead>
                <TableHead>Event Name</TableHead>
                <TableHead className="text-right">IP Address</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {logs.map((log) => (
                <TableRow key={log.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-800/30 text-xs">
                  <TableCell className="font-mono text-slate-500">{log.time}</TableCell>
                  <TableCell className="font-semibold text-slate-900 dark:text-white">
                    {log.user}
                  </TableCell>
                  <TableCell className="text-slate-600 dark:text-slate-400">{log.context}</TableCell>
                  <TableCell className="font-mono text-slate-500 text-[11px]">{log.component}</TableCell>
                  <TableCell>
                    <Badge variant="outline" className="text-[10px]">
                      {log.event}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right font-mono text-slate-500">{log.ip}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
