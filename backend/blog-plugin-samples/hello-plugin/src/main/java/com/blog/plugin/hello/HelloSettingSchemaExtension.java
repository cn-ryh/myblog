package com.blog.plugin.hello;

import com.blog.plugin.api.PluginSettingSchemaExtension;
import org.pf4j.Extension;

@Extension
public class HelloSettingSchemaExtension implements PluginSettingSchemaExtension {

    @Override
    public String getSettingsSchema() {
        return """
                {
                  "type": "object",
                  "properties": {
                    "welcomeMessage": {
                      "type": "string",
                      "title": "Welcome Message",
                      "description": "A custom welcome message prefix for the hello action.",
                      "default": ""
                    },
                    "enableGreetingWidget": {
                      "type": "boolean",
                      "title": "Enable Greeting Widget",
                      "description": "Show the greeting widget on public pages.",
                      "default": true
                    }
                  }
                }
                """;
    }

    @Override
    public String getDefaultConfig() {
        return """
                {
                  "welcomeMessage": "",
                  "enableGreetingWidget": true
                }
                """;
    }
}
