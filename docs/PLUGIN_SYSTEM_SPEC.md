# Plugin System Spec

## 1. Plugin System Goal

The blog platform must support installable extensions.

A plugin can contribute:

- Admin menu items
- Public widgets
- Setting schema
- Backend actions
- Post lifecycle hooks

The plugin system should be simple enough for a single developer to write plugins later.

## 2. Plugin Framework

Use PF4J.

The host application owns:

- Plugin installation
- Plugin discovery
- Plugin loading
- Plugin start/stop/delete lifecycle
- Plugin configuration storage
- Plugin action dispatch
- Security enforcement

Plugins own:

- Extension implementations
- Plugin metadata
- Optional default settings
- Optional public widget metadata
- Optional backend action handlers

## 3. Module Boundary

### blog-plugin-api

This module defines public interfaces shared by host and plugins.

It must not depend on:

- blog-server internal classes
- JPA entities
- Spring MVC controllers
- Repository implementations

It may depend on:

- PF4J
- Jackson annotations if necessary
- Jakarta validation only if necessary

### blog-server

This module implements:

- Spring Boot app
- REST APIs
- Security
- Plugin manager integration
- Database persistence
- Plugin action dispatcher
- Plugin config service

### plugin modules

Plugins depend on:

- blog-plugin-api
- PF4J annotations

Plugins must not depend on:

- blog-server internals

## 4. Extension Points

### BlogPluginExtension

Base marker extension.

Expected methods:

- `String pluginId()`
- `String displayName()`
- `String description()`

### AdminMenuExtension

Allows a plugin to contribute admin menu metadata.

Expected output:

- menu key
- display title
- icon
- route path
- required permission

### PublicWidgetExtension

Allows a plugin to contribute public-facing widget metadata.

Expected output:

- widget key
- display title
- placement
- props schema
- render mode

v1 render modes:

- METADATA_ONLY
- IFRAME
- REMOTE_COMPONENT_PLACEHOLDER

Do not implement a complex remote frontend module system in v1.

### PostLifecycleExtension

Hooks:

- beforePublish
- afterPublish
- afterUpdate
- afterDelete

The hook receives a safe PostSnapshot DTO, not the JPA entity.

### PluginActionExtension

Allows plugin backend logic to be called through:

```text
POST /api/plugins/{pluginId}/actions/{actionKey}
````

Expected method shape:

```java
PluginActionResponse execute(PluginActionRequest request, BlogContext context);
```

### PluginSettingSchemaExtension

Allows plugin to expose configuration schema.

Use JSON-schema-like metadata.

## 5. Plugin Installation

Admin uploads a plugin jar.

The host must:

1. Validate file extension.
2. Validate size limit.
3. Store the file under `data/plugins`.
4. Load plugin metadata.
5. Persist PluginState.
6. Start plugin only when admin enables it.
7. Record audit log.

## 6. Plugin Lifecycle

Supported lifecycle actions:

* install
* enable
* disable
* uninstall
* reload

Status values:

* INSTALLED
* ENABLED
* DISABLED
* FAILED
* DELETED

## 7. Plugin Configuration

Each plugin can expose a setting schema.

Host stores plugin configuration as JSON.

Rules:

* Configuration is edited through admin UI.
* Configuration is persisted by pluginId.
* Plugin reads config through BlogContext.
* Plugin must not directly access host database.

## 8. Plugin Action Dispatch

All plugin backend actions go through one controlled dispatcher.

Endpoint:

```text
POST /api/plugins/{pluginId}/actions/{actionKey}
```

Security:

* Public actions must be explicitly marked public by plugin metadata.
* Admin actions require JWT admin permission.
* Default action visibility is admin-only.

## 9. Security Boundary

v1 assumes trusted plugins.

Important warning:

Java plugins loaded into the same JVM can execute arbitrary code with the process permissions.

Therefore:

* Only admins can install plugins.
* Only trusted plugin jars should be installed.
* This system is not a malware sandbox.
* Future untrusted plugin support requires process isolation, container isolation, or remote plugin execution.

## 10. Sample Plugin

Create `hello-plugin`.

It must demonstrate:

* Admin menu contribution
* Public widget contribution
* Action handler
* Setting schema
* Post publish hook

Suggested action:

```text
POST /api/plugins/hello-plugin/actions/say-hello
```

Response:

```json
{
  "message": "Hello from plugin"
}
```

````

---

## 5. `docs/API_SPEC.md`

```md
# API Spec

## 1. API Conventions

Base URL:

```text
/api
````

Response format:

```json
{
  "success": true,
  "data": {},
  "error": null,
  "requestId": "string",
  "timestamp": "2026-01-01T00:00:00Z"
}
```

Error format:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Invalid request",
    "details": {}
  },
  "requestId": "string",
  "timestamp": "2026-01-01T00:00:00Z"
}
```