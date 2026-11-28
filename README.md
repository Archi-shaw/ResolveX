<div align="center">

<img src="client/public/assets/logo.png" alt="ResolveX Pro logo" width="96" />

# ResolveX Pro

**A multi-tenant ticket management platform for secure collaboration, operational visibility, and accountable support workflows.**

[![CI](https://github.com/Archi-shaw/ResolveX/actions/workflows/ci.yml/badge.svg)](https://github.com/Archi-shaw/ResolveX/actions/workflows/ci.yml)
[![Next.js](https://img.shields.io/badge/Next.js-16-000000?logo=nextdotjs&logoColor=white)](https://nextjs.org)
[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org)
[![Django](https://img.shields.io/badge/Django-6.0-092E20?logo=django&logoColor=white)](https://www.djangoproject.com)
[![Django Ninja](https://img.shields.io/badge/Django_Ninja-1.6-4B8BBE)](https://django-ninja.dev)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?logo=docker&logoColor=white)](docker-compose.yml)

[Repository](https://github.com/Archi-shaw/ResolveX) · [Features](#key-features) · [Architecture](#architecture) · [Quick start](#quick-start-docker) · [API](#api-reference) · [Testing](#testing)

</div>

---

## Overview

Teams that track operational issues across email, spreadsheets and chat lose ownership, history and visibility. **ResolveX Pro** gives every organisation an isolated workspace in which issues are raised, triaged, assigned, worked on and closed through a guarded lifecycle, with every important action recorded.

| | |
| --- | --- |
| **Who it's for** | Support desks, IT/operations teams and internal service teams |
| **Multi-tenancy** | Each organisation is a tenant. Every query is scoped to the caller's organisation on the server; cross-tenant IDs return `404` |
| **RBAC** | Four roles (Admin, Manager, Agent, User) backed by a single permission matrix that the API enforces on every endpoint |
| **Accountability** | Append-only audit log, per-ticket activity timeline and assignment history |

---

## Table of contents

- [Key features](#key-features)
- [Screenshots](#screenshots)
- [Technology stack](#technology-stack)
- [Architecture](#architecture)
- [Multi-tenancy](#multi-tenancy)
- [Roles and permissions](#roles-and-permissions)
- [Ticket lifecycle](#ticket-lifecycle)
- [Authentication flow](#authentication-flow)
- [Database design](#database-design)
- [Project structure](#project-structure)
- [Quick start (Docker)](#quick-start-docker)
- [Local development](#local-development)
- [Environment variables](#environment-variables)
- [API reference](#api-reference)
- [Testing](#testing)
- [Deployment](#deployment)
- [Security](#security)
- [Known limitations and roadmap](#known-limitations-and-roadmap)
- [Contributing](#contributing)
- [License](#license)

---

## Key features

| Area | Status | What is implemented |
| --- | :---: | --- |
| **Authentication** | ✅ | Organisation sign-up, self-registration (optional per org), login/logout, JWT access (15 min) + rotating refresh (7 days) in `HttpOnly` cookies, refresh-token blacklisting on logout/rotation, current-user endpoint, password change, forgot/reset password, Django password validators, login rate limiting |
| **Multi-tenant organisations** | ✅ | Organisation ownership, per-org memberships with active/inactive state, members of several organisations with an org switcher (`X-Organisation` header, membership verified server-side) |
| **Role-based access control** | ✅ | Central permission matrix (`app/core/permissions.py`); every service checks it; `/auth/me/` returns the caller's permissions so the UI only shows allowed actions |
| **Ticket management** | ✅ | Create, edit, view, search, filter (status, priority, assignee, dates), sort, paginate; priorities, due dates, ownership, timestamps, resolution time |
| **Assignment & workflow** | ✅ | Assign/reassign to active staff only, state machine with server-side transition validation, assignment history and activity timeline |
| **Comments & internal notes** | ✅ | Public replies plus internal notes hidden from the User role (API-enforced) |
| **Attachments** | ✅ | Extension allow-list, 10 MB limit, tenant-partitioned storage, downloads only through an authenticated, tenant-scoped endpoint |
| **Invitations** | ✅ | Role-bound invitations, SHA-256-hashed single-use tokens, 7-day expiry, resend (rotates the token), revoke, pending/accepted/expired/revoked tracking, escalation prevention, existing accounts can join additional orgs |
| **Notifications** | ✅ | Assignment, reassignment, status change, resolution, comments, new tickets (staff), invitation accepted, role changes; unread count, mark one/all read, links to tickets |
| **Audit logging** | ✅ | Append-only org-scoped log of auth events, ticket changes (with before/after), assignments, role changes, invitations and org settings; filterable admin UI |
| **Analytics** | ✅ | Totals by status/priority, average resolution time, open-vs-closed ratio, daily created/resolved trend, agent performance, date filters, empty states. Org-wide for Admin/Manager, personal scope for Agent/User |
| **Security hardening** | ✅ | CSRF guard for cookie auth, rate limiting (Redis-backed in Docker), secrets from environment, production security headers, non-root containers |
| **Real-time push** | ⏳ | Not implemented. The notification bell polls every 30 s and on window focus |
| **SLA / escalation automation** | ⏳ | Not implemented (`is_escalated` and `due_date` exist; overdue tickets are counted in analytics) |

✅ Implemented and covered by automated tests · ⏳ Planned

---

## Screenshots

Captured from the production Docker build (`docker compose up`) with test data created through the API.

| Admin dashboard | Ticket list |
| --- | --- |
| ![Admin dashboard](docs/screenshots/admin-dashboard.jpg) | ![Ticket list with filters](docs/screenshots/tickets.jpg) |
| **Ticket detail with internal note** | **Analytics** |
| ![Ticket detail](docs/screenshots/ticket-detail.jpg) | ![Analytics](docs/screenshots/analytics.jpg) |
| **Audit logs** | |
| ![Audit logs](docs/screenshots/audit-logs.jpg) | |

---

## Technology stack

| Layer | Technologies |
| --- | --- |
| **Frontend** | Next.js 16 (App Router, standalone output), React 19, TypeScript 5, Tailwind CSS 4, shadcn/ui + Radix primitives, Framer Motion, Lucide icons |
| **Backend** | Python 3.12, Django 6.0, Django Ninja 1.6 (OpenAPI), Pydantic 2, django-cors-headers, WhiteNoise, Gunicorn |
| **Database** | PostgreSQL 16 (`psycopg2`) |
| **Cache / rate limiting** | Redis 7 via Django's cache framework (in-memory fallback for local dev) |
| **Authentication** | `djangorestframework-simplejwt` (tokens + blacklist), Django password validators, Google ID-token verification (`google-auth`) |
| **DevOps** | Docker (multi-stage, non-root), Docker Compose with health checks, GitHub Actions CI |
| **Testing** | Django test runner (61 API/integration tests), Vitest + Testing Library (16 frontend tests), ESLint 9, `tsc --noEmit` |

---

## Architecture

```mermaid
flowchart LR
    U([Browser]) --> FE["Next.js app<br/>role-based areas"]
    FE -- "fetch · JSON<br/>HttpOnly JWT cookies<br/>X-Requested-With" --> API["Django Ninja API<br/>/api/v1"]

    subgraph Backend["Django backend"]
        API --> AUTH["JWTAuth<br/>→ TenantContext (user, org, role)"]
        AUTH --> RBAC["Permission matrix<br/>app/core/permissions.py"]
        RBAC --> SVC["Services<br/>ticket · workflow · invitation<br/>notification · audit · analytics"]
        SVC --> ORM["Django ORM"]
    end

    ORM --> DB[("PostgreSQL")]
    API -. "rate limits" .-> R[("Redis")]
    SVC -. "invitation / reset emails" .-> MAIL["SMTP or console"]
    SVC -. "attachments" .-> FS[("Media volume")]
    AUTH -. "ID token" .-> G["Google (optional)"]
```

**Layering.** Routers in `app/api` only translate HTTP. Business rules, tenant scoping and permission checks live in `app/services`, input validation in `app/schemas`, persistence in `app/models`. Domain errors (`PermissionDenied`, `NotFound`, `ValidationFailed`, `Conflict`, `RateLimited`) are mapped to consistent JSON responses (`{"detail", "code"}`) by central handlers in `app/core/exceptions.py`.

---

## Multi-tenancy

```mermaid
sequenceDiagram
    participant C as Client
    participant A as JWTAuth
    participant S as Service
    participant DB as PostgreSQL
    C->>A: request + access_token cookie (+ optional X-Organisation)
    A->>DB: active OrgUser for user (and requested org)
    alt not a member
        A-->>C: 403 permission_denied
    end
    A->>S: TenantContext(user, org, role, permissions)
    S->>DB: queries always filtered by ctx.org (+ role visibility)
    S-->>C: data, or 404 for anything outside the tenant
```

- Tenant context is derived from the authenticated user's **membership**, never from client-supplied IDs.
- Resources from another organisation are indistinguishable from non-existent ones (`404`).
- Deactivating a membership revokes access immediately, even for unexpired tokens.
- `app/tests/test_tenancy.py` asserts that tickets, comments, activity, attachments, members, invitations, notifications, audit logs and analytics cannot be read or modified across tenants.

---

## Roles and permissions

| Capability | Admin | Manager | Agent | User |
| --- | :---: | :---: | :---: | :---: |
| Create tickets | ✅ | ✅ | ✅ | ✅ |
| See tickets | All in org | All in org | Assigned to / created by them | Created by them |
| Edit any ticket, set priority/due date | ✅ | ✅ | – | Own ticket while `OPEN` |
| Assign / reassign | ✅ | ✅ | – | – |
| Start / resolve | Resolve any | Resolve any | Assigned tickets | – |
| Close resolved tickets | ✅ | ✅ | – | – |
| Comment / attach files | ✅ | ✅ | ✅ | ✅ |
| Read & write internal notes | ✅ | ✅ | ✅ | – |
| View members | ✅ | ✅ | – | – |
| Change roles, deactivate members | ✅ | – | – | – |
| Send / resend / revoke invitations | Any role | Agent & User only | – | – |
| Organisation-wide analytics | ✅ | ✅ | Personal | Personal |
| Audit logs, organisation settings | ✅ | – | – | – |

Guard rails: members cannot change their own role or deactivate themselves; the last active admin cannot be demoted; roles granted through invitations always come from the stored invitation, never from the request.

---

## Ticket lifecycle

```mermaid
stateDiagram-v2
    direction LR
    [*] --> OPEN: Member raises ticket
    OPEN --> ASSIGNED: Admin / Manager assigns
    ASSIGNED --> ASSIGNED: Reassign
    ASSIGNED --> IN_PROGRESS: Assignee starts
    IN_PROGRESS --> ASSIGNED: Reassign
    IN_PROGRESS --> RESOLVED: Assignee or Manager resolves
    RESOLVED --> CLOSED: Admin / Manager closes
    CLOSED --> [*]
```

Transitions are validated in `app/services/workflow_service.py` under a row lock (`select_for_update`). Each change writes a `TicketEvent`, an `AuditLog` entry and notifications. Closed tickets are read-only.

---

## Authentication flow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as Next.js
    participant API as Django API
    U->>FE: Sign in
    FE->>API: POST /api/v1/auth/login/
    API-->>FE: Set-Cookie access_token (15 min, path /) + refresh_token (7 days, path /api/v1/auth/)
    FE->>API: GET /api/v1/... (cookies + X-Requested-With)
    API-->>FE: 401 token_invalid (access expired)
    FE->>API: POST /api/v1/auth/refresh/
    API-->>FE: rotated tokens (old refresh token blacklisted)
    FE->>API: retry original request
    U->>FE: Sign out
    FE->>API: POST /api/v1/auth/logout/ (refresh token blacklisted, cookies cleared)
```

Tokens are never exposed to JavaScript. API clients can use `Authorization: Bearer <access>` instead of cookies.

---

## Database design

```mermaid
erDiagram
    ORGANISATION ||--o{ ORGUSER : has
    USER ||--o{ ORGUSER : "member of"
    ROLE ||--o{ ORGUSER : grants
    ORGANISATION ||--o{ TICKET : owns
    USER ||--o{ TICKET : "creates / is assigned"
    TICKET ||--o{ TICKETCOMMENT : has
    TICKET ||--o{ TICKETEVENT : "activity"
    TICKET ||--o{ TICKETATTACHMENT : has
    ORGANISATION ||--o{ INVITATION : sends
    ROLE ||--o{ INVITATION : "for role"
    ORGANISATION ||--o{ NOTIFICATION : scopes
    USER ||--o{ NOTIFICATION : receives
    ORGANISATION ||--o{ AUDITLOG : records
```

Notable constraints and indexes: unique `(user, org)` membership; unique **pending** invitation per `(organisation, email)` (partial unique constraint); unique token hash; composite indexes on `(organisation, status)`, `(organisation, assigned_to)`, `(organisation, created_by)`, `(organisation, created_at)` for tickets, `(recipient, organisation, is_read)` for notifications and `(organisation, created_at)` / `(organisation, action)` for audit logs. Multi-step operations (sign-up, invitation acceptance, assignment, transitions) run in transactions.

Migrations: `0001`–`0002` (original schema), `0003_tenancy_rbac_invitations_notifications_audit`, `0004_seed_roles_and_owners` (seeds the four roles and backfills organisation owners).

---

## Project structure

```text
ResolveX/
├── docker-compose.yml          # PostgreSQL, Redis, API, web app
├── .github/workflows/ci.yml    # Lint, typecheck, tests, builds, Docker images
├── backend/
│   ├── Dockerfile · docker-entrypoint.sh · .env.example
│   ├── config/                 # settings (env-driven), urls, wsgi/asgi
│   └── app/
│       ├── api/                # Ninja routers: auth, tickets, users, organizations,
│       │                       # invitations, notifications, analytics, audit-logs, health
│       ├── core/               # auth (JWT → TenantContext), permissions, exceptions,
│       │                       # pagination, rate limiting, request logging
│       ├── services/           # business logic (one module per domain)
│       ├── schemas/            # request schemas + response serializers
│       ├── models/             # Organisation, Role, OrgUser, Ticket, TicketComment,
│       │                       # TicketEvent, TicketAttachment, Invitation, Notification, AuditLog
│       ├── migrations/
│       └── tests/              # auth, tenancy, RBAC, tickets, invitations,
│                               # notifications/audit/analytics, end-to-end workflow
└── client/
    ├── Dockerfile · .env.example · vitest.config.mts
    ├── app/
    │   ├── page.tsx            # landing page (sign-in / sign-up dialogs)
    │   ├── accept-invite/ · reset-password/
    │   ├── admin/ · manager/ · agent/ · user/   # role areas (thin route files)
    ├── components/
    │   ├── app/                # AppShell, tickets/, pages/, charts, UI primitives
    │   ├── auth/ · Landing/ · providers/ · ui/ (shadcn)
    ├── lib/                    # API client, types, roles, formatting, hooks
    └── tests/                  # Vitest suites
```

---

## Quick start (Docker)

Requirements: Docker with Compose v2. Ports `3000` and `8000` must be free.

```bash
git clone https://github.com/Archi-shaw/ResolveX.git
cd ResolveX
```

```bash
docker compose up --build
```

| Service | URL |
| --- | --- |
| Web app | http://localhost:3000 |
| API | http://localhost:8000/api/v1/ |
| Swagger UI | http://localhost:8000/api/v1/docs |
| Health check | http://localhost:8000/api/v1/health/ |

Migrations run automatically on backend start. Open the web app, choose **Sign up → New organisation**, and you become that organisation's admin. Emails (invitations, password resets) are printed to the backend logs (`docker compose logs backend`) unless you configure SMTP; the Invitations page also shows a copyable one-time link.

---

## Local development

**Prerequisites:** Python 3.12+, Node.js 20.9+ (22 recommended), PostgreSQL 14+ running locally. Redis is optional.

1. **Database**: create a role and database (defaults match `backend/.env.example`):

   ```bash
   sudo -u postgres psql -c "CREATE USER resolvex_user WITH PASSWORD 'resolvex_password' CREATEDB;"
   ```

   ```bash
   sudo -u postgres psql -c "CREATE DATABASE resolvex_db OWNER resolvex_user;"
   ```

   `CREATEDB` lets the test runner create its throwaway test database.

2. **Backend**

   ```bash
   cd backend
   python -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   cp .env.example .env
   python manage.py migrate
   python manage.py runserver
   ```

3. **Frontend** (second terminal)

   ```bash
   cd client
   cp .env.example .env.local
   npm install
   npm run dev
   ```

4. Open http://localhost:3000.

> If you created your database from an older, unreleased schema and `migrate` fails, point `POSTGRES_DB` at a fresh database.

---

## Environment variables

Full, commented lists: [`backend/.env.example`](backend/.env.example), [`client/.env.example`](client/.env.example) and [`.env.example`](.env.example) (Compose overrides).

| Variable | Where | Default | Purpose |
| --- | --- | --- | --- |
| `DJANGO_DEBUG` | backend | `false` | Development mode |
| `DJANGO_SECRET_KEY` | backend | dev fallback only when debug | **Required in production** |
| `DJANGO_ALLOWED_HOSTS` | backend | `localhost,127.0.0.1` | Allowed hostnames |
| `FRONTEND_URL` | backend | `http://localhost:3000` | Base URL for invitation / reset links |
| `POSTGRES_DB` / `_USER` / `_PASSWORD` / `_HOST` / `_PORT` | backend | `resolvex_db` / `resolvex_user` / (dev only) / `localhost` / `5432` | Database connection |
| `REDIS_URL` | backend | unset (in-memory cache) | Shared cache for rate limiting |
| `CORS_ALLOWED_ORIGINS` | backend | `http://localhost:3000,http://127.0.0.1:3000` | Allowed web origins (credentials enabled) |
| `JWT_ACCESS_MINUTES` / `JWT_REFRESH_DAYS` | backend | `15` / `7` | Token lifetimes |
| `AUTH_COOKIE_SECURE` / `AUTH_COOKIE_SAMESITE` / `AUTH_COOKIE_DOMAIN` | backend | `!DEBUG` / `Lax` / unset | Auth cookie attributes |
| `INVITATION_EXPIRY_DAYS` | backend | `7` | Invitation lifetime |
| `EMAIL_BACKEND`, `EMAIL_HOST`, … | backend | console backend | Outgoing email |
| `ATTACHMENT_MAX_MB` / `MEDIA_ROOT` | backend | `10` / `backend/media` | Upload limit and storage path |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | backend | unset | Enables Google sign-in |
| `NEXT_PUBLIC_API_BASE_URL` | client (build time) | `http://localhost:8000` | API origin |
| `NEXT_PUBLIC_GOOGLE_CLIENT_ID` | client (build time) | unset | Shows the Google button |

---

## API reference

- **Base path:** `/api/v1/` · **Docs:** Swagger UI at `/api/v1/docs`, schema at `/api/v1/openapi.json`
- **Auth:** `access_token` cookie (web) or `Authorization: Bearer` (API clients). Cookie-authenticated `POST/PATCH` requests must send `X-Requested-With`.
- **Tenant selection:** optional `X-Organisation: <slug|id>` header; membership is verified.
- **Errors:** `{"detail": "...", "code": "not_found" | "permission_denied" | "validation_error" | "invalid_transition" | ...}` with matching HTTP status (`400/401/403/404/409/422/429`).
- **Lists:** `{"items", "count", "page", "page_size", "total_pages"}` with `page` and `page_size` (max 100) query params.

| Group | Endpoints |
| --- | --- |
| Auth | `POST create-org/` · `POST register-user/` · `POST login/` · `POST google/` · `POST refresh/` · `POST logout/` · `GET me/` · `POST change-password/` · `POST forgot-password/` · `POST reset-password/` |
| Tickets | `GET /` (search, status, priority, assigned_to, created_by, date_from, date_to, sort) · `POST /` · `GET assignees/` · `GET/PATCH {id}/` · `POST {id}/assign/` · `POST {id}/start/` · `POST {id}/resolve/` · `POST {id}/close/` · `POST {id}/transition/` · `GET/POST {id}/comments/` · `GET {id}/activity/` · `GET/POST {id}/attachments/` · `GET {id}/attachments/{aid}/download/` |
| Users | `GET /` (search, role, status) · `PATCH me/` · `GET {member_id}/` · `PATCH {member_id}/role/` · `PATCH {member_id}/status/` |
| Organisations | `GET current/` · `PATCH current/` · `GET mine/` |
| Invitations | `GET /` (status) · `POST /` · `POST {id}/resend/` · `POST {id}/revoke/` · `GET lookup/?token=` (public) · `POST accept/` (public) |
| Notifications | `GET /` (unread) · `GET unread-count/` · `POST {id}/read/` · `POST read-all/` |
| Analytics | `GET overview/` (date_from, date_to) |
| Audit logs | `GET /` (action, resource_type, actor_id, date_from, date_to, search) · `GET actions/` |
| Health | `GET /api/v1/health/` (public; checks the database) |

---

## Testing

```bash
cd backend && python manage.py test app
```

```bash
cd client && npm run lint && npm run typecheck && npm test && npm run build
```

| Suite | Scope | Result at time of writing |
| --- | --- | --- |
| Backend (`app/tests`) | Auth & JWT lifecycle, CSRF guard, rate limiting, tenant isolation, RBAC matrix & endpoints, ticket workflow/editing/search/attachments, invitations (expiry, resend, revoke, escalation), notifications, append-only audit log, analytics aggregations, full end-to-end workflow | **61 passed** (PostgreSQL 16) |
| Frontend (`client/tests`) | API client (CSRF header, org header, refresh-and-retry, errors), role helpers, formatting, badges/states, ticket form validation and submission | **16 passed** |
| Static checks | ESLint, `tsc --noEmit`, `next build` | Passing |

The critical flow (create organisation → invite manager → accept → manager invites agent → user raises ticket → assign → start → internal note + reply → resolve → close → notifications, audit log and analytics updated → other organisation gets `404`) is covered by `app/tests/test_e2e.py` and was also exercised manually in the browser.

CI (`.github/workflows/ci.yml`) runs the backend suite against PostgreSQL, frontend lint/typecheck/tests/build, and builds both Docker images.

---

## Deployment

The images are production-ready building blocks; no hosted deployment is maintained for this repository.

1. Build images (`docker compose build`, or the per-service Dockerfiles).
2. Provide a managed PostgreSQL and Redis, then set at least: `DJANGO_SECRET_KEY`, `DJANGO_ALLOWED_HOSTS`, `POSTGRES_*`, `REDIS_URL`, `FRONTEND_URL`, `CORS_ALLOWED_ORIGINS`, SMTP `EMAIL_*`.
3. Serve both apps over HTTPS behind a reverse proxy and set `DJANGO_BEHIND_PROXY=true`, `DJANGO_SECURE_SSL_REDIRECT=true`, `DJANGO_HSTS_SECONDS=31536000`. Leave `AUTH_COOKIE_SECURE` unset (it defaults to `true` when debug is off).
4. Host the web app and API on the same site (e.g. `app.example.com` and `api.example.com`) so `SameSite=Lax` cookies are sent; set `AUTH_COOKIE_DOMAIN=.example.com` if needed. Build the web image with `NEXT_PUBLIC_API_BASE_URL=https://api.example.com`.
5. Mount a persistent volume at `MEDIA_ROOT` for attachments. Migrations run on container start (`RUN_MIGRATIONS=false` to disable).

---

## Security

- Server-side tenant scoping and RBAC on every endpoint, with tests for IDOR and cross-tenant access.
- JWTs in `HttpOnly` cookies; refresh token restricted to `/api/v1/auth/`, rotated and blacklisted; short-lived access tokens.
- CSRF: cookie-authenticated writes require `X-Requested-With`, which browsers only send cross-origin after a CORS preflight limited to `CORS_ALLOWED_ORIGINS`; cookies are `SameSite=Lax`.
- Invitation tokens are 256-bit random values stored only as SHA-256 hashes; resend invalidates the previous link.
- Rate limits on login, sign-up, password reset, refresh, invitation lookup/accept and invitation sending.
- Password reset responses do not reveal whether an account exists.
- Upload allow-list and size limit; files are served as downloads with `nosniff` and never from a public URL.
- No secrets in the repository; production refuses to start without `DJANGO_SECRET_KEY`.
- django-allauth's server-rendered `/accounts/` pages are not routed, so accounts can only be created through the organisation and invitation flows.

---

## Known limitations and roadmap

- [ ] Real-time notifications (WebSockets / SSE) instead of 30 s polling
- [ ] Background email delivery (emails are currently sent within the request)
- [ ] SLA policies, automatic escalation and overdue alerts
- [ ] Object storage (S3-compatible) for attachments
- [ ] Ticket categories/tags and saved views
- [ ] Browser-level E2E suite (Playwright) in CI
- [ ] Google sign-in has not been verified end-to-end against a real Google client ID in this repository

---

## Contributing

1. Create a branch: `git checkout -b feature/short-description`.
2. Keep routers thin. Business rules, tenant scoping and permission checks belong in `app/services`, and permissions in `app/core/permissions.py`.
3. Add tests for new behaviour, including a tenant-isolation case for any new resource.
4. Run `python manage.py makemigrations` for model changes and commit the migration.
5. Make sure the CI commands in [Testing](#testing) pass, then open a pull request with screenshots for UI changes.

---

## License

The repository does not include a license file. Until one is added, all rights are reserved by the author; no permission is granted to reuse, modify or distribute the code.

---

<div align="center">

**ResolveX Pro** is a full-stack, multi-tenant ticketing platform built with Next.js, Django Ninja and PostgreSQL. It focuses on tenant isolation, role-based workflows, auditability and a clean service-layer architecture.

[GitHub repository](https://github.com/Archi-shaw/ResolveX) · [Report an issue](https://github.com/Archi-shaw/ResolveX/issues)

</div>
