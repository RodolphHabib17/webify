# Webify — Security Architecture

**Document Version:** 2.0  
**Date:** December 1, 2026  
**Status:** Proposed — Pending Final Review  
**Project:** Webify

---

## 1. Purpose

This document defines the security architecture and security requirements for Webify.

Security must be applied across the frontend, backend, database, file storage, payment integrations, and deployment infrastructure.

The main objectives are to:

- Protect customer accounts and personal information.
- Prevent unauthorized access to customer websites and orders.
- Secure administrative functionality.
- Protect payment operations and transaction records.
- Prevent malicious uploads and unsafe website customization.
- Protect application secrets and infrastructure.
- Maintain data integrity and service availability.

## 2. Security Principles

Webify will follow these principles:

1. **Defense in Depth:** Apply multiple security controls rather than relying on one mechanism.
2. **Least Privilege:** Users and services receive only the permissions they require.
3. **Secure by Default:** Private data and resources are not publicly accessible unless explicitly intended.
4. **Server-Side Enforcement:** The backend makes all authorization decisions.
5. **Data Minimization:** Collect and retain only necessary information.
6. **Fail Securely:** Unexpected errors must not grant access or expose sensitive information.
7. **Accountability:** Important administrative and security operations must be auditable.
8. **Secure Development:** Security requirements must be considered throughout implementation and testing.

## 3. Security Architecture Overview

```mermaid
flowchart TD
    USER[Customer or Administrator]
    HTTPS[HTTPS / Secure Transport]
    FRONTEND[Next.js Frontend]
    API[NestJS API]
    AUTH[Authentication and Session Management]
    RBAC[Role-Based Authorization]
    OWNERSHIP[Resource Ownership Checks]
    VALIDATION[Input and Configuration Validation]
    DB[(PostgreSQL)]
    STORAGE[Private Object Storage]
    PAYMENT[Payment Provider]
    EMAIL[Email Provider]
    LOGS[Security and Audit Logs]

    USER --> HTTPS
    HTTPS --> FRONTEND
    FRONTEND --> API
    API --> AUTH
    AUTH --> RBAC
    RBAC --> OWNERSHIP
    OWNERSHIP --> VALIDATION
    VALIDATION --> DB
    VALIDATION --> STORAGE
    API --> PAYMENT
    API --> EMAIL
    API --> LOGS
```

All protected operations must pass the appropriate authentication, authorization, ownership, and validation checks.

## 4. Authentication Security

### 4.1 Password Security

- Hash passwords using Argon2id or another appropriately configured modern password-hashing algorithm.
- Never store plain-text passwords.
- Never log passwords or password-reset tokens.
- Enforce a reasonable minimum password length and reject commonly compromised passwords where practical.
- Do not impose unnecessary password composition rules that encourage predictable passwords.
- Require reauthentication for sensitive account operations where appropriate.

### 4.2 Session Management

The preferred initial approach is backend-managed sessions using secure cookies.

Cookie requirements:

- `HttpOnly` to prevent direct JavaScript access.
- `Secure` in production.
- Appropriate `SameSite` settings.
- Restricted cookie scope.
- Session expiration.
- Session invalidation on logout.
- Session rotation after authentication and privilege changes where appropriate.

Session identifiers must be unpredictable and stored securely by the backend.

### 4.3 Email Verification

- Require email verification according to the approved account policy.
- Use cryptographically secure verification tokens.
- Apply token expiration.
- Ensure tokens are single-use.
- Avoid revealing account existence through verification-related responses.

### 4.4 Password Reset

- Use secure, single-use reset tokens.
- Expire tokens after a limited period.
- Do not send existing passwords by email.
- Invalidate the reset token after successful use.
- Consider invalidating existing sessions after a password reset.
- Rate-limit reset requests.

### 4.5 Brute-Force Protection

- Rate-limit login attempts.
- Apply additional controls to repeated failed authentication.
- Monitor suspicious authentication patterns.
- Avoid permanent account lockouts that could enable denial-of-service attacks.
- Use generic authentication error messages.

## 5. Authorization and Access Control

Webify will use role-based access control (RBAC), combined with resource ownership checks.

### 5.1 Roles

| Role | Permissions |
|---|---|
| Customer | Manage own profile, orders, payments, websites and support requests |
| Template Manager | Manage templates and template versions |
| Order Manager | Review and manage orders |
| Payment Manager | Review payments and perform permitted payment operations |
| Support Admin | Manage support tickets |
| Super Admin | Manage administrative operations and permissions |

The exact role permissions must be implemented as backend policies or guards.

### 5.2 Ownership Enforcement

A customer must only access resources they own.

Examples:

- A customer cannot retrieve another customer's order by changing its UUID.
- A customer cannot edit another customer's website configuration.
- A customer cannot retrieve private assets belonging to another customer.
- A customer cannot view another customer's support messages.
- A customer cannot change their own role to an administrative role.

The backend must verify ownership on every protected resource operation.

Frontend hiding of buttons or pages is not an authorization mechanism.

### 5.3 Administrative Security

- Administrative routes require authentication.
- Administrative operations require the appropriate role.
- Sensitive administrative actions must be logged.
- Role assignments must be restricted to authorized administrators.
- Administrative accounts should use strong authentication controls.
- Multi-factor authentication should be introduced for administrative accounts before production where feasible.

## 6. Customer Data Isolation

Customer data must be isolated throughout the application.

### 6.1 Protected Resources

- Website projects.
- Website configurations and versions.
- Orders and order items.
- Payment records.
- Uploaded assets.
- Support tickets and messages.
- Custom development requests.

### 6.2 Required Controls

- Derive the authenticated user identity from the validated session.
- Do not trust a customer ID supplied by the browser as proof of ownership.
- Include ownership conditions in database queries.
- Verify ownership before updating or deleting resources.
- Restrict private storage access.
- Avoid exposing internal identifiers or private information unnecessarily.
- Test access-control failures using multiple customer accounts.

Example ownership rule:

```text
Authenticated customer
        |
        v
Request website project
        |
        v
Backend retrieves project
where:
project.id = requested_id
AND project.owner_user_id = authenticated_user_id
        |
        v
Access granted only if the ownership check succeeds
```

The database schema and backend authorization logic must work together to prevent insecure direct object references (IDOR).

## 7. API Security

### 7.1 Input Validation

- Validate all incoming request bodies, parameters, and query strings.
- Use NestJS validation pipes and DTOs.
- Reject unexpected or unsupported fields where appropriate.
- Apply maximum request-size limits.
- Validate identifiers and data types.
- Validate business rules on the backend.

### 7.2 Injection Protection

- Use Prisma's safe query APIs.
- Avoid constructing raw SQL using untrusted input.
- If raw SQL is necessary, use parameterized queries.
- Validate and sanitize user-controlled content according to its intended output context.

### 7.3 Cross-Site Scripting (XSS)

- Escape user-generated content when rendered as text.
- Sanitize rich text or HTML if the feature is ever introduced.
- Avoid unsafe HTML rendering.
- Validate URLs and links.
- Apply a suitable Content Security Policy.
- Never execute arbitrary customer-provided JavaScript.

### 7.4 Cross-Site Request Forgery (CSRF)

If authentication uses cookies:

- Apply an appropriate `SameSite` policy.
- Implement CSRF tokens or another suitable CSRF defense for state-changing requests.
- Validate request origin where appropriate.
- Do not rely on CORS alone as CSRF protection.

### 7.5 Cross-Origin Resource Sharing (CORS)

- Allow only approved frontend origins.
- Avoid wildcard origins when credentials are enabled.
- Restrict permitted HTTP methods and headers.
- Configure credential support deliberately.
- Keep development and production origins separate.

### 7.6 Rate Limiting

Apply rate limits to sensitive operations, including:

- Login.
- Registration.
- Password reset.
- Email verification.
- Payment initiation.
- File uploads.
- Support submissions.
- Other public endpoints vulnerable to abuse.

Use stricter limits where the risk is higher.

## 8. Website Editor Security

The website editor is a major security-sensitive component because customers can modify content that will eventually be rendered as websites.

### 8.1 Controlled Component Model

The MVP must use approved components and editable properties.

Permitted editing may include:

- Text.
- Images.
- Approved colors.
- Buttons and links.
- Contact information.
- Supported layout settings.

The system must not allow arbitrary customer JavaScript, server-side code, or unrestricted executable HTML.

### 8.2 Configuration Validation

Every saved configuration must be validated on the backend.

Validation must check:

- Allowed component types.
- Allowed component properties.
- Data types and maximum lengths.
- Valid image and asset references.
- Allowed URL schemes.
- Configuration size.
- Supported page and section structures.

### 8.3 Rendering Security

- Treat customer content as untrusted input.
- Escape text content.
- Sanitize supported rich content.
- Reject dangerous URL schemes.
- Prevent script execution.
- Apply secure response headers.
- Do not expose internal configuration or secrets in published websites.

### 8.4 Template Isolation

- Published template versions must be treated as immutable.
- Customer websites must use their own saved configuration.
- Template updates must not silently overwrite customer changes.
- Website versions should preserve previous configurations.
- Only authorized administrators may publish or replace template versions.

## 9. File Upload and Storage Security

### 9.1 Upload Validation

- Allow only approved file types.
- Validate MIME type and actual file content where practical.
- Restrict file sizes.
- Generate unique storage keys.
- Do not trust user-provided filenames.
- Reject unsupported executable files.
- Apply malware scanning where feasible and appropriate.

### 9.2 Storage Security

- Keep private files in private buckets or equivalent storage.
- Do not expose storage access keys to the frontend.
- Use short-lived signed URLs for authorized private access.
- Apply least-privilege storage permissions.
- Restrict public access to assets that are intentionally public.
- Define file retention and deletion procedures.

### 9.3 Asset Ownership

The backend must verify that an asset belongs to the authenticated customer or is otherwise authorized for use before attaching it to a website.

## 10. Payment Security

Payment processing must be designed around the selected provider's official security requirements.

### 10.1 Payment Data

- Do not store raw card numbers.
- Do not store card security codes.
- Use the provider's approved checkout or tokenization workflow.
- Store only necessary transaction references and payment metadata.
- Keep provider credentials in secure environment configuration or a secrets manager.

### 10.2 Webhook Verification

- Verify provider webhook signatures.
- Validate the provider event and transaction reference.
- Check the expected amount and currency.
- Confirm that the event belongs to the expected order.
- Process duplicate events idempotently.
- Store event identifiers to prevent duplicate processing.
- Reject unverified payment events.

### 10.3 Payment Status

A successful payment must be based on trusted provider confirmation or another formally approved payment verification process.

A browser redirect or customer-submitted screenshot must not automatically mark an order as paid.

Manual verification, if supported, must require authorized staff, appropriate evidence, and an audit record.

### 10.4 Refund Security

- Restrict refund operations to authorized administrators.
- Verify the original transaction.
- Check refund eligibility and amount.
- Record the refund reference and outcome.
- Prevent duplicate refund operations.

## 11. Database Security

- Use a dedicated database account with minimum required permissions.
- Do not expose PostgreSQL publicly unless necessary and securely restricted.
- Require encrypted connections where supported.
- Keep credentials out of source control.
- Use migrations for schema changes.
- Back up the database regularly.
- Restrict production database access.
- Avoid exposing sensitive information in database logs.
- Apply appropriate retention and deletion policies.
- Test restoration procedures.

## 12. Secrets and Environment Configuration

Sensitive configuration includes:

- Database credentials.
- Session secrets.
- Payment provider API keys.
- Email service credentials.
- Object storage credentials.
- Signing keys.
- Other third-party API credentials.

Requirements:

- Store secrets in environment variables or a dedicated secrets manager.
- Never commit `.env` files containing real credentials.
- Maintain a safe `.env.example` with placeholder values only.
- Rotate credentials when exposed or compromised.
- Use separate credentials for development, staging, and production.
- Restrict production secret access.

## 13. Logging and Audit Trails

### 13.1 Security Events

Log important events, such as:

- Successful and failed login attempts.
- Password resets.
- Account suspension.
- Role changes.
- Administrative template changes.
- Payment verification and refund actions.
- Unauthorized access attempts.
- Important project status changes.

### 13.2 Logging Restrictions

Never log:

- Plain-text passwords.
- Session identifiers.
- Authentication tokens.
- Payment card credentials.
- Secret keys.
- Full sensitive request bodies.

Logs should be access-controlled and retained according to a defined policy.

### 13.3 Audit Records

Audit records should include:

- Actor.
- Action.
- Affected resource.
- Timestamp.
- Relevant non-sensitive metadata.

Important audit records must not be modifiable by ordinary users.

## 14. Infrastructure and Deployment Security

### 14.1 HTTPS

Production traffic must use HTTPS.

- Redirect HTTP to HTTPS.
- Use valid TLS certificates.
- Apply secure cookie settings.
- Enable appropriate security headers.
- Consider HSTS after confirming HTTPS is correctly configured across the production domain.

### 14.2 Security Headers

Configure suitable headers, including:

- Content-Security-Policy.
- X-Content-Type-Options.
- Referrer-Policy.
- Frame restrictions through CSP `frame-ancestors`.
- Strict-Transport-Security in production when appropriate.

Header policies must be tested against the actual application and required integrations.

### 14.3 Deployment Environments

Keep development, staging, and production environments separate.

Each environment must have:

- Separate credentials.
- Appropriate database access.
- Separate storage configuration.
- Environment-specific payment credentials.
- Restricted administrative access.

Never use production customer data in development unless it has been appropriately anonymized and approved.

## 15. Dependency and Development Security

- Keep dependencies updated.
- Review security advisories.
- Use dependency scanning where available.
- Review third-party packages before adoption.
- Protect the main Git branch.
- Require code review where team size permits.
- Run automated tests before deployment.
- Review migrations before applying them to production.
- Avoid committing secrets or personal data.
- Use automated CI checks for code quality and vulnerabilities.

## 16. Backup and Recovery

The system must have a defined backup and recovery process.

Requirements:

- Regular database backups.
- Appropriate storage backup or versioning strategy.
- Restricted backup access.
- Encryption where supported.
- Defined retention periods.
- Documented restoration procedures.
- Periodic restore testing.

Recovery objectives should be selected according to business requirements and hosting capabilities rather than assumed.

## 17. Security Testing

Security testing must include:

### Authentication
- Invalid credentials.
- Expired sessions.
- Logout and session invalidation.
- Password reset token reuse.
- Rate-limit behavior.

### Authorization
- Customer A attempting to access Customer B's website.
- Customer A attempting to retrieve Customer B's order.
- Customer attempting to access private assets belonging to another user.
- Customer attempting administrative operations.
- Administrator attempting operations outside their role.

### Input and Rendering
- Invalid API payloads.
- Unexpected properties.
- XSS attempts.
- Dangerous URL schemes.
- Oversized requests.
- Invalid website configurations.

### Payments
- Invalid webhook signatures.
- Duplicate webhook events.
- Incorrect payment amounts.
- Incorrect currency.
- Unauthorized refund attempts.
- Browser redirect without provider confirmation.

### File Storage
- Unsupported file types.
- Oversized uploads.
- Unauthorized asset access.
- Attempts to attach another customer's asset.

## 18. Security Incident Response

A basic incident response process must be established before production launch.

1. Identify and assess the incident.
2. Restrict or disable affected access where necessary.
3. Preserve relevant logs and evidence.
4. Rotate exposed credentials.
5. Fix the underlying vulnerability.
6. Restore affected services or data where necessary.
7. Assess potential customer impact.
8. Determine notification and reporting obligations.
9. Document the incident and preventive actions.

The response process should be reviewed and updated as Webify grows.

## 19. Security Priorities

| Priority | Security requirement |
|---|---|
| Critical | Authentication and password protection |
| Critical | Backend authorization and ownership enforcement |
| Critical | Payment verification and webhook security |
| Critical | Secure website configuration validation |
| Critical | Secrets protection |
| High | Secure file uploads and private storage |
| High | Rate limiting and input validation |
| High | HTTPS and security headers |
| High | Database backups and access controls |
| High | Audit logging |
| Medium | Dependency scanning automation |
| Medium | Advanced monitoring and incident alerting |
| Medium | Multi-factor authentication for administrators |

Critical and high-priority controls must be implemented and tested before production launch.

## 20. Open Security Decisions

The following items must be finalized during implementation and production planning:

1. Exact session implementation and expiration policy.
2. CSRF protection implementation.
3. Administrative multi-factor authentication approach.
4. File malware scanning solution.
5. Production secrets management.
6. Monitoring and alerting provider.
7. Backup frequency and retention.
8. Incident notification and escalation procedure.
9. Data retention and account deletion policy.
10. Applicable legal and regulatory obligations for Webify's operating markets.

## 21. Acceptance Criteria

- [ ] Security principles are documented.
- [ ] Authentication requirements are defined.
- [ ] Password and session security are documented.
- [ ] Role-based authorization is defined.
- [ ] Customer ownership enforcement is documented.
- [ ] API security requirements are included.
- [ ] CSRF, XSS, CORS, and injection protections are addressed.
- [ ] Website editor security requirements are defined.
- [ ] File upload and storage security are documented.
- [ ] Payment and webhook security are defined.
- [ ] Database and secrets security are documented.
- [ ] Logging and audit requirements are included.
- [ ] Infrastructure and deployment security are addressed.
- [ ] Backup and recovery requirements are documented.
- [ ] Security testing scenarios are included.
- [ ] Incident response requirements are defined.
- [ ] Critical and high-priority controls are identified.
- [ ] Open decisions are recorded.

## 22. Conclusion

Webify will use a layered security architecture combining secure authentication, role-based authorization, customer ownership checks, validated website configurations, protected file storage, verified payment events, and controlled infrastructure access.

Security must be implemented and tested at the backend and infrastructure levels. Frontend restrictions alone are insufficient.

These requirements provide the security foundation for Webify's MVP and future development.