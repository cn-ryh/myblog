# Plugin Development Guide

## Overview

This blog platform supports plugins via PF4J (Plugin Framework for Java). Plugins are JAR files that extend the blog platform's functionality.

**Important**: The v1 plugin system is a **trusted-plugin system**. It does NOT provide full sandbox isolation. Only install plugins from trusted sources.

## Architecture

```
                  blog-server (Spring Boot)
                        |
              BlogPluginManager (PF4J)
                   /    |     \
          plugin-a.jar  plugin-b.jar  plugin-c.jar
                        |
                blog-plugin-api.jar
                   (stable API)
```

- Plugins depend on `blog-plugin-api` only
- Plugins must NOT depend on `blog-server` internals
- Plugins must NOT register arbitrary Spring MVC controllers
- Plugin HTTP-like functionality goes through the unified action dispatcher

## Available Extension Points

### 1. BlogPluginExtension (Base)

All plugins must implement this interface:

```java
public class MyPluginExtension implements BlogPluginExtension {
    @Override
    public String pluginId() { return "my-plugin"; }

    @Override
    public String displayName() { return "My Plugin"; }

    @Override
    public String description() { return "Does something useful"; }
}
```

### 2. AdminMenuExtension

Contribute menu items to the admin console sidebar:

```java
public class MyAdminMenu implements AdminMenuExtension {
    @Override
    public List<AdminMenuItem> getMenuItems() {
        return List.of(new AdminMenuItem("my-page", "My Page", "chart-bar", "/admin/my-page", null));
    }
}
```

**AdminMenuItem fields:**
- `key` - unique identifier
- `title` - display text
- `icon` - CSS class or icon name
- `routePath` - frontend route path (must match a Vue route)
- `parentKey` - for submenus, the parent menu key (null for top-level)

### 3. PublicWidgetExtension

Add widgets to public pages (sidebar, footer, etc.):

```java
public class MyWidget implements PublicWidgetExtension {
    @Override
    public List<PublicWidget> getWidgets() {
        return List.of(new PublicWidget(
            "my-greeting",
            "Hello Widget",
            Placement.SIDEBAR,
            RenderMode.METADATA_ONLY,
            "{}"
        ));
    }
}
```

**Placement:** `SIDEBAR`, `FOOTER`, `HEADER`, `CONTENT_TOP`, `CONTENT_BOTTOM`

**RenderMode:**
- `METADATA_ONLY` - frontend renders based on propsSchema
- `IFRAME` - renders content in an iframe
- `REMOTE_COMPONENT_PLACEHOLDER` - future use for dynamic component loading

### 4. PluginActionExtension

Expose backend actions callable via API:

```java
@Component
public class MyAction implements PluginActionExtension {
    @Override
    public String actionKey() { return "say-hello"; }

    @Override
    public boolean isPublic() { return true; }

    @Override
    public PluginActionResponse execute(PluginActionRequest request, BlogContext context) {
        String name = request.getString("name", "World");
        return PluginActionResponse.ok("Hello, " + name + "!");
    }
}
```

Actions are called via `POST /api/plugins/{pluginId}/actions/{actionKey}`.

### 5. PostLifecycleExtension

React to post lifecycle events:

```java
public class MyPostHook implements PostLifecycleExtension {
    @Override
    public void beforePublish(PostSnapshot post) {
        // Called before a post transitions to PUBLISHED
    }

    @Override
    public void afterPublish(PostSnapshot post) {
        // Called after a post becomes PUBLISHED
    }

    @Override
    public void afterUpdate(PostSnapshot post) {
        // Called after any post update
    }

    @Override
    public void afterDelete(PostSnapshot post) {
        // Called after a post is deleted
    }
}
```

### 6. PluginSettingSchemaExtension

Provide configuration schema and defaults:

```java
public class MySettings implements PluginSettingSchemaExtension {
    @Override
    public String getSettingsSchema() {
        return """
        {
            "type": "object",
            "properties": {
                "welcomeMessage": {
                    "type": "string",
                    "title": "Welcome Message",
                    "default": "Hello, World!"
                },
                "enableGreetingWidget": {
                    "type": "boolean",
                    "title": "Enable Greeting Widget",
                    "default": true
                }
            }
        }
        """;
    }

    @Override
    public String getDefaultConfig() {
        return "{\"welcomeMessage\": \"Hello, World!\", \"enableGreetingWidget\": true}";
    }
}
```

## BlogContext

The `BlogContext` provides read-only access to the host application:

```java
public interface BlogContext {
    String getPluginConfig();
    String getConfigValue(String key);
    boolean isAdmin();
    String currentUsername();
}
```

## Plugin Project Setup

### Directory Structure

```
my-plugin/
  pom.xml
  src/main/java/com/blog/plugin/myplugin/
    MyPlugin.java              (PF4J Plugin class)
    MyPluginExtension.java     (BlogPluginExtension implementation)
    MyAdminMenuExtension.java  (optional)
    MyActionExtension.java     (optional)
    MyWidgetExtension.java     (optional)
    ...
  src/main/resources/
    plugin.properties
```

### pom.xml

```xml
<?xml version="1.0" encoding="UTF-8"?>
<project xmlns="http://maven.apache.org/POM/4.0.0"
         xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"
         xsi:schemaLocation="http://maven.apache.org/POM/4.0.0
         https://maven.apache.org/xsd/maven-4.0.0.xsd">
    <modelVersion>4.0.0</modelVersion>

    <groupId>com.blog.plugin</groupId>
    <artifactId>my-plugin</artifactId>
    <version>1.0.0</version>
    <packaging>jar</packaging>

    <dependencies>
        <dependency>
            <groupId>com.blog</groupId>
            <artifactId>blog-plugin-api</artifactId>
            <version>1.0.0</version>
            <scope>provided</scope>
        </dependency>
        <dependency>
            <groupId>org.pf4j</groupId>
            <artifactId>pf4j</artifactId>
            <version>3.12.0</version>
            <scope>provided</scope>
        </dependency>
        <dependency>
            <groupId>org.slf4j</groupId>
            <artifactId>slf4j-api</artifactId>
            <version>2.0.13</version>
            <scope>provided</scope>
        </dependency>
    </dependencies>

    <build>
        <plugins>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-compiler-plugin</artifactId>
                <version>3.13.0</version>
                <configuration>
                    <source>21</source>
                    <target>21</target>
                </configuration>
            </plugin>
            <plugin>
                <groupId>org.apache.maven.plugins</groupId>
                <artifactId>maven-jar-plugin</artifactId>
                <configuration>
                    <archive>
                        <manifestEntries>
                            <Plugin-Id>${project.artifactId}</Plugin-Id>
                            <Plugin-Version>${project.version}</Plugin-Version>
                            <Plugin-Provider>${project.groupId}</Plugin-Provider>
                            <Plugin-Class>com.blog.plugin.myplugin.MyPlugin</Plugin-Class>
                        </manifestEntries>
                    </archive>
                </configuration>
            </plugin>
        </plugins>
    </build>
</project>
```

### plugin.properties

```properties
plugin.id=my-plugin
plugin.class=com.blog.plugin.myplugin.MyPlugin
plugin.version=1.0.0
plugin.provider=com.blog.plugin
plugin.description=A sample plugin
```

## Installing a Plugin

1. Build the plugin JAR: `mvn package -DskipTests`
2. Go to Admin → Plugins in the web UI
3. Upload the JAR file and click Install
4. Click Enable to start the plugin

Or via API:

```
POST /api/admin/plugins/install (multipart: file=@my-plugin.jar)
POST /api/admin/plugins/my-plugin/enable
```

## Security Notes

- The v1 plugin system is designed for **trusted plugins only**
- Plugins run in the same JVM as the host application
- A malicious plugin can:
  - Access any Java API available on the classpath
  - Read/write files accessible to the host process
  - Make network connections
  - Access the database via JDBC
- For untrusted third-party plugins, future versions should use:
  - Isolated process execution
  - Container sandboxing (e.g., Docker)
  - Resource quotas and restrictions

## Best Practices

1. Keep plugin API dependencies to `provided` scope
2. Do not depend on `blog-server` or other internal modules
3. Use the `PluginActionExtension` for backend logic, not Spring MVC controllers
4. Provide a settings schema for configurable plugins
5. Handle errors gracefully in action handlers
6. Log with SLF4J, not System.out
7. Clean up resources when the plugin is stopped
