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
        };
      };
      access_codes: {
        Row: {
          id: string;
          code_hash: string;
          display_prefix: string;
          university_id: string;
          target_program_id: string;
          target_academic_year_id: string;
          assigned_role: 'student' | 'teacher';
          max_uses: number;
          used_count: number;
          expires_at: string;
          status: 'active' | 'exhausted' | 'revoked' | 'expired';
          created_by: string;
          created_at: string;
        };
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
          issued_by: string;
          created_at: string;
        };
      };
    };
  };
}
