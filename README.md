# Extensible Personal Blog Platform

A personal blog platform with a Next.js + React + TypeScript frontend and a Java Spring Boot backend supporting plugins via PF4J.

## Features

- **Blog Engine**: Post creation, publishing, categories, tags, archives
- **Admin Console**: Content management, site settings, user authentication
- **Plugin System**: Extend functionality with JAR-based plugins
  - Admin menu contributions
  - Public widgets
  - Backend action endpoints
  - Post lifecycle hooks
  - Settings schemas

## Project Structure

```
/
├── frontend/                  # Next.js + React + TypeScript frontend
│   ├── src/
│   │   ├── app/              # Next.js App Router pages
│   │   ├── components/       # Shared components
│   │   ├── contexts/         # React Context providers
│   │   ├── lib/              # API client modules
│   │   ├── themes/           # Theme definitions
│   │   ├── types/            # TypeScript definitions
│   │   └── i18n/             # i18n translations
│   └── ...
├── backend/                   # Java Spring Boot backend
│   ├── pom.xml               # Parent Maven POM
│   ├── blog-plugin-api/      # Plugin API (stable extension points)
│   ├── blog-server/          # Spring Boot application
│   └── blog-plugin-samples/  # Sample plugins
│       └── hello-plugin/     # Hello World example plugin
├── docs/
│   ├── PROJECT_SPEC.md       # Product specification
│   ├── API_SPEC.md           # API documentation
│   ├── PLUGIN_SYSTEM_SPEC.md # Plugin system specification
│   └── PLUGIN_DEVELOPMENT.md # Plugin development guide
└── README.md
```

## Prerequisites

- Java 21+
- Node.js 18+
- Maven 3.8+

## Quick Start

### 1. Start the Backend

```bash
cd backend
mvn clean install -DskipTests -DfailIfNoTests=false
mvn -pl blog-server spring-boot:run -Dspring-boot.run.profiles=dev
```

The backend starts at `http://localhost:8080`.

Default admin credentials: `admin` / `admin123`

### 2. Start the Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend starts at `http://localhost:5173`.

### 3. Build the Sample Plugin

```bash
cd backend/blog-plugin-samples/hello-plugin
mvn clean package -DskipTests
```

Then upload the JAR at `target/hello-plugin-1.0.0.jar` via Admin → Plugins.

## Backend Configuration

### Application Properties

| Property | Default | Description |
|----------|---------|-------------|
| `blog.jwt.secret` | (required for prod) | JWT signing secret |
| `blog.jwt.expiration` | 86400000 | JWT expiration in ms (24h) |
| `blog.plugins.dir` | `./data/plugins` | Plugin directory |
| `spring.datasource.url` | (H2 memory) | Database URL |

### Profiles

- **dev** (default): H2 in-memory database, debug logging
- **prod**: PostgreSQL (configure via env vars)

### Production Environment Variables

| Variable | Description |
|----------|-------------|
| `BLOG_JWT_SECRET` | JWT signing secret (required; dev has a fallback default) |
| `SPRING_DATASOURCE_URL` | PostgreSQL JDBC URL |
| `SPRING_DATASOURCE_USERNAME` | DB username |
| `SPRING_DATASOURCE_PASSWORD` | DB password |

## Plugin Development

See [docs/PLUGIN_DEVELOPMENT.md](docs/PLUGIN_DEVELOPMENT.md) for the complete guide.

### Quick Plugin Checklist

1. Create a Maven project depending on `blog-plugin-api` (scope: provided)
2. Implement `BlogPluginExtension` (required)
3. Implement additional extension points (optional)
4. Add `plugin.properties` with PF4J metadata
5. Build JAR with Maven Jar Plugin (include manifest entries)
6. Upload via Admin → Plugins in the web UI

## API

See [docs/API_SPEC.md](docs/API_SPEC.md) for full API documentation.

### Public API

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/posts` | List published posts |
| GET | `/api/posts/{slug}` | Get post by slug |
| GET | `/api/posts/category/{slug}` | Posts by category |
| GET | `/api/posts/tag/{slug}` | Posts by tag |
| GET | `/api/categories` | List categories |
| GET | `/api/tags` | List tags |
| GET | `/api/archives` | Archive structure |
| GET | `/api/settings/public` | Public site settings |
| GET | `/api/plugins/widgets` | Plugin widgets |
| POST | `/api/plugins/{id}/actions/{key}` | Execute plugin action |

### Admin API (JWT required)

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/login` | Login |
| GET | `/api/auth/me` | Current user |
| GET/POST/PUT/DELETE | `/api/admin/posts/**` | Post CRUD |
| GET/POST/PUT/DELETE | `/api/admin/categories/**` | Category CRUD |
| GET/POST/PUT/DELETE | `/api/admin/tags/**` | Tag CRUD |
| GET/PUT | `/api/admin/settings` | Site settings |
| GET/POST | `/api/admin/plugins/**` | Plugin management |

## Tech Stack

### Backend

- Java 21
- Spring Boot 3.5.x
- Spring Data JPA
- Spring Security + JWT
- PF4J 3.12.0
- Flyway
- H2 (dev) / PostgreSQL (prod)

### Frontend

- Next.js 15 (App Router)
- React 19
- TypeScript
- React Context (global state)
- Tailwind CSS

## Security Notes

- The v1 plugin system trusts installed plugins — they run in the same JVM
- Only install plugins from trusted sources
- Plugin sandboxing (container/process isolation) is a future goal
- Admin JWT tokens expire after 24 hours by default
