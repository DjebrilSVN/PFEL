export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      universities: {
        Row: {
          id: string;
          name: string;
          code: string;
          logo_url: string | null;
          official_seal_url: string | null;
          country: string;
          grading_system: '20_point' | '4_gpa' | 'percentage' | 'ects_letter';
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['universities']['Row']>;
        Update: Partial<Database['public']['Tables']['universities']['Row']>;
      };
      profiles: {
        Row: {
          id: string;
          university_id: string;
          email: string;
          full_name: string;
          first_name: string;
          last_name: string;
          avatar_url: string | null;
          student_id_number: string | null;
          phone: string | null;
          account_status: 'pending' | 'active' | 'suspended' | 'archived';
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['profiles']['Row']>;
        Update: Partial<Database['public']['Tables']['profiles']['Row']>;
      };
      roles: {
        Row: {
          id: string;
          name: 'student' | 'teacher' | 'admin' | 'super_admin';
          description: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['roles']['Row']>;
        Update: Partial<Database['public']['Tables']['roles']['Row']>;
      };
      permissions: {
        Row: {
          id: string;
          code: string;
          category: string;
          description: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['permissions']['Row']>;
        Update: Partial<Database['public']['Tables']['permissions']['Row']>;
      };
      role_permissions: {
        Row: {
          role_id: string;
          permission_id: string;
        };
        Insert: Database['public']['Tables']['role_permissions']['Row'];
        Update: Partial<Database['public']['Tables']['role_permissions']['Row']>;
      };
      user_roles: {
        Row: {
          user_id: string;
          role_id: string;
          assigned_at: string;
        };
        Insert: Partial<Database['public']['Tables']['user_roles']['Row']>;
        Update: Partial<Database['public']['Tables']['user_roles']['Row']>;
      };
      audit_logs: {
        Row: {
          id: number;
          university_id: string;
          actor_id: string | null;
          action: string;
          entity_type: string;
          entity_id: string;
          old_values: Json | null;
          new_values: Json | null;
          ip_address: string | null;
          user_agent: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['audit_logs']['Row']>;
        Update: Partial<Database['public']['Tables']['audit_logs']['Row']>;
      };
      faculties: {
        Row: {
          id: string;
          university_id: string;
          name: string;
          code: string;
          dean_profile_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['faculties']['Row']>;
        Update: Partial<Database['public']['Tables']['faculties']['Row']>;
      };
      departments: {
        Row: {
          id: string;
          faculty_id: string;
          name: string;
          code: string;
          head_profile_id: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['departments']['Row']>;
        Update: Partial<Database['public']['Tables']['departments']['Row']>;
      };
      academic_programs: {
        Row: {
          id: string;
          department_id: string;
          name: string;
          code: string;
          degree_type: 'licence' | 'master' | 'doctorate' | 'engineer';
          duration_years: number;
          total_credits_required: number;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['academic_programs']['Row']>;
        Update: Partial<Database['public']['Tables']['academic_programs']['Row']>;
      };
      specialties: {
        Row: {
          id: string;
          academic_program_id: string;
          name: string;
          code: string;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['specialties']['Row']>;
        Update: Partial<Database['public']['Tables']['specialties']['Row']>;
      };
      academic_years: {
        Row: {
          id: string;
          university_id: string;
          label: string;
          start_date: string;
          end_date: string;
          is_current: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['academic_years']['Row']>;
        Update: Partial<Database['public']['Tables']['academic_years']['Row']>;
      };
      academic_levels: {
        Row: {
          id: string;
          specialty_id: string;
          code: string;
          name: string;
          year_order: number;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['academic_levels']['Row']>;
        Update: Partial<Database['public']['Tables']['academic_levels']['Row']>;
      };
      semesters: {
        Row: {
          id: string;
          academic_level_id: string;
          code: string;
          name: string;
          start_date: string | null;
          end_date: string | null;
          required_credits: number;
          is_grades_published: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['semesters']['Row']>;
        Update: Partial<Database['public']['Tables']['semesters']['Row']>;
      };
      modules: {
        Row: {
          id: string;
          semester_id: string;
          department_id: string;
          name: string;
          code: string;
          credits: number;
          coefficient: number;
          passing_grade: number;
          is_compensable: boolean;
          has_elimination_mark: boolean;
          elimination_mark: number;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['modules']['Row']>;
        Update: Partial<Database['public']['Tables']['modules']['Row']>;
      };
      module_prerequisites: {
        Row: {
          module_id: string;
          prerequisite_module_id: string;
          min_grade: number;
        };
        Insert: Database['public']['Tables']['module_prerequisites']['Row'];
        Update: Partial<Database['public']['Tables']['module_prerequisites']['Row']>;
      };
      student_enrollments: {
        Row: {
          id: string;
          student_id: string;
          specialty_id: string;
          academic_year_id: string;
          academic_level_id: string;
          status: 'enrolled' | 'completed' | 'repeated' | 'withdrawn' | 'suspended';
          enrolled_at: string;
        };
        Insert: Partial<Database['public']['Tables']['student_enrollments']['Row']>;
        Update: Partial<Database['public']['Tables']['student_enrollments']['Row']>;
      };
      teacher_assignments: {
        Row: {
          id: string;
          teacher_id: string;
          module_id: string;
          academic_year_id: string;
          role_in_module: 'coordinator' | 'lecturer' | 'lab_instructor' | 'teaching_assistant';
          assigned_at: string;
        };
        Insert: Partial<Database['public']['Tables']['teacher_assignments']['Row']>;
        Update: Partial<Database['public']['Tables']['teacher_assignments']['Row']>;
      };
      access_codes: {
        Row: {
          id: string;
          code_hash: string;
          display_prefix: string;
          university_id: string;
          target_program_id: string;
          target_academic_year_id: string;
          target_specialty_id: string | null;
          target_level_id: string | null;
          assigned_role: 'student' | 'teacher';
          max_uses: number;
          used_count: number;
          expires_at: string;
          status: 'active' | 'exhausted' | 'revoked' | 'expired';
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['access_codes']['Row']>;
        Update: Partial<Database['public']['Tables']['access_codes']['Row']>;
      };
      access_code_redemptions: {
        Row: {
          id: string;
          access_code_id: string;
          user_id: string;
          redeemed_at: string;
          ip_address: string | null;
        };
        Insert: Partial<Database['public']['Tables']['access_code_redemptions']['Row']>;
        Update: Partial<Database['public']['Tables']['access_code_redemptions']['Row']>;
      };
      courses: {
        Row: {
          id: string;
          module_id: string;
          academic_year_id: string;
          title: string;
          slug: string;
          description: string | null;
          thumbnail_url: string | null;
          lead_teacher_id: string | null;
          status: 'draft' | 'review' | 'published' | 'archived';
          published_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['courses']['Row']>;
        Update: Partial<Database['public']['Tables']['courses']['Row']>;
      };
      course_sections: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          order_index: number;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['course_sections']['Row']>;
        Update: Partial<Database['public']['Tables']['course_sections']['Row']>;
      };
      lessons: {
        Row: {
          id: string;
          section_id: string;
          title: string;
          type: 'video' | 'pdf' | 'slide' | 'rich_text' | 'interactive' | 'exercise';
          order_index: number;
          content_body: string | null;
          media_storage_path: string | null;
          media_duration_seconds: number | null;
          document_page_count: number | null;
          is_free_preview: boolean;
          is_published: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['lessons']['Row']>;
        Update: Partial<Database['public']['Tables']['lessons']['Row']>;
      };
      lesson_resources: {
        Row: {
          id: string;
          lesson_id: string;
          title: string;
          file_storage_path: string;
          file_type: string;
          file_size_bytes: number;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['lesson_resources']['Row']>;
        Update: Partial<Database['public']['Tables']['lesson_resources']['Row']>;
      };
      lesson_progress: {
        Row: {
          id: string;
          student_id: string;
          lesson_id: string;
          is_completed: boolean;
          last_position_seconds: number;
          last_page_read: number;
          total_time_spent_seconds: number;
          completed_at: string | null;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['lesson_progress']['Row']>;
        Update: Partial<Database['public']['Tables']['lesson_progress']['Row']>;
      };
      bookmarks: {
        Row: {
          id: string;
          student_id: string;
          lesson_id: string;
          title: string | null;
          note: string | null;
          timestamp_or_page: number | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['bookmarks']['Row']>;
        Update: Partial<Database['public']['Tables']['bookmarks']['Row']>;
      };
      question_banks: {
        Row: {
          id: string;
          module_id: string;
          title: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['question_banks']['Row']>;
        Update: Partial<Database['public']['Tables']['question_banks']['Row']>;
      };
      questions: {
        Row: {
          id: string;
          question_bank_id: string;
          prompt: string;
          type: 'single_choice' | 'multiple_choice' | 'true_false' | 'short_answer' | 'long_answer' | 'numeric' | 'matching' | 'code';
          points: number;
          difficulty: 'easy' | 'medium' | 'hard';
          explanation: string | null;
          attachment_url: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['questions']['Row']>;
        Update: Partial<Database['public']['Tables']['questions']['Row']>;
      };
      question_options: {
        Row: {
          id: string;
          question_id: string;
          option_text: string;
          is_correct: boolean;
          explanation: string | null;
          order_index: number;
        };
        Insert: Partial<Database['public']['Tables']['question_options']['Row']>;
        Update: Partial<Database['public']['Tables']['question_options']['Row']>;
      };
      assessments: {
        Row: {
          id: string;
          course_id: string;
          title: string;
          type: 'quiz' | 'exam' | 'assignment';
          academic_category: 'continuous_assessment' | 'final_exam' | 're_sit_exam' | 'lab_evaluation';
          weight_percentage: number;
          duration_minutes: number | null;
          max_attempts: number;
          passing_score: number;
          start_window: string | null;
          end_window: string | null;
          randomize_questions: boolean;
          randomize_options: boolean;
          feedback_release_policy: 'instant' | 'after_deadline' | 'after_grading' | 'never';
          status: 'draft' | 'published' | 'in_progress' | 'concluded' | 'graded';
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['assessments']['Row']>;
        Update: Partial<Database['public']['Tables']['assessments']['Row']>;
      };
      assessment_questions: {
        Row: {
          assessment_id: string;
          question_id: string;
          points_override: number | null;
          order_index: number;
        };
        Insert: Database['public']['Tables']['assessment_questions']['Row'];
        Update: Partial<Database['public']['Tables']['assessment_questions']['Row']>;
      };
      assessment_attempts: {
        Row: {
          id: string;
          assessment_id: string;
          student_id: string;
          attempt_number: number;
          started_at: string;
          server_expires_at: string;
          submitted_at: string | null;
          score: number | null;
          percentage: number | null;
          is_passed: boolean | null;
          status: 'in_progress' | 'submitted' | 'timed_out' | 'graded' | 'voided';
        };
        Insert: Partial<Database['public']['Tables']['assessment_attempts']['Row']>;
        Update: Partial<Database['public']['Tables']['assessment_attempts']['Row']>;
      };
      student_answers: {
        Row: {
          id: string;
          attempt_id: string;
          question_id: string;
          selected_option_ids: string[] | null;
          text_response: string | null;
          file_submission_path: string | null;
          marks_awarded: number | null;
          is_graded: boolean;
          grader_id: string | null;
          grader_feedback: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['student_answers']['Row']>;
        Update: Partial<Database['public']['Tables']['student_answers']['Row']>;
      };
      module_grades: {
        Row: {
          id: string;
          student_id: string;
          module_id: string;
          academic_year_id: string;
          continuous_assessment_grade: number | null;
          exam_grade: number | null;
          re_sit_grade: number | null;
          final_grade: number;
          credits_earned: number;
          validation_status: 'pending' | 'validated' | 'compensated' | 'failed' | 're_sit';
          is_locked: boolean;
          approved_by: string | null;
          approved_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['module_grades']['Row']>;
        Update: Partial<Database['public']['Tables']['module_grades']['Row']>;
      };
      semester_results: {
        Row: {
          id: string;
          student_id: string;
          semester_id: string;
          academic_year_id: string;
          weighted_average: number;
          total_credits_earned: number;
          is_validated: boolean;
          decision: 'pending' | 'admitted' | 'admitted_with_debts' | 'failed' | 're_sit';
          deliberation_date: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: Partial<Database['public']['Tables']['semester_results']['Row']>;
        Update: Partial<Database['public']['Tables']['semester_results']['Row']>;
      };
      certificate_templates: {
        Row: {
          id: string;
          university_id: string;
          title: string;
          type: 'degree' | 'transcript' | 'course_completion' | 'honor_roll';
          html_template: string;
          signatory_title_1: string;
          signatory_title_2: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['certificate_templates']['Row']>;
        Update: Partial<Database['public']['Tables']['certificate_templates']['Row']>;
      };
      certificates: {
        Row: {
          id: string;
          university_id: string;
          template_id: string;
          student_id: string;
          certificate_number: string;
          verification_code: string;
          title: string;
          degree_specialty: string;
          issue_date: string;
          pdf_storage_path: string;
          status: 'draft' | 'approved' | 'issued' | 'revoked';
          revocation_reason: string | null;
          issued_by: string | null;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['certificates']['Row']>;
        Update: Partial<Database['public']['Tables']['certificates']['Row']>;
      };
      announcements: {
        Row: {
          id: string;
          university_id: string;
          author_id: string | null;
          scope: 'university' | 'faculty' | 'department' | 'specialty' | 'module' | 'course';
          target_entity_id: string | null;
          title: string;
          content: string;
          is_pinned: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['announcements']['Row']>;
        Update: Partial<Database['public']['Tables']['announcements']['Row']>;
      };
      notifications: {
        Row: {
          id: string;
          user_id: string;
          title: string;
          message: string;
          type: 'exam_due' | 'grade_published' | 'announcement' | 'certificate_ready' | 'enrollment';
          action_url: string | null;
          is_read: boolean;
          created_at: string;
        };
        Insert: Partial<Database['public']['Tables']['notifications']['Row']>;
        Update: Partial<Database['public']['Tables']['notifications']['Row']>;
      };
    };
  };
}
