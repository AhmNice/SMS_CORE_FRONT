# School Management System (SMS) MVP Implementation Roadmap

## Project Scope and Delivery Model

- Product type: Single-school deployment per installation (not multi-tenant SaaS)
- Deployment model: Separate frontend, backend, and PostgreSQL database per school
- Target market: Private secondary schools in Nigeria
- MVP priorities:
  - Student management
  - Result management
  - Report cards and broadsheets
  - PIN-based result checking
  - Fees management (manual payment recording + receipts)
  - Printable operational documents

## Recommended Repository and Module Structure

```text
sms-core/
  backend/
    src/
      modules/
        auth/
        users/
        settings/
        sessions/
        classes/
        subjects/
        teachers/
        students/
        results/
        broadsheets/
        pins/
        fees/
        receipts/
        uploads/
        audit/
      common/
        middleware/
        validation/
        errors/
        permissions/
        utils/
      prisma/
        schema.prisma
  frontend/
    src/
      app/
      pages/
      modules/
        auth/
        settings/
        students/
        results/
        fees/
        print/
      store/
      services/
      components/
```

## Core Architecture Decisions (MVP)

- Backend: Node.js + Express.js + TypeScript (feature modules, service/repository pattern)
- Database: PostgreSQL + Prisma ORM (strict relational constraints, soft-delete where needed)
- Frontend: React + Tailwind CSS + Zustand (module-level state slices)
- Auth: Email/username + password login, short-lived access token + refresh token (HTTP-only cookie)
- Authorization: Role-based access control (`ADMIN`, `TEACHER`, `STUDENT`) with permission matrix
- Validation: `zod` or `Joi` request schema validation at controller boundary
- Printing/PDF: Server-rendered HTML templates converted to PDF (Puppeteer or Playwright)
- File uploads: Controlled MIME/size validation, deterministic naming, storage abstraction (local disk first, optional S3 later)
- Auditing: Action logs for sensitive operations (results, fees, settings, PINs)

## API Conventions (Apply Across All Phases)

- Base path: `/api/v1`
- Error envelope: `{ success: false, error: { code, message, details? } }`
- Success envelope: `{ success: true, data, meta? }`
- Pagination: `page`, `limit`, `total`, `hasNext`
- Idempotency for critical create actions where possible (`X-Idempotency-Key`)
- Request tracing: `X-Request-Id` in logs and response headers

---

## Phase 0 - Foundation and Architecture

**Goal:** Set up production-ready project skeleton, CI quality gates, base database schema, and operational conventions.

| ID      | Task                                                                                           | Acceptance Criteria                                                                       |
| ------- | ---------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| FND-0.1 | Initialize backend project with Express + TypeScript + Prisma + lint/format scripts            | `npm run build`, `npm run lint`, `npm run test` execute successfully in CI and locally    |
| FND-0.2 | Initialize frontend project with React + Vite + Tailwind + Zustand                             | Frontend starts with `npm run dev`, build succeeds, Tailwind and Zustand configured       |
| FND-0.3 | Define backend module boundaries and folder conventions (`modules/*`, `common/*`)              | All starter modules compile with standardized controller/service/repository interfaces    |
| FND-0.4 | Set up environment configuration loader and validation (`.env` schema)                         | App fails fast with clear errors when required env vars are missing/invalid               |
| FND-0.5 | Configure centralized error handling and structured logger                                     | All uncaught app errors return standardized error envelope and are logged with request ID |
| FND-0.6 | Create initial Prisma schema for shared entities (`User`, `Role`, `AuditLog`, `SchoolProfile`) | Prisma migration runs cleanly and tables are created with required indexes/constraints    |
| FND-0.7 | Add health/readiness endpoints and DB connectivity checks                                      | `/health` and `/ready` return expected status; readiness fails when DB is unavailable     |
| FND-0.8 | Set up CI pipeline (install, lint, test, build) for frontend and backend                       | PR build fails on lint/test/build errors and passes on clean branch                       |
| FND-0.9 | Create initial seed flow for first admin user and default school config                        | Fresh environment can be bootstrapped with one command and admin can log in               |

---

## Phase 1 - Authentication, Sessions, and Role Permissions

**Goal:** Deliver secure authentication and enforce role-based authorization end-to-end.

| ID       | Task                                                                             | Acceptance Criteria                                                                           |
| -------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| AUTH-1.1 | Implement login/logout endpoints with password hashing and account status checks | Valid credentials issue session/tokens; invalid credentials return 401 with no sensitive leak |
| AUTH-1.2 | Implement refresh-token flow with rotation and revoke-on-logout                  | Refresh token cannot be reused after rotation; revoked token fails consistently               |
| AUTH-1.3 | Add `User`, `Role`, and `UserRole` relations with Prisma constraints             | User-role assignments enforce FK integrity and prevent orphan records                         |
| AUTH-1.4 | Build authorization middleware with permission matrix (admin/teacher/student)    | Unauthorized routes return 403; allowed routes pass with correct role claims                  |
| AUTH-1.5 | Implement frontend auth store (Zustand) with token/session bootstrap and logout  | Page refresh restores valid session; expired session redirects to login                       |
| AUTH-1.6 | Create protected route wrapper and role-based navigation rendering in React      | Users only see pages/actions permitted by role                                                |
| AUTH-1.7 | Add brute-force mitigation (rate limiting + login attempt throttling)            | Repeated failed login attempts trigger throttle/lock per policy                               |
| AUTH-1.8 | Add audit events for login, logout, password reset, role change                  | Audit log entries persist with actor, action, target, timestamp                               |
| AUTH-1.9 | Implement password reset flow (admin-triggered + secure token reset)             | Reset tokens expire correctly, one-time use enforced, old password invalidated                |

---

## Phase 2 - School Settings, Session/Term, Classes, Subjects

**Goal:** Build configurable academic and branding foundations required for result and fee workflows.

| ID       | Task                                                                               | Acceptance Criteria                                                            |
| -------- | ---------------------------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| ACAD-2.1 | Implement school profile CRUD (name, address, logo, motto, colors, signatures)     | Changes persist and are reflected across printable templates and UI branding   |
| ACAD-2.2 | Implement secure logo/signature upload module with MIME/size checks                | Invalid file types/sizes are rejected; valid files stored and retrievable      |
| ACAD-2.3 | Create session model (`AcademicSession`) and term model (`Term`) with active flags | Exactly one active session and one active term can exist at a time             |
| ACAD-2.4 | Build session/term activation API with conflict validation                         | Activation rejects overlaps and updates active pointers atomically             |
| ACAD-2.5 | Implement class and class-arm entities (`Class`, `ClassArm`, `ClassRoom`)          | School can create classes/arms and assign class teacher without duplicates     |
| ACAD-2.6 | Implement subject CRUD and class-subject mapping                                   | Subject assignment to class is unique and retrievable per term/session context |
| ACAD-2.7 | Build frontend settings pages for profile/session/term/classes/subjects            | Admin can fully manage settings from UI with validation and error feedback     |
| ACAD-2.8 | Add validation and guardrails (cannot delete active term or referenced class)      | Deletion/update attempts violating integrity return descriptive 409/422 errors |
| ACAD-2.9 | Add audit logging for all settings changes                                         | Every create/update/delete in settings module appears in audit trail           |

---

## Phase 3 - Teacher and Student Management

**Goal:** Deliver full lifecycle management for teachers and students, including admission and promotion.

| ID      | Task                                                                                | Acceptance Criteria                                                        |
| ------- | ----------------------------------------------------------------------------------- | -------------------------------------------------------------------------- |
| STD-3.1 | Implement teacher profile CRUD and user linkage for teacher login                   | Teacher profile and auth account stay synchronized                         |
| STD-3.2 | Implement student admission workflow with auto admission-number generator           | Generated admission numbers are unique and format-configurable per school  |
| STD-3.3 | Design student schema (`Student`, `Guardian`, `StudentEnrollment`, `StudentStatus`) | Historical class enrollment is preserved per session/term                  |
| STD-3.4 | Implement student profile CRUD with guardian/contact fields and passport upload     | Required fields validated; uploads stored and linked to student profile    |
| STD-3.5 | Implement bulk import (CSV) for student onboarding with row-level validation report | Invalid rows return actionable error list; valid rows are imported safely  |
| STD-3.6 | Implement class assignment and transfer endpoints with consistency checks           | Student cannot have conflicting active class assignments                   |
| STD-3.7 | Implement promotion workflow (end-of-term/session) with preview + confirm           | Preview shows target mappings; confirm writes promotion records atomically |
| STD-3.8 | Build frontend student and teacher management pages with searchable tables          | Admin can filter/search/export lists without page-breaking errors          |
| STD-3.9 | Add soft-delete/deactivate strategy for withdrawn students and exited staff         | Historical results/fees remain intact after deactivation                   |

---

## Phase 4 - Result Engine Core (Most Critical)

**Goal:** Build a correct and configurable result computation engine with strict validation rules.

| ID      | Task                                                                                            | Acceptance Criteria                                                                |
| ------- | ----------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------- |
| RES-4.1 | Model result domain tables (`AssessmentComponent`, `ScoreEntry`, `SubjectResult`, `TermResult`) | Schema supports component-based scoring and term-level aggregation                 |
| RES-4.2 | Implement configurable assessment structure per school/class (e.g., test/exam weights)          | Sum of weights must equal 100 before activation; invalid configs rejected          |
| RES-4.3 | Implement score entry API for teachers with per-component boundaries                            | Scores outside allowed range are rejected with field-level error details           |
| RES-4.4 | Implement score draft/save/submit workflow per teacher subject/class                            | Submitted scores become immutable to teacher without admin reopen action           |
| RES-4.5 | Implement result computation service (total, average, grade, remarks)                           | Computed outputs match approved grading rules for all test fixtures                |
| RES-4.6 | Implement class position/ranking algorithm with tie-handling policy                             | Position output is deterministic and tie behavior matches configured rule          |
| RES-4.7 | Implement recomputation job triggered by score changes or grade-rule updates                    | Recompute updates dependent aggregates without stale data                          |
| RES-4.8 | Build teacher frontend for score sheets with inline validation and autosave                     | Invalid cells are highlighted; successful save/submit state is visible             |
| RES-4.9 | Add unit and integration tests for calculation correctness edge cases                           | Test suite covers boundary scores, absent marks, tie cases, and missing components |

---

## Phase 5 - Result Approval, Publishing, and PIN/Card Checking

**Goal:** Enforce controlled result release workflow and monetize/check access via PINs.

| ID      | Task                                                                            | Acceptance Criteria                                                              |
| ------- | ------------------------------------------------------------------------------- | -------------------------------------------------------------------------------- |
| RES-5.1 | Implement result status machine (`DRAFT`, `SUBMITTED`, `APPROVED`, `PUBLISHED`) | Invalid status transitions are blocked at API and DB transaction levels          |
| RES-5.2 | Implement admin approval/reject endpoints with comment trail                    | Rejected results include reason; teachers can only edit after reopen             |
| RES-5.3 | Implement publish/unpublish APIs scoped by class/session/term                   | Published results are visible to students only for selected scope                |
| RES-5.4 | Design PIN schema (`ResultPinBatch`, `ResultPin`, `ResultPinUsage`) with hashes | Plain PIN values are never stored; verification uses hashed comparisons          |
| RES-5.5 | Build PIN batch generation, activation/deactivation, and CSV export             | Batch export contains generated PINs once; future reads show masked values       |
| RES-5.6 | Implement student result-check endpoint (admission number + PIN + term/session) | Valid PIN grants one allowed scope; invalid/used PIN returns deterministic error |
| RES-5.7 | Enforce MVP rule: one PIN for one student and one term result                   | Reuse beyond configured policy is blocked and logged                             |
| RES-5.8 | Build frontend pages: admin PIN management and student PIN check portal         | Admin can manage PIN lifecycle; student can retrieve only authorized result      |
| RES-5.9 | Add audit and fraud signals (failed attempts, repeated invalid PIN submissions) | Security log captures suspicious patterns for review                             |

---

## Phase 6 - Report Cards, Broadsheets, and Printing Architecture

**Goal:** Deliver production-quality printable outputs used by Nigerian schools.

| ID      | Task                                                                                         | Acceptance Criteria                                                       |
| ------- | -------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------- |
| PRT-6.1 | Define reusable print template data contracts (report card, broadsheet, receipt, class list) | Templates consume stable DTOs and render without direct DB calls          |
| PRT-6.2 | Implement report card HTML template with branding/signatures/remarks/positions               | Generated output matches school branding and includes all required fields |
| PRT-6.3 | Implement broadsheet generation by class + term with subject columns and totals              | Broadsheet aligns rows/columns correctly for all enrolled students        |
| PRT-6.4 | Build server-side PDF generation service with queue/timeout handling                         | Large print jobs complete reliably or fail with retryable errors          |
| PRT-6.5 | Implement print preview endpoints and frontend print preview pages                           | Users can preview before download and layout matches final PDF            |
| PRT-6.6 | Add pagination/layout rules for A4 printing and long class lists                             | No overlapping text; multi-page rendering is consistent                   |
| PRT-6.7 | Implement fee receipt printable template with payment breakdown                              | Receipts include unique receipt number, payer, amount, date, balance      |
| PRT-6.8 | Implement student profile and class list printable sheets                                    | Generated sheets include passport, guardian info, and class metadata      |
| PRT-6.9 | Add regression snapshots for PDF templates to detect layout breakage                         | Template changes trigger visual/snapshot test diffs in CI                 |

---

## Phase 7 - Fees Management (MVP Manual Payment Recording)

**Goal:** Enable schools to define fee structures, record payments, track balances, and print receipts.

| ID      | Task                                                                                      | Acceptance Criteria                                                     |
| ------- | ----------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| FEE-7.1 | Model fees domain (`FeeCategory`, `FeeStructure`, `StudentInvoice`, `Payment`, `Receipt`) | Relations support class/session/term-based billing and partial payments |
| FEE-7.2 | Implement fee structure setup by class and term                                           | Admin can create/update fee heads with effective term/session scope     |
| FEE-7.3 | Implement invoice generation for enrolled students                                        | Each student receives expected payable items per configured structure   |
| FEE-7.4 | Implement manual payment recording endpoint with transaction safety                       | Concurrent updates do not produce incorrect balances                    |
| FEE-7.5 | Implement outstanding balance and ledger endpoints                                        | Student balance equals invoice totals minus payment totals at all times |
| FEE-7.6 | Build frontend fees dashboard (student ledger, payment form, outstanding filters)         | Bursar/admin can record/search/review payments efficiently              |
| FEE-7.7 | Implement receipt number sequencing and duplicate prevention                              | Receipt numbers are unique and cannot be reassigned                     |
| FEE-7.8 | Add validation/error-handling rules (overpayment, negative amount, invalid date)          | Invalid payments return clear 422 errors and do not mutate balances     |
| FEE-7.9 | Add audit logs for payment create/update/void actions                                     | All finance mutations capture actor and before/after values             |

---

## Phase 8 - Reliability, Security Hardening, and Operational Readiness

**Goal:** Make the MVP stable, secure, and supportable for paid school deployments.

| ID      | Task                                                                             | Acceptance Criteria                                             |
| ------- | -------------------------------------------------------------------------------- | --------------------------------------------------------------- |
| OPS-8.1 | Implement request validation coverage for all mutating endpoints                 | 100% POST/PUT/PATCH routes reject invalid payloads consistently |
| OPS-8.2 | Add DB transaction boundaries for critical workflows (results, fees, promotions) | Partial writes are prevented under failure scenarios            |
| OPS-8.3 | Implement optimistic concurrency or version checks for editable result sheets    | Conflicting edits are detected and surfaced to users            |
| OPS-8.4 | Add role/permission integration tests for sensitive endpoints                    | Unauthorized requests fail with 403 in test suite               |
| OPS-8.5 | Implement backup/restore runbook for PostgreSQL and uploaded files               | Restore drill successfully recreates working environment        |
| OPS-8.6 | Add security middleware (helmet, CORS policy, rate limits, secure cookies)       | Security headers/cors behavior verified in staging              |
| OPS-8.7 | Add monitoring hooks (error tracking, uptime checks, slow query logging)         | Critical errors are observable within defined alert window      |
| OPS-8.8 | Create admin audit log UI page with filters by actor/action/date                 | Admin can trace sensitive operations from interface             |
| OPS-8.9 | Finalize migration and rollback process documentation for production updates     | Deployment rollback can be executed in documented steps         |

---

## Phase 9 - Deployment, Branding, and School Onboarding Pack

**Goal:** Package MVP for repeatable single-school deployments with minimal friction.

| ID      | Task                                                                               | Acceptance Criteria                                                           |
| ------- | ---------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- |
| DEP-9.1 | Create production Dockerfiles and environment templates for frontend/backend       | Fresh server can run both services from documented commands                   |
| DEP-9.2 | Define deployment pipeline for Render/VPS with separate school env configs         | A new school deployment can be provisioned using checklist and env file       |
| DEP-9.3 | Implement per-school branding config loader (name, colors, logo, signatures)       | Branding updates propagate to UI and print templates without code change      |
| DEP-9.4 | Prepare initial data import scripts (students, classes, subjects)                  | School onboarding data imports with validation report and rollback on failure |
| DEP-9.5 | Create admin onboarding wizard/checklist in app (session, term, classes, subjects) | New deployment reaches operational state through guided setup                 |
| DEP-9.6 | Build release checklist (DB migration, smoke tests, backup before deploy)          | Release is blocked if any checklist gate fails                                |
| DEP-9.7 | Define support SOP: issue logging, patch process, maintenance windows              | Operational support flow is documented and usable by support staff            |
| DEP-9.8 | Conduct pilot UAT with one target school and close critical defects                | Pilot signs off core workflows: result entry, publishing, printing, receipts  |
| DEP-9.9 | Produce handover docs (admin guide, teacher guide, bursar guide)                   | School can execute day-to-day workflows without developer assistance          |

---

## Data Model and Relationship Checklist (Must-Have)

- `SchoolProfile` 1-1 `BrandingConfig`
- `AcademicSession` 1-N `Term`
- `Class` 1-N `ClassArm`; `ClassRoom` links class + arm + teacher
- `Subject` N-N `ClassRoom` via `ClassSubject`
- `Student` 1-N `StudentEnrollment`; `Student` 1-N `Guardian`
- `Teacher` 1-1 `User`; `Student` optional 1-1 `User` for portal access
- `AssessmentComponent` scoped by session/term/class
- `ScoreEntry` belongs to student + subject + term + component + teacher
- `SubjectResult` aggregates score entries
- `TermResult` aggregates subject results + positions + remarks
- `ResultPinBatch` 1-N `ResultPin`; `ResultPin` 1-N `ResultPinUsage`
- `FeeStructure` -> `StudentInvoice` -> `Payment` -> `Receipt`
- `AuditLog` references actor (`User`) and target entity metadata

## Result Approval and Publishing Workflow (Reference)

1. Teacher enters scores as `DRAFT`.
2. Teacher submits class-subject sheet as `SUBMITTED`.
3. Admin/reviewer validates completeness and approves (`APPROVED`) or rejects with reason.
4. Approved results can be published (`PUBLISHED`) by class/session/term.
5. Students can view published results directly (if enabled) or via PIN check.
6. Any post-publish correction requires explicit unpublish/reopen action with audit trail.

## Validation and Error Handling Rules (Reference)

- Reject score entry if:
  - Result sheet is not editable state
  - Score exceeds component max
  - Student not enrolled in class for active term
- Reject result publish if:
  - Any required subject score missing
  - Unapproved sheet exists in selected scope
- Reject payment record if:
  - Amount <= 0
  - Date outside allowed accounting policy
  - Payment would exceed configured overpayment rule
- Reject session/term activation if:
  - Another active entity exists and deactivation not explicit

## MVP Exit Criteria (Ready to Sell)

- Admin can configure school profile, session/term, classes, subjects, and grading rules.
- Teachers can enter and submit scores with validation and controlled editability.
- Results are computed correctly (totals, averages, grades, positions, remarks).
- Admin can approve and publish results with full audit trail.
- Report cards and broadsheets generate correctly as printable PDFs.
- PIN-based result checking works for one student + one term policy.
- Fees can be configured, payments recorded, balances tracked, and receipts printed.
- Deployment and onboarding checklist supports repeatable per-school go-live.
- Backups, logging, and error handling are operational for production use.

## Suggested Sprint Rhythm

- Sprint length: 1-2 weeks
- Delivery sequence:
  - Sprint 1: Phase 0
  - Sprint 2: Phase 1
  - Sprint 3: Phase 2
  - Sprint 4: Phase 3
  - Sprint 5-6: Phase 4
  - Sprint 7: Phase 5
  - Sprint 8: Phase 6
  - Sprint 9: Phase 7
  - Sprint 10: Phase 8
  - Sprint 11: Phase 9 + pilot

This sequence prioritizes rapid path-to-value while protecting result correctness, print reliability, and operational readiness for real schools.
