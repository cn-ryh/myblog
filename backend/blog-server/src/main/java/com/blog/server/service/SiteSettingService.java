package com.blog.server.service;

import com.blog.server.dto.request.SiteSettingRequest;
import com.blog.server.dto.response.SiteSettingResponse;
import com.blog.server.entity.SiteSetting;
import com.blog.server.exception.BadRequestException;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.repository.SiteSettingRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class SiteSettingService {

    private final SiteSettingRepository siteSettingRepository;
    private final ObjectMapper objectMapper;

    public SiteSettingService(SiteSettingRepository siteSettingRepository, ObjectMapper objectMapper) {
        this.siteSettingRepository = siteSettingRepository;
        this.objectMapper = objectMapper;
    }

    public Map<String, String> getPublicSettings() {
        List<SiteSetting> settings = siteSettingRepository.findAll();
        Map<String, String> result = new LinkedHashMap<>();
        for (SiteSetting setting : settings) {
            result.put(setting.getSettingKey(), setting.getValueJson());
        }
        return result;
    }

    public Map<String, String> getAllSettings() {
        return getPublicSettings();
    }

    @Transactional
    public SiteSettingResponse update(SiteSettingRequest request) {
        // Validate that valueJson is valid JSON
        try {
            objectMapper.readTree(request.getValueJson());
        } catch (Exception e) {
            throw new BadRequestException("Setting value must be valid JSON");
        }

        SiteSetting setting = siteSettingRepository.findBySettingKey(request.getKey())
                .orElseGet(() -> {
                    SiteSetting newSetting = new SiteSetting();
                    newSetting.setSettingKey(request.getKey());
                    return newSetting;
                });

        setting.setValueJson(request.getValueJson());
        return SiteSettingResponse.fromEntity(siteSettingRepository.save(setting));
    }

    @Transactional
    public void delete(String key) {
        SiteSetting setting = siteSettingRepository.findBySettingKey(key)
                .orElseThrow(() -> new ResourceNotFoundException("SiteSetting", key));
        siteSettingRepository.delete(setting);
    }
}
