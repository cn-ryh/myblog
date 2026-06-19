package com.blog.plugin.hello;

import com.blog.plugin.api.AdminMenuExtension;
import org.pf4j.Extension;

import java.util.List;

@Extension
public class HelloAdminMenuExtension implements AdminMenuExtension {

    @Override
    public List<AdminMenuItem> getMenuItems() {
        return List.of(
                new AdminMenuItem(
                        "hello-dashboard",
                        "Hello Dashboard",
                        "mdi-hand-wave",
                        "/admin/hello",
                        null
                )
        );
    }
}
