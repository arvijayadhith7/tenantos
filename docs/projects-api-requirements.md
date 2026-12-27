# TenantOS Projects API Requirements

**Status:** Draft – Pending Tenant Context Contract  
**Developer:** Hariram Prajapati  
**Branch:** feature/hariram

## 1. Module Overview

The Projects Module will provide tenant-scoped CRUD APIs for managing projects in TenantOS.

The module will use the existing Project Mongoose model:

`apps/api/src/tenant-models/project.model.ts`

## 2. API Endpoints

| Feature | Method | Endpoint |
|---|---|---|
| Create Project | POST | /api/v1/projects |
| Get All Projects | GET | /api/v1/projects |
| Get Project by ID | GET | /api/v1/projects/:id |
| Update Project | PATCH | /api/v1/projects/:id |
| Delete Project | DELETE | /api/v1/projects/:id |

## 3. Project Fields

- name: Required, 2–120 characters
- code: Required, uppercase, 2–30 characters
- description: Optional, maximum 2000 characters
- status: planning, active, on_hold, completed, cancelled
- priority: low, medium, high, urgent
- startDate: Optional date
- dueDate: Optional date
- createdBy: Authenticated user's ID, assigned by backend
- createdAt: Automatically generated
- updatedAt: Automatically generated

## 4. API Requirements

### Create Project
- Accept project details.
- Validate required fields.
- Assign createdBy from the authenticated user.
- Save the project in the current tenant database.
- Prevent duplicate project codes within the tenant.

### Get All Projects
- Return projects belonging only to the current tenant.
- Pagination and filtering can be added after team agreement.

### Get Project by ID
- Validate the project ID.
- Return the project only if it belongs to the current tenant.

### Update Project
- Allow updates to permitted project fields.
- Validate updated values.
- Prevent duplicate project codes.

### Delete Project
- Delete the requested project from the current tenant.
- Return an appropriate response if the project does not exist.

## 5. Tenant Isolation and Security

- All project operations must be tenant-scoped.
- Project data must never be accessed across tenants.
- Tenant database selection must follow the tenant-context contract provided by Akhilesh.
- The authenticated user must be used for createdBy.
- Client requests must not be allowed to choose another tenant's database.

## 6. Pending Team Decisions

The following details need confirmation:

- Tenant-context middleware and request-context structure.
- Dynamic tenant database connection method.
- Pagination and filtering format.
- Project deletion strategy.
- Date validation rules.
- Final route conventions.

## 7. Integration Status

The Project model has already been committed and pushed to feature/hariram.

Final CRUD implementation and integration will begin after Akhilesh provides the tenant-context contract.

**Current Task:** Prepare and review Projects API requirements only.