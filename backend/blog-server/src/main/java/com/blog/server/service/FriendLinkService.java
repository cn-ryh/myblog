package com.blog.server.service;

import com.blog.server.dto.request.FriendLinkRequest;
import com.blog.server.dto.response.FriendLinkResponse;
import com.blog.server.entity.FriendLink;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.repository.FriendLinkRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class FriendLinkService {

    private final FriendLinkRepository friendLinkRepository;

    public FriendLinkService(FriendLinkRepository friendLinkRepository) {
        this.friendLinkRepository = friendLinkRepository;
    }

    public List<FriendLinkResponse> getAll() {
        return friendLinkRepository.findAllByOrderBySortOrderAscCreatedAtDesc()
                .stream()
                .map(FriendLinkResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public FriendLinkResponse getById(Long id) {
        FriendLink link = friendLinkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FriendLink", id));
        return FriendLinkResponse.fromEntity(link);
    }

    @Transactional
    public FriendLinkResponse create(FriendLinkRequest request) {
        FriendLink link = new FriendLink();
        link.setName(request.getName());
        link.setUrl(request.getUrl());
        link.setAvatar(request.getAvatar());
        link.setDescription(request.getDescription());
        link.setSortOrder(request.getSortOrder());
        link = friendLinkRepository.save(link);
        return FriendLinkResponse.fromEntity(link);
    }

    @Transactional
    public FriendLinkResponse update(Long id, FriendLinkRequest request) {
        FriendLink link = friendLinkRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("FriendLink", id));
        link.setName(request.getName());
        link.setUrl(request.getUrl());
        link.setAvatar(request.getAvatar());
        link.setDescription(request.getDescription());
        link.setSortOrder(request.getSortOrder());
        link = friendLinkRepository.save(link);
        return FriendLinkResponse.fromEntity(link);
    }

    @Transactional
    public void delete(Long id) {
        if (!friendLinkRepository.existsById(id)) {
            throw new ResourceNotFoundException("FriendLink", id);
        }
        friendLinkRepository.deleteById(id);
    }
}
