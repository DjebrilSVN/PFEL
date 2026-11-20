# Security Architecture & Authorization Specification

> **Document Version**: 1.0.0  
> **Status**: Ready for Architectural Review (Phase 0)  
> **Classification**: Internal University Security Blueprint  
> **Project**: University E-Learning Management System (PFEL LMS)

---

## 1. Threat Modeling & Attack Vectors

The academic LMS environment faces distinct threat vectors, ranging from dishonest students seeking exam advantages to unauthorized privilege escalation:

```
┌─────────────────────────────────────────────────────────────────────────────┐
│                              THREAT VECTORS                                 │
├──────────────────────┬──────────────────────┬───────────────────────────────┤
│ Threat Actor         │ Goal                 │ Potential Attack Vector       │
├──────────────────────┼──────────────────────┼───────────────────────────────┤
│ Compromised Student  │ Alter examination    │ Client timer manipulation,    │
│                      │ score or grade       │ tampering with answer payload,│
│                      │                      │ exploiting frontend route     │
├──────────────────────┼──────────────────────┼───────────────────────────────┤
│ Disgruntled Student  │ Access unreleased    │ Inspecting Network tab for    │
│                      │ exam questions       │ is_correct flags in JSON      │
├──────────────────────┼──────────────────────┼───────────────────────────────┤
│ Unauthorized User    │ Enumerate access keys│ Brute-forcing registration key│
│                      │ to gain enrollment   │ endpoints                     │
├──────────────────────┼──────────────────────┼───────────────────────────────┤
│ Rogue Teacher        │ Overwrite official   │ Modifying grades post-board   │
│                      │ university records   │ deliberation                  │
├──────────────────────┼──────────────────────┼───────────────────────────────┤
│ Counterfeit Verifier │ Forge graduation     │ Altering PDF metadata or      │
│                      │ certificates         │ faking verification URLs      │
└──────────────────────┴──────────────────────┴───────────────────────────────┘
```

---

## 2. Security Defense-in-Depth Model

```mermaid
graph TD
    A["Client (Browser)"] -->|HTTPS / TLS 1.3| B["WAF / CDN Edge (Rate Limiting, CORS)"]
    B --> C["Supabase Auth (JWT Verification & Expiry)"]
    C --> D["Database Gateway (PostgREST / RPC)"]
    D --> E["PostgreSQL Row Level Security (RLS)"]
    E --> F["PostgreSQL Triggers & Check Constraints"]
    D --> G["Supabase Edge Functions (Service Role Isolation)"]
    G --> H["Private Storage (Signed URLs with Short TTL)"]
```

---

## 3. Core Security Pillars

### 3.1 Zero-Trust Client Architecture
- No business logic or authorization check is delegated to the client browser.
- Frontend role guards (e.g. `<RequireRole role="admin">`) merely guide UI rendering and provide smooth redirects; they provide **zero security enforcement**.
- All data queries, insertions, mutations, and status transitions pass through PostgreSQL RLS or `SECURITY DEFINER` stored procedures.

### 3.2 Examination & Assessment Integrity
1. **Authoritative Clock**:
   - The client browser clock is strictly treated as untrusted.
   - When an attempt begins, `server_expires_at` is computed on PostgreSQL via `now() + interval 'X minutes'`.
   - Any answer submitted after `server_expires_at` is rejected at the database level (`CHECK (now() <= server_expires_at)`).
2. **Answer Masking**:
   - Students cannot read the `question_options` table directly with `is_correct` exposed.
   - Examinations are served via a database function `get_assessment_for_student(assessment_id)` which strips `is_correct`, explanations, and grading rubrics from the JSON response.
3. **Autosave Race Prevention**:
   - Autosaved student answers use an atomic `upsert_student_answer` function with row-level locking (`FOR UPDATE`) on the attempt record to prevent duplicate concurrent submissions.

### 3.3 Access Key Cryptography & Abuse Prevention
1. **High Entropy Generation**:
   - Keys follow an uppercase alphanumeric format with formatted dashes: `REG-YYYY-XXXX-XXXX-XXXX` (e.g., `REG-2026-9F8K-4A2D-7B1Q`), providing over $62^{12}$ combinations.
2. **Server-Side Hash Storage**:
   - Plaintext access keys are never stored in raw form. The database stores the cryptographic hash (SHA-256 / Argon2) and display prefix for administrative management.
3. **Rate Limiting & Lockout**:
   - Redemption endpoints enforce IP-based and user-based rate limits (max 5 failed attempts per hour per IP before 30-minute lockout) to prevent brute-force enumeration.
4. **Atomic Redemption**:
   - Code redemption runs in a PostgreSQL transaction with an immediate row lock (`SELECT FOR UPDATE`), incrementing `used_count` and transitioning `status` to `'exhausted'` if `used_count >= max_uses`.

### 3.4 Official Grade Board & Immutability Rules
1. **Three-Phase Grade Lifecycle**:
   - **Phase 1: Draft**: Assigned teachers enter continuous assessment marks.
   - **Phase 2: Submitted**: Teacher submits marks to the Department Academic Board. Grade row is locked from teacher editing.
   - **Phase 3: Deliberated & Published**: Administrator or Dean approves deliberation. Grade becomes strictly immutable (`is_locked = true`).
2. **Tamper Auditing**:
   - Any emergency administrative correction requires an explicit rationale and is permanently logged in `audit_logs` with the actor's identity, timestamp, IP, old grade, and new grade.

### 3.5 Official Certificate Generation & Verification Security
1. **Public Verification Hygiene**:
   - Public endpoint `/verify/:code` calls `verify_certificate_public(p_code)`.
   - Returns strictly non-sensitive metadata: Student First/Last Name, Degree Specialty, Issue Date, Academic Year, and Valid Status.
   - Private personal data (email, date of birth, grade breakdown, matricule) is never exposed publicly.
2. **Private Storage & Watermarking**:
   - Official PDF diplomas are stored in private Supabase Storage buckets.
   - Download access requires student authentication and signed URLs with 15-minute expirations.
   - PDFs feature high-resolution university digital seals, QR codes pointing to the verification URL, and sha256 checksums.

### 3.6 Storage Bucket Access Rules

| Bucket | Privacy | RLS Read Policy | RLS Write Policy |
| :--- | :--- | :--- | :--- |
| `avatars` | Public | Anyone | Authenticated user (`owner = auth.uid()`) |
| `course-thumbnails` | Public | Anyone | Course instructor or Administrator |
| `lesson-documents` | Private | Enrolled students & assigned teachers (via Signed URL) | Course instructor or Administrator |
| `lesson-videos` | Private | Enrolled students (via Signed URL / byte range) | Course instructor or Administrator |
| `student-submissions` | Private | Submitting student & course teacher | Submitting student (before deadline) |
| `official-certificates`| Private | Recipient student (via Signed URL) | System Service Role (Edge Function only) |

---

## 4. Security Incident Response & Audit Logging

The `audit_logs` table records every critical administrative and academic state change:
- `GRADE_MODIFIED`
- `GRADE_PUBLISHED`
- `ROLE_ASSIGNED`
- `ACCESS_CODE_GENERATED`
- `ACCESS_CODE_REVOKED`
- `CERTIFICATE_ISSUED`
- `CERTIFICATE_REVOKED`
- `ACCOUNT_SUSPENDED`

Logs are append-only. No user, including administrators, has `DELETE` or `UPDATE` privileges on `audit_logs`.
