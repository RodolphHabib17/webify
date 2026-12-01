# Webify — System Architecture

**Document Version:** 1.0  
**Date:** December 1, 2026  
**Status:** Proposed — Pending Final Technical Review  
**Project:** Webify  
**Tagline:** Build. Customize. Launch.

---

## 1. Purpose

This document defines the high-level technical architecture of Webify, including its frontend, backend, database, file storage, integrations, security boundaries, and deployment approach.

It provides a common technical foundation for development and ensures that the main system components can work together reliably and securely.

## 2. Architecture Overview

Webify will use a **modular monolith architecture** for its initial release.

The frontend and backend will be separate applications. The backend will contain clearly separated modules within one application rather than multiple independent microservices.

This approach is suitable for the MVP because it:

- Reduces infrastructure and deployment complexity.
- Makes development and debugging easier.
- Supports clear separation of business responsibilities.
- Allows future extraction of modules into independent services if necessary.
- Avoids introducing unnecessary distributed-system complexity.

### 2.1 High-Level Architecture Diagram

```mermaid
flowchart TD
    U[Customers and Visitors]
    A[Administrators]

    U --> FE
    A --> FE

    subgraph FRONTEND["Frontend Application"]
        FE["Next.js + React + TypeScript"]
        MARKET["Marketplace and Public Pages"]
        CUSTOMER["Customer Dashboard"]
        ADMIN["Admin Dashboard"]
        EDITOR["Website Customization Editor"]
        FE --> MARKET
        FE --> CUSTOMER
        FE --> ADMIN
        FE --> EDITOR
    end

    FE --> API["NestJS REST API"]

    subgraph BACKEND["Backend Modular Monolith"]
        API --> AUTH["Authentication and Authorization"]
        API --> USERS["User Management"]
        API --> TEMPLATES["Template Management"]
        API --> ORDERS["Order Management"]
        API --> PAYMENTS["Payment Management"]
        API --> PROJECTS["Website Project Management"]
        API --> EDITING["Website Configuration and Validation"]
        API --> MEDIA["Media Management"]
        API --> SUPPORT["Support Management"]
        API --> NOTIFICATIONS["Notifications"]
    end

    BACKEND --> DB["PostgreSQL Database"]
    BACKEND --> ORM["Prisma ORM"]
    ORM --> DB

    BACKEND --> STORAGE["S3-Compatible Object Storage"]
    BACKEND --> PAYMENT_PROVIDER["External Payment Provider"]
    BACKEND --> EMAIL["Email Service"]

    STORAGE --> CDN["CDN / Asset Delivery"]
```

## 3. Frontend Architecture

### 3.1 Technology

- Next.js
- React
- TypeScript
- Tailwind CSS

### 3.2 Responsibilities

The frontend provides the user interface for visitors, customers, and administrators.

It includes:

**Public Website**
- Homepage and landing pages.
- Template marketplace.
- Template categories and search.
- Template preview and details.
- Registration and login.

**Customer Dashboard**
- Customer overview.
- Website projects.
- Orders and payment information.
- Project progress and delivery.
- Account settings.
- Support requests.

**Website Customization Editor**
- Website preview.
- Page and section navigation.
- Text and content editing.
- Image replacement.
- Approved color customization.
- Button and link configuration.
- Responsive preview.
- Save and submit actions.

**Admin Dashboard**
- Customer management.
- Template management.
- Order management.
- Payment verification and management.
- Website project management.
- Support and inquiry management.

### 3.3 Frontend Structure

The frontend should use feature-based organization rather than placing all components in one large directory.

Proposed structure:

```text
frontend/
├── public/
├── src/
│   ├── app/
│   │   ├── (public)/
│   │   ├── (auth)/
│   │   ├── customer/
│   │   ├── admin/
│   │   └── editor/
│   ├── components/
│   │   ├── ui/
│   │   ├── layout/
│   │   └── shared/
│   ├── features/
│   │   ├── authentication/
│   │   ├── marketplace/
│   │   ├── templates/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── projects/
│   │   ├── editor/
│   │   └── support/
│   ├── lib/
│   ├── hooks/
│   ├── services/
│   ├── types/
│   └── styles/
└── package.json
```

This is a proposed structure. Exact route groups and directories can be adjusted during project setup.

## 4. Backend Architecture

### 4.1 Technology

- NestJS
- TypeScript
- REST API
- Prisma ORM

### 4.2 Responsibilities

The backend is responsible for business logic, data validation, authentication, authorization, and communication with external services.

The frontend must not directly access the database or trusted payment credentials.

### 4.3 Backend Modules

| Module | Responsibility |
|---|---|
| Authentication | Registration, login, logout, sessions and password management |
| Users | Customer profiles and account management |
| Templates | Template catalog, categories, assets and availability |
| Orders | Order creation, status updates and order history |
| Payments | Payment initiation, verification, refunds where supported |
| Projects | Customer website projects and delivery status |
| Website Editor | Configuration validation, saving and version management |
| Media | Upload validation and storage operations |
| Support | Customer inquiries and support requests |
| Notifications | Transactional email and system notifications |
| Administration | Administrative operations and role-based access |

### 4.4 Backend Structure

Proposed structure:

```text
backend/
├── src/
│   ├── modules/
│   │   ├── auth/
│   │   ├── users/
│   │   ├── templates/
│   │   ├── orders/
│   │   ├── payments/
│   │   ├── projects/
│   │   ├── website-editor/
│   │   ├── media/
│   │   ├── support/
│   │   ├── notifications/
│   │   └── administration/
│   ├── common/
│   ├── config/
│   ├── database/
│   ├── guards/
│   ├── interceptors/
│   ├── filters/
│   └── main.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── package.json
```

Each module should own its business rules and expose only the functionality required by other modules.

## 5. Database Architecture

### 5.1 Technology

PostgreSQL will be the primary relational database. Prisma will manage database access, schema definitions, and migrations.

### 5.2 Main Data Domains

The database will organize information around these domains:

- **Users:** customer accounts, administrator accounts, profiles and roles.
- **Templates:** template details, categories, versions and availability.
- **Orders:** customer orders, selected templates, pricing and order statuses.
- **Payments:** payment attempts, provider references, transaction statuses and refunds where supported.
- **Projects:** customer website projects, delivery information and project statuses.
- **Website Configurations:** customer-specific website content and customization settings.
- **Media:** uploaded asset metadata and storage references.
- **Support:** support requests and communication history.
- **Notifications:** notification records and delivery status.
- **Audit Logs:** records of important administrative and security-related actions.

### 5.3 Database Principles

1. Use primary keys and appropriate foreign-key relationships.
2. Use database constraints to protect data integrity.
3. Store monetary values using PostgreSQL `NUMERIC` or Prisma `Decimal`, not floating-point values.
4. Store timestamps consistently in UTC and display them in the user's local time zone.
5. Use migrations to manage database changes.
6. Add indexes to frequently queried columns.
7. Avoid storing unnecessary sensitive information.
8. Never store raw payment card details.
9. Enforce customer ownership in backend queries and authorization checks.
10. Keep payment status separate from order status.

### 5.4 Customer Website Data Isolation

Each customer website project must have its own configuration and ownership relationship.

The system must ensure that:

- Customers can access only their own projects.
- Website configurations are associated with the correct project.
- Template updates do not silently overwrite customer customizations.
- Saved configurations are validated before being rendered or published.
- Previous configuration versions can be retained where versioning is implemented.

## 6. Website Customization Architecture

The MVP will use a **controlled, component-based editor**, not an unrestricted website builder.

### 6.1 Editing Model

Each template will define approved components and editable properties.

Examples:

- Text content.
- Images.
- Background and approved theme colors.
- Buttons and links.
- Contact details.
- Section visibility where supported.

The editor will load the selected template and its editable configuration. Customer changes will be saved as structured data associated with the customer's website project.

### 6.2 Configuration Flow

```mermaid
flowchart TD
    A[Customer Opens Editor]
    B[Load Project and Template]
    C[Load Saved Configuration]
    D[Display Website Preview]
    E[Customer Changes Content]
    F[Validate Configuration]
    G{Valid?}
    H[Show Validation Errors]
    I[Save Configuration]
    J[Update Project Version]
    K[Preview or Submit for Review]

    A --> B --> C --> D --> E --> F --> G
    G -->|No| H
    H --> E
    G -->|Yes| I --> J --> K
```

### 6.3 Security Requirements

- Use an allowlist of supported components and properties.
- Validate configuration on the backend.
- Sanitize user-provided content where appropriate.
- Validate URLs and uploaded files.
- Do not execute customer-provided JavaScript or server-side code.
- Prevent customers from changing protected template or system settings.
- Verify project ownership before reading or saving configurations.

### 6.4 Rendering and Publishing

The website renderer will use approved template components and validated configuration data.

For the MVP, publishing can use a managed Webify hosting approach, subject to deployment and hosting decisions.

Custom domains, advanced publishing options, and unrestricted code customization should be treated as future capabilities unless separately approved for the MVP.

## 7. File Storage Architecture

### 7.1 Storage Technology

Use an S3-compatible object storage service for uploaded files and website assets.

The final provider will be selected after reviewing pricing, availability, reliability, security, and regional requirements.

### 7.2 Stored Files

- Template images and preview screenshots.
- Template assets.
- Customer-uploaded images.
- Website media.
- Other approved project attachments.

### 7.3 Storage Principles

- Store file metadata and storage keys in PostgreSQL.
- Store file contents in object storage, not directly in database records.
- Validate file type, size, and content where practical.
- Generate unique storage keys.
- Restrict upload permissions.
- Use private storage by default where public access is unnecessary.
- Use signed URLs for controlled access to private files.
- Apply appropriate access policies to public website assets.
- Define backup, retention, and deletion procedures.

## 8. External Integrations

Webify will communicate with external services through backend integration modules.

### 8.1 Payment Provider

The payment integration must support the selected provider's approved payment workflow.

Responsibilities:

- Initiate payment transactions.
- Store provider transaction references.
- Receive and verify payment webhooks.
- Update payment records only after trusted verification.
- Handle duplicate webhook events safely.
- Record failed and pending transactions.
- Support refunds only where the provider and business process allow them.

**Important:** Payment provider selection must account for merchant eligibility in Lebanon, supported currencies, fees, settlement methods, and required business documentation.

The system should use a provider-independent payment module so another provider can be integrated later without rewriting order management.

### 8.2 Email Service

An email service will handle transactional communications such as:

- Account verification.
- Password reset.
- Order confirmation.
- Payment confirmation.
- Project status updates.
- Website delivery notifications.
- Support request acknowledgments.

Email credentials must be stored securely in environment variables or a secrets manager.

### 8.3 CDN and Asset Delivery

A CDN may be used to deliver public template assets and published website images efficiently.

The CDN and object storage configuration must prevent private customer files from becoming publicly accessible.

### 8.4 Monitoring and Error Tracking

A monitoring and error-tracking solution should be selected before production launch.

It should help identify:

- Application errors.
- API failures.
- Failed background operations.
- Unusual authentication activity.
- Storage and integration failures.
- Performance problems.

## 9. API Architecture

The backend will expose a versioned REST API.

Proposed base path:

```text
/api/v1
```

Example endpoint groups:

| Endpoint group | Example purpose |
|---|---|
| `/auth` | Registration and authentication |
| `/users` | Customer profile |
| `/templates` | Browse and retrieve templates |
| `/orders` | Create and view orders |
| `/payments` | Payment operations |
| `/projects` | Customer website projects |
| `/website-configurations` | Save and retrieve editor configurations |
| `/media` | Upload and manage media |
| `/support` | Submit and track support requests |
| `/admin` | Authorized administrative operations |

API standards:

- Validate incoming requests.
- Use consistent response and error formats.
- Apply authentication and authorization guards.
- Enforce resource ownership.
- Add pagination to collection endpoints.
- Rate-limit sensitive operations.
- Document endpoints using OpenAPI/Swagger.
- Avoid exposing internal database errors or sensitive information.

## 10. Authentication and Authorization

Authentication will be managed by the backend.

The final session mechanism must be selected during implementation. A secure HTTP-only cookie-based session or appropriately configured token strategy may be used.

Security requirements:

- Hash passwords using a modern password-hashing algorithm such as Argon2id.
- Protect authentication endpoints against brute-force attempts.
- Use secure, HTTP-only and appropriate SameSite cookie settings if cookie-based sessions are selected.
- Use HTTPS in production.
- Enforce role-based access control for administrative operations.
- Verify customer ownership for every protected project and order operation.
- Require additional verification for sensitive account changes where appropriate.
- Keep secrets outside source control.

## 11. Deployment Architecture

### 11.1 Proposed Environments

**Development**
- Local frontend and backend applications.
- Development PostgreSQL database.
- Local environment variables.
- Test storage or development storage bucket.

**Staging**
- Production-like configuration.
- Separate database and storage.
- Payment provider sandbox credentials.
- Testing before production release.

**Production**
- Deployed frontend.
- Deployed backend API.
- Managed PostgreSQL database.
- Object storage.
- HTTPS.
- Production email and payment integrations.
- Monitoring, logging, and backups.

### 11.2 Deployment Diagram

```mermaid
flowchart TD
    USER[Webify Users]
    CDN[CDN / HTTPS]
    FRONTEND[Next.js Hosting]
    API[NestJS API Hosting]
    DB[(Managed PostgreSQL)]
    STORE[Object Storage]
    PAY[Payment Provider]
    MAIL[Email Service]

    USER --> CDN
    CDN --> FRONTEND
    FRONTEND --> API
    API --> DB
    API --> STORE
    API --> PAY
    API --> MAIL
    STORE --> CDN
```

The specific hosting providers have not yet been finalized. Provider selection must consider cost, reliability, security, deployment requirements, and availability for a Lebanon-based business.

## 12. Security Architecture

Security must be considered across every layer.

Key requirements:

- HTTPS for production traffic.
- Secure authentication and session management.
- Role-based authorization.
- Server-side ownership checks.
- Request validation and output handling.
- Protection against SQL injection through safe database access.
- Rate limiting and abuse prevention.
- Secure file uploads.
- Payment webhook signature verification.
- Idempotent payment event processing.
- Secrets management.
- Audit logging for important administrative actions.
- Regular database and storage backups.
- Dependency updates and vulnerability checks.
- Defined data retention and deletion procedures.

## 13. Scalability and Performance

The MVP should prioritize a reliable and maintainable system rather than premature optimization.

Initial practices:

- Use database indexes for frequent queries.
- Paginate large lists.
- Optimize images and use suitable formats.
- Use CDN delivery for public static assets.
- Avoid unnecessary database queries.
- Separate background tasks from request handling when required.
- Monitor API response times and application errors.
- Keep backend modules independent enough to be extracted later if justified.

A queue or background-job system may be introduced when email delivery, image processing, or other asynchronous work requires it. It is not mandatory for the initial architecture.

## 14. Testing Strategy

The architecture must support:

**Unit Testing**
- Backend business logic.
- Validation rules.
- Frontend components and utilities.

**Integration Testing**
- Database operations.
- Authentication and authorization.
- Order and payment workflows.
- Website configuration saving and validation.
- Storage integration.

**End-to-End Testing**
- Registration and login.
- Browsing and selecting templates.
- Creating orders.
- Payment confirmation.
- Editing and saving a website.
- Customer project access.
- Administrative workflows.

**Security Testing**
- Customer ownership enforcement.
- Unauthorized administrative access.
- File upload validation.
- Payment webhook verification.
- Input validation and rate limiting.

## 15. Architecture Decisions and Future Considerations

| Decision | MVP approach | Future consideration |
|---|---|---|
| Backend architecture | Modular monolith | Extract services if justified |
| API | REST with versioning | Additional API interfaces if needed |
| Database | PostgreSQL | Optimize or scale based on measured demand |
| ORM | Prisma | Reassess only if technical needs change |
| Website editor | Controlled component-based editor | Advanced drag-and-drop editor |
| File storage | S3-compatible storage | Multiple storage/CDN regions |
| Payments | Provider-independent integration | Additional payment providers |
| Publishing | Managed Webify hosting approach | Custom domains and advanced hosting |
| Background processing | Direct processing where appropriate | Queue and worker infrastructure |
| Localization | English and Arabic readiness | Additional languages |

## 16. MVP Architecture Scope

The initial implementation should include:

- Next.js frontend.
- NestJS backend.
- PostgreSQL database.
- Prisma ORM.
- Authentication and authorization.
- Template marketplace.
- Customer and admin dashboards.
- Order and payment management.
- Controlled website customization.
- Customer website configuration storage.
- File upload and object storage integration.
- Transactional email integration.
- Basic logging, monitoring, and backups.
- Automated tests and deployment workflow.

The following should not be introduced unless the MVP requirements justify them:

- Microservices.
- Kubernetes.
- Complex distributed infrastructure.
- Unrestricted website code execution.
- A fully autonomous drag-and-drop editor.
- Multiple payment providers at initial launch.
- Advanced multi-region infrastructure.

## 17. Assumptions and Open Decisions

The following decisions require confirmation during implementation planning:

1. Final frontend and backend hosting providers.
2. Final S3-compatible storage provider.
3. Payment provider eligibility and commercial terms for a Lebanon-based business.
4. Authentication and session implementation.
5. Email service provider.
6. Production database hosting and backup configuration.
7. Website publishing and customer-domain strategy.
8. Whether background jobs are needed for the first release.
9. Final monitoring and error-tracking solution.

These decisions should be documented and updated when verified. Proposed technologies must not be treated as confirmed vendor commitments.

## 18. Acceptance Criteria

- [ ] Frontend architecture is documented.
- [ ] Backend architecture and modules are documented.
- [ ] Database architecture and data domains are documented.
- [ ] File storage architecture is documented.
- [ ] External integrations are documented.
- [ ] API architecture and endpoint groups are defined.
- [ ] Authentication and authorization approach is documented.
- [ ] Website customization and rendering architecture is documented.
- [ ] Deployment environments are defined.
- [ ] Security requirements are documented.
- [ ] Scalability and performance considerations are included.
- [ ] Testing strategy is defined.
- [ ] Architecture diagrams are included.
- [ ] MVP scope and future considerations are distinguished.
- [ ] Open technical decisions are recorded.
- [ ] Architecture is consistent with the Webify requirements and related technical documents.

## 19. Conclusion

Webify will begin with a modular monolith backend, a separate Next.js frontend, PostgreSQL, Prisma, and S3-compatible file storage.

This architecture provides a practical foundation for launching the MVP while keeping the system modular, secure, and capable of future growth.

The primary objective is to deliver a complete and reliable customer journey—from discovering a template to customizing and receiving a website—without introducing unnecessary infrastructure complexity.