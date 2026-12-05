

# Authentication Architecture

**Project:** Webify

**Version:** 1.0

**Status:** Proposed — pending implementation

**Owner:** Rodolph Habib

**Related milestone:** Milestone 6 — Authentication & User Management

**Related issue:** #40 — Authentication Architecture & Security Requirements

---

## 1. Purpose

This document defines the authentication and account-security architecture for Webify.

It establishes how users authenticate, how sessions are created and maintained, how passwords and cookies are protected, and how authentication-related endpoints are secured.

The design applies to customer and administrative accounts.

The objective is to establish a secure, maintainable authentication foundation before implementing registration, login, password management, and protected resources.

## 2. Architecture Decisions
| Area | Decision |
|---|---|
| Authentication strategy | Server-side session-based authentication |
| Session storage | PostgreSQL |
| Session management | Backend-managed sessions |
| Browser authentication | Opaque session cookie |
| Cookie protection | HttpOnly, Secure in production, SameSite=Lax |
| Password hashing | Argon2id |
| Session token storage | Store a cryptographic hash, not the raw token |
| CSRF protection | Session-bound CSRF token and Origin validation |
| CORS | Explicit frontend origin allowlist |
| Authorization | Role-Based Access Control (RBAC) |
| Rate limiting | Required on sensitive authentication endpoints |

### 2.1 Session-Based Authentication

Webify will use server-side sessions instead of JWT access and refresh tokens.

The API will authenticate users and create sessions stored in PostgreSQL.

The browser will receive an opaque session token through a protected cookie. The API will validate that token against the stored session whenever an authenticated request is received.

This approach provides centralized session management and allows sessions to be revoked immediately.

### 2.2 Why This Approach Was Selected

- Centralized session management.

- Immediate session invalidation when users log out or their accounts are compromised.

- No need to implement JWT refresh-token rotation.

- No need to store authentication tokens in browser local storage.

- PostgreSQL can support the initial session-storage requirements without introducing Redis.

- Fits the existing NestJS, PostgreSQL, and Prisma architecture.

Redis or another shared session store can be evaluated later if scaling requirements justify it.

## 3. Authentication Architecture

### 3.1 Main Components

**Frontend — Next.js**

- Provides registration, login, logout, and account-management interfaces.

- Sends authentication requests to the API using credentials.

- Does not store session tokens in local storage or session storage.

- Uses the authenticated API response to determine the user's authentication state.

**Backend — NestJS**

- Validates credentials.

- Hashes and verifies passwords.

- Creates, validates, rotates, and revokes sessions.

- Issues and validates CSRF tokens.

- Enforces authentication and authorization.

- Applies rate limits to sensitive endpoints.

**Database — PostgreSQL**

- Stores users and password hashes.

- Stores session records and session-token hashes.

- Stores roles and user-role assignments.

- Supports account status and email-verification state.

### 3.2 Authentication Flow

1. The user submits their email and password.

2. The frontend sends the request to the authentication API over HTTPS.

3. The API validates the request and checks the user's account status.

4. The API verifies the submitted password against the stored Argon2id hash.

5. If authentication succeeds, the API generates a cryptographically random session token.

6. The API stores only a hash of that token in PostgreSQL, together with session metadata and expiration information.

7. The API sends the raw session token to the browser in a protected HttpOnly cookie.

8. The browser automatically includes the cookie in subsequent eligible requests.

9. The API hashes the received token and looks up the corresponding valid session.

10. The API loads the associated user and checks the account status before granting access.

Invalid credentials must produce a generic error response that does not reveal whether an email address is registered.

### 3.3 Authentication Flow Diagram

```mermaid

sequenceDiagram

   actor User

   participant Web as Next.js Frontend

   participant API as NestJS API

   participant DB as PostgreSQL

   User->>Web: Submit email and password

   Web->>API: POST /auth/login

   API->>DB: Find user by email

   DB-->>API: User and password hash

   API->>API: Verify password with Argon2id

   API->>DB: Create session with hashed token

   DB-->>API: Session created

   API-->>Web: Set HttpOnly session cookie

   Web-->>User: Authenticated

   User->>Web: Access protected page

   Web->>API: Request with session cookie

   API->>DB: Validate session and load user

   DB-->>API: Valid session and user

   API-->>Web: Authorized response

```

## 4. Password Security

### 4.1 Password Hashing

Webify will use Argon2id for password hashing.

Requirements:

- Never store plaintext passwords.

- Never log passwords.

- Use a maintained and well-supported Argon2id implementation.

- Use secure, unique salts generated by the hashing library.

- Store the resulting password hash in the existing `User.passwordHash` field.

- Use the library's password-verification functionality when authenticating users.

- Review hashing parameters periodically as security and performance requirements evolve.

Password hashing must happen on the backend, never in the frontend.

### 4.2 Password Requirements

The registration and password-management flows must enforce a documented password policy.

The implementation should:

- Require sufficiently long passwords.

- Permit passphrases and password-manager-generated passwords.

- Avoid unnecessarily restrictive character-composition rules.

- Reject commonly compromised passwords where an appropriate mechanism is available.

- Never truncate passwords silently.

- Avoid exposing password values in error messages or logs.

Exact validation limits will be finalized during implementation.

## 5. Session Management

### 5.1 Session Token Generation

Each authenticated session must have a unique, cryptographically random opaque token.

Requirements:

- Generate tokens using a cryptographically secure random-number generator.

- Use sufficient entropy to make guessing infeasible.

- Never use predictable identifiers or user IDs as session tokens.

- Store only a cryptographic hash of the token in PostgreSQL.

- Never expose the stored token hash to the frontend.

Because session tokens are high-entropy random values, a cryptographic hash such as SHA-256 is suitable for database lookup. Passwords must continue to use Argon2id.

### 5.2 Session Records

The session data model should support:

- Unique session identifier.

- Associated user identifier.

- Hashed session token.

- Creation timestamp.

- Last activity timestamp.

- Expiration timestamp.

- Optional revocation timestamp.

- Optional security metadata, such as user-agent information.

The implementation must not store raw session tokens.

A dedicated session model and migration will be introduced during implementation.

### 5.3 Session Expiration

Sessions must support:

- Idle expiration after a configurable period of inactivity.

- Absolute expiration after a configurable maximum lifetime.

- Server-side validation of expiration on authenticated requests.

- Revocation of expired sessions.

Exact idle and absolute expiration durations will be configured and documented during implementation.

### 5.4 Session Rotation and Revocation

A session must be rotated after successful authentication to prevent session fixation.

Sessions must be invalidated when:

- The user logs out.

- The user changes their password.

- The user completes a password reset.

- The user's account is suspended.

- An administrator performs an authorized security-related revocation.

- A security-sensitive event requires reauthentication.

Session rotation must invalidate the previous session token.

## 6. Cookie Security

The authentication cookie must use the following attributes:
| Attribute | Requirement |
|---|---|
| HttpOnly | Enabled |
| Secure | Enabled in production |
| SameSite | Lax by default |
| Path | Scoped to the required API paths, or `/` if needed |
| Domain | Omitted unless a documented deployment requirement exists |
| Expiration | Aligned with the server-side session policy |

Additional requirements:

- The frontend must not read or store the session token.

- JavaScript must not be able to access the authentication cookie.

- Production authentication traffic must use HTTPS.

- Cookie configuration must be managed centrally by the backend.

- `SameSite=None` must not be used unless a documented cross-site deployment requirement makes it necessary; it also requires Secure cookies.

The development environment may use HTTP on localhost, so the Secure cookie setting must account for development versus production.

## 7. CORS and CSRF Protection

### 7.1 CORS

The API must use an explicit allowlist of trusted frontend origins.

Requirements:

- Use the configured `CORS_ORIGIN` environment variable.

- Enable credential support for authenticated frontend requests.

- Never combine credentialed requests with a wildcard origin.

- Allow only the HTTP methods and headers required by the application.

- Reject untrusted origins.

- Use HTTPS for production frontend and API deployments.

The frontend must include credentials when making requests that require the session cookie.

### 7.2 CSRF Protection

Because browser cookies are automatically included in eligible requests, Webify must implement CSRF protection.

The chosen approach is a session-bound CSRF token combined with request-origin validation.

Requirements:

- Generate a CSRF token associated with the authenticated session.

- Provide the token to the frontend through a protected API response.

- Require the frontend to send it in a custom request header for state-changing requests.

- Validate the token on the backend.

- Validate the `Origin` header against trusted origins for state-changing browser requests.

- Use `Referer` validation as a fallback where appropriate.

- Do not rely on SameSite cookies alone as the CSRF defense.

State-changing operations include requests that create, update, or delete application data.

## 8. Account Security

### 8.1 Account Status

The existing `UserStatus` enum will be used to control account availability:

- `PENDING_VERIFICATION`: Account created but email verification is incomplete.

- `ACTIVE`: Account is eligible to authenticate and use permitted features.

- `SUSPENDED`: Account access is blocked.

The existing `emailVerifiedAt` field will record successful email verification.

Email verification will be implemented in a later authentication issue.

### 8.2 Email Verification

The future verification implementation must:

- Generate a cryptographically random one-time token.

- Store only a hash of the token.

- Apply an expiration time.

- Prevent token reuse.

- Associate the token with the relevant user.

- Avoid revealing whether an email address is registered through public error responses.

The email delivery provider remains subject to a separate evaluation.

### 8.3 Password Reset

The future password-reset implementation must:

- Use single-use, cryptographically random reset tokens.

- Store only token hashes.

- Apply expiration.

- Prevent token reuse.

- Return generic responses that prevent account enumeration.

- Revoke existing sessions after a successful password reset.

## 9. Rate Limiting and Abuse Prevention

Rate limiting is required for sensitive authentication endpoints.

At minimum, apply limits to:

- Registration.

- Login.

- Password-reset requests.

- Password-reset confirmation.

- Email-verification requests.

- Email-verification confirmation.

Additional protections:

- Apply limits using suitable client and account-related identifiers.

- Avoid permanent account lockouts that attackers could exploit to deny service.

- Use progressive delays or temporary restrictions where appropriate.

- Return safe, generic error messages.

- Record security events without recording secrets.

- Use a shared rate-limit store if multiple API instances are introduced.

Rate-limit thresholds will be configurable and finalized during implementation.

## 10. Authorization and Roles

Webify will use Role-Based Access Control (RBAC).

The existing database models `Role` and `UserRole` provide the foundation.

Requirements:

- Roles are assigned and managed by the backend.

- Authorization checks are enforced on the API.

- The frontend must never be trusted to enforce permissions.

- Users cannot assign themselves privileged roles.

- Administrative permissions must be restricted.

- Role definitions should remain extensible as Webify grows.

- Account status and user roles must be checked independently.

Initial roles and their permissions will be defined during the roles-and-permissions implementation issue.

Administrative accounts must be created through a controlled process, never through public registration with an administrator role.

## 11. Security Logging and Monitoring

Authentication-related security events should be recorded where appropriate.

Examples:

- Successful login.

- Failed login.

- Logout.

- Password change.

- Password reset.

- Account suspension.

- Session revocation.

- Privileged role assignment.

Logs must never contain:

- Plaintext passwords.

- Raw session tokens.

- Password-reset tokens.

- Email-verification tokens.

- Secret keys.

- Sensitive authentication headers.

Security logs should contain only the minimum information necessary for investigation and auditing.

## 12. API Design Considerations

The following endpoints are proposed for the authentication module. Their final request and response contracts will be documented during implementation.
| Method | Endpoint | Purpose |
|---|---|---|
| POST | `/auth/register` | Register a new account |
| POST | `/auth/login` | Authenticate and create a session |
| POST | `/auth/logout` | Revoke the current session |
| GET | `/auth/me` | Retrieve the authenticated user's information |
| GET | `/auth/csrf` | Retrieve a CSRF token |
| POST | `/auth/change-password` | Change the authenticated user's password |
| POST | `/auth/forgot-password` | Request a password reset |
| POST | `/auth/reset-password` | Complete a password reset |
| POST | `/auth/verify-email` | Verify an email address |
| POST | `/auth/resend-verification` | Request a new verification email |

All protected endpoints must validate the session and enforce the relevant authorization rules.

## 13. Database Considerations

The existing Prisma schema already provides:

- `User`

- `UserProfile`

- `UserStatus`

- `Role`

- `UserRole`

- `emailVerifiedAt`

- `passwordHash`

The authentication implementation will introduce the additional persistence required for:

- Server-side sessions.

- Email-verification tokens.

- Password-reset tokens, if implemented using persisted token records.

Token records must store hashes rather than raw tokens.

Database migrations must be managed through Prisma.

The existing user and role models should be extended only when a documented requirement justifies the change.

## 14. Deployment and Environment Security

The authentication implementation must support environment-specific configuration.

Requirements:

- Store secrets in environment variables or a suitable secret manager.

- Never commit production credentials.

- Use HTTPS in production.

- Use secure production cookie settings.

- Configure trusted CORS origins explicitly.

- Avoid exposing internal errors to clients.

- Keep dependencies updated.

- Ensure session and token data is included in appropriate database backup and recovery procedures.

## 15. Testing Requirements

Authentication testing must cover:

- Successful registration.

- Duplicate email registration.

- Successful login.

- Invalid credentials.

- Suspended account login attempts.

- Pending-verification account behavior.

- Session creation and validation.

- Session expiration.

- Session rotation.

- Logout and session revocation.

- Password hashing and verification.

- CSRF validation.

- CORS restrictions.

- Rate limiting.

- Role-based authorization.

- Unauthorized access to protected endpoints.

Security-sensitive behavior must be tested at the API level, not only through frontend tests.

## 16. Implementation Scope

### Included in this architecture issue

- Select the authentication strategy.

- Define password-hashing requirements.

- Define session-management requirements.

- Define cookie security.

- Define CORS and CSRF protection.

- Define rate-limiting requirements.

- Define account-security principles.

- Define authorization principles.

- Document the authentication architecture.

### Deferred to implementation issues

- Registration implementation.

- Login and logout implementation.

- Password change and reset implementation.

- Email-verification implementation.

- User profile management.

- Role and permission implementation.

- Protected routes and API guards.

- Authentication tests.

- Final implementation documentation.

## 17. Future Considerations

The architecture should allow future improvements without requiring a complete authentication redesign.

Potential future enhancements:

- Multi-factor authentication.

- Login notifications.

- Active-session management for users.

- Device and session history.

- Advanced security monitoring.

- Shared session storage for horizontally scaled API instances.

- Additional authentication methods if business requirements justify them.

These features are not required for the initial MVP.

## 18. Final Architecture Decision

Webify will use PostgreSQL-backed server-side sessions with opaque session tokens delivered through protected HttpOnly cookies.

Passwords will be hashed using Argon2id.

The backend will manage session lifecycle, authentication, CSRF validation, rate limiting, and authorization.

The existing PostgreSQL and Prisma infrastructure will be reused, with dedicated session and token persistence added during implementation.

This architecture is the agreed foundation for Milestone 6 — Authentication & User Management.
