package com.blog.server.service;

import com.blog.server.dto.request.CategoryRequest;
import com.blog.server.dto.response.CategoryResponse;
import com.blog.server.entity.Category;
import com.blog.server.exception.BadRequestException;
import com.blog.server.exception.ResourceNotFoundException;
import com.blog.server.repository.CategoryRepository;
import com.blog.server.repository.PostRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.text.Normalizer;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class CategoryService {

    private final CategoryRepository categoryRepository;
    private final PostRepository postRepository;

    public CategoryService(CategoryRepository categoryRepository, PostRepository postRepository) {
        this.categoryRepository = categoryRepository;
        this.postRepository = postRepository;
    }

    public List<CategoryResponse> getAll() {
        return categoryRepository.findAll().stream()
                .map(CategoryResponse::fromEntity)
                .collect(Collectors.toList());
    }

    public CategoryResponse getById(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));
        return CategoryResponse.fromEntity(category);
    }

    public CategoryResponse getBySlug(String slug) {
        Category category = categoryRepository.findBySlug(slug)
                .orElseThrow(() -> new ResourceNotFoundException("Category", slug));
        return CategoryResponse.fromEntity(category);
    }

    @Transactional
    public CategoryResponse create(CategoryRequest request) {
        if (categoryRepository.existsByName(request.getName())) {
            throw new BadRequestException("Category name already exists: " + request.getName());
        }

        Category category = new Category();
        category.setName(request.getName());
        category.setSlug(request.getSlug() != null && !request.getSlug().isBlank()
                ? toSlug(request.getSlug()) : toSlug(request.getName()));
        category.setDescription(request.getDescription());
        category.setSortOrder(request.getSortOrder());

        if (categoryRepository.existsBySlug(category.getSlug())) {
            throw new BadRequestException("Category slug already exists: " + category.getSlug());
        }

        category = categoryRepository.save(category);
        return CategoryResponse.fromEntity(category);
    }

    @Transactional
    public CategoryResponse update(Long id, CategoryRequest request) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));

        category.setName(request.getName());
        category.setSlug(request.getSlug() != null && !request.getSlug().isBlank()
                ? toSlug(request.getSlug()) : toSlug(request.getName()));
        category.setDescription(request.getDescription());
        category.setSortOrder(request.getSortOrder());

        category = categoryRepository.save(category);
        return CategoryResponse.fromEntity(category);
    }

    @Transactional
    public void delete(Long id) {
        Category category = categoryRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Category", id));

        long postCount = postRepository.countByCategoryId(id);
        if (postCount > 0) {
            throw new BadRequestException(
                    "Cannot delete category '" + category.getName() + "': " + postCount +
                    " post(s) are using this category. Reassign them first.");
        }

        categoryRepository.delete(category);
    }

    private String toSlug(String input) {
        String slug = Normalizer.normalize(input, Normalizer.Form.NFD)
                .replaceAll("[^\\p{ASCII}]", "")
                .replaceAll("[^a-zA-Z0-9\\s-]", "")
                .replaceAll("\\s+", "-")
                .replaceAll("-+", "-")
                .toLowerCase(Locale.ENGLISH)
                .trim();
        return slug.isEmpty() ? "category" : slug;
    }
}
