# Webify – Deployment and Infrastructure Architecture

**Project:** Webify  
**Document:** Deployment and Infrastructure Architecture  
**Version:** 1.0  
**Date:** December 1, 2026  
**Status:** Proposed – Pending Review  
**Owner:** Rodolph Habib

---

## 1. Purpose

This document defines the proposed infrastructure and deployment architecture for Webify.

It describes how the frontend, backend, database, file storage, and supporting services will operate across development, staging, and production environments.

The objectives are to:

- Establish a reliable deployment architecture.
- Keep infrastructure manageable during the MVP.
- Protect customer information and application secrets.
- Provide a repeatable deployment process.
- Support backups and disaster recovery.
- Control infrastructure costs.
- Allow the platform to scale as usage increases.

This document defines the infrastructure requirements and provider-selection criteria. Final service providers will be selected after technical and commercial evaluation.

## 2. Infrastructure Overview

Webify will use a separated application architecture consisting of:

1. Frontend application.
2. Backend API.
3. PostgreSQL database.
4. Object storage.
5. External integrations.
6. Monitoring and backup services.

The frontend and backend will communicate through a versioned REST API over HTTPS.

### 2.1 Proposed Architecture

```mermaid
flowchart TD
    U[Customers and Administrators]
    DNS[Domain and DNS]
    CDN[CDN and HTTPS]
    FE[Next.js Frontend]
    API[NestJS Backend API]
    DB[(PostgreSQL Database)]
    STORAGE[Object Storage]
    EMAIL[Email Service]
    PAYMENT[Payment Provider]
    MON[Monitoring and Logging]

    U --> DNS
    DNS --> CDN
    CDN --> FE
    FE -->|HTTPS REST API| API
    API --> DB
    API --> STORAGE
    API --> EMAIL
    API --> PAYMENT
    FE --> MON
    API --> MON
```

This architecture is intended for the MVP. The actual hosting topology may differ depending on the selected providers.

## 3. Frontend Hosting

### 3.1 Application

**Technology:** Next.js, React, TypeScript.

The frontend will host:

- Public homepage and landing pages.
- Template marketplace.
- Template details and previews.
- Authentication pages.
- Customer dashboard.
- Admin dashboard.
- Website customization editor.

### 3.2 Hosting Requirements

The selected hosting service should support:

- Next.js deployment.
- Server-side rendering where required.
- Static asset delivery.
- Environment variables.
- HTTPS.
- Custom domains.
- Deployment previews where available.
- GitHub integration.
- Rollback to previous deployments.
- Suitable bandwidth and request limits.

### 3.3 Deployment Strategy

The frontend should be deployed from the main GitHub repository.

Proposed workflow:

1. Developer pushes changes to GitHub.
2. Automated checks run.
3. A successful build creates a deployment.
4. Changes are tested in staging.
5. Approved changes are promoted to production.

**Status:** Hosting provider pending evaluation.

## 4. Backend Hosting

### 4.1 Application

**Technology:** NestJS, TypeScript.

The backend will provide the REST API for:

- Authentication and authorization.
- User management.
- Template management.
- Orders and payments.
- Customer websites and projects.
- Website customization.
- Media management.
- Customer support.
- Administration.

### 4.2 Hosting Requirements

The backend hosting service should support:

- Node.js applications.
- Long-running application processes.
- HTTPS.
- Environment variables and secret management.
- Secure database connections.
- Application logs.
- Health checks.
- Restart and recovery mechanisms.
- Deployment and rollback capabilities.
- Background tasks if required later.

### 4.3 API Availability

The backend should expose a health-check endpoint.

Proposed endpoint:

`GET /api/v1/health`

The endpoint should provide enough information for infrastructure monitoring without exposing sensitive configuration or internal secrets.

**Status:** Hosting provider pending evaluation.

## 5. Database Hosting

### 5.1 Database

**Technology:** PostgreSQL.

The database will store:

- Users and profiles.
- Roles and permissions.
- Templates and template versions.
- Orders and order items.
- Payments and payment events.
- Websites and website configurations.
- Website versions.
- Media metadata.
- Support records.
- Audit logs.

### 5.2 Hosting Requirements

The database hosting provider should support:

- Managed PostgreSQL.
- Automated backups.
- Database restoration.
- Secure connections.
- Access restrictions.
- Monitoring.
- Database migrations.
- Sufficient storage and connection limits.
- Clear pricing and resource limits.

### 5.3 Database Security

- Production database access must be restricted.
- Database credentials must never be committed to GitHub.
- Use encrypted connections where supported.
- The application should use a dedicated database account with only the required permissions.
- Administrative database access should be restricted.
- Database migrations must be reviewed before production execution.

### 5.4 Database Backup

Automated backups should be enabled in production.

The backup frequency, retention period, recovery point objective (RPO), and recovery time objective (RTO) must be confirmed after selecting the database provider.

**Status:** Database hosting provider pending evaluation.

## 6. File and Image Storage

### 6.1 Storage Architecture

**Proposed approach:** S3-compatible object storage.

Webify will store uploaded files separately from the relational database.

Examples include:

- Customer-uploaded images.
- Template images.
- Website assets.
- Generated previews where needed.
- Other approved media files.

The database will contain file metadata and references rather than the actual file contents.

### 6.2 Storage Requirements

The selected storage service should support:

- Secure file uploads.
- Private storage.
- Access permissions.
- File deletion.
- Object retrieval.
- Signed URLs.
- Sufficient storage capacity.
- Reasonable bandwidth costs.
- Backup or recovery options.

### 6.3 Upload Security

All uploaded files must be validated.

Validation should include:

- Allowed file types.
- File size limits.
- File content validation where appropriate.
- Unique storage identifiers.
- Protection against executable uploads.
- Authorization checks before upload and access.

The application must not trust a file extension alone to determine file type.

### 6.4 Storage Access

Files should remain private unless public access is explicitly required.

Temporary signed URLs should be used when controlled access is necessary.

**Status:** Storage provider pending evaluation.

## 7. Domain, DNS, and HTTPS

### 7.1 Domain

Webify will use a project-owned domain.

The final domain name and registrar will be selected separately.

### 7.2 Proposed Domain Structure

The following structure is proposed:

| Purpose | Example |
|---|---|
| Public website | `webify.example` |
| Backend API | `api.webify.example` |
| Staging website | `staging.webify.example` |
| Staging API | `api-staging.webify.example` |

These are examples only. The final domain and subdomains are pending selection.

### 7.3 DNS Requirements

DNS configuration should support:

- Frontend hosting.
- Backend API routing.
- Domain verification.
- SSL certificate validation.
- Future custom customer domains.

DNS records must be documented and changes should be controlled.

### 7.4 HTTPS

All production application traffic must use HTTPS.

Requirements:

- Valid SSL/TLS certificates.
- Automatic renewal where supported.
- HTTP-to-HTTPS redirection.
- Secure cookie configuration.
- Appropriate security headers.

## 8. Application Environments

Webify should maintain separate environments.

### 8.1 Development

Purpose: Local development and testing.

Characteristics:

- Local frontend and backend.
- Local or isolated development database.
- Test accounts and sample data.
- Development environment variables.
- Debugging enabled where appropriate.

### 8.2 Staging

Purpose: Validate changes before production.

Characteristics:

- Deployment configuration similar to production.
- Separate database.
- Test payment configuration where supported.
- Test email configuration.
- Restricted access.
- No unnecessary real customer data.

### 8.3 Production

Purpose: Serve real customers.

Characteristics:

- Production database.
- Production payment integration.
- Production email service.
- HTTPS.
- Secure environment variables.
- Monitoring and backups.
- Restricted administrative access.
- Production-ready error handling.

### 8.4 Environment Separation Rules

- Never use production credentials in development.
- Never share production and staging databases.
- Never expose production secrets to frontend code.
- Do not use real customer data in development without an approved and secure process.
- Production deployments must be reviewed before release.

## 9. Environment Variables and Secrets Management

Application configuration must be managed through environment variables.

### 9.1 Frontend Variables

Examples:

```env
NEXT_PUBLIC_API_URL=
```

Only values intentionally exposed to the browser should use the `NEXT_PUBLIC_` prefix.

No passwords, private keys, database URLs, or payment secrets should be exposed through frontend variables.

### 9.2 Backend Variables

Examples:

```env
NODE_ENV=
PORT=
DATABASE_URL=
SESSION_SECRET=
FRONTEND_URL=
CORS_ORIGINS=
EMAIL_PROVIDER_API_KEY=
PAYMENT_PROVIDER_SECRET=
PAYMENT_WEBHOOK_SECRET=
OBJECT_STORAGE_ENDPOINT=
OBJECT_STORAGE_BUCKET=
OBJECT_STORAGE_ACCESS_KEY=
OBJECT_STORAGE_SECRET_KEY=
```

These are configuration names, not actual credentials.

The final variable list will be maintained with the application environment setup documentation.

### 9.3 Secret Management Rules

- Store secrets in the hosting provider's secure configuration system or an approved secret manager.
- Keep local environment files out of Git.
- Commit only safe example files such as `.env.example`.
- Rotate credentials when exposure is suspected.
- Use separate credentials for each environment.
- Restrict access to production secrets.

## 10. CI/CD and Deployment Workflow

### 10.1 CI/CD Tool

**Proposed tool:** GitHub Actions.

GitHub Actions will automate code validation and build checks.

### 10.2 Continuous Integration

On relevant pushes and pull requests, the workflow should:

1. Install dependencies.
2. Check formatting.
3. Run linting.
4. Run TypeScript type checks.
5. Execute automated tests.
6. Build the frontend.
7. Build the backend.

A failed required check should prevent the affected changes from being promoted.

### 10.3 Deployment Workflow

Proposed deployment process:

```mermaid
flowchart TD
    A[Developer creates changes]
    B[Push to GitHub]
    C[Automated CI checks]
    D{Checks pass?}
    E[Fix issues]
    F[Deploy to staging]
    G[Perform staging tests]
    H{Approved?}
    I[Deploy to production]
    J[Monitor deployment]
    K[Rollback if necessary]

    A --> B
    B --> C
    C --> D
    D -->|No| E
    E --> B
    D -->|Yes| F
    F --> G
    G --> H
    H -->|No| E
    H -->|Yes| I
    I --> J
    J --> K
```

### 10.4 Database Migrations

- Use Prisma migrations to manage schema changes.
- Review migrations before applying them to production.
- Back up production data before high-risk schema changes.
- Use backward-compatible migrations where practical.
- Never assume a database rollback is as simple as reverting application code.

## 11. Backups and Disaster Recovery

### 11.1 Backup Requirements

Webify must protect:

- Production database records.
- Website configurations.
- Template information.
- Customer-uploaded assets.
- Important application configuration and deployment documentation.

### 11.2 Proposed Backup Strategy

| Data | Proposed Protection |
|---|---|
| PostgreSQL database | Automated backups and periodic restoration tests |
| Uploaded files | Storage provider durability and backup strategy |
| Source code | GitHub repository |
| Configuration | Securely documented and backed up where appropriate |
| Documentation | GitHub repository |

Backups must be protected against unauthorized access.

### 11.3 Recovery Objectives

Initial planning targets, subject to budget and provider capabilities:

- Proposed RPO: 24 hours or better.
- Proposed RTO: 24 hours or better.

RPO describes the maximum acceptable amount of data loss measured in time.

RTO describes the target time to restore the service.

These are initial MVP targets, not guaranteed provider service levels.

### 11.4 Recovery Testing

- Test database restoration.
- Verify that uploaded assets can be recovered.
- Document recovery procedures.
- Record test results.
- Update the backup and recovery plan when infrastructure changes.

Detailed procedures will be maintained in `backup-recovery.md`.

## 12. Monitoring and Logging

Webify should implement monitoring for critical infrastructure components.

### 12.1 Application Monitoring

Monitor:

- Frontend availability.
- Backend API availability.
- API response errors.
- Database connectivity.
- Application crashes.
- Deployment failures.
- Payment processing failures.
- Storage access failures.

### 12.2 Logging

Logs should help identify and investigate technical issues.

Requirements:

- Record relevant application errors.
- Include timestamps.
- Include request identifiers where appropriate.
- Restrict log access.
- Avoid logging passwords, tokens, payment secrets, and unnecessary personal information.
- Establish a reasonable log retention policy.

### 12.3 Alerts

Critical alerts should be generated for:

- Application downtime.
- Database connection failures.
- Repeated payment-processing errors.
- Failed deployments.
- Storage failures.
- Unusual error rates.

**Status:** Monitoring provider and alerting configuration pending evaluation.

## 13. Infrastructure Security

The infrastructure must follow the security requirements defined in `security-architecture.md`.

Minimum requirements:

- HTTPS for production traffic.
- Secure environment variable management.
- Restricted database access.
- Separate environments and credentials.
- Regular dependency updates.
- Secure file uploads.
- Access-controlled backups.
- Restricted administrative access.
- Monitoring and security logs.
- No secrets in source control.
- Regular review of infrastructure permissions.

## 14. Hosting Provider Evaluation

Before choosing providers, compare the available services using the following criteria.

| Evaluation Area | What to Check |
|---|---|
| Availability | Can the service be used by the business and its customers? |
| Pricing | Monthly cost, usage limits, and overage charges |
| Performance | Response time and resource limits |
| Reliability | Uptime commitments and recovery capabilities |
| Security | Access control, encryption, and compliance features |
| Compatibility | Next.js, NestJS, PostgreSQL, and object storage support |
| Scalability | Ability to upgrade resources as usage increases |
| Support | Documentation and technical support |
| Portability | Ability to migrate away from the provider |

The final decision should consider total monthly infrastructure costs, not just the advertised starting price.

## 15. Infrastructure Cost Management

Webify should minimize unnecessary recurring costs during the MVP.

Cost-management principles:

- Start with the smallest suitable hosting configuration.
- Avoid unnecessary managed services.
- Monitor storage and bandwidth usage.
- Review database resource consumption.
- Set billing alerts where supported.
- Avoid running unused environments continuously when they incur costs.
- Review hosting costs before introducing additional infrastructure.

The final monthly infrastructure budget must be documented after provider evaluation.

## 16. Deployment Checklist

Before production launch:

- [ ] Frontend hosting configured.
- [ ] Backend hosting configured.
- [ ] Production PostgreSQL database configured.
- [ ] Database backups enabled.
- [ ] Object storage configured.
- [ ] Domain and DNS configured.
- [ ] HTTPS enabled.
- [ ] Environment variables configured securely.
- [ ] Production secrets stored securely.
- [ ] Database migrations reviewed.
- [ ] CI/CD pipeline tested.
- [ ] Monitoring and logging configured.
- [ ] Error alerts configured.
- [ ] Backup restoration tested.
- [ ] Production deployment reviewed.
- [ ] Recovery procedure documented.

## 17. Open Infrastructure Decisions

The following decisions remain pending:

1. Which frontend hosting provider should be selected?
2. Which backend hosting provider should be selected?
3. Which managed PostgreSQL provider offers the best value?
4. Which object storage provider should be used?
5. Which domain registrar and DNS service should be selected?
6. Which email delivery service should be integrated?
7. Which monitoring and error-tracking tools should be adopted?
8. What is the realistic monthly infrastructure budget?
9. Which backup retention policy is affordable and sufficient?
10. How will customer websites and custom domains be hosted and published?

These decisions should be finalized before the corresponding services are implemented.

## 18. Related Documentation

- `docs/architecture/system-architecture.md`
- `docs/architecture/database-design.md`
- `docs/architecture/api-design.md`
- `docs/architecture/security-architecture.md`
- `docs/architecture/adr/architecture-decisions.md`
- `docs/deployment-operations/deployment-plan.md`
- `docs/deployment-operations/backup-recovery.md`
- `docs/development/environment-setup.md`

## 19. Final Recommendation

Webify should begin with a simple, secure, and cost-conscious deployment architecture.

The recommended foundation is:

- Next.js frontend.
- NestJS backend.
- Managed PostgreSQL database.
- S3-compatible object storage.
- HTTPS and a project-owned domain.
- Separate development, staging, and production environments.
- GitHub Actions for CI/CD.
- Automated database backups.
- Application monitoring and error logging.

The architecture should remain modular and portable so providers can be changed without redesigning the entire application.

Final hosting and infrastructure providers must be selected only after evaluating actual pricing, availability, security, and business requirements.

## 20. Change History

| Version | Date | Description |
|---|---|---|
| 1.0 | December 1, 2026 | Initial deployment and infrastructure architecture document |