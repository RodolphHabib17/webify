# Webify Development Environment Setup

**Document status:** Active

**Last verified:** December 5, 2026

**Project:** Webify

## 1. Overview

This document explains how to configure, run, test, and build the Webify development environment on a local Windows machine.

Webify uses a pnpm monorepo containing:

- `apps/web` — Next.js frontend.

- `apps/api` — NestJS REST API.

- `packages/shared` — shared workspace package.

- PostgreSQL — relational database.

- Prisma — database ORM and migration management.

## 2. Prerequisites

Install the following software before setting up the project.

| Software | Requirement |
|---|---|
| Git | Installed and available in PATH |
| Node.js | 22 LTS recommended; minimum `20.18.0` |
| pnpm | `12.25.1` |
| PostgreSQL | Version 19 used during verification |
| PowerShell | Windows PowerShell or PowerShell 7 |

The project declares its package manager in the root `package.json`.

Verify the installations:

```powershell

node --version

pnpm --version

git --version

```

Expected pnpm version:

```text

12.25.1

```

Node.js 22 LTS is recommended to match the GitHub Actions CI environment.

## 3. Clone the Repository

Clone the repository:

```powershell

git clone https://github.com/RodolphHabib17/webify.git

```

Navigate into the project:

```powershell

cd webify

```

Install dependencies:

```powershell

pnpm install --frozen-lockfile

```

Generate the Prisma Client:

```powershell

pnpm --filter api prisma:generate

```

Install the Playwright Chromium browser:

```powershell

pnpm e2e:install

```

## 4. PostgreSQL Configuration

Webify uses PostgreSQL as its primary relational database.

Make sure the PostgreSQL service is running.

On Windows, check its status:

```powershell

Get-Service *postgres*

```

The development database is named:

```text

webify_dev

```

If the database does not exist, create it using PostgreSQL's command-line client:

```powershell

psql -U postgres -h localhost -p 5432 -d postgres

```

Then execute:

```sql

CREATE DATABASE webify_dev;

```

Exit the PostgreSQL shell:

```sql

\q

```

If `psql` is not recognized, verify that PostgreSQL's `bin` directory is added to the Windows PATH, or use the SQL Shell (psql) installed with PostgreSQL.

## 5. Environment Variables

Webify requires separate environment configuration for the frontend and backend.

### 5.1 Backend

Create the local API environment file:

```powershell

Copy-Item apps/api/.env.example apps/api/.env

```

Configure `apps/api/.env`:

```env

NODE_ENV=development

PORT=4000

CORS_ORIGIN=http://localhost:3000

DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/webify_dev?schema=public"

```

Replace `YOUR_PASSWORD` with the password configured for your PostgreSQL user.

Backend variables:

| Variable | Description |
|---|---|
| `NODE_ENV` | Application environment |
| `PORT` | API server port |
| `CORS_ORIGIN` | Frontend origin allowed by the API |
| `DATABASE_URL` | PostgreSQL connection string |

### 5.2 Frontend

Create the local frontend environment file:

```powershell

Copy-Item apps/web/.env.example apps/web/.env.local

```

Configure `apps/web/.env.local`:

```env

NEXT_PUBLIC_API_URL=http://localhost:4000

```

This variable identifies the backend API URL used by the frontend.

### 5.3 Environment Security

- Never commit `.env` or `.env.local` files.

- Never publish database passwords or credentials.

- Keep `.env.example` files updated when adding new environment variables.

- Use separate credentials and configuration for production environments.

## 6. Database Migrations

The backend uses Prisma 7 with its configuration file:

```text

apps/api/prisma7.config.ts

```

The Prisma schema is located at:

```text

apps/api/prisma/schema.prisma

```

Migration files are stored in:

```text

apps/api/prisma/migrations/

```

Check the migration status:

```powershell

pnpm --filter api exec prisma migrate status --config prisma7.config.ts

```

Apply development migrations:

```powershell

pnpm --filter api exec prisma migrate dev --config prisma7.config.ts

```

Generate the Prisma Client:

```powershell

pnpm --filter api prisma:generate

```

The API build also generates the Prisma Client automatically.

## 7. Start the Development Environment

From the repository root, run:

```powershell

pnpm dev

```

This command starts both applications in parallel.

| Application | Local URL |
|---|---|
| Frontend | http://localhost:3000 |
| Backend API | http://localhost:4000 |
| API health | http://localhost:4000/health |
| Database health | http://localhost:4000/health/database |

Keep the terminal running while developing.

Press `Ctrl + C` to stop the development processes.

## 8. Verify Application Connectivity

Check the backend health endpoint:

```powershell

Invoke-RestMethod http://localhost:4000/health

```

Check the database connection:

```powershell

Invoke-RestMethod http://localhost:4000/health/database

```

Expected database response:

```text

status   database

------   --------

ok       webify_dev

```

Open the frontend:

```text

http://localhost:3000

```

The homepage should display the backend connection status.

A successful connection displays:

```text

Connected successfully

```

## 9. Code Quality and Automated Testing

Run commands from the repository root.

### Formatting

Check formatting:

```powershell

pnpm format:check

```

Format project files:

```powershell

pnpm format

```

### Linting

```powershell

pnpm lint

```

### TypeScript

```powershell

pnpm typecheck

```

### Unit and integration tests

```powershell

pnpm test

```

### Test coverage

```powershell

pnpm test:coverage

```

### End-to-end tests

```powershell

pnpm e2e

```

Playwright automatically starts the backend and frontend test servers using `playwright.config.ts`.

To open the Playwright UI:

```powershell

pnpm e2e:ui

```

If Chromium is not installed:

```powershell

pnpm e2e:install

```

## 10. Production Builds

Build all workspace applications:

```powershell

pnpm build

```

The frontend is built using Next.js.

The backend build generates the Prisma Client and compiles the NestJS application.

## 11. Troubleshooting

### PostgreSQL connection failure

Verify that the PostgreSQL service is running:

```powershell

Get-Service *postgres*

```

Check whether port 5432 is listening:

```powershell

Get-NetTCPConnection -LocalPort 5432 -State Listen

```

Verify the `DATABASE_URL` in `apps/api/.env`.

### API is unavailable

Check whether port 4000 is occupied:

```powershell

Get-NetTCPConnection -LocalPort 4000 -State Listen

```

Restart the development environment:

```powershell

pnpm dev

```

### Frontend cannot connect to the API

Verify:

- The backend is running.

- `NEXT_PUBLIC_API_URL` points to `http://localhost:4000`.

- `CORS_ORIGIN` is set to `http://localhost:3000`.

- Both applications use the expected local ports.

Restart the frontend after changing environment variables.

### Prisma Client errors

Regenerate the Prisma Client:

```powershell

pnpm --filter api prisma:generate

```

Check migration status:

```powershell

pnpm --filter api exec prisma migrate status --config prisma7.config.ts

```

### Playwright test failures

Install Chromium if necessary:

```powershell

pnpm e2e:install

```

Run the tests again:

```powershell

pnpm e2e

```

Playwright screenshots, traces, and test results are stored in the generated test-results directory.

## 12. Root Development Commands

| Command | Purpose |
|---|---|
| `pnpm dev` | Start frontend and backend |
| `pnpm build` | Build workspace applications |
| `pnpm lint` | Run lint checks |
| `pnpm typecheck` | Run TypeScript checks |
| `pnpm test` | Run automated tests |
| `pnpm test:coverage` | Generate test coverage |
| `pnpm format` | Format supported source files |
| `pnpm format:check` | Check formatting |
| `pnpm e2e` | Run Playwright tests |
| `pnpm e2e:ui` | Open Playwright UI |
| `pnpm e2e:install` | Install Chromium |

## 13. Development Environment Verification

The following checks were completed on December 5, 2026:

| Verification | Result |
|---|---|
| Frontend and backend startup | Passed |
| PostgreSQL service | Passed |
| API health endpoint | Passed |
| Database connectivity | Passed |
| Frontend-to-backend communication | Passed |
| Environment files | Passed |
| Prettier formatting check | Passed |
| API and frontend lint | Passed |
| TypeScript checks | Passed |
| Frontend unit tests | 11 passed |
| Backend unit tests | 8 passed |
| Playwright E2E tests | 2 passed |
| Frontend production build | Passed |
| Backend production build | Passed |
| Prisma migration status | Up to date |

**Total automated tests passed: 21.**

The local development environment was successfully verified and is ready for the next Webify development phase.
