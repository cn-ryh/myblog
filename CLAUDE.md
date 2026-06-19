# CLAUDE.md

## Project Identity

This repository is a personal blog platform with:

- Next.js + React + TypeScript frontend
- Java Spring Boot backend
- Plugin-based extension system
- Admin console for content and plugin management

The goal is not only to build a blog, but to build a maintainable extensible blog platform.

## Default Decisions

Use these defaults unless the user explicitly overrides them:

- Java: 21
- Spring Boot: 3.5.x
- Build tool: Maven
- Backend architecture: layered architecture
- Database: H2 for local development, PostgreSQL for production
- Migration: Flyway
- Plugin framework: PF4J
- Authentication: Spring Security + JWT
- Frontend: Next.js 15 + React 19 + TypeScript
- State management: React Context
- Routing: Next.js App Router
- API style: REST JSON

## Backend Architecture Rules

Use layered architecture:

```text
controller -> service -> repository
             service -> plugin runtime
             service -> domain model
```

Rules:

* Controllers must not contain business logic.
* Services must contain business logic.
* Repositories must only handle persistence.
* Entity classes must not be exposed directly in public API responses.
* Use DTOs for request and response bodies.
* Use validation annotations on request DTOs.
* Use a global exception handler.
* Use a unified API response format.
* Avoid circular dependencies.
* Keep plugin API stable and minimal.

## Plugin Architecture Rules

The plugin system is a trusted-plugin system in v1.

Plugins are Java jar files loaded by the backend using PF4J.

Important rules:

* Plugins depend on `blog-plugin-api`.
* Plugins must not depend on `blog-server` internals.
* Plugins must not directly register arbitrary Spring MVC controllers.
* Plugin HTTP-like functionality must go through the unified action dispatcher:
  `/api/plugins/{pluginId}/actions/{actionKey}`
* Plugin frontend contribution must be metadata-driven:
  menu items, widgets, setting schema, route hints.
* Plugin settings must be stored by the host application.
* Plugin lifecycle state must be stored in the database.
* Plugin install/start/stop/delete actions require admin permission.

Security note:

* v1 plugin system only supports trusted plugins.
* Do not claim that JVM plugins are fully sandboxed.
* For untrusted third-party plugins, future architecture should use isolated process/container execution.

## Frontend Rules

* Use TypeScript.
* Keep API calls in a dedicated API layer.
* Do not hardcode backend URLs. Use `NEXT_PUBLIC_API_BASE_URL`.
* Use Next.js App Router (`app/` directory) for routing.
* Use React Context for global state management.
* Public blog pages must handle backend errors gracefully.
* Admin pages require authentication.
* Plugin UI must be metadata-driven where practical.
* Avoid rewriting the entire frontend unless necessary.

## Development Workflow

Before major implementation:

1. Inspect the current project.
2. Summarize current structure.
3. Propose a concrete file-change plan.
4. Then implement.

After changes:

* Run backend tests.
* Run frontend build.
* Fix compile errors.
* Update README and docs.

## Quality Bar

The project is considered acceptable only if:

* Backend starts locally.
* Frontend builds.
* API contracts are documented.
* Plugin installation flow is implemented.
* A sample plugin exists.
* Documentation explains how to write a new plugin.