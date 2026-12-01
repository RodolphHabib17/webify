# Webify — API Design and Endpoint Specification

**Document Version:** 2.0  
**Date:** December 1, 2026  
**Status:** Proposed — Pending Final Review  
**Backend:** NestJS + TypeScript  
**API Style:** REST  
**Base Path:** `/api/v1`

---

## 1. Purpose

This document defines the Webify REST API structure, endpoint conventions, authentication requirements, authorization expectations, and communication between the frontend and backend.

The API supports:

- Public marketplace browsing.
- Customer registration and account management.
- Template discovery and selection.
- Customer orders and payments.
- Customer website projects and customization.
- Media uploads.
- Customer support.
- Administrative operations.

## 2. API Architecture

The API will be implemented using NestJS as part of a modular monolith.

The frontend will communicate with the backend through HTTPS requests. The frontend must not connect directly to PostgreSQL or access private storage credentials.

### 2.1 Base URL

Development example:

```text
http://localhost:3001/api/v1
```

Production example:

```text
https://api.example.com/api/v1
```

The production domain is a placeholder and must be replaced after hosting is selected.

### 2.2 API Modules

| Module | Responsibility |
|---|---|
| Auth | Registration, login, logout, sessions |
| Users | Customer profiles and account settings |
| Templates | Marketplace catalog and template details |
| Categories | Marketplace categories |
| Orders | Order creation and history |
| Payments | Payment initiation and verification |
| Projects | Customer website projects |
| Website Editor | Website configuration and versions |
| Media | File uploads and asset management |
| Support | Customer support tickets |
| Admin | Administrative operations |
| Notifications | Notification preferences and records where supported |

## 3. API Conventions

### 3.1 HTTP Methods

| Method | Purpose |
|---|---|
| GET | Retrieve data |
| POST | Create a resource or initiate an operation |
| PATCH | Partially update a resource |
| PUT | Replace a resource where full replacement is appropriate |
| DELETE | Delete or deactivate a resource where permitted |

### 3.2 Response Format

Successful responses should use a consistent JSON structure.

Example:

```json
{
  "success": true,
  "data": {
    "id": "resource-uuid",
    "name": "Example"
  }
}
```

Paginated response example:

```json
{
  "success": true,
  "data": [],
  "meta": {
    "page": 1,
    "limit": 20,
    "total": 100,
    "totalPages": 5
  }
}
```

Error response example:

```json
{
  "success": false,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "The submitted information is invalid.",
    "details": [
      {
        "field": "email",
        "message": "Enter a valid email address."
      }
    ]
  }
}
```

Do not expose stack traces, database details, internal paths, secrets, or sensitive implementation information in API responses.

### 3.3 HTTP Status Codes

| Status | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 204 | Successful request with no response body |
| 400 | Invalid request |
| 401 | Authentication required or invalid |
| 403 | Authenticated but not authorized |
| 404 | Resource not found |
| 409 | Conflict or duplicate operation |
| 413 | Request or upload too large |
| 422 | Business validation failure, where used |
| 429 | Rate limit exceeded |
| 500 | Unexpected server error |

### 3.4 Pagination, Filtering, and Sorting

Collection endpoints should support pagination where appropriate.

Example:

```text
GET /api/v1/templates?page=1&limit=20&category=business
```

Recommended query parameters:

- `page`
- `limit`
- `search`
- `sortBy`
- `sortOrder`
- `status`
- `category`

The backend must validate query parameters and impose reasonable maximum page sizes.

## 4. Authentication Endpoints

Authentication is required for customer and administrator operations.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/register` | Create customer account | Public |
| POST | `/auth/login` | Authenticate user | Public |
| POST | `/auth/logout` | End current session | Authenticated |
| GET | `/auth/me` | Retrieve current user | Authenticated |
| POST | `/auth/verify-email` | Verify email address | Public with verification token |
| POST | `/auth/resend-verification` | Resend verification email | Public, rate-limited |
| POST | `/auth/forgot-password` | Request password reset | Public, rate-limited |
| POST | `/auth/reset-password` | Reset password | Public with reset token |
| POST | `/auth/change-password` | Change password | Authenticated |

Requirements:

- Registration must validate and normalize email addresses.
- Passwords must be securely hashed.
- Login must use generic error messages that do not reveal whether an account exists.
- Password reset tokens must expire and be single-use.
- Logout must invalidate the current session.
- Sensitive authentication actions must be rate-limited.

## 5. User and Account Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/users/me` | Retrieve current profile | Authenticated |
| PATCH | `/users/me` | Update current profile | Authenticated |
| PATCH | `/users/me/preferences` | Update language and preferences | Authenticated |
| DELETE | `/users/me` | Request account deletion | Authenticated |

Customers must only be able to modify their own account information.

Account deletion must follow the applicable data-retention and legal requirements. It must not automatically delete financial records that must be retained.

## 6. Marketplace and Template Endpoints

### 6.1 Categories

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/categories` | List active categories | Public |
| GET | `/categories/:slug` | Retrieve category details | Public |

### 6.2 Templates

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/templates` | Browse and filter templates | Public |
| GET | `/templates/:slug` | Retrieve template details | Public |
| GET | `/templates/:slug/preview` | Retrieve preview information | Public |
| GET | `/templates/:slug/versions/:versionId` | Retrieve an eligible published version | Public |
| POST | `/admin/templates` | Create template | Template Manager |
| PATCH | `/admin/templates/:id` | Update template metadata | Template Manager |
| POST | `/admin/templates/:id/versions` | Create a new version | Template Manager |
| POST | `/admin/templates/:id/publish` | Publish template | Authorized Admin |
| POST | `/admin/templates/:id/archive` | Archive template | Authorized Admin |

Public endpoints must return published and active templates only.

Administrative template operations must enforce role permissions and validate version ownership.

## 7. Order Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/orders` | Create an order | Customer |
| GET | `/orders` | List current customer's orders | Customer |
| GET | `/orders/:id` | Retrieve order details | Owner or authorized Admin |
| POST | `/admin/orders/:id/confirm` | Confirm an order | Order Manager |
| PATCH | `/admin/orders/:id/status` | Update order status | Order Manager |

Order creation requirements:

- Validate the selected template and its availability.
- Calculate prices on the backend.
- Never trust a price supplied by the browser.
- Store order-time item descriptions and pricing snapshots.
- Create related order records using a database transaction.
- Verify that the authenticated customer is the owner of the order when retrieving it.

## 8. Payment Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/payments` | Initiate payment for an order | Customer |
| GET | `/payments/:id` | Retrieve payment status | Owner or authorized Admin |
| POST | `/payments/webhooks/:provider` | Receive provider webhook | External provider |
| POST | `/admin/payments/:id/verify` | Perform permitted administrative verification | Payment Manager |
| POST | `/admin/payments/:id/refund` | Initiate a supported refund | Authorized Admin |

Payment requirements:

- Verify order ownership before initiating payment.
- Verify amount and currency against the order.
- Store provider transaction references.
- Verify webhook signatures.
- Process duplicate webhook events idempotently.
- Never trust a browser redirect as proof of payment.
- Keep payment status separate from order status.
- Never store raw card numbers or card security codes.
- Support refunds only when the selected provider and business process permit them.

The payment webhook route must use the provider's required signature-validation procedure, including access to the original request body if required by the provider's signing method.

## 9. Customer Website Project Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/projects` | List current customer's websites | Customer |
| POST | `/projects` | Create an eligible website project | Customer |
| GET | `/projects/:id` | Retrieve project details | Owner or authorized Admin |
| PATCH | `/projects/:id` | Update permitted project information | Owner |
| GET | `/projects/:id/pages` | Retrieve website pages | Owner |
| PATCH | `/projects/:id/status` | Update permitted project status | Authorized Admin |

Project creation must verify that the customer is eligible to use the selected template, based on the approved order and fulfillment workflow.

Customers must not directly assign protected statuses such as `DELIVERED` or `PROCESSING`.

## 10. Website Editor Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/projects/:id/configuration` | Retrieve current website configuration | Owner |
| PUT | `/projects/:id/configuration` | Save validated configuration | Owner |
| POST | `/projects/:id/versions` | Create a saved version | Owner |
| GET | `/projects/:id/versions` | List website versions | Owner |
| GET | `/projects/:id/versions/:versionId` | Retrieve a saved version | Owner |
| POST | `/projects/:id/versions/:versionId/restore` | Restore an eligible version | Owner |
| POST | `/projects/:id/submit` | Submit website for review | Owner |

Requirements:

- Verify project ownership on every operation.
- Validate configuration against the approved component schema.
- Reject unsupported properties and executable code.
- Apply reasonable configuration size limits.
- Preserve version history.
- Prevent unauthorized modification of protected template settings.
- Validate the project state before submission.

The exact configuration schema will be documented in the website editor implementation.

## 11. Media Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/media/upload` | Upload an approved file | Authenticated |
| GET | `/media/:id` | Retrieve asset metadata or authorized access | Owner or authorized Admin |
| DELETE | `/media/:id` | Request asset deletion | Owner or authorized Admin |

Requirements:

- Validate file size, MIME type, and content.
- Restrict allowed file extensions.
- Generate storage keys on the backend.
- Enforce storage ownership.
- Do not expose private storage credentials.
- Prevent unauthorized access to customer files.
- Clean up unused uploads according to a defined retention policy.

## 12. Support Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/support/tickets` | Create support ticket | Customer |
| GET | `/support/tickets` | List current customer's tickets | Customer |
| GET | `/support/tickets/:id` | Retrieve ticket and messages | Owner or Support Admin |
| POST | `/support/tickets/:id/messages` | Add message | Owner or Support Admin |
| PATCH | `/admin/support/tickets/:id` | Update ticket status or priority | Support Admin |

Customers must only access their own support tickets. Internal administrative messages must never be returned to customers.

## 13. Administration Endpoints

Administrative endpoints must require authenticated users with the appropriate roles.

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | `/admin/dashboard` | Administrative overview | Authorized Admin |
| GET | `/admin/users` | List and search users | Authorized Admin |
| GET | `/admin/users/:id` | Retrieve user details | Authorized Admin |
| PATCH | `/admin/users/:id/status` | Change account status | Super Admin or permitted role |
| GET | `/admin/orders` | Search and manage orders | Order Manager |
| GET | `/admin/payments` | Search payments | Payment Manager |
| GET | `/admin/projects` | Manage website projects | Authorized Admin |
| GET | `/admin/audit-logs` | Review audit records | Authorized Admin |

Administrative permissions must be enforced per operation, not merely by checking whether a user is an administrator.

## 14. API Authentication and Authorization

The API will use a secure authentication mechanism selected during implementation.

The preferred starting approach is server-managed sessions using secure cookies, with:

- `HttpOnly`
- `Secure` in production
- Appropriate `SameSite` policy
- Session expiration
- Session invalidation on logout
- CSRF protection for state-changing requests when required by the cookie configuration

The backend will identify the authenticated user and apply authorization guards.

### 14.1 Authorization Levels

| Role | Main permissions |
|---|---|
| Customer | Own profile, orders, payments, websites and support |
| Template Manager | Template creation and management |
| Order Manager | Order review and management |
| Payment Manager | Payment verification and permitted payment operations |
| Support Admin | Support ticket management |
| Super Admin | Full authorized administrative access |

The backend must also verify resource ownership. Role permission alone must not grant access to every customer's private resources.

## 15. API Security Requirements

- HTTPS in production.
- Request DTO validation.
- Authentication and authorization guards.
- Customer ownership checks.
- Rate limiting.
- Secure session management.
- CSRF protection where applicable.
- Secure CORS configuration.
- Input and output validation.
- Safe database access.
- Webhook signature verification.
- Idempotency for payment operations.
- Upload restrictions.
- Consistent error handling.
- Audit logging.
- Secrets management.

## 16. API Documentation and Testing

Use OpenAPI/Swagger to document the implemented API.

Testing must include:

- Successful and failed authentication.
- Invalid request validation.
- Role-based authorization.
- Customer ownership violations.
- Order creation and pricing validation.
- Payment webhook verification and duplicate events.
- Website configuration validation.
- File upload restrictions.
- Administrative permission checks.
- Pagination and filtering behavior.

API contracts should be updated whenever endpoint behavior changes.

## 17. Future API Considerations

Potential future endpoints may include:

- Template reviews and ratings.
- Customer favorites.
- Custom domain management.
- Subscription management.
- Website form submissions.
- Advanced analytics.
- Additional payment providers.

These endpoints should be added only when the associated features are approved.

## 18. Acceptance Criteria

- [ ] API base path and conventions are defined.
- [ ] API modules are documented.
- [ ] Authentication endpoints are defined.
- [ ] User and account endpoints are defined.
- [ ] Marketplace and template endpoints are defined.
- [ ] Order endpoints are defined.
- [ ] Payment endpoints and webhook requirements are defined.
- [ ] Customer website and editor endpoints are defined.
- [ ] Media endpoints are defined.
- [ ] Support endpoints are defined.
- [ ] Administrative endpoints are defined.
- [ ] Access permissions are identified.
- [ ] Customer ownership checks are required.
- [ ] Request validation and error responses are standardized.
- [ ] API security requirements are documented.
- [ ] OpenAPI/Swagger and API testing requirements are included.
- [ ] API design is consistent with the database schema and system architecture.

## 19. Conclusion

The Webify API will use a versioned REST architecture implemented with NestJS.

Endpoints will be organized by business domain, with authentication, role-based permissions, resource ownership checks, and validation enforced by the backend.

This design provides a clear contract between the frontend and backend while supporting secure marketplace, ordering, payment, customization, and administrative workflows.