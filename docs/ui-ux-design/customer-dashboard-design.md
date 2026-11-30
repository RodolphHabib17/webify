# WEBIFY — CUSTOMER DASHBOARD DESIGN

**Project:** Webify  
**Document:** Customer Dashboard UI/UX Design  
**Version:** 1.0  
**Date:** November 30, 2026  
**Status:** Initial Draft — Pending UI/UX Review  
**Project Owner:** Rodolph Habib

---

## 1. Purpose

This document defines the UI/UX requirements for the Webify Customer Dashboard.

The dashboard provides authenticated customers with a central location to manage their website projects, purchased templates, orders, account information, and support requests.

The interface should be simple, organized, responsive, and consistent with the Webify design system.

## 2. Design Objectives

The customer dashboard should:

- Provide an overview of customer activity.
- Display website projects and their statuses.
- Allow customers to continue customizing their websites.
- Display order history and payment information.
- Provide access to individual project and order details.
- Allow customers to manage their account information.
- Provide access to support.
- Work across desktop, tablet, and mobile devices.

## 3. Target Users

The dashboard is intended for registered Webify customers, including:

- Small business owners.
- Entrepreneurs.
- Freelancers.
- Personal website owners.
- Customers purchasing website templates.
- Customers requesting custom website development.

## 4. Dashboard Navigation

The dashboard should provide consistent navigation.

### Main Navigation

- Overview
- My Websites
- My Orders
- Support
- Account Settings
- Log Out

### Navigation Requirements

- Clearly identify the active section.
- Provide consistent navigation across dashboard pages.
- Use a collapsible sidebar or navigation drawer on smaller screens.
- Keep important actions easy to access.
- Display the Webify logo and customer account information.

## 5. Dashboard Overview

### 5.1 Welcome Section

Display a personalized welcome message.

Example:

**Welcome back!**

Manage your websites, track your orders, and continue building your online presence.

### 5.2 Statistics Cards

Display summary information:

| Statistic | Description |
|---|---|
| My Websites | Number of customer website projects |
| Active Projects | Projects currently being processed or customized |
| Active Orders | Orders that are not yet completed or cancelled |
| Completed Orders | Successfully completed orders |

Statistics must be calculated from the customer's actual records.

### 5.3 Recent Activity

Display recent relevant events, such as:

- Order submitted.
- Payment confirmed.
- Website ready for customization.
- Website submitted for review.
- Website delivered.

Each activity item should include an understandable description and date.

### 5.4 Quick Actions

Possible actions include:

- Browse Templates.
- View My Websites.
- View My Orders.
- Contact Support.

Only show actions that are available and relevant to the customer.

## 6. My Websites / Projects

### 6.1 Purpose

This section allows customers to view and manage their website projects.

### 6.2 Website Cards

Each website card should display:

- Website thumbnail.
- Website name.
- Template name.
- Project status.
- Last updated date.
- Available actions.

### 6.3 Available Actions

Depending on project status and customer permissions:

- Customize Website.
- Preview Website.
- View Details.

### 6.4 Search and Filtering

Customers should be able to:

- Search by website or project name.
- Filter projects by status.
- Sort by last updated date.

### 6.5 Project Statuses

Proposed statuses:

| Status | Description |
|---|---|
| Awaiting Setup | Website setup has not been completed |
| Ready to Customize | Customer can begin customization |
| In Progress | Customer is editing the website |
| Submitted for Review | Customer submitted the website |
| Processing | Website is being processed |
| Delivered | Website delivery is complete |

Actual status names and transitions must be aligned with the approved order workflow.

### 6.6 Empty State

If the customer has no website projects, display:

**No websites yet**

You have not started a website project. Explore our templates and find the right design for your needs.

Button: Explore Templates.

## 7. My Orders

### 7.1 Purpose

This section allows customers to view their purchases and track order progress.

### 7.2 Orders Table

Display:

| Field | Description |
|---|---|
| Order ID | Unique order reference |
| Template or Service | Purchased product or service |
| Order Date | Date the order was created |
| Amount | Total order amount |
| Payment Status | Current payment status |
| Order Status | Current order progress |
| Action | View order details |

### 7.3 Payment Statuses

Proposed payment statuses:

- Pending.
- Paid.
- Failed.
- Refunded, if supported.

### 7.4 Order Statuses

Proposed order statuses:

- Pending.
- Confirmed.
- Processing.
- Completed.
- Cancelled.

The order and payment statuses must remain separate because an order's processing progress is not identical to its payment state.

### 7.5 Search and Filtering

Customers should be able to:

- Search by order ID.
- Filter by order status.
- Filter by payment status.
- Sort by order date.

### 7.6 Empty State

If the customer has no orders, display:

**No orders yet**

Your purchases will appear here when you select a template or service.

Button: Explore Templates.

## 8. Project and Order Details

### 8.1 Purpose

The details screen provides complete information about a selected project or order.

### 8.2 Project Information

Display:

- Project name.
- Project reference.
- Selected template or service.
- Creation date.
- Last updated date.
- Current project status.

### 8.3 Progress Tracker

Proposed workflow:

1. Order submitted.
2. Payment confirmed.
3. Website customization.
4. Submitted for review.
5. Website delivery.

The tracker must reflect the actual workflow and must not mark incomplete steps as completed.

Some custom-development projects may require a different progress workflow.

### 8.4 Order Summary

Display:

- Order number.
- Purchased template or service.
- Amount.
- Payment status.
- Order status.

### 8.5 Available Actions

Depending on permissions and current status:

- Customize Website.
- Preview Website.
- View Order Information.
- Contact Support.

The dashboard must not allow customers to bypass payment, approval, or delivery requirements.

## 9. Account Settings

### 9.1 Purpose

Allow customers to manage their personal account information and preferences.

### 9.2 Profile Information

Fields:

- Full Name.
- Email Address.
- Phone Number.
- Business Name (optional).

### 9.3 Security Settings

Include:

- Change Password.
- Current Password.
- New Password.
- Confirm New Password.

Sensitive security operations must require appropriate verification.

### 9.4 Preferences

Possible settings:

- Preferred Language.
- Email Notifications.
- Relevant Account Notifications.

The interface should support Arabic and English language preferences when localization is available.

### 9.5 Account Actions

Provide:

- Save Changes.
- Cancel Changes.
- Request Account Deletion.

Account deletion requests must follow the platform's applicable security, legal, and data-retention processes.

## 10. Support Access

The dashboard should provide a way for customers to contact Webify.

Possible support options:

- Submit a support request.
- View existing support requests.
- View support request status.
- Access contact information.

Support functionality may be implemented in a separate feature, but the dashboard should provide a clear entry point.

## 11. Main Customer User Flow

1. Customer visits Webify.
2. Customer logs in.
3. System authenticates the customer.
4. System verifies the customer's account access.
5. Customer enters the dashboard.
6. Customer reviews dashboard information.
7. Customer opens My Websites or My Orders.
8. Customer selects a project or order.
9. System displays the relevant details.
10. Customer performs an available action.
11. System validates permissions and processes the request.
12. Dashboard displays the updated information.

## 12. Responsive Design

### Desktop

- Use a sidebar for dashboard navigation.
- Display statistics cards in a row.
- Use tables for order information.
- Display website projects in a multi-column grid.

### Tablet

- Allow the sidebar to collapse.
- Adjust the number of dashboard cards.
- Adapt tables to available screen width.
- Maintain readable project cards.

### Mobile

- Use a navigation drawer or compact navigation.
- Stack dashboard statistics vertically or in a compact grid.
- Display project cards in a single column.
- Convert wide tables into readable cards or responsive layouts.
- Ensure buttons and form controls are touch-friendly.
- Keep important actions visible and accessible.

## 13. Accessibility and Localization

The customer dashboard should:

- Follow WCAG 2.2 Level AA as an accessibility target.
- Use semantic page structure.
- Provide accessible labels.
- Support keyboard navigation.
- Display visible focus states.
- Maintain sufficient color contrast.
- Provide meaningful text alternatives for images.
- Avoid relying only on colors to communicate statuses.
- Support English LTR and Arabic RTL layouts.

## 14. Security and Permissions

Requirements:

- Customers must authenticate before accessing the dashboard.
- Customers must only access their own websites, orders, and account information.
- Ownership checks must be enforced by the backend.
- Sensitive account changes must require appropriate verification.
- Customer data must not be exposed to other customers.
- Session expiration must be handled securely.
- Important account and project operations should be logged where appropriate.

Hiding an interface element is not a substitute for backend authorization.

## 15. Error and Empty States

The dashboard should handle:

- No website projects.
- No orders.
- No search results.
- Failed data loading.
- Network interruption.
- Expired authentication session.
- Unauthorized project access.
- Failed account updates.

Messages should explain the problem and provide a useful next step.

## 16. Design Consistency

All dashboard screens must follow the Webify design system.

Requirements:

- Reuse navigation components.
- Use consistent typography and colors.
- Maintain consistent card and table styles.
- Apply standard spacing.
- Use consistent status badges.
- Provide consistent buttons and form controls.
- Support responsive layouts.
- Maintain Arabic RTL and English LTR compatibility.

## 17. Proposed Interface Components

| Component | Responsibility |
|---|---|
| CustomerSidebar | Dashboard navigation |
| DashboardHeader | Welcome message and account actions |
| StatisticsCard | Summary information |
| RecentActivity | Customer activity history |
| WebsiteProjectCard | Display website projects |
| OrdersTable | Display order history |
| ProjectProgress | Display project progress |
| OrderSummary | Display order information |
| AccountProfileForm | Manage profile details |
| SecuritySettings | Manage password settings |
| EmptyState | Display empty data messages |
| StatusBadge | Display project and order statuses |

These are logical design components. Final implementation boundaries may change during development.

## 18. Acceptance Criteria

- [ ] Customer dashboard overview designed.
- [ ] Dashboard navigation designed.
- [ ] Statistics cards designed.
- [ ] Recent activity section designed.
- [ ] Quick actions designed.
- [ ] My Websites / Projects screen designed.
- [ ] Website project cards designed.
- [ ] Project search and filtering designed.
- [ ] My Orders screen designed.
- [ ] Orders table and status indicators designed.
- [ ] Project and Order Details screen designed.
- [ ] Project progress tracker designed.
- [ ] Account Settings screen designed.
- [ ] Support access included.
- [ ] Empty, loading, and error states considered.
- [ ] Desktop and mobile layouts designed.
- [ ] Designs follow the Webify design system.
- [ ] Customer ownership and access requirements considered.
- [ ] Arabic RTL and English LTR requirements considered.

## 19. Conclusion

The Webify Customer Dashboard provides customers with a central place to manage their website projects, purchases, and account information.

The design should make it easy to understand project progress, continue website customization, track orders, and manage account settings.

This document will guide the Figma wireframes, detailed UI designs, and future frontend implementation.

**End of Document**