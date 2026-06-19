import client from "../client";
import type { ApiResponse, PostListResponse, CommentListResponse, UserProfileResponse } from "@/types";

export function getUserProfile(userId: number): Promise<ApiResponse<UserProfileResponse>> {
  return client.get(`/users/${userId}/profile`).then((r) => r.data);
}

export function getUserByUsername(username: string): Promise<ApiResponse<UserProfileResponse>> {
  return client.get(`/users/by-username/${username}`).then((r) => r.data);
}

export function getMyLikes(page = 0, size = 10): Promise<ApiResponse<PostListResponse>> {
  return client.get("/users/me/likes", { params: { page, size } }).then((r) => r.data);
}

export function getMyFavorites(page = 0, size = 10): Promise<ApiResponse<PostListResponse>> {
  return client.get("/users/me/favorites", { params: { page, size } }).then((r) => r.data);
}

export function getMyComments(page = 0, size = 10): Promise<ApiResponse<CommentListResponse>> {
  return client.get("/users/me/comments", { params: { page, size } }).then((r) => r.data);
}
