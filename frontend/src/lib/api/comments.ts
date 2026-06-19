import client from "../client";
import type { ApiResponse, CommentResponse, CommentRequest } from "@/types";

// Public
export function getCommentsByPostId(postId: number): Promise<ApiResponse<CommentResponse[]>> {
  return client.get("/comments", { params: { postId } }).then((r) => r.data);
}

export function createComment(data: CommentRequest): Promise<ApiResponse<CommentResponse>> {
  return client.post("/comments", data).then((r) => r.data);
}

// Admin
export function getAdminComments(page = 0, size = 20): Promise<ApiResponse<CommentResponse[]>> {
  return client.get("/admin/comments", { params: { page, size } }).then((r) => r.data);
}

export function deleteComment(id: number): Promise<ApiResponse<null>> {
  return client.delete(`/admin/comments/${id}`).then((r) => r.data);
}
