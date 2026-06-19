import client from "../client";
import type { ApiResponse, TagResponse, TagRequest } from "@/types";

export function getTags(): Promise<ApiResponse<TagResponse[]>> {
  return client.get("/tags").then((r) => r.data);
}

export function getAdminTags(): Promise<ApiResponse<TagResponse[]>> {
  return client.get("/admin/tags").then((r) => r.data);
}

export function createTag(data: TagRequest): Promise<ApiResponse<TagResponse>> {
  return client.post("/admin/tags", data).then((r) => r.data);
}

export function updateTag(id: number, data: TagRequest): Promise<ApiResponse<TagResponse>> {
  return client.put(`/admin/tags/${id}`, data).then((r) => r.data);
}

export function deleteTag(id: number): Promise<ApiResponse<null>> {
  return client.delete(`/admin/tags/${id}`).then((r) => r.data);
}
