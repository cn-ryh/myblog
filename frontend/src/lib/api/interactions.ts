import client from "../client";
import type { ApiResponse, PostInteractionResponse } from "@/types";

export function getPostInteractions(postId: number, visitorId?: string): Promise<ApiResponse<PostInteractionResponse>> {
  return client.get(`/posts/${postId}/interactions`, { params: visitorId ? { visitorId } : {} }).then((r) => r.data);
}

// Like — works for both authenticated users and anonymous visitors
export function likePost(postId: number, visitorId?: string): Promise<ApiResponse<PostInteractionResponse>> {
  return client.post(`/posts/${postId}/like`, visitorId ? { visitorId } : {}).then((r) => r.data);
}

export function unlikePost(postId: number, visitorId?: string): Promise<ApiResponse<PostInteractionResponse>> {
  return client.delete(`/posts/${postId}/like`, { params: visitorId ? { visitorId } : {} }).then((r) => r.data);
}

// Favorite — works for both authenticated users and anonymous visitors
export function favoritePost(postId: number, visitorId?: string): Promise<ApiResponse<PostInteractionResponse>> {
  return client.post(`/posts/${postId}/favorite`, visitorId ? { visitorId } : {}).then((r) => r.data);
}

export function unfavoritePost(postId: number, visitorId?: string): Promise<ApiResponse<PostInteractionResponse>> {
  return client.delete(`/posts/${postId}/favorite`, { params: visitorId ? { visitorId } : {} }).then((r) => r.data);
}
