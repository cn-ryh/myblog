# API Specification

## Base URL

- Development: `http://localhost:8080/api`
- Production: Configured via `VITE_API_BASE_URL`

## Unified Response Format

All API responses follow the `ApiResponse<T>` wrapper:

```json
{
  "success": true,
  "data": { ... },
  "error": null,
  "requestId": "a1b2c3d4",
  "timestamp": "2026-06-19T10:00:00"
}
```

On error:

```json
{
  "success": false,
  "data": null,
  "error": {
    "code": "NOT_FOUND",
    "message": "Post not found: my-post",
    "details": null
  },
  "requestId": "e5f6g7h8",
  "timestamp": "2026-06-19T10:00:00"
}
```

## Authentication

### POST /api/auth/login

Authenticate and receive a JWT token.

Request:
```json
{
  "username": "admin",
  "password": "admin123"
}
```

Response (200):
```json
{
  "success": true,
  "data": {
    "token": "eyJhbGciOiJIUzI1NiJ9...",
    "username": "admin",
    "displayName": "Admin",
    "role": "ADMIN"
  }
}
```

### GET /api/auth/me

Get current user info. Requires `Authorization: Bearer <token>` header.

Response (200):
```json
{
  "success": true,
  "data": {
    "username": "admin",
    "displayName": "Admin",
    "role": "ADMIN"
  }
}
```

## Public API

### Posts

#### GET /api/posts?page=0&size=10

List published posts (paginated).

Response:
```json
{
  "success": true,
  "data": {
    "items": [
      {
        "id": 1,
        "title": "My First Post",
        "slug": "my-first-post",
        "summary": "A brief summary...",
        "coverImage": null,
        "status": "PUBLISHED",
        "category": { "id": 1, "name": "Tech", "slug": "tech" },
        "tags": [
          { "id": 1, "name": "java", "slug": "java" }
        ],
        "publishedAt": "2026-06-19T10:00:00",
        "createdAt": "2026-06-19T09:00:00"
      }
    ],
    "page": 0,
    "size": 10,
    "total": 1,
    "totalPages": 1
  }
}
```

#### GET /api/posts/{slug}

Get single published post by slug.

#### GET /api/posts/category/{slug}?page=0&size=10

List published posts by category slug.

#### GET /api/posts/tag/{slug}?page=0&size=10

List published posts by tag slug.

### Categories

#### GET /api/categories

List all categories.

#### GET /api/categories/{slug}

Get single category by slug.

### Tags

#### GET /api/tags

List all tags.

### Archives

#### GET /api/archives

Get archive structure grouped by year and month.

Response:
```json
{
  "success": true,
  "data": {
    "years": [
      {
        "year": 2026,
        "months": [
          { "month": 6, "count": 3 },
          { "month": 5, "count": 1 }
        ]
      }
    ]
  }
}
```

### Site Settings

#### GET /api/settings/public

Get public site settings (title, description, etc.).

Response:
```json
{
  "success": true,
  "data": {
    "site_title": "My Blog",
    "site_description": "A personal blog"
  }
}
```

### Plugin Widgets

#### GET /api/plugins/widgets

Get public widgets contributed by enabled plugins.

### Plugin Actions

#### POST /api/plugins/{pluginId}/actions/{actionKey}

Execute a plugin action. Public actions don't require authentication.

## Admin API (requires JWT)

All admin endpoints require `Authorization: Bearer <token>`.

### Posts

#### GET /api/admin/posts?page=0&size=10

List all posts (including drafts and archived).

#### GET /api/admin/posts/{id}

Get single post by ID.

#### POST /api/admin/posts

Create a new post.

Request:
```json
{
  "title": "New Post",
  "summary": "Summary text",
  "content": "# Markdown content",
  "contentFormat": "MARKDOWN",
  "coverImage": null,
  "status": "DRAFT",
  "categoryId": 1,
  "tagIds": [1, 2]
}
```

#### PUT /api/admin/posts/{id}

Update an existing post.

#### DELETE /api/admin/posts/{id}

Delete a post.

### Categories

#### GET /api/admin/categories

List all categories.

#### POST /api/admin/categories

Create category.

Request:
```json
{
  "name": "Technology",
  "slug": "technology",
  "description": "Tech-related posts"
}
```

#### PUT /api/admin/categories/{id}

Update category.

#### DELETE /api/admin/categories/{id}

Delete category.

### Tags

#### GET /api/admin/tags

List all tags.

#### POST /api/admin/tags

Create tag.

```json
{
  "name": "Java",
  "slug": "java"
}
```

#### PUT /api/admin/tags/{id}

Update tag.

#### DELETE /api/admin/tags/{id}

Delete tag.

### Site Settings

#### GET /api/admin/settings

Get all site settings.

#### PUT /api/admin/settings

Update site settings.

```json
{
  "key": "site_title",
  "valueJson": "\"My Blog\""
}
```

### Plugin Management

#### GET /api/admin/plugins

List all plugins.

#### GET /api/admin/plugins/{pluginId}

Get plugin details.

#### POST /api/admin/plugins/install

Install a plugin (multipart form upload with `file` field).

#### POST /api/admin/plugins/{pluginId}/enable

Enable/start a plugin.

#### POST /api/admin/plugins/{pluginId}/disable

Disable/stop a plugin.

#### DELETE /api/admin/plugins/{pluginId}

Uninstall a plugin.

#### GET /api/admin/plugins/{pluginId}/config

Get plugin configuration JSON.

#### PUT /api/admin/plugins/{pluginId}/config

Update plugin configuration.

```json
{
  "configJson": "{\"key\": \"value\"}"
}
```

#### GET /api/admin/plugins/{pluginId}/schema

Get plugin settings schema JSON.

#### GET /api/admin/plugins/menus

Get admin menu items contributed by enabled plugins.

## Error Codes

| HTTP Status | Code | Description |
|-------------|------|-------------|
| 400 | BAD_REQUEST | Validation or bad request |
| 401 | UNAUTHORIZED | Authentication required |
| 403 | FORBIDDEN | Insufficient permissions |
| 404 | NOT_FOUND | Resource not found |
| 500 | INTERNAL_ERROR | Server error |
| 400 | PLUGIN_ERROR | Plugin-related error |
