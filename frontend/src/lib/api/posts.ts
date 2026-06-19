import client from "../client";
import type { ApiResponse, PostListResponse, PostResponse, PostRequest } from "@/types";

export function getPosts(page = 0, size = 10): Promise<ApiResponse<PostListResponse>> {
  return client.get("/posts", { params: { page, size } }).then((r) => r.data);
}

export function getPostBySlug(slug: string): Promise<ApiResponse<PostResponse>> {
  return client.get(`/posts/${slug}`).then((r) => r.data);
}

export function getPostsByCategory(slug: string, page = 0, size = 10): Promise<ApiResponse<PostListResponse>> {
  return client.get(`/posts/category/${slug}`, { params: { page, size } }).then((r) => r.data);
}

export function getPostsByTag(slug: string, page = 0, size = 10): Promise<ApiResponse<PostListResponse>> {
  return client.get(`/posts/tag/${slug}`, { params: { page, size } }).then((r) => r.data);
}

export function getAllPosts(page = 0, size = 10): Promise<ApiResponse<PostListResponse>> {
  return client.get("/admin/posts", { params: { page, size } }).then((r) => r.data);
}

export function getPostById(id: number): Promise<ApiResponse<PostResponse>> {
  return client.get(`/admin/posts/${id}`).then((r) => r.data);
}

export function createPost(data: PostRequest): Promise<ApiResponse<PostResponse>> {
  return client.post("/admin/posts", data).then((r) => r.data);
}

export function updatePost(id: number, data: PostRequest): Promise<ApiResponse<PostResponse>> {
  return client.put(`/admin/posts/${id}`, data).then((r) => r.data);
}

export function deletePost(id: number): Promise<ApiResponse<null>> {
  return client.delete(`/admin/posts/${id}`).then((r) => r.data);
}
