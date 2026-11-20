# Local Development & Engineering Guide

> **Document Version**: 1.0.0  
> **Status**: Ready for Architectural Review (Phase 0)  
> **Project**: University E-Learning Management System (PFEL LMS)

---

## 1. Prerequisites

Ensure the following tools are installed on your local workstation:
- **Node.js**: `v20.x` or `v22.x LTS` (`v22.18.0` verified)
- **Package Manager**: `npm` (`10.x+`) or `pnpm`
- **Git**: `2.40+`
- **Docker Desktop**: Required for local Supabase emulator
- **Supabase CLI**: Recommended for local PostgreSQL migration management

---

## 2. Environment Variables Specification

Create a `.env` file in the project root:

```env
# Frontend Client Configuration (Safe for Browser)
VITE_SUPABASE_URL=http://127.0.0.1:54321
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
VITE_APP_ENV=development
VITE_APP_NAME="University PFEL LMS"
VITE_DEFAULT_UNIVERSITY_CODE="USTHB"

# Optional External Media Delivery (Video Streaming)
VITE_MEDIA_STREAM_PROVIDER=supabase # Options: 'supabase' | 'cloudflare_stream' | 'external'
```

> **Security Warning**: Never place the `SUPABASE_SERVICE_ROLE_KEY` or database connection strings inside client-accessible `.env` files. Privileged keys belong strictly in Edge Function environment variables.

---

## 3. Database Migration Workflow

We use SQL-based versioned migrations stored under `supabase/migrations/`:

```bash
# Initialize local Supabase instance
supabase start

# Create a new versioned migration file
supabase migration new init_academic_schema

# Apply migrations locally
supabase db reset

# Seed development database with academic dummy data
supabase db seed
```

---

## 4. Coding Standards & Conventions

### TypeScript Guidelines
- Strict mode is mandatory (`"strict": true` in `tsconfig.json`).
- Avoid using `any` or loose type assertions. All database responses should be typed via generated Supabase types (`types/database.types.ts`).

### React & Component Patterns
- All UI components live in `src/components/ui/` and leverage Tailwind utility classes combined via `cn(...)`.
- Business features are segregated by domain under `src/features/<feature-name>/`.
- Server state fetching must use **TanStack Query custom hooks** (e.g. `useCourseLessons`, `useStudentGrades`). Never perform naked `useEffect` API fetches in page components.

### Git Commit Conventions
Follow Conventional Commits:
- `feat(courses): add lesson completion timestamp tracking`
- `fix(exam): enforce server time check on autosave rpc`
- `docs(arch): update academic progression sequence diagram`
- `test(rls): add grade tampering permission test`
