import React from 'react';
import { Award, Download, ShieldCheck, QrCode } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';

export const StudentCertificates: React.FC = () => {
  const { profile } = useAuth();
  return (
    <div className="space-y-6 max-w-4xl">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Official Course Certificates & Awards
          </h1>
          <p className="text-sm text-slate-500">
            Digitally signed and verifiable academic achievement documents
          </p>
        </div>

        <Badge variant="outline" className="text-xs">
          1 Issued Certificate
        </Badge>
      </div>

      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <div className="h-2 bg-blue-600" />
        <CardHeader className="p-6 pb-2">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 font-mono">
              University Academic Credential
            </span>
            <Badge variant="success" className="w-fit text-xs">
              Verified & Authentic
            </Badge>
          </div>

          <CardTitle className="text-xl font-bold text-slate-900 dark:text-white mt-2">
            Certificate of Academic Excellence
          </CardTitle>
          <CardDescription className="text-xs">
            Awarded by Department of Computer Science &bull; Faculty of Engineering
          </CardDescription>
        </CardHeader>

        <CardContent className="p-6 pt-2 space-y-6">
          <div className="rounded-lg border bg-slate-50 dark:bg-slate-900/50 p-4 space-y-2 text-xs text-slate-700 dark:text-slate-300">
            <p>
              This certifies that <strong className="text-slate-900 dark:text-white">{profile.fullName}</strong> (Matriculation ID: <span className="font-mono font-semibold">{profile.studentIdNumber || 'MUT-2026-CS-84920'}</span>) has successfully completed the curriculum and rigorous assessments for:
            </p>
            <p className="font-semibold text-sm text-blue-600 dark:text-blue-400">
              Advanced Database Systems & Distributed Architectures
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-3 text-[11px] font-mono text-slate-500 border-t">
              <div>
                <span>Grade:</span> <strong className="text-emerald-600 font-bold">18.40 / 20.00</strong>
              </div>
              <div>
                <span>Issued:</span> <strong className="text-slate-900 dark:text-white">Nov 2026</strong>
              </div>
              <div>
                <span>Credential ID:</span> <strong className="text-slate-900 dark:text-white">CS-2026-9042</strong>
              </div>
              <div>
                <span>Status:</span> <strong className="text-emerald-600">Active</strong>
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between p-3 rounded-lg border bg-slate-100 dark:bg-slate-800 text-xs">
            <div className="flex items-center space-x-2">
              <QrCode className="h-5 w-5 text-slate-700 dark:text-slate-300" />
              <span className="font-mono text-slate-600 dark:text-slate-400">
                Verification Code: K9X2-74BM-W3QP
              </span>
            </div>
            <Button size="sm" variant="default" className="text-xs gap-1.5">
              <Download className="h-3.5 w-3.5" />
              <span>Download PDF</span>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
