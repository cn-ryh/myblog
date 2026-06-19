package com.blog.plugin.hello;

import com.blog.plugin.api.BlogContext;
import com.blog.plugin.api.PluginActionExtension;
import com.blog.plugin.api.PluginActionRequest;
import com.blog.plugin.api.PluginActionResponse;
import org.pf4j.Extension;

import java.util.Map;

@Extension
public class HelloActionExtension implements PluginActionExtension {

    @Override
    public String actionKey() {
        return "say-hello";
    }

    @Override
    public boolean isPublic() {
        return true;
    }

    @Override
    public PluginActionResponse execute(PluginActionRequest request, BlogContext context) {
        String name = request.getString("name");
        String greeting = name != null ? "Hello, " + name + "! (from Hello Plugin)" : "Hello from Hello Plugin!";

        String welcomeMessage = context.getConfigValue("welcomeMessage", String.class);
        if (welcomeMessage != null && !welcomeMessage.isBlank()) {
            greeting = welcomeMessage + " " + greeting;
        }

        return PluginActionResponse.ok(greeting, Map.of(
                "pluginId", "hello-plugin",
                "timestamp", java.time.LocalDateTime.now().toString()
        ));
    }
}
