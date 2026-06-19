package com.blog.server.service;

import com.blog.server.dto.request.TagRequest;
import com.blog.server.dto.response.TagResponse;
import com.blog.server.entity.Tag;
import com.blog.server.exception.BadRequestException;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.repository.PostRepository;
import com.blog.server.repository.TagRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.stream.Collectors;

@Service
public class TagService {

    private final TagRepository tagRepository;
    private final PostRepository postRepository;

    public TagService(TagRepository tagRepository, PostRepository postRepository) {
        this.tagRepository = tagRepository;
        this.postRepository = postRepository;
    }

    public List<TagResponse> getAll() {
        return tagRepository.findAll().stream()
                .map(TagResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public TagResponse getById(Long id) {
        Tag tag = tagRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", id));
        return TagResponse.fromEntity(tag);
    }

    public TagResponse getBySlug(String slug) {
        Tag tag = tagRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", slug));
        return TagResponse.fromEntity(tag);
    }

    @Transactional
    public TagResponse create(TagRequest request) {
        if (tagRepository.existsByName(request.getName())) {
            throw new BadRequestException("Tag name already exists: " + request.getName());
        }

        Tag tag = new Tag();
        tag.setName(request.getName());
        tag.setSlug(request.getSlug() != null && !request.getSlug().isBlank()
                ? toSlug(request.getSlug()) : toSlug(request.getName()));

        if (tagRepository.existsBySlug(tag.getSlug())) {
            throw new BadRequestException("Tag slug already exists: " + tag.getSlug());
        }

        tag = tagRepository.save(tag);
        return TagResponse.fromEntity(tag);
    }

    @Transactional
    public TagResponse update(Long id, TagRequest request) {
        Tag tag = tagRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", id));

        tag.setName(request.getName());
        tag.setSlug(request.getSlug() != null && !request.getSlug().isBlank()
                ? toSlug(request.getSlug()) : toSlug(request.getName()));

        tag = tagRepository.save(tag);
        return TagResponse.fromEntity(tag);
    }

    @Transactional
    public void delete(Long id) {
        Tag tag = tagRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Tag", id));

        long postCount = postRepository.countByTagId(id);
        if (postCount > 0) {
            throw new BadRequestException(
                    "Cannot delete tag '" + tag.getName() + "': " + postCount +
                    " post(s) are using this tag. Remove it from those posts first.");
        }

        tagRepository.delete(tag);
    }

    private String toSlug(String input) {
        String slug = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("[^\\p{ASCII}]", "")
                .replaceAll("[^a-zA-Z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .toLowerCase(Locale.ENGLISH)
                .trim();
        return slug.isEmpty() ? "tag" : slug;
    }
}
