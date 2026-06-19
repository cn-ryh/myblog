package com.blog.server.dto.response;

public class PostInteractionResponse {

    private Long postId;
    private long likeCount;
    private long favoriteCount;
    private boolean liked;
    private boolean favorited;

    public static PostInteractionResponse of(Long postId, long likeCount, long favoriteCount, boolean liked, boolean favorited) {
        PostInteractionResponse r = new PostInteractionResponse();
        r.postId = postId;
        r.likeCount = likeCount;
        r.favoriteCount = favoriteCount;
        r.liked = liked;
        r.favorited = favorited;
        return r;
    }

    public Long getPostId() { return postId; }
    public void setPostId(Long postId) { this.postId = postId; }

    public long getLikeCount() { return likeCount; }
    public void setLikeCount(long likeCount) { this.likeCount = likeCount; }

    public long getFavoriteCount() { return favoriteCount; }
    public void setFavoriteCount(long favoriteCount) { this.favoriteCount = favoriteCount; }

    public boolean isLiked() { return liked; }
    public void setLiked(boolean liked) { this.liked = liked; }

    public boolean isFavorited() { return favorited; }
    public void setFavorited(boolean favorited) { this.favorited = favorited; }
}
