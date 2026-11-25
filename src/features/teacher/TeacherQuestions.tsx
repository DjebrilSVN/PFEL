import React, { useState, useEffect } from 'react';
import {
  PlusCircle,
  Search,
  HelpCircle,
  Edit3,
  Trash2,
  CheckCircle2,
  Layers,
  AlertCircle,
  FileQuestion,
  BookOpen,
  Sparkles,
} from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { useTeacher } from '@/features/teacher/TeacherContext';
import { academicService } from '@/services/academicService';

interface QuestionItem {
  id: string;
  courseId: string;
  prompt: string;
  type: string;
  points: number;
  category: string;
  difficulty: 'Easy' | 'Medium' | 'Hard';
  explanation?: string;
}

const QUESTION_TYPES = [
  'Multiple Choice',
  'Short Answer',
  'Code / Query',
  'True / False',
];

const DIFFICULTY_LEVELS: Array<'Easy' | 'Medium' | 'Hard'> = ['Easy', 'Medium', 'Hard'];

export const TeacherQuestions: React.FC = () => {
  const { courses, activeCourse, activeCourseId, setActiveCourseId } = useTeacher();
  const [searchTerm, setSearchTerm] = useState('');
  const [questionsList, setQuestionsList] = useState<QuestionItem[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingQuestion, setEditingQuestion] = useState<QuestionItem | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  // Delete Dialog State
  const [deletingQuestion, setDeletingQuestion] = useState<QuestionItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Form Fields
  const [prompt, setPrompt] = useState('');
  const [type, setType] = useState('Multiple Choice');
  const [points, setPoints] = useState(2.0);
  const [difficulty, setDifficulty] = useState<'Easy' | 'Medium' | 'Hard'>('Medium');
  const [category, setCategory] = useState('');
  const [explanation, setExplanation] = useState('');

  const loadQuestions = async () => {
    try {
      const data = await academicService.getQuestionsFromDB();
      setQuestionsList(data as QuestionItem[]);
    } catch (e) {
      console.warn('Failed to fetch questions:', e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const openCreateModal = () => {
    setEditingQuestion(null);
    setPrompt('');
    setType('Multiple Choice');
    setPoints(2.0);
    setDifficulty('Medium');
    setCategory(activeCourse.title || 'General');
    setExplanation('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const openEditModal = (q: QuestionItem) => {
    setEditingQuestion(q);
    setPrompt(q.prompt);
    setType(q.type || 'Short Answer');
    setPoints(q.points || 2.0);
    setDifficulty(q.difficulty || 'Medium');
    setCategory(q.category || activeCourse.title || 'General');
    setExplanation(q.explanation || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSaveQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) {
      setFormError('Question prompt cannot be empty.');
      return;
    }

    setIsSaving(true);
    setFormError(null);

    try {
      if (editingQuestion) {
        // Update existing question
        const res = await academicService.updateQuestionInDB(editingQuestion.id, {
          prompt: prompt.trim(),
          points: Number(points) || 2.0,
          difficulty,
          type,
          explanation: explanation.trim(),
        });

        if (res.success) {
          setFeedback({ type: 'success', message: 'Question successfully updated in question bank.' });
          setIsModalOpen(false);
          await loadQuestions();
        } else {
          setFormError(res.error || 'Failed to update question in database.');
        }
      } else {
        // Create new question
        const res = await academicService.createQuestionInDB(
          activeCourseId,
          prompt.trim(),
          Number(points) || 2.0,
          category.trim() || activeCourse.title,
          difficulty,
          type,
          explanation.trim()
        );

        if (res.success) {
          setFeedback({ type: 'success', message: `New question added to ${activeCourse.code} question bank!` });
          setIsModalOpen(false);
          await loadQuestions();
        } else {
          setFormError(res.error || 'Failed to insert question into database.');
        }
      }
    } catch (err: any) {
      setFormError(err?.message || 'An unexpected error occurred while saving.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteQuestion = async () => {
    if (!deletingQuestion) return;
    setIsDeleting(true);

    try {
      const res = await academicService.deleteQuestionInDB(deletingQuestion.id);
      if (res.success) {
        setFeedback({ type: 'success', message: 'Question permanently deleted from database.' });
        setDeletingQuestion(null);
        await loadQuestions();
      } else {
        setFeedback({ type: 'error', message: res.error || 'Failed to delete question from database.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err?.message || 'An unexpected error occurred while deleting.' });
    } finally {
      setIsDeleting(false);
    }
  };

  // Questions filtered by active course
  const courseQuestions = questionsList.filter((q) => q.courseId === activeCourseId);
  const filteredQuestions = courseQuestions.filter((q) =>
    q.prompt.toLowerCase().includes(searchTerm.toLowerCase()) ||
    q.category.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Top Multi-Course Switcher Strip */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-3 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Question Bank Course:
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {courses.map((course) => {
              const isSelected = course.id === activeCourseId;
              const count = questionsList.filter((q) => q.courseId === course.id).length;
              return (
                <button
                  key={course.id}
                  onClick={() => setActiveCourseId(course.id)}
                  className={`flex items-center space-x-2 px-3 py-1.5 rounded-xl text-xs font-medium transition-all ${
                    isSelected
                      ? 'bg-amber-600 text-white font-bold shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span>{course.code}</span>
                  <span className="opacity-80 font-normal truncate max-w-[130px] hidden md:inline">
                    &bull; {course.title}
                  </span>
                  <Badge
                    variant={isSelected ? 'outline' : 'secondary'}
                    className={`text-[10px] ml-1 px-1.5 py-0 h-4 ${isSelected ? 'border-white text-white' : ''}`}
                  >
                    {count} items
                  </Badge>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Page Header */}
      <div className="border-b pb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono font-bold text-xs bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-900 dark:text-white">
              {activeCourse.code}
            </span>
            <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
              Question Bank &bull; {activeCourse.title}
            </h1>
          </div>
          <p className="text-sm text-slate-500 mt-1">
            Reusable questions, exercises, and timed examination problems stored in official database.
          </p>
        </div>

        <Button
          size="sm"
          variant="default"
          onClick={openCreateModal}
          className="gap-1.5 text-xs font-semibold bg-amber-600 hover:bg-amber-700 text-white shadow-sm"
        >
          <PlusCircle className="h-4 w-4" />
          <span>Create New Question</span>
        </Button>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl text-xs font-medium flex items-center justify-between border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/40 dark:text-emerald-300 dark:border-emerald-800'
              : 'bg-red-50 text-red-800 border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800'
          }`}
        >
          <div className="flex items-center gap-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            ) : (
              <AlertCircle className="h-4 w-4 shrink-0 text-red-600" />
            )}
            <span>{feedback.message}</span>
          </div>
          <button
            onClick={() => setFeedback(null)}
            className="text-xs underline hover:opacity-80"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Filter and Search */}
      <div className="flex gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <Input
            placeholder={`Search ${activeCourse.code} question prompts or categories...`}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="pl-9 text-xs"
          />
        </div>
      </div>

      {/* Questions List */}
      <div className="space-y-3">
        {loading ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            Loading questions from database...
          </div>
        ) : filteredQuestions.length === 0 ? (
          <div className="p-10 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-800 space-y-3 bg-white/50 dark:bg-slate-900/50">
            <FileQuestion className="h-8 w-8 text-slate-400 mx-auto" />
            <div className="space-y-1">
              <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                {searchTerm
                  ? `No questions found matching "${searchTerm}".`
                  : `No questions created for ${activeCourse.code} yet.`}
              </p>
              <p className="text-[11px] text-slate-500">
                Create reusable questions to build exam banks and continuous assessment tests.
              </p>
            </div>
            {!searchTerm && (
              <Button
                size="sm"
                onClick={openCreateModal}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>Create First Question</span>
              </Button>
            )}
          </div>
        ) : (
          filteredQuestions.map((q) => (
            <Card
              key={q.id}
              className="p-4 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 transition-colors shadow-sm bg-white dark:bg-slate-900"
            >
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div className="space-y-1.5 flex-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="outline" className="text-[10px] font-mono">
                      {q.type}
                    </Badge>
                    <span className="text-xs text-slate-500 font-medium">
                      {q.category} &bull; {q.points.toFixed(1)} pts
                    </span>
                    <Badge
                      variant={
                        q.difficulty === 'Easy'
                          ? 'success'
                          : q.difficulty === 'Medium'
                          ? 'secondary'
                          : 'destructive'
                      }
                      className="text-[10px] py-0 px-1.5 h-4"
                    >
                      {q.difficulty}
                    </Badge>
                  </div>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-white leading-relaxed">
                    {q.prompt}
                  </h3>
                  {q.explanation && (
                    <p className="text-xs text-slate-500 dark:text-slate-400 pt-0.5 line-clamp-2">
                      <span className="font-semibold text-slate-600 dark:text-slate-300">Rubric / Solution:</span>{' '}
                      {q.explanation}
                    </p>
                  )}
                </div>

                <div className="flex items-center space-x-1 shrink-0">
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-500 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950"
                    title="Edit Question"
                    onClick={() => openEditModal(q)}
                  >
                    <Edit3 className="h-4 w-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-slate-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950"
                    title="Delete Question"
                    onClick={() => setDeletingQuestion(q)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          ))
        )}
      </div>

      {/* Create / Edit Question Modal */}
      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="sm:max-w-xl">
          <form onSubmit={handleSaveQuestion}>
            <DialogHeader>
              <DialogTitle className="text-lg font-bold flex items-center gap-2">
                <FileQuestion className="h-5 w-5 text-amber-600" />
                <span>{editingQuestion ? 'Edit Question' : 'Create New Question'}</span>
              </DialogTitle>
              <DialogDescription className="text-xs">
                Question will be stored in the official question bank for{' '}
                <span className="font-semibold text-amber-600">{activeCourse.code} &bull; {activeCourse.title}</span>.
              </DialogDescription>
            </DialogHeader>

            {formError && (
              <div className="mt-3 p-3 rounded-lg text-xs font-medium bg-red-50 text-red-700 border border-red-200 dark:bg-red-950/40 dark:text-red-300 dark:border-red-800 flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-red-500" />
                <span>{formError}</span>
              </div>
            )}

            <div className="space-y-4 py-4 text-xs">
              {/* Prompt */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Question Prompt *
                </label>
                <textarea
                  rows={3}
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder="e.g. In Hexagonal Architecture, which component is strictly forbidden from depending on infrastructure details?"
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  required
                />
              </div>

              {/* Type & Difficulty Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Question Type
                  </label>
                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-sm"
                  >
                    {QUESTION_TYPES.map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Difficulty Level
                  </label>
                  <select
                    value={difficulty}
                    onChange={(e) => setDifficulty(e.target.value as any)}
                    className="w-full rounded-md border border-input bg-background px-3 py-2 text-xs shadow-sm"
                  >
                    {DIFFICULTY_LEVELS.map((d) => (
                      <option key={d} value={d}>
                        {d}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Points (Weight)
                  </label>
                  <Input
                    type="number"
                    min="0.5"
                    max="20"
                    step="0.5"
                    value={points}
                    onChange={(e) => setPoints(parseFloat(e.target.value) || 1)}
                    className="text-xs h-9"
                    required
                  />
                </div>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Topic / Pedagogical Category
                </label>
                <Input
                  type="text"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. Software Architecture & Design"
                  className="text-xs h-9"
                />
              </div>

              {/* Model Answer / Rubric */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Model Answer / Solution Rubric (Optional)
                </label>
                <textarea
                  rows={2}
                  value={explanation}
                  onChange={(e) => setExplanation(e.target.value)}
                  placeholder="Expected answer or grading rubric guidelines..."
                  className="w-full rounded-md border border-input bg-transparent px-3 py-2 text-xs shadow-sm placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
            </div>

            <DialogFooter className="gap-2 sm:gap-0">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setIsModalOpen(false)}
                className="text-xs"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={isSaving}
                className="bg-amber-600 hover:bg-amber-700 text-white text-xs gap-1.5 shadow-sm"
              >
                <PlusCircle className="h-3.5 w-3.5" />
                <span>{isSaving ? 'Saving to Database...' : editingQuestion ? 'Update Question' : 'Save Question to Bank'}</span>
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={!!deletingQuestion} onOpenChange={(open) => !open && setDeletingQuestion(null)}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="text-base font-bold text-red-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" />
              <span>Delete Question</span>
            </DialogTitle>
            <DialogDescription className="text-xs">
              Are you sure you want to permanently delete this question from the question bank?
            </DialogDescription>
          </DialogHeader>

          {deletingQuestion && (
            <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-900 border text-xs text-slate-700 dark:text-slate-300 font-medium">
              &ldquo;{deletingQuestion.prompt}&rdquo;
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setDeletingQuestion(null)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              size="sm"
              disabled={isDeleting}
              onClick={handleDeleteQuestion}
              className="bg-red-600 hover:bg-red-700 text-white text-xs shadow-sm"
            >
              <span>{isDeleting ? 'Deleting...' : 'Confirm Delete'}</span>
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
};
