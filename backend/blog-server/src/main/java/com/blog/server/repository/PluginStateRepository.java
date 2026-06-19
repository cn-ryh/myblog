package com.blog.server.repository;

import com.blog.server.entity.PluginState;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface PluginStateRepository extends JpaRepository<PluginState, Long> {

    Optional<PluginState> findByPluginId(String pluginId);

    List<PluginState> findByStatusNot(PluginState.PluginStatus status);

    boolean existsByPluginId(String pluginId);
}
