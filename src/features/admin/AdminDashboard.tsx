import React from 'react';
import { Link } from 'react-router-dom';
import { Layers, Users, Key, Award, Activity, CheckCircle2 } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';

export const AdminDashboard: React.FC = () => {
  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Site Administration
          </h1>
          <p className="text-sm text-slate-500">
            University LMS Operations &bull; Academic Year 2026/2027
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge variant="success" className="text-xs">
            System Status: All Services Operational
          </Badge>
        </div>
      </div>

      {/* Moodle Admin Metrics */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Total Users</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">1,420</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-blue-100 text-blue-700 dark:bg-blue-950 dark:text-blue-400 flex items-center justify-center">
              <Users className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Courses</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">48</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-purple-100 text-purple-700 dark:bg-purple-950 dark:text-purple-400 flex items-center justify-center">
              <Layers className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Enrolment Keys</p>
              <p className="text-2xl font-bold text-emerald-600 mt-1">12</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-100 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-400 flex items-center justify-center">
              <Key className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-4 flex items-center justify-between">
            <div>
              <p className="text-xs font-medium text-slate-500">Active Sessions</p>
              <p className="text-2xl font-bold text-slate-900 dark:text-white mt-1">318</p>
            </div>
            <div className="h-10 w-10 rounded-lg bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300 flex items-center justify-center">
              <Activity className="h-5 w-5" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Moodle Quick Administration Links */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card className="p-4 border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Layers className="h-4 w-4 text-purple-600" />
            Courses & Categories
          </h3>
          <p className="text-xs text-slate-500">
            Manage course categories, add new courses, and assign instructor roles.
          </p>
          <Button asChild variant="outline" size="sm" className="w-full text-xs">
            <Link to="/admin/academic">Manage Courses</Link>
          </Button>
        </Card>

        <Card className="p-4 border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Key className="h-4 w-4 text-emerald-600" />
            Enrolment Methods & Keys
          </h3>
          <p className="text-xs text-slate-500">
            Configure cohort self-enrolment keys, set expiration dates, and usage limits.
          </p>
          <Button asChild variant="outline" size="sm" className="w-full text-xs">
            <Link to="/admin/access-keys">Manage Enrolment Keys</Link>
          </Button>
        </Card>

        <Card className="p-4 border-slate-200 dark:border-slate-800 space-y-3">
          <h3 className="font-bold text-sm text-slate-900 dark:text-white flex items-center gap-2">
            <Award className="h-4 w-4 text-blue-600" />
            Gradebook & Scales
          </h3>
          <p className="text-xs text-slate-500">
            Review university grading scales, grade aggregation formulas, and lock reports.
          </p>
          <Button asChild variant="outline" size="sm" className="w-full text-xs">
            <Link to="/admin/grades-board">Gradebook Settings</Link>
          </Button>
        </Card>
      </div>
    </div>
  );
};
