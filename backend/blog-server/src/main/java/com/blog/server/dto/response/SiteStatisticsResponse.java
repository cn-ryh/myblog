package com.blog.server.dto.response;

public class SiteStatisticsResponse {

    private long totalPosts;
    private long totalCategories;
    private long totalTags;
    private long totalComments;

    public SiteStatisticsResponse(long totalPosts, long totalCategories, long totalTags, long totalComments) {
        this.totalPosts = totalPosts;
        this.totalCategories = totalCategories;
        this.totalTags = totalTags;
        this.totalComments = totalComments;
    }

    public long getTotalPosts() { return totalPosts; }
    public void setTotalPosts(long totalPosts) { this.totalPosts = totalPosts; }

    public long getTotalCategories() { return totalCategories; }
    public void setTotalCategories(long totalCategories) { this.totalCategories = totalCategories; }

    public long getTotalTags() { return totalTags; }
    public void setTotalTags(long totalTags) { this.totalTags = totalTags; }

    public long getTotalComments() { return totalComments; }
    public void setTotalComments(long totalComments) { this.totalComments = totalComments; }
}
