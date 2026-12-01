# Webify – Technology Stack and Architecture Decisions

**Project:** Webify  
**Document:** Technology Stack and Architecture Decisions  
**Version:** 1.0  
**Date:** December 1, 2026  
**Status:** Proposed – Pending Review  
**Owner:** Rodolph Habib

---

## 1. Purpose

This document records the technologies, tools, and architectural decisions proposed for Webify.

Its purpose is to establish a consistent technical foundation before implementation begins. Each decision includes its rationale, status, and any remaining questions.

Decisions may be updated when technical testing, business requirements, or provider availability justify a change.

## 2. Technology Stack Overview

The following stack is proposed for the Webify MVP.

| Layer | Proposed Technology | Status |
|---|---|---|
| Frontend framework | Next.js | Proposed |
| Frontend library | React | Proposed |
| Programming language | TypeScript | Proposed |
| Styling | Tailwind CSS | Proposed |
| Backend framework | NestJS | Proposed |
| Backend API | REST API | Proposed |
| Database | PostgreSQL | Proposed |
| ORM | Prisma | Proposed |
| Website editor | Custom component-based editor | Proposed |
| File storage | S3-compatible object storage | Pending evaluation |
| Authentication | Secure server-managed sessions | Proposed |
| Password hashing | Argon2id | Proposed |
| Unit and integration testing | Vitest / Jest | Proposed |
| End-to-end testing | Playwright | Proposed |
| Version control | Git and GitHub | Selected |
| CI/CD | GitHub Actions | Proposed |

The stack will be reviewed before implementation. No hosting, payment, or storage provider should be considered selected until its suitability and availability have been verified.

## 3. Frontend Decisions

### 3.1 Next.js

**Decision:** Use Next.js with React and TypeScript.

**Reasons:**
- Supports server-side rendering and static generation.
- Provides routing and application structure.
- Supports SEO-friendly public marketplace pages.
- Integrates with React and TypeScript.
- Supports the customer dashboard, admin dashboard, and website editor.

**Planned frontend areas:**
- Public homepage and landing pages.
- Template marketplace.
- Template preview and details.
- Authentication pages.
- Customer dashboard.
- Admin dashboard.
- Website customization editor.

### 3.2 Tailwind CSS

**Decision:** Use Tailwind CSS for styling.

**Reasons:**
- Provides a consistent utility-based styling approach.
- Supports responsive layouts.
- Helps implement the Webify design system.
- Integrates with Next.js.

The frontend should follow the existing design system and support accessible, responsive layouts.

### 3.3 Frontend Architecture

The frontend will use a component-based structure.

Major areas should be separated into reusable components and feature-specific modules.

The frontend must communicate with the backend through the documented REST API rather than directly accessing the database.

## 4. Backend Decisions

### 4.1 NestJS

**Decision:** Use NestJS with TypeScript.

**Reasons:**
- Provides a structured backend architecture.
- Supports modular development.
- Provides dependency injection and validation patterns.
- Supports authentication, authorization, and API development.
- Fits the planned modular monolith architecture.

### 4.2 REST API

**Decision:** Use a versioned REST API.

**Base path:** `/api/v1`

The API will provide functionality for:
- Authentication and user management.
- Template management.
- Categories and marketplace browsing.
- Orders and payments.
- Customer projects and websites.
- Website customization and version management.
- Media uploads.
- Customer support.
- Administration.

API contracts will be documented in `api-design.md`.

### 4.3 Backend Architecture

**Decision:** Use a modular monolith for the MVP.

The backend will be organized into modules with clearly defined responsibilities.

Microservices will not be introduced during the MVP unless a demonstrated technical requirement justifies them.

## 5. Database Decisions

### 5.1 PostgreSQL

**Decision:** Use PostgreSQL as the primary relational database.

**Reasons:**
- Supports relational data and transactions.
- Provides constraints and indexing.
- Supports JSONB for structured website configurations.
- Is suitable for users, templates, orders, payments, and website data.

### 5.2 Prisma ORM

**Decision:** Use Prisma with TypeScript.

**Reasons:**
- Provides type-safe database access.
- Supports schema migrations.
- Makes database relationships easier to manage.
- Integrates with NestJS and PostgreSQL.

### 5.3 Data Management Rules

- Use UUID identifiers for primary keys.
- Use appropriate foreign keys and database constraints.
- Store monetary values using decimal types, not floating-point types.
- Store currency explicitly with monetary values.
- Store timestamps consistently in UTC.
- Use JSONB for validated website configuration data where appropriate.
- Keep database records separate from uploaded file contents.
- Use migrations to manage database schema changes.

The detailed schema is maintained in `database-design.md`.

## 6. Authentication and Authorization Decisions

### 6.1 Authentication

**Decision:** Use server-managed sessions with secure cookies as the preferred authentication approach.

Cookie requirements:
- HttpOnly.
- Secure in production.
- Appropriate SameSite configuration.
- Session rotation where required.
- Session expiration and invalidation.

The final session storage implementation must be selected before authentication development begins.

### 6.2 Password Security

**Decision:** Use Argon2id for password hashing.

Passwords must never be stored in plain text or reversible form.

### 6.3 Authorization

**Decision:** Implement role-based access control (RBAC) and resource ownership checks.

Initial roles include:
- Customer.
- Template Manager.
- Order Manager.
- Payment Manager.
- Support Administrator.
- Super Administrator.

The backend must verify permissions and ownership for every protected operation.

Authorization must never rely exclusively on frontend visibility or client-side checks.

## 7. Website Editor Decision

### 7.1 Custom Component-Based Editor

**Decision:** Build a controlled, component-based website editor for the MVP.

The editor will allow customers to customize approved website properties, including:
- Text content.
- Images.
- Approved colors.
- Buttons and links.
- Contact information.

### 7.2 Editor Architecture

Website configurations will be stored as validated structured JSON.

The editor will use an allowlist of approved components and properties.

The MVP editor will not allow:
- Arbitrary JavaScript execution.
- Arbitrary server-side code.
- Unrestricted HTML injection.
- Unvalidated custom scripts.

### 7.3 GrapesJS Evaluation

GrapesJS remains a possible future option.

It will not be adopted for the MVP without a technical evaluation and prototype demonstrating that it meets Webify's security, customization, and usability requirements.

## 8. File Storage Decision

**Proposed approach:** Use S3-compatible object storage for uploaded media and website assets.

The database will store file metadata and references, while actual file contents will be stored in object storage.

Requirements:
- Secure uploads.
- File type and size validation.
- Unique storage keys.
- Access control.
- Private storage by default where appropriate.
- Signed URLs when temporary access is required.
- Backup and recovery strategy.

**Status:** Pending evaluation.

The final provider must be selected after reviewing pricing, availability, reliability, security, and compatibility with the deployment environment.

## 9. Payment Integration Decision

Webify requires a payment integration suitable for its initial Lebanese market.

Potential providers and payment methods must be evaluated based on:
- Merchant eligibility for a Lebanon-registered business.
- Supported currencies.
- Transaction fees.
- Settlement methods and timing.
- Refund support.
- API and webhook capabilities.
- Documentation and technical support.

Payment provider selection is **pending verification**.

No provider should be treated as approved until its merchant eligibility and commercial terms have been confirmed.

The payment implementation must support:
- Server-side payment verification.
- Webhook signature verification.
- Idempotent payment processing.
- Payment and order status separation.
- Secure refund handling.
- Audit records for payment operations.

Webify must not store customers' full card details.

## 10. Hosting and Deployment Decisions

The proposed deployment architecture includes separate frontend, backend, database, and file-storage services.

| Component | Proposed Approach | Status |
|---|---|---|
| Frontend hosting | Managed Next.js-compatible hosting | Pending |
| Backend hosting | Managed Node.js hosting | Pending |
| Database hosting | Managed PostgreSQL | Pending |
| File storage | S3-compatible storage | Pending |
| Domain | Webify-owned domain | Pending |
| SSL | HTTPS with managed certificates where available | Required |
| CI/CD | GitHub Actions | Proposed |

The final hosting providers will be selected after evaluating:
- Cost and available budget.
- Availability in the target market.
- Performance.
- Reliability.
- Security.
- Deployment complexity.
- Future scalability.

Development, staging, and production environments must be separated.

## 11. Development Tools and Standards

### 11.1 Version Control

**Decision:** Use Git and GitHub.

The project will use:
- A main branch.
- Feature branches when appropriate.
- Meaningful commit messages.
- GitHub Issues for task tracking.
- GitHub Milestones for project phases.
- Pull requests when reviewing changes.

### 11.2 Code Quality

The project should use:
- TypeScript.
- ESLint.
- Prettier.
- Consistent naming conventions.
- Reusable components.
- Clear module boundaries.
- Environment variables for configuration and secrets.

Secrets and credentials must never be committed to GitHub.

### 11.3 Testing

**Proposed tools:**
- Vitest or Jest for unit tests.
- Supertest or an equivalent HTTP testing approach for API integration tests.
- Playwright for end-to-end tests.

Testing should cover authentication, authorization, ownership, orders, payments, website customization, and critical customer workflows.

### 11.4 Continuous Integration

**Decision:** Use GitHub Actions for CI.

The initial workflow should check:
- Dependency installation.
- Code formatting.
- Linting.
- Type checking.
- Automated tests.
- Production build.

Deployment automation can be introduced after the hosting providers are selected.

## 12. Architecture Decision Records

The following decisions summarize the current technical direction.

| ID | Decision | Status |
|---|---|---|
| ADR-001 | Use Next.js, React, and TypeScript for the frontend | Proposed |
| ADR-002 | Use NestJS and TypeScript for the backend | Proposed |
| ADR-003 | Use a modular monolith for the MVP | Proposed |
| ADR-004 | Use PostgreSQL as the primary database | Proposed |
| ADR-005 | Use Prisma as the ORM | Proposed |
| ADR-006 | Use a versioned REST API | Proposed |
| ADR-007 | Use secure server-managed sessions | Proposed |
| ADR-008 | Build a controlled custom website editor | Proposed |
| ADR-009 | Use S3-compatible object storage | Pending evaluation |
| ADR-010 | Select a payment provider suitable for Lebanese merchants | Pending verification |
| ADR-011 | Use GitHub Actions for CI | Proposed |
| ADR-012 | Use automated unit, integration, and end-to-end testing | Proposed |

A decision should only be marked **Accepted** after it has been reviewed and approved.

## 13. Open Technical Questions

The following decisions remain open:

1. Which hosting provider offers the best balance of cost and reliability?
2. Which object storage provider should be used?
3. Which payment provider can support Webify's Lebanese business registration and settlement requirements?
4. What session storage mechanism should be used?
5. Which email service should handle transactional emails?
6. What domain and SSL configuration will be used?
7. What is the most cost-effective production database hosting option?
8. Will background jobs require a dedicated queue in the MVP?
9. What monitoring and error-tracking tools should be adopted?
10. How will customer websites be published and connected to custom domains?

These questions should be resolved or explicitly deferred before the relevant implementation begins.

## 14. Final Recommendation

The recommended direction for Webify is a TypeScript-based modular monolith with:

- Next.js frontend.
- NestJS backend.
- PostgreSQL database.
- Prisma ORM.
- Versioned REST API.
- Secure server-managed sessions.
- Controlled component-based website editor.
- Automated testing.
- GitHub-based version control and CI.

This approach provides a structured foundation while avoiding unnecessary infrastructure complexity during the MVP.

Provider-specific decisions must remain open until evaluated against Webify's actual business requirements and budget.

## 15. Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | December 1, 2026 | Initial technology stack and architecture decisions document |