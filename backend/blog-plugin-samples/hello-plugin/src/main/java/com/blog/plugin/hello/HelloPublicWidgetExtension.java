package com.blog.plugin.hello;

import com.blog.plugin.api.PublicWidgetExtension;
import org.pf4j.Extension;

import java.util.List;

@Extension
public class HelloPublicWidgetExtension implements PublicWidgetExtension {

    @Override
    public List<PublicWidget> getWidgets() {
        return List.of(
                new PublicWidget(
                        "hello-greeting",
                        "Hello Greeting Widget",
                        Placement.SIDEBAR,
                        RenderMode.METADATA_ONLY,
                        "{\"type\":\"object\",\"properties\":{\"greeting\":{\"type\":\"string\",\"default\":\"Hello from Hello Plugin!\"}}}"
                )
        );
    }
}
