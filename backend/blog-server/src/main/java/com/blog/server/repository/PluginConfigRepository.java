package com.blog.server.repository;

import com.blog.server.entity.PluginConfig;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PluginConfigRepository extends JpaRepository<PluginConfig, Long> {

    Optional<PluginConfig> findByPluginId(String pluginId);

    void deleteByPluginId(String pluginId);
}
