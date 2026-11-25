import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Calendar as CalendarIcon,
  Clock,
  CheckCircle2,
  ArrowRight,
  FileCheck,
  Layers,
  HelpCircle,
  FolderDown,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { academicService } from '@/services/academicService';
import { useCurriculum } from '@/context/CurriculumContext';
import { useAuth } from '@/context/AuthContext';

export interface AssessmentItem {
  id: string;
  title: string;
  courseCode: string;
  courseTitle: string;
  courseId: string;
  type: string;
  due: string;
  status: 'pending' | 'upcoming' | 'completed' | 'graded';
  weight: number;
  grade?: string;
  durationMinutes: number | null;
}

export const StudentAssessments: React.FC = () => {
  const navigate = useNavigate();
  const { enrolledCourses, getCourseSections } = useCurriculum();
  const { profile } = useAuth();
  const [dbAssessments, setDbAssessments] = useState<any[]>([]);
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!profile.id) {
      setDbAssessments([]);
      setSubmissions([]);
      setLoading(false);
      return;
    }
    Promise.all([
      academicService.getAssessmentsFromDB(),
      academicService.getSubmissionsFromDB(profile.id, profile.studentIdNumber),
    ]).then(([assts, subs]) => {
      setDbAssessments(assts || []);
      setSubmissions(subs || []);
      setLoading(false);
    });
  }, [profile.id, profile.studentIdNumber]);

  const allAssessments: AssessmentItem[] = useMemo(() => {
    const list: AssessmentItem[] = [];
    const seen = new Set<string>();

    // 1. From Curriculum activities across enrolled courses
    enrolledCourses.forEach((c) => {
      const sections = getCourseSections(c.id);
      sections.forEach((sec) => {
        sec.activities.forEach((act) => {
          if (act.type === 'assignment' || act.type === 'exam') {
            const sub = submissions.find(
              (s) =>
                s.assignmentId === act.id ||
                s.assignmentTitle?.trim().toLowerCase() === act.title.trim().toLowerCase()
            );

            const status = sub
              ? sub.status === 'Graded'
                ? 'graded'
                : 'completed'
              : 'pending';

            const key = `${c.code}-${act.title}`;
            if (!seen.has(key)) {
              seen.add(key);
              list.push({
                id: `act-${act.id}`,
                title: act.title,
                courseCode: c.code,
                courseTitle: c.title,
                courseId: c.id,
                type: act.type === 'exam' ? 'Proctored Examination' : 'Assignment Deliverable',
                due: act.dueDate ? `${act.dueDate} at ${act.dueTime || '23:59'}` : 'Open / No deadline set',
                status,
                weight: act.maxPoints || 20,
                grade: sub?.currentGrade,
                durationMinutes: null,
              });
            }
          }
        });
      });
    });

    // 2. From Supabase Database Assessments (excluding optional quizzes)
    dbAssessments.forEach((asst) => {
      if (asst.type?.toLowerCase().includes('quiz')) return;
      const key = `${asst.courseCode}-${asst.title}`;
      if (!seen.has(key)) {
        seen.add(key);
        list.push({
          id: asst.id,
          title: asst.title,
          courseCode: asst.courseCode,
          courseTitle: asst.courseTitle,
          courseId: asst.courseId,
          type: asst.type,
          due: asst.due,
          status: asst.status,
          weight: asst.weight,
          durationMinutes: asst.durationMinutes,
        });
      }
    });

    return list;
  }, [enrolledCourses, getCourseSections, dbAssessments, submissions]);

  return (
    <div className="space-y-6">
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Upcoming Deadlines & Assessments
          </h1>
          <p className="text-sm text-slate-500">
            Official curriculum deliverables, assignments, timed quizzes, and examinations synchronized with the university database
          </p>
        </div>

        <Badge variant="outline" className="text-xs">
          Term: Spring 2026 &bull; {allAssessments.length} Total Deliverable{allAssessments.length !== 1 ? 's' : ''}
        </Badge>
      </div>

      {loading ? (
        <div className="p-8 text-center text-sm text-slate-400">Loading assessments from database...</div>
      ) : allAssessments.length === 0 ? (
        <div className="p-12 text-center border-2 border-dashed border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
          <p className="text-sm text-slate-500">No scheduled assessments in the database.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {allAssessments.map((item) => {
            const isQuiz = item.type.toLowerCase().includes('quiz');
            const isExam = item.type.toLowerCase().includes('exam');
            const badgeColor = isQuiz
              ? 'text-purple-700 border-purple-300 bg-purple-50 dark:bg-purple-950'
              : isExam
                ? 'text-blue-700 border-blue-300 bg-blue-50 dark:bg-blue-950'
                : 'text-amber-700 border-amber-300 bg-amber-50 dark:bg-amber-950';

            return (
              <Card key={item.id} className="p-4 hover:border-slate-300 dark:hover:border-slate-700 transition-colors">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Badge variant="outline" className={`text-[10px] ${badgeColor}`}>
                        {item.type}
                      </Badge>
                      <span className="text-xs font-semibold text-blue-600 dark:text-blue-400">
                        {item.courseCode}: {item.courseTitle}
                      </span>
                      <span className="text-[11px] text-slate-400 font-mono">Weight: {item.weight}%</span>

                      {item.status === 'graded' ? (
                        <Badge className="bg-emerald-600 text-white text-[10px] py-0 px-1.5">
                          Graded: {item.grade}/20
                        </Badge>
                      ) : item.status === 'completed' ? (
                        <Badge variant="outline" className="border-amber-400 text-amber-700 bg-amber-50 text-[10px]">
                          Submitted (In Review)
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="border-slate-300 text-slate-600 text-[10px]">
                          Pending Turn In
                        </Badge>
                      )}
                    </div>

                    <h3 className="text-sm font-bold text-slate-900 dark:text-white">
                      {item.title}
                    </h3>

                    <p className="text-xs text-slate-500 flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      Due: <span className="font-semibold text-slate-700 dark:text-slate-300">{item.due}</span>
                      {item.durationMinutes && <span>&bull; Duration: {item.durationMinutes} mins</span>}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="default"
                    className="text-xs shrink-0 gap-1.5 bg-blue-600 hover:bg-blue-700 text-white"
                    onClick={() => navigate(`/student/learn/${item.courseId}`)}
                  >
                    <span>Open Activity Room</span>
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
};
