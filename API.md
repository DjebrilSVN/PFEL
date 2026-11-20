# API Contract & Edge Functions Specification

> **Document Version**: 1.0.0  
> **Status**: Ready for Architectural Review (Phase 0)  
> **Platform**: Supabase PostgREST, PostgreSQL RPCs, Edge Functions  
> **Project**: University E-Learning Management System (PFEL LMS)

---

## 1. API Architecture Overview

The backend uses a three-tier API structure:
1. **Direct PostgREST REST API**: Standard CRUD operations on tables with Row Level Security (e.g. querying enrolled courses, fetching lessons, updating user avatar).
2. **PostgreSQL RPCs (Stored Procedures)**: Complex, transaction-safe, or time-sensitive academic logic (e.g., starting an examination, saving answers, calculating semester averages).
3. **Supabase Edge Functions (Deno / TypeScript)**: High-privilege tasks requiring PDF rendering, cryptographic signing, or external third-party communications.

---

## 2. Remote Procedure Calls (RPC Contract)

### 2.1 Onboarding & Access Keys

#### `rpc/redeem_access_code`
Validates a registration key, assigns the student role, and enrolls the user into their specialty and cohort atomically.
- **Parameters**:
  - `p_code`: `TEXT` (Plaintext key entered by user)
- **Returns**: `JSONB`
  ```json
  {
    "success": true,
    "enrollment_id": "9b1deb4d-3b7d-4bad-9bdd-2b0d7b3dcb6d",
    "program_name": "Master 2 - Intelligence Artificielle et Applications",
    "academic_year": "2026-2027"
  }
  ```
- **Error Codes**: `CODE_INVALID`, `CODE_EXPIRED`, `CODE_EXHAUSTED`, `ALREADY_ENROLLED`.

---

### 2.2 Examination Engine

#### `rpc/start_assessment_attempt`
Initializes an examination attempt, generates the authoritative server countdown clock, and returns questions without answers.
- **Parameters**:
  - `p_assessment_id`: `UUID`
- **Returns**: `JSONB`
  ```json
  {
    "attempt_id": "c1f7a0b3-...",
    "started_at": "2026-11-20T16:00:00Z",
    "server_expires_at": "2026-11-20T17:00:00Z",
    "duration_minutes": 60,
    "questions": [
      {
        "id": "q1-uuid",
        "type": "single_choice",
        "prompt": "What is the primary role of PostgreSQL Row Level Security?",
        "points": 2.0,
        "options": [
          { "id": "opt-1", "text": "Frontend styling" },
          { "id": "opt-2", "text": "Database-level access control" }
        ]
      }
    ]
  }
  ```

#### `rpc/save_assessment_answer`
Autosaves or updates a student's answer before the server expiration timestamp.
- **Parameters**:
  - `p_attempt_id`: `UUID`
  - `p_question_id`: `UUID`
  - `p_selected_option_ids`: `UUID[]` (nullable)
  - `p_text_response`: `TEXT` (nullable)
- **Returns**: `JSONB` (`{ "status": "saved", "timestamp": "2026-11-20T16:15:30Z" }`)
- **Error Codes**: `ATTEMPT_EXPIRED`, `ATTEMPT_ALREADY_SUBMITTED`, `UNAUTHORIZED`.

#### `rpc/submit_assessment_attempt`
Finalizes the attempt, auto-grades objective questions, and queues subjective questions for teacher grading.
- **Parameters**:
  - `p_attempt_id`: `UUID`
- **Returns**: `JSONB`
  ```json
  {
    "status": "submitted",
    "auto_graded_score": 14.5,
    "pending_manual_grading": false,
    "submitted_at": "2026-11-20T16:55:00Z"
  }
  ```

---

### 2.3 Academic Calculations & Progression

#### `rpc/calculate_module_grade`
Computes the official module average based on continuous assessment weights and final exam marks.
- **Parameters**:
  - `p_student_id`: `UUID`
  - `p_module_id`: `UUID`
  - `p_academic_year_id`: `UUID`
- **Returns**:
  ```json
  {
    "continuous_assessment": 14.00,
    "exam_grade": 12.00,
    "final_grade": 12.80,
    "credits_earned": 4.0,
    "validation_status": "validated"
  }
  ```

#### `rpc/calculate_semester_results`
Evaluates semester progression: applies module coefficients, verifies the 10/20 threshold, tests elimination marks, and allocates ECTS credits.
- **Parameters**:
  - `p_student_id`: `UUID`
  - `p_semester_id`: `UUID`
  - `p_academic_year_id`: `UUID`
- **Returns**:
  ```json
  {
    "weighted_average": 12.45,
    "total_credits_earned": 30.0,
    "is_validated": true,
    "decision": "admitted"
  }
  ```

---

### 2.4 Official Certificates & Verification

#### `rpc/verify_certificate_public`
Publicly callable endpoint returning non-PII verification data.
- **Parameters**:
  - `p_verification_code`: `TEXT`
- **Returns**:
  ```json
  {
    "is_valid": true,
    "certificate_number": "UNIV-CERT-2026-M2IAA-0042",
    "recipient_name": "Djebril M. CHENNOUFI",
    "degree_title": "Master 2 en Informatique (IAA)",
    "issue_date": "2026-06-30",
    "institution_name": "Université des Sciences et de la Technologie"
  }
  ```

---

## 3. Edge Functions

### 1. `generate-certificate-pdf`
- **Trigger**: Called by Admin when approving graduation or course certification.
- **Execution**: Renders high-resolution vector PDF using headless Chromium / PDFKit with university seal, dynamic QR code pointing to `/verify/:code`, and cryptographic signature hash.
- **Output**: Stores binary in private bucket `official-certificates/{certificate_id}.pdf` and updates `pdf_storage_path`.

### 2. `export-academic-transcript`
- **Trigger**: Student or Admin clicks "Download Official Transcript".
- **Execution**: Aggregates all validated semesters, module credits, and department signatures into a multi-page authenticated PDF report.

---

## 4. Realtime Channels

- `channel:user:{user_id}:notifications` — Instant push notifications for exam grades, submission feedbacks, and urgent institutional alerts.
- `channel:assessment:{assessment_id}:proctor` — Teacher live dashboard tracking student connection state and autosave pulses during live exams.
