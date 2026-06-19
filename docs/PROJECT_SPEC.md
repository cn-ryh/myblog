# Project Spec: Extensible Personal Blog Platform

## 1. Product Goal

Build a personal blog platform with a Next.js (React) frontend and Spring Boot backend.

The platform must support:

- Public blog reading
- Admin content management
- Site settings
- Authentication
- Plugin installation
- Plugin lifecycle management
- Plugin-based backend actions
- Plugin-based frontend metadata contributions

## 2. User Roles

### Visitor

Can:

- Read published posts
- Browse by category
- Browse by tag
- View archives
- See public plugin widgets

Cannot:

- Access admin APIs
- Modify content
- Install plugins

### Admin

Can:

- Log in
- Manage posts
- Manage categories
- Manage tags
- Update site settings
- Upload plugins
- Install plugins
- Enable/disable plugins
- Configure plugins
- Call plugin admin actions

## 3. Core Domain

### Post

Fields:

- id
- title
- slug
- summary
- content
- contentFormat: MARKDOWN | HTML
- coverImage
- status: DRAFT | PUBLISHED | ARCHIVED
- categoryId
- tagIds
- publishedAt
- createdAt
- updatedAt

### Category

Fields:

- id
- name
- slug
- description
- sortOrder

### Tag

Fields:

- id
- name
- slug

### SiteSetting

Fields:

- id
- key
- valueJson
- updatedAt

### PluginState

Fields:

- id
- pluginId
- pluginName
- version
- enabled
- installedPath
- installedAt
- lastStartedAt
- lastStoppedAt
- status
- errorMessage

### PluginConfig

Fields:

- id
- pluginId
- configJson
- updatedAt

### AuditLog

Fields:

- id
- actorUserId
- action
- targetType
- targetId
- detailJson
- createdAt

## 4. Backend Requirements

Use Spring Boot.

Required capabilities:

- REST API
- JWT authentication
- JPA persistence
- Flyway migrations
- Plugin runtime
- Global exception handling
- Unified API response format
- Basic audit logging

## 5. Frontend Requirements

The existing Next.js frontend must be adapted to use backend APIs.

Required frontend pages:

### Public

- Home
- Post list
- Post detail
- Category page
- Tag page
- Archive page
- About page
- Not found page

### Admin

- Login
- Dashboard
- Post management
- Category management
- Tag management
- Site settings
- Plugin management
- Plugin detail/configuration

## 6. Local Development

Expected local services:

- frontend: Next.js dev server
- backend: Spring Boot server
- database: H2 by default

Production profile should support PostgreSQL.

## 7. Non-Goals For v1

Do not implement these in v1 unless explicitly requested:

- Multi-tenant support
- Full visual CMS editor
- Payment system
- Comment moderation system
- Full plugin sandboxing
- Marketplace
- Distributed deployment
- Microservices architecture
