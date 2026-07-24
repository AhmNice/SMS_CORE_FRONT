# SMS MVP Development Checklist

Use this checklist to track implementation progress for a production-ready School Management System MVP (single-school deployment model).

## How to Use

- Mark each item only when acceptance criteria are verified.
- For each completed item, attach PR link, test evidence, and reviewer sign-off.
- Do not mark phase complete until all blockers are resolved.

---

## Phase 0 - Foundation and Architecture

### Backend and Project Setup

- [ ] Initialize Express + TypeScript backend with strict TS config.
- [ ] Configure Prisma ORM and PostgreSQL connection.
- [ ] Add lint, format, and test scripts.
- [ ] Implement centralized error handler and API response envelope.
- [ ] Implement request ID middleware and structured logging.
- [ ] Add health and readiness endpoints.

### Frontend Setup

- [ ] Initialize React + Vite + Tailwind CSS app.
- [ ] Configure Zustand stores with module slices.
- [ ] Set up API client with interceptors and global error handling.

### DevOps Baseline

- [ ] Configure CI pipeline: install, lint, test, build (frontend + backend).
- [ ] Add environment variable schema validation.
- [ ] Add seed script for first admin + default school config.

### Exit Criteria

- [ ] Fresh setup runs with documented commands.
- [ ] CI passes on clean branch.

---

## Phase 1 - Authentication and Authorization

### Core Auth

- [ ] Implement login endpoint with hashed password verification.
- [ ] Implement logout and refresh-token rotation.
- [ ] Store refresh token securely (HTTP-only, secure cookie policy).
- [ ] Implement password reset flow with expiring one-time token.

### Role and Permissions

- [ ] Define roles: ADMIN, TEACHER, STUDENT.
- [ ] Implement permission middleware by route/action.
- [ ] Enforce role checks on backend endpoints.
- [ ] Implement role-based route guards and nav rendering on frontend.

### Security and Audit

- [ ] Add login throttling/rate limiting.
- [ ] Log auth events (login/logout/reset/role updates) in audit log.

### Exit Criteria

- [ ] Unauthorized requests fail with correct 401/403 behavior.
- [ ] Session persistence and expiry handling work across page refresh.

---

## Phase 2 - School Settings and Academic Configuration

### School Branding and Profile

- [ ] Implement school profile CRUD (name, address, contacts, motto).
- [ ] Implement logo and signature upload with file validation.
- [ ] Apply branding config to frontend and printable templates.

### Session/Term

- [ ] Implement academic session CRUD.
- [ ] Implement term CRUD linked to session.
- [ ] Enforce one active session and one active term.

### Classes and Subjects

- [ ] Implement class and class-arm CRUD.
- [ ] Implement class teacher assignment.
- [ ] Implement subject CRUD and class-subject mapping.

### Controls and Audit

- [ ] Prevent deletion of active or referenced entities.
- [ ] Audit-log all settings mutations.

### Exit Criteria

- [ ] School can configure session/term/classes/subjects end-to-end from UI.

---

## Phase 3 - Teacher and Student Management

### Teacher Management

- [ ] Implement teacher profile CRUD.
- [ ] Link teacher profile to user account.
- [ ] Implement teacher-class/subject assignment views.

### Student Management

- [ ] Implement student admission with auto admission-number generation.
- [ ] Implement guardian/contact information capture.
- [ ] Implement student passport upload with constraints.
- [ ] Implement class assignment and class transfer.
- [ ] Implement student status lifecycle (active, graduated, withdrawn, transferred).

### Bulk Operations

- [ ] Implement CSV import for students.
- [ ] Return row-level validation and import summary.

### Promotion

- [ ] Implement promotion preview (current class -> next class).
- [ ] Implement promotion confirm with transaction safety.

### Exit Criteria

- [ ] Student lifecycle and class placement workflows are stable and auditable.

---

## Phase 4 - Result Engine Core

### Data and Config

- [ ] Create tables for assessment components, score entries, subject results, term results.
- [ ] Implement configurable assessment weights per class.
- [ ] Validate assessment weights sum to 100 before activation.

### Score Entry Workflow

- [ ] Implement teacher score entry API with strict component bounds.
- [ ] Implement draft/save/submit flow.
- [ ] Lock teacher edits after submission unless reopened by admin.

### Computation Logic

- [ ] Implement total/average computation.
- [ ] Implement grade and remark mapping.
- [ ] Implement class position computation with tie policy.
- [ ] Implement recomputation trigger on score/config changes.

### Frontend

- [ ] Build teacher score-sheet UI with inline validation.
- [ ] Implement autosave and explicit submit UX.

### Quality

- [ ] Add unit tests for all calculation rules.
- [ ] Add integration tests for entry-to-result pipeline.

### Exit Criteria

- [ ] Calculation outputs are correct for boundary and tie test cases.

---

## Phase 5 - Result Approval, Publishing, and PIN Checking

### Approval Workflow

- [ ] Implement result status machine: DRAFT -> SUBMITTED -> APPROVED -> PUBLISHED.
- [ ] Validate legal transitions only.
- [ ] Implement approval/rejection comments and reopen flow.

### Publishing

- [ ] Implement publish/unpublish by class/session/term.
- [ ] Restrict student visibility to published scopes only.

### PIN/Card System

- [ ] Implement PIN batch generation.
- [ ] Store PIN securely (hashed), never plain text.
- [ ] Implement activate/deactivate PIN controls.
- [ ] Implement PIN export with one-time reveal policy.
- [ ] Implement result-check endpoint (admission number + PIN + term/session).
- [ ] Enforce one PIN per student per term policy.

### Monitoring and Audit

- [ ] Log invalid PIN attempts and suspicious access patterns.
- [ ] Audit all result status and PIN lifecycle changes.

### Exit Criteria

- [ ] Approved results publish correctly and PIN checks enforce policy.

---

## Phase 6 - Printing and PDF Documents

### Printing Architecture

- [ ] Define print DTO contracts independent of DB models.
- [ ] Implement HTML-to-PDF generation service.
- [ ] Add print queue/timeout/retry handling for large jobs.

### Required Printables

- [ ] Report card PDF.
- [ ] Broadsheet PDF.
- [ ] Fee receipt PDF.
- [ ] Class list PDF.
- [ ] Student profile sheet PDF.

### UI and Layout

- [ ] Implement print preview pages.
- [ ] Ensure A4 layout and multi-page consistency.
- [ ] Validate branding/signatures in all templates.

### Quality

- [ ] Add snapshot/regression checks for PDF layout changes.

### Exit Criteria

- [ ] All required documents print clearly and consistently in real school scenarios.

---

## Phase 7 - Fees Management (Manual Recording MVP)

### Fee Setup

- [ ] Implement fee category and fee structure setup by class/term/session.
- [ ] Implement invoice generation per enrolled student.

### Payment Operations

- [ ] Implement manual payment recording.
- [ ] Support partial payments and balance updates.
- [ ] Enforce transaction-safe balance updates.
- [ ] Implement payment edit/void rules with audit controls.

### Validation

- [ ] Reject negative/zero amounts.
- [ ] Reject invalid payment dates.
- [ ] Handle overpayment by policy.

### Frontend

- [ ] Build student ledger and payment recording UI.
- [ ] Add outstanding balance filters and search.

### Receipts

- [ ] Implement unique receipt number sequence.
- [ ] Generate printable receipt after payment.

### Exit Criteria

- [ ] School can track fee obligations, payments, and balances reliably.

---

## Phase 8 - Reliability, Security, and Operational Hardening

### Reliability

- [ ] Add transactions to critical workflows (results, promotion, fees).
- [ ] Add optimistic concurrency/version checks where needed.
- [ ] Add defensive retry handling for transient DB failures.

### Security

- [ ] Configure Helmet and strict CORS.
- [ ] Enforce secure cookie and token handling.
- [ ] Add API rate limits for sensitive endpoints.
- [ ] Validate all mutating request payloads.

### Observability

- [ ] Integrate error tracking.
- [ ] Add uptime monitoring and alerting.
- [ ] Add slow-query visibility/logging.

### Audit and Compliance

- [ ] Build audit log viewer with filters (actor/action/date/module).
- [ ] Ensure all sensitive operations are traceable.

### Exit Criteria

- [ ] System passes security and reliability checks for pilot deployment.

---

## Phase 9 - Deployment and School Onboarding

### Deployment

- [ ] Prepare backend and frontend production builds.
- [ ] Add Dockerfiles and deployment scripts.
- [ ] Prepare per-school env template for branding/config.
- [ ] Document DB migration and rollback process.

### Data and Go-Live

- [ ] Implement initial data import scripts (students/classes/subjects).
- [ ] Validate import reports before go-live.
- [ ] Run pre-go-live smoke tests.

### Onboarding and Support

- [ ] Build in-app onboarding checklist for admin setup.
- [ ] Produce admin, teacher, and bursar user guides.
- [ ] Define support SOP (issue intake, patch release, backup schedule).

### Exit Criteria

- [ ] New school can be onboarded, configured, trained, and go live with minimal engineering intervention.

---

## Cross-Cutting Quality Checklist (All Phases)

### API and Validation

- [ ] Every endpoint has request validation and typed response contracts.
- [ ] Error messages are user-meaningful and developer-debuggable.
- [ ] Pagination/search/filter behavior is consistent.

### Database

- [ ] Foreign keys and unique constraints are explicitly defined.
- [ ] Required indexes exist for common lookups.
- [ ] No critical workflow writes happen outside transactions.

### Frontend UX

- [ ] Form validation mirrors backend rules.
- [ ] Loading, empty, and error states are implemented for all pages.
- [ ] Role-based action visibility is consistent.

### Testing

- [ ] Unit tests for business rules (result and fee logic).
- [ ] Integration tests for module APIs.
- [ ] End-to-end smoke tests for critical user journeys.

### Documentation

- [ ] API documentation updated for each released module.
- [ ] Deployment and backup runbooks are current.
- [ ] Changelog maintained per release.

---

## MVP Go/No-Go Checklist

- [ ] Result entry, approval, publish, and student checking flow are stable.
- [ ] Report cards and broadsheets are print-ready and verified by pilot school staff.
- [ ] Fees recording and receipt generation are operational.
- [ ] Security controls, audit logs, and backup plan are validated.
- [ ] Pilot UAT sign-off completed.
- [ ] Production deployment checklist completed.
