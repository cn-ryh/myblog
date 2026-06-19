package com.blog.plugin.hello;

import com.blog.plugin.api.BlogPluginExtension;
import org.pf4j.Extension;
import org.pf4j.Plugin;
import org.pf4j.PluginWrapper;

public class HelloPlugin extends Plugin {

    public HelloPlugin(PluginWrapper wrapper) {
        super(wrapper);
    }

    @Extension
    public static class HelloPluginInfo implements BlogPluginExtension {

        @Override
        public String pluginId() {
            return "hello-plugin";
        }

        @Override
        public String displayName() {
            return "Hello Plugin";
        }

        @Override
        public String description() {
            return "A sample plugin demonstrating admin menu, public widget, action handler, settings schema, and post lifecycle hooks.";
        }
    }
}
