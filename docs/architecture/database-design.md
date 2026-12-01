# Webify — Database Design and Relationships

**Document Version:** 2.0  
**Date:** December 1, 2026  
**Status:** Proposed — Pending Final Review  
**Database:** PostgreSQL  
**ORM:** Prisma  
**Project:** Webify

---

## 1. Purpose

This document defines the database structure for Webify, including entities, tables, columns, data types, relationships, constraints, indexes, and data integrity requirements.

It provides the database foundation for:

- User registration and account management.
- Template marketplace and categories.
- Template versions and assets.
- Customer website projects.
- Website customization and version history.
- Orders and payments.
- Custom development requests.
- Customer support.
- Administrative activity and audit logging.

The schema is designed for the MVP while identifying tables that may be introduced for future features.

## 2. Database Technology and Standards

### 2.1 Database Technology

- Database: PostgreSQL
- ORM: Prisma
- Primary key strategy: UUID
- Structured website content: PostgreSQL JSONB, represented using Prisma `Json`
- Monetary values: PostgreSQL `NUMERIC`, represented using Prisma `Decimal`
- Timestamps: `TIMESTAMPTZ`, stored in UTC

### 2.2 Naming Conventions

Use the following conventions consistently:

- Table names: lowercase snake_case, plural.
- Column names: lowercase snake_case.
- Primary keys: `id`.
- Foreign keys: descriptive names ending in `_id`.
- Timestamp columns: `created_at`, `updated_at`.
- Boolean columns: descriptive names such as `is_active` and `is_published`.
- Join tables: names combining the related entities, such as `user_roles`.
- Enumerated values: uppercase in database documentation; use consistent Prisma enum identifiers.

### 2.3 General Database Rules

1. Every main entity must have a primary key.
2. Use foreign keys to enforce relationships.
3. Use unique constraints for values that must not be duplicated.
4. Add indexes to frequently searched and joined columns.
5. Use decimal types for all financial values.
6. Store an explicit ISO currency code with monetary amounts.
7. Use transactions for operations that modify related records.
8. Use soft deletion only where it is appropriate.
9. Preserve completed financial transaction records.
10. Validate all user-controlled data on the backend.
11. Enforce customer ownership in backend authorization and queries.
12. Do not store raw payment card details.

## 3. Entity Overview

### 3.1 MVP Entities

| Entity | Table | Description |
|---|---|---|
| User | `users` | Customer and administrator accounts |
| Profile | `profiles` | Additional user information |
| Role | `roles` | Access roles |
| User Role | `user_roles` | User-to-role assignments |
| Category | `categories` | Marketplace categories |
| Template | `templates` | Main template catalog records |
| Template Category | `template_categories` | Template-category relationships |
| Template Version | `template_versions` | Versioned template definitions |
| Template Page | `template_pages` | Pages belonging to a template version |
| Asset | `assets` | Uploaded file metadata |
| Template Asset | `template_assets` | Assets used by template versions |
| Website | `websites` | Customer website projects |
| Website Page | `website_pages` | Customer website pages and configurations |
| Website Version | `website_versions` | Saved website snapshots |
| Website Asset | `website_assets` | Assets used by customer websites |
| Order | `orders` | Customer orders |
| Order Item | `order_items` | Items included in an order |
| Payment | `payments` | Payment attempts and transaction records |
| Payment Event | `payment_events` | External payment webhook events |
| Customization Request | `customization_requests` | Custom-development service requests |
| Support Ticket | `support_tickets` | Customer support requests |
| Support Message | `support_messages` | Messages within a support ticket |
| Audit Log | `audit_logs` | Important administrative and security events |

### 3.2 Future Entities

These entities are not required for the initial database implementation unless the MVP scope explicitly includes their functionality:

- `reviews`
- `favorites`
- `domains`
- `subscriptions`
- `forms`
- `form_submissions`

They should be introduced when their corresponding features are planned and approved.

## 4. Entity Relationships

### 4.1 High-Level Entity Relationship Diagram

```mermaid
erDiagram
    USERS ||--o| PROFILES : has
    USERS ||--o{ USER_ROLES : assigned
    ROLES ||--o{ USER_ROLES : contains

    TEMPLATES ||--o{ TEMPLATE_VERSIONS : has
    TEMPLATES }o--o{ CATEGORIES : classified_as
    TEMPLATE_VERSIONS ||--o{ TEMPLATE_PAGES : contains
    TEMPLATE_VERSIONS }o--o{ ASSETS : uses

    USERS ||--o{ WEBSITES : owns
    TEMPLATES ||--o{ WEBSITES : source
    TEMPLATE_VERSIONS ||--o{ WEBSITES : based_on
    WEBSITES ||--o{ WEBSITE_PAGES : contains
    WEBSITES ||--o{ WEBSITE_VERSIONS : has
    WEBSITES }o--o{ ASSETS : uses

    USERS ||--o{ ORDERS : places
    ORDERS ||--|{ ORDER_ITEMS : contains
    TEMPLATES ||--o{ ORDER_ITEMS : purchased
    ORDERS ||--o{ PAYMENTS : has
    PAYMENTS ||--o{ PAYMENT_EVENTS : receives

    USERS ||--o{ CUSTOMIZATION_REQUESTS : submits
    USERS ||--o{ SUPPORT_TICKETS : creates
    SUPPORT_TICKETS ||--o{ SUPPORT_MESSAGES : contains
    USERS ||--o{ AUDIT_LOGS : performs
```

The diagram shows the main relationships. The detailed sections below define the actual constraints and optional relationships.

## 5. User and Access Management

### 5.1 Users — `users`

Stores account authentication and identity information.

| Column | Type | Constraints | Description |
|---|---|---|---|
| `id` | UUID | Primary key | User identifier |
| `email` | VARCHAR(255) | Unique, not null | Normalized email address |
| `password_hash` | VARCHAR(255) | Not null | Secure password hash |
| `status` | VARCHAR / ENUM | Not null | Account status |
| `email_verified_at` | TIMESTAMPTZ | Nullable | Email verification timestamp |
| `last_login_at` | TIMESTAMPTZ | Nullable | Last successful login |
| `created_at` | TIMESTAMPTZ | Not null | Creation timestamp |
| `updated_at` | TIMESTAMPTZ | Not null | Last update timestamp |
| `deleted_at` | TIMESTAMPTZ | Nullable | Soft deletion timestamp, if applicable |

Suggested account statuses:

- `PENDING_VERIFICATION`
- `ACTIVE`
- `SUSPENDED`
- `DEACTIVATED`

Rules:

- Email addresses must be normalized before checking uniqueness.
- Passwords must be hashed using a suitable password-hashing algorithm.
- Never store plain-text passwords.
- Suspended or deactivated accounts must not authenticate.
- Account deletion must follow the applicable retention and legal requirements.

### 5.2 Profiles — `profiles`

Stores optional information associated with a user.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | Foreign key, unique, not null |
| `full_name` | VARCHAR(150) | Nullable |
| `phone` | VARCHAR(30) | Nullable |
| `business_name` | VARCHAR(150) | Nullable |
| `preferred_language` | VARCHAR(10) | Not null, default `en` |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |

Relationship: one user has zero or one profile.

### 5.3 Roles — `roles`

Defines system access roles.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `name` | VARCHAR(50) | Unique, not null |
| `description` | TEXT | Nullable |
| `created_at` | TIMESTAMPTZ | Not null |

Initial role names:

- `CUSTOMER`
- `SUPER_ADMIN`
- `TEMPLATE_MANAGER`
- `ORDER_MANAGER`
- `PAYMENT_MANAGER`
- `SUPPORT_ADMIN`

### 5.4 User Roles — `user_roles`

Associates users with roles.

| Column | Type | Constraints |
|---|---|---|
| `user_id` | UUID | Foreign key, primary key component |
| `role_id` | UUID | Foreign key, primary key component |
| `assigned_at` | TIMESTAMPTZ | Not null |

Composite primary key: (`user_id`, `role_id`).

Relationship: many-to-many between users and roles.

A user can have more than one role. Administrative permissions must be checked on the backend.

## 6. Marketplace and Template Management

### 6.1 Categories — `categories`

Stores marketplace categories.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `name` | VARCHAR(100) | Not null |
| `slug` | VARCHAR(120) | Unique, not null |
| `description` | TEXT | Nullable |
| `image_asset_id` | UUID | Nullable, foreign key to assets |
| `is_active` | BOOLEAN | Not null, default true |
| `sort_order` | INTEGER | Not null, default 0 |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |

Examples: Business, Portfolio, Restaurant, E-commerce, Education.

Category names and slugs must follow a defined uniqueness policy.

### 6.2 Templates — `templates`

Stores the main marketplace template records.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `name` | VARCHAR(150) | Not null |
| `slug` | VARCHAR(180) | Unique, not null |
| `short_description` | VARCHAR(300) | Nullable |
| `description` | TEXT | Nullable |
| `status` | VARCHAR / ENUM | Not null |
| `current_version_id` | UUID | Nullable |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |
| `deleted_at` | TIMESTAMPTZ | Nullable |

Suggested statuses:

- `DRAFT`
- `PUBLISHED`
- `ARCHIVED`

The current version reference must point to a version belonging to the same template. This cross-table rule should be enforced through application validation or an appropriate database mechanism.

### 6.3 Template Categories — `template_categories`

Supports multiple categories per template.

| Column | Type | Constraints |
|---|---|---|
| `template_id` | UUID | Foreign key, primary key component |
| `category_id` | UUID | Foreign key, primary key component |
| `created_at` | TIMESTAMPTZ | Not null |

Composite primary key: (`template_id`, `category_id`).

Relationship: many-to-many between templates and categories.

### 6.4 Template Versions — `template_versions`

Stores individual versions of templates.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `template_id` | UUID | Foreign key, not null |
| `version_number` | INTEGER | Not null |
| `version_notes` | TEXT | Nullable |
| `status` | VARCHAR / ENUM | Not null |
| `created_by_user_id` | UUID | Foreign key to users |
| `created_at` | TIMESTAMPTZ | Not null |
| `published_at` | TIMESTAMPTZ | Nullable |

Suggested statuses:

- `DRAFT`
- `PUBLISHED`
- `ARCHIVED`

Unique constraint: (`template_id`, `version_number`).

Published template versions should be treated as immutable. Changes should create a new version rather than silently modifying an existing published version.

### 6.5 Template Pages — `template_pages`

Defines the pages included in a particular template version.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `template_version_id` | UUID | Foreign key, not null |
| `name` | VARCHAR(120) | Not null |
| `slug` | VARCHAR(150) | Not null |
| `page_config` | JSONB | Not null |
| `sort_order` | INTEGER | Not null, default 0 |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |

Unique constraint: (`template_version_id`, `slug`).

`page_config` contains the approved page structure and component configuration. It must be validated against the template's supported component schema.

## 7. Media and Asset Management

### 7.1 Assets — `assets`

Stores metadata for uploaded files. The actual file contents are stored in object storage.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `uploaded_by_user_id` | UUID | Nullable foreign key to users |
| `storage_key` | VARCHAR(500) | Unique, not null |
| `original_filename` | VARCHAR(255) | Not null |
| `mime_type` | VARCHAR(100) | Not null |
| `file_size_bytes` | BIGINT | Not null |
| `purpose` | VARCHAR(50) | Not null |
| `visibility` | VARCHAR(20) | Not null |
| `created_at` | TIMESTAMPTZ | Not null |
| `deleted_at` | TIMESTAMPTZ | Nullable |

Possible purposes include:

- `TEMPLATE_IMAGE`
- `TEMPLATE_ASSET`
- `WEBSITE_IMAGE`
- `PROFILE_IMAGE`
- `ATTACHMENT`

Possible visibility values:

- `PUBLIC`
- `PRIVATE`

Rules:

- `file_size_bytes` must be greater than zero.
- Validate MIME type, extension, and actual file content where practical.
- Use unique storage keys.
- Never trust a client-provided filename or content type.
- Apply access controls to private files.

### 7.2 Template Assets — `template_assets`

Associates assets with template versions.

| Column | Type | Constraints |
|---|---|---|
| `template_version_id` | UUID | Foreign key, primary key component |
| `asset_id` | UUID | Foreign key, primary key component |
| `created_at` | TIMESTAMPTZ | Not null |

Composite primary key: (`template_version_id`, `asset_id`).

### 7.3 Website Assets — `website_assets`

Associates assets with customer websites.

| Column | Type | Constraints |
|---|---|---|
| `website_id` | UUID | Foreign key, primary key component |
| `asset_id` | UUID | Foreign key, primary key component |
| `created_at` | TIMESTAMPTZ | Not null |

Composite primary key: (`website_id`, `asset_id`).

The backend must verify that the customer is authorized to attach an asset to a website.

## 8. Customer Website Management

### 8.1 Websites — `websites`

Represents a customer website project.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `owner_user_id` | UUID | Foreign key to users, not null |
| `template_id` | UUID | Foreign key to templates, not null |
| `source_template_version_id` | UUID | Foreign key to template_versions, not null |
| `name` | VARCHAR(150) | Not null |
| `slug` | VARCHAR(180) | Nullable |
| `status` | VARCHAR / ENUM | Not null |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |
| `deleted_at` | TIMESTAMPTZ | Nullable |

Suggested statuses:

- `AWAITING_SETUP`
- `READY_TO_CUSTOMIZE`
- `IN_PROGRESS`
- `SUBMITTED_FOR_REVIEW`
- `PROCESSING`
- `DELIVERED`
- `SUSPENDED`
- `ARCHIVED`

The owner must be a valid user. The source template version must belong to the specified template.

The website's original template version must remain identifiable even after the marketplace template is updated.

### 8.2 Website Pages — `website_pages`

Stores the customer's editable website pages.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `website_id` | UUID | Foreign key, not null |
| `name` | VARCHAR(120) | Not null |
| `slug` | VARCHAR(150) | Not null |
| `page_config` | JSONB | Not null |
| `sort_order` | INTEGER | Not null, default 0 |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |

Unique constraint: (`website_id`, `slug`).

The configuration must use approved components and properties. Arbitrary executable customer code must not be stored or rendered.

### 8.3 Website Versions — `website_versions`

Stores snapshots of customer website configurations.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `website_id` | UUID | Foreign key, not null |
| `version_number` | INTEGER | Not null |
| `snapshot` | JSONB | Not null |
| `created_by_user_id` | UUID | Foreign key to users |
| `created_at` | TIMESTAMPTZ | Not null |
| `description` | TEXT | Nullable |

Unique constraint: (`website_id`, `version_number`).

Each snapshot should preserve the website configuration at the time of saving. Version records should not be silently overwritten.

## 9. Order Management

### 9.1 Orders — `orders`

Represents a customer's order.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `order_number` | VARCHAR(30) | Unique, not null |
| `user_id` | UUID | Foreign key to users, not null |
| `status` | VARCHAR / ENUM | Not null |
| `subtotal` | NUMERIC(12,2) | Not null |
| `discount_amount` | NUMERIC(12,2) | Not null, default 0 |
| `total_amount` | NUMERIC(12,2) | Not null |
| `currency` | CHAR(3) | Not null |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |
| `completed_at` | TIMESTAMPTZ | Nullable |
| `cancelled_at` | TIMESTAMPTZ | Nullable |

Suggested order statuses:

- `PENDING`
- `CONFIRMED`
- `PROCESSING`
- `COMPLETED`
- `CANCELLED`

Payment status must remain separate from order status. It should be determined from the associated payment records and verified payment events rather than being treated as the same state.

### 9.2 Order Items — `order_items`

Stores the individual products or services included in an order.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `order_id` | UUID | Foreign key, not null |
| `template_id` | UUID | Nullable foreign key |
| `website_id` | UUID | Nullable foreign key |
| `item_type` | VARCHAR(30) | Not null |
| `description_snapshot` | TEXT | Not null |
| `quantity` | INTEGER | Not null |
| `unit_price` | NUMERIC(12,2) | Not null |
| `line_total` | NUMERIC(12,2) | Not null |
| `currency` | CHAR(3) | Not null |
| `license_snapshot` | JSONB | Nullable |
| `created_at` | TIMESTAMPTZ | Not null |

Possible item types:

- `TEMPLATE`
- `CUSTOM_DEVELOPMENT`
- `ADDITIONAL_SERVICE`

Rules:

- Quantity must be greater than zero.
- Monetary values must be non-negative.
- `line_total` must equal `quantity × unit_price`, subject to the agreed rounding policy.
- Each order item must have a valid item type and corresponding reference.
- Preserve the description, price, and applicable license terms as an order-time snapshot.
- Do not rely on a template's current price to reconstruct an old order.

For the MVP, enforce the rule that a template item references a template and a custom-development item follows the custom-service workflow. The backend must validate these combinations.

## 10. Payment Management

### 10.1 Payments — `payments`

Stores payment attempts and transaction information.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `order_id` | UUID | Foreign key to orders, not null |
| `provider` | VARCHAR(50) | Not null |
| `provider_transaction_id` | VARCHAR(255) | Nullable |
| `amount` | NUMERIC(12,2) | Not null |
| `currency` | CHAR(3) | Not null |
| `status` | VARCHAR / ENUM | Not null |
| `payment_method` | VARCHAR(50) | Nullable |
| `failure_reason` | TEXT | Nullable |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |
| `paid_at` | TIMESTAMPTZ | Nullable |
| `refunded_at` | TIMESTAMPTZ | Nullable |

Suggested payment statuses:

- `PENDING`
- `PROCESSING`
- `SUCCEEDED`
- `FAILED`
- `CANCELLED`
- `REFUNDED`
- `PARTIALLY_REFUNDED`

One order may have multiple payment attempts.

A successful payment must not be overwritten by a later failed attempt. Payment history must be preserved.

### 10.2 Payment Events — `payment_events`

Stores incoming payment provider events for verification and idempotent processing.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `payment_id` | UUID | Nullable foreign key to payments |
| `provider` | VARCHAR(50) | Not null |
| `provider_event_id` | VARCHAR(255) | Not null |
| `event_type` | VARCHAR(100) | Not null |
| `processing_status` | VARCHAR(30) | Not null |
| `received_at` | TIMESTAMPTZ | Not null |
| `processed_at` | TIMESTAMPTZ | Nullable |

Unique constraint: (`provider`, `provider_event_id`).

The event payload may be stored separately in a restricted, sanitized JSONB field if operationally necessary. Do not store card numbers, security codes, or other prohibited payment data.

Rules:

- Verify webhook signatures before trusting event data.
- Reject invalid or untrusted events.
- Process duplicate events idempotently.
- Do not mark an order as paid based only on a browser redirect.
- Verify payment amount, currency, provider reference, and order association.

## 11. Custom Development Requests

### 11.1 Customization Requests — `customization_requests`

Stores requests for custom website development services.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | Foreign key to users, not null |
| `order_id` | UUID | Nullable foreign key to orders |
| `title` | VARCHAR(180) | Not null |
| `description` | TEXT | Not null |
| `budget` | NUMERIC(12,2) | Nullable |
| `currency` | CHAR(3) | Nullable |
| `status` | VARCHAR / ENUM | Not null |
| `admin_notes` | TEXT | Nullable |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |

Suggested statuses:

- `SUBMITTED`
- `UNDER_REVIEW`
- `QUOTED`
- `APPROVED`
- `IN_PROGRESS`
- `COMPLETED`
- `REJECTED`
- `CANCELLED`

The customer must only access their own requests. Administrative notes must not be exposed to customers unless specifically intended.

## 12. Customer Support

### 12.1 Support Tickets — `support_tickets`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `user_id` | UUID | Foreign key to users, not null |
| `subject` | VARCHAR(180) | Not null |
| `status` | VARCHAR / ENUM | Not null |
| `priority` | VARCHAR / ENUM | Not null |
| `created_at` | TIMESTAMPTZ | Not null |
| `updated_at` | TIMESTAMPTZ | Not null |
| `closed_at` | TIMESTAMPTZ | Nullable |

Suggested statuses: `OPEN`, `IN_PROGRESS`, `WAITING_FOR_CUSTOMER`, `RESOLVED`, `CLOSED`.

Suggested priorities: `LOW`, `NORMAL`, `HIGH`, `URGENT`.

### 12.2 Support Messages — `support_messages`

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `ticket_id` | UUID | Foreign key to support_tickets, not null |
| `sender_user_id` | UUID | Foreign key to users, not null |
| `message` | TEXT | Not null |
| `is_internal` | BOOLEAN | Not null, default false |
| `created_at` | TIMESTAMPTZ | Not null |

Internal messages must be visible only to authorized administrators.

## 13. Audit Logging

### 13.1 Audit Logs — `audit_logs`

Records important administrative and security-related actions.

| Column | Type | Constraints |
|---|---|---|
| `id` | UUID | Primary key |
| `actor_user_id` | UUID | Nullable foreign key to users |
| `action` | VARCHAR(100) | Not null |
| `entity_type` | VARCHAR(100) | Not null |
| `entity_id` | UUID | Nullable |
| `details` | JSONB | Nullable |
| `ip_address` | INET | Nullable |
| `created_at` | TIMESTAMPTZ | Not null |

Examples:

- Administrator changes a template's publication status.
- Administrator updates an order.
- Payment verification is performed.
- Customer account is suspended.
- Administrative role is assigned.

Audit records should be protected against unauthorized modification and should not contain passwords, secrets, or full payment credentials.

## 14. Future Tables

The following tables can be added when their features are approved.

| Table | Purpose |
|---|---|
| `reviews` | Customer reviews and ratings for templates |
| `favorites` | Customer-saved templates |
| `domains` | Custom domain registration and verification |
| `subscriptions` | Recurring services or subscription plans |
| `forms` | Forms configured on customer websites |
| `form_submissions` | Submitted website form data |

Future entities must follow the same ownership, authorization, validation, and data-retention standards.

## 15. Relationship Summary

| Parent | Child | Relationship |
|---|---|---|
| Users | Profiles | One-to-one, optional profile |
| Users | User Roles | One-to-many |
| Roles | User Roles | One-to-many |
| Templates | Template Versions | One-to-many |
| Templates | Categories | Many-to-many through template_categories |
| Template Versions | Template Pages | One-to-many |
| Template Versions | Assets | Many-to-many through template_assets |
| Users | Websites | One-to-many |
| Templates | Websites | One-to-many |
| Template Versions | Websites | One-to-many |
| Websites | Website Pages | One-to-many |
| Websites | Website Versions | One-to-many |
| Websites | Assets | Many-to-many through website_assets |
| Users | Orders | One-to-many |
| Orders | Order Items | One-to-many |
| Orders | Payments | One-to-many |
| Payments | Payment Events | One-to-many |
| Users | Customization Requests | One-to-many |
| Users | Support Tickets | One-to-many |
| Support Tickets | Support Messages | One-to-many |
| Users | Audit Logs | One-to-many, optional actor |

## 16. Database Constraints and Integrity Rules

### 16.1 Primary Keys and Foreign Keys

- Use UUID primary keys for main entities.
- Define foreign keys for all direct relationships.
- Prevent orphaned records.
- Use composite primary keys for simple join tables.
- Choose deletion behavior deliberately.

### 16.2 Unique Constraints

At minimum, enforce:

- `users.email`
- `roles.name`
- `categories.slug`
- `templates.slug`
- `orders.order_number`
- `assets.storage_key`
- (`template_id`, `version_number`) in `template_versions`
- (`template_version_id`, `slug`) in `template_pages`
- (`website_id`, `slug`) in `website_pages`
- (`website_id`, `version_number`) in `website_versions`
- (`provider`, `provider_event_id`) in `payment_events`

### 16.3 Check Constraints

Where supported by the migration and database design, enforce:

- Monetary values must be non-negative.
- Quantities must be greater than zero.
- File sizes must be greater than zero.
- Version numbers must be positive.
- Currency values must use valid three-character currency codes.
- Required JSONB configuration values must not be null.

Application validation is also required. Database constraints are not a substitute for validating business rules.

### 16.4 Deletion Rules

- Do not cascade-delete completed orders or payment records.
- Do not delete payment history when a user account is deactivated.
- Restrict deletion of templates referenced by existing orders or websites.
- Use soft deletion where records need to remain available for business or legal purposes.
- Define retention and anonymization rules for personal data before implementing account deletion.

### 16.5 Financial Data Integrity

- Use `NUMERIC(12,2)` or a suitable precision for monetary values.
- Store the currency with every relevant monetary record.
- Preserve order-time prices and descriptions in order items.
- Preserve transaction history.
- Use database transactions for order creation and related record changes.
- Never calculate historical order totals using current template prices.

## 17. Indexing Strategy

Indexes should be created for frequently queried columns.

Initial index recommendations:

| Table | Column(s) | Purpose |
|---|---|---|
| `users` | `email` | Authentication lookup |
| `users` | `status` | Account filtering |
| `user_roles` | `role_id` | Role lookup |
| `templates` | `slug`, `status` | Template discovery |
| `template_categories` | `category_id` | Category filtering |
| `template_versions` | `template_id`, `version_number` | Version lookup |
| `websites` | `owner_user_id`, `status` | Customer dashboard |
| `website_pages` | `website_id`, `slug` | Website page lookup |
| `orders` | `user_id`, `created_at` | Customer order history |
| `orders` | `status` | Order management |
| `order_items` | `order_id` | Order detail lookup |
| `payments` | `order_id`, `status` | Payment lookup |
| `payment_events` | `provider`, `provider_event_id` | Event deduplication |
| `support_tickets` | `user_id`, `status` | Customer support history |
| `audit_logs` | `actor_user_id`, `created_at` | Audit queries |

Unique constraints already create indexes in PostgreSQL. Avoid creating redundant indexes without a query-performance reason.

## 18. Prisma Implementation Guidelines

The schema will be implemented using Prisma.

Guidelines:

1. Use `String @db.Uuid` for UUID columns.
2. Use `Decimal @db.Decimal(12, 2)` for monetary values.
3. Use `Json` for structured JSONB configuration and snapshots.
4. Use Prisma enums for stable status values where appropriate.
5. Define explicit relation names when a model has multiple relationships to the same model.
6. Define `@@unique` for composite unique constraints.
7. Define `@@index` for frequently queried fields.
8. Use migrations for every schema change.
9. Review generated SQL migrations before applying them to production.
10. Use database transactions for operations that modify related records.

Example Prisma model:

```prisma
model User {
  id           String   @id @default(uuid()) @db.Uuid
  email        String   @unique @db.VarChar(255)
  passwordHash String   @map("password_hash") @db.VarChar(255)
  status       UserStatus @default(PENDING_VERIFICATION)
  createdAt    DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt    DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  profile      Profile?
  userRoles    UserRole[]
  websites     Website[]
  orders       Order[]

  @@map("users")
}

enum UserStatus {
  PENDING_VERIFICATION
  ACTIVE
  SUSPENDED
  DEACTIVATED
}

model Profile {
  id                String   @id @default(uuid()) @db.Uuid
  userId            String   @unique @map("user_id") @db.Uuid
  fullName          String?  @map("full_name") @db.VarChar(150)
  phone             String?  @db.VarChar(30)
  businessName      String?  @map("business_name") @db.VarChar(150)
  preferredLanguage String   @default("en") @map("preferred_language") @db.VarChar(10)
  createdAt         DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt         DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  user User @relation(fields: [userId], references: [id], onDelete: Restrict)

  @@map("profiles")
}

model Order {
  id            String   @id @default(uuid()) @db.Uuid
  orderNumber   String   @unique @map("order_number") @db.VarChar(30)
  userId        String   @map("user_id") @db.Uuid
  status        OrderStatus @default(PENDING)
  subtotal      Decimal  @db.Decimal(12, 2)
  discountAmount Decimal @default(0) @map("discount_amount") @db.Decimal(12, 2)
  totalAmount   Decimal  @map("total_amount") @db.Decimal(12, 2)
  currency      String   @db.Char(3)
  createdAt     DateTime @default(now()) @map("created_at") @db.Timestamptz(6)
  updatedAt     DateTime @updatedAt @map("updated_at") @db.Timestamptz(6)

  user       User        @relation(fields: [userId], references: [id], onDelete: Restrict)
  items      OrderItem[]
  payments   Payment[]

  @@index([userId, createdAt])
  @@index([status])
  @@map("orders")
}

enum OrderStatus {
  PENDING
  CONFIRMED
  PROCESSING
  COMPLETED
  CANCELLED
}
```

This is an illustrative starting point, not the complete Prisma schema. All remaining entities, relationships, constraints, and indexes must be implemented and validated before production use.

## 19. Data Security and Ownership

The database design must support the following security rules:

- A customer can only retrieve and modify their own website projects.
- A customer can only view their own orders and payments.
- A customer cannot assign themselves an administrator role.
- Administrative permissions must be checked by the backend.
- Website configurations must be validated before saving.
- Private assets must not be accessible through predictable public URLs.
- Payment events must be verified before transaction state changes.
- Administrative actions must be recorded where appropriate.
- Sensitive data must not be exposed in API responses or logs.

Database foreign keys establish relationships, but they do not replace application-level authorization.

## 20. Open Technical Decisions

The following points require confirmation before production implementation:

1. Final currency support and currency precision rules.
2. Whether one order can contain multiple templates and services in the first release.
3. Whether custom-development requests are included in the first MVP release.
4. Final payment provider and supported transaction/refund workflow.
5. Website version retention and restoration policy.
6. Asset retention and deletion policy.
7. Whether account deletion requires anonymization or a defined retention period.
8. Whether reviews and favorites are included in the initial marketplace release.
9. Whether subscriptions and custom domains are future features.

These decisions should be recorded as they are finalized. Do not implement optional future tables merely because they appear in this design.

## 21. Acceptance Criteria

- [ ] Main database entities are identified.
- [ ] MVP and future entities are clearly distinguished.
- [ ] Tables and their main columns are documented.
- [ ] Primary keys and foreign keys are defined.
- [ ] One-to-one, one-to-many, and many-to-many relationships are documented.
- [ ] Entity relationship diagram is included.
- [ ] Unique constraints are identified.
- [ ] Check constraints and validation rules are documented.
- [ ] Indexing strategy is defined.
- [ ] Website configuration and versioning are addressed.
- [ ] Template versioning and customer ownership are addressed.
- [ ] Orders, order items, payments, and payment events are defined.
- [ ] Financial data integrity requirements are documented.
- [ ] Asset relationships and storage metadata are defined.
- [ ] Security and deletion rules are documented.
- [ ] Prisma implementation conventions are included.
- [ ] The database design is consistent with the system architecture and requirements.
- [ ] Open decisions are recorded for future confirmation.

## 22. Conclusion

The Webify database will use PostgreSQL and Prisma with UUID identifiers, relational constraints, JSONB website configurations, and decimal financial values.

The schema separates user accounts, marketplace templates, customer websites, orders, payments, and administrative operations into clear data domains.

The MVP database should implement only the entities required by the approved first-release scope. Future features can extend the schema without introducing unnecessary complexity at the beginning of development.