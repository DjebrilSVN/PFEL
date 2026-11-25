import React, { useState, useEffect, useMemo } from 'react';
import {
  Activity,
  Clock,
  Shield,
  Search,
  Filter,
  RefreshCw,
  Download,
  AlertTriangle,
  Info,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { academicService } from '@/services/academicService';

interface AuditLogRecord {
  id: string;
  timestamp: string;
  user: string;
  userRole: string;
  action: string;
  component: string;
  context: string;
  ipAddress: string;
  severity: 'info' | 'warning' | 'security';
}

export const AdminAuditLogs: React.FC = () => {
  const [logs, setLogs] = useState<AuditLogRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [componentFilter, setComponentFilter] = useState('ALL');
  const [severityFilter, setSeverityFilter] = useState<'ALL' | 'info' | 'warning' | 'security'>('ALL');

  const loadLogs = async () => {
    setIsLoading(true);
    try {
      const data = await academicService.getAuditLogsFromDB();
      setLogs(data);
    } catch (e) {
      console.warn('Failed to load audit logs:', e);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    loadLogs();
  }, []);

  const filteredLogs = useMemo(() => {
    return logs.filter((log) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        log.user.toLowerCase().includes(q) ||
        log.action.toLowerCase().includes(q) ||
        log.context.toLowerCase().includes(q) ||
        log.ipAddress.toLowerCase().includes(q);

      const matchesComponent =
        componentFilter === 'ALL' || log.component.toLowerCase().includes(componentFilter.toLowerCase());

      const matchesSeverity =
        severityFilter === 'ALL' || log.severity === severityFilter;

      return matchesSearch && matchesComponent && matchesSeverity;
    });
  }, [logs, searchQuery, componentFilter, severityFilter]);

  const handleExportLogs = () => {
    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(filteredLogs, null, 2)
    )}`;
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', jsonString);
    downloadAnchor.setAttribute('download', `University_Audit_Logs_${new Date().toISOString().split('T')[0]}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <div className="space-y-6 animate-in fade-in">
      {/* Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white flex items-center gap-2">
            <Activity className="h-6 w-6 text-purple-600" />
            <span>Site Security & System Audit Trail</span>
          </h1>
          <p className="text-xs text-slate-500 mt-1">
            Immutable audit record of all authentication, course modifications, submissions, and grade deliberations
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Badge
            variant="outline"
            className="text-xs py-1 px-2.5 bg-purple-50 dark:bg-purple-950/40 text-purple-800 dark:text-purple-300 border-purple-300 dark:border-purple-800 flex items-center gap-1.5"
          >
            <Shield className="h-3.5 w-3.5 text-purple-600 dark:text-purple-400" />
            <span>Security Logging: Active</span>
          </Badge>

          <Button
            size="sm"
            variant="outline"
            onClick={loadLogs}
            disabled={isLoading}
            className="text-xs gap-1.5 h-8 border-slate-300 dark:border-slate-700"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleExportLogs}
            className="text-xs gap-1.5 h-8 border-slate-300 dark:border-slate-700"
          >
            <Download className="h-3.5 w-3.5" />
            <span>Export JSON Trail</span>
          </Button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 shadow-xs space-y-3">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="h-3.5 w-3.5 absolute left-3 top-2.5 text-slate-400" />
            <Input
              placeholder="Search by action, user, context, or IP address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="text-xs pl-9 h-8 bg-slate-50 dark:bg-slate-950"
            />
          </div>

          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="text-xs text-slate-500 flex items-center gap-1 mr-1">
              <Filter className="h-3 w-3" /> Severity:
            </span>
            {(['ALL', 'info', 'warning', 'security'] as const).map((sev) => (
              <button
                key={sev}
                type="button"
                onClick={() => setSeverityFilter(sev)}
                className={`text-xs px-2.5 py-1 rounded-md font-medium transition-all capitalize ${
                  severityFilter === sev
                    ? 'bg-purple-600 text-white font-bold shadow-xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Logs Table */}
      <Card className="border-slate-200 dark:border-slate-800 shadow-sm overflow-hidden">
        <CardHeader className="p-4 pb-3 border-b bg-slate-50/50 dark:bg-slate-900/50 flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-sm font-bold text-slate-900 dark:text-white">
              Live System Event Stream ({filteredLogs.length} events recorded)
            </CardTitle>
            <CardDescription className="text-xs">
              Chronological log ordered by most recent system operations
            </CardDescription>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          <Table>
            <TableHeader>
              <TableRow className="bg-slate-50 dark:bg-slate-800/40 text-xs">
                <TableHead className="py-3">Timestamp</TableHead>
                <TableHead className="py-3">Operator / User</TableHead>
                <TableHead className="py-3">Action Recorded</TableHead>
                <TableHead className="py-3">Context / Target</TableHead>
                <TableHead className="py-3">Component</TableHead>
                <TableHead className="py-3">IP Address</TableHead>
                <TableHead className="py-3 text-right">Severity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLogs.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={7} className="text-center py-10 text-xs text-slate-500">
                    No system audit logs found matching criteria "{searchQuery}"
                  </TableCell>
                </TableRow>
              ) : (
                filteredLogs.map((log) => {
                  const date = new Date(log.timestamp);
                  const formattedDate = !isNaN(date.getTime())
                    ? date.toLocaleString('en-US', {
                        month: 'short',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit',
                        second: '2-digit',
                      })
                    : log.timestamp;

                  return (
                    <TableRow
                      key={log.id}
                      className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors"
                    >
                      <TableCell className="py-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3 w-3 text-slate-400" />
                          <span>{formattedDate}</span>
                        </div>
                      </TableCell>

                      <TableCell className="py-3">
                        <div className="font-semibold text-xs text-slate-900 dark:text-white">
                          {log.user}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {log.userRole || 'User'}
                        </div>
                      </TableCell>

                      <TableCell className="py-3 font-medium text-xs text-slate-800 dark:text-slate-200">
                        {log.action}
                      </TableCell>

                      <TableCell className="py-3 text-xs text-slate-600 dark:text-slate-400 font-mono">
                        {log.context}
                      </TableCell>

                      <TableCell className="py-3">
                        <code className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded text-slate-700 dark:text-slate-300">
                          {log.component}
                        </code>
                      </TableCell>

                      <TableCell className="py-3 font-mono text-[11px] text-slate-500">
                        {log.ipAddress || '127.0.0.1'}
                      </TableCell>

                      <TableCell className="py-3 text-right">
                        <Badge
                          variant="outline"
                          className={`text-[9px] py-0 px-1.5 font-medium uppercase ${
                            log.severity === 'security'
                              ? 'border-purple-300 text-purple-700 bg-purple-50 dark:bg-purple-950/40'
                              : log.severity === 'warning'
                              ? 'border-amber-300 text-amber-700 bg-amber-50 dark:bg-amber-950/40'
                              : 'border-emerald-300 text-emerald-700 bg-emerald-50 dark:bg-emerald-950/40'
                          }`}
                        >
                          {log.severity}
                        </Badge>
                      </TableCell>
                    </TableRow>
                  );
                })
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
};
