package com.blog.plugin.hello;

import com.blog.plugin.api.PostLifecycleExtension;
import com.blog.plugin.api.PostSnapshot;
import org.pf4j.Extension;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

@Extension
public class HelloPostLifecycleExtension implements PostLifecycleExtension {

    private static final Logger log = LoggerFactory.getLogger(HelloPostLifecycleExtension.class);

    @Override
    public void beforePublish(PostSnapshot post) {
        log.info("[HelloPlugin] Before publish: post #{} - \"{}\"", post.getId(), post.getTitle());
    }

    @Override
    public void afterPublish(PostSnapshot post) {
        log.info("[HelloPlugin] After publish: post #{} - \"{}\" has been published!", post.getId(), post.getTitle());
    }

    @Override
    public void afterUpdate(PostSnapshot post) {
        log.info("[HelloPlugin] After update: post #{} - \"{}\"", post.getId(), post.getTitle());
    }

    @Override
    public void afterDelete(PostSnapshot post) {
        log.info("[HelloPlugin] After delete: post #{} - \"{}\" has been deleted.", post.getId(), post.getTitle());
    }
}
