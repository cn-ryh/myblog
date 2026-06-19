package com.blog.server.config;

import com.blog.server.plugin.BlogPluginManager;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

import java.nio.file.Path;

@Configuration
public class PluginManagerConfig {

    @Value("${blog.plugins.dir:data/plugins}")
    private String pluginsDir;

    @Bean
    public BlogPluginManager pluginManager() {
        return new BlogPluginManager(Path.of(pluginsDir));
    }
}
