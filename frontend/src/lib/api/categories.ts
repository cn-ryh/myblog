import client from "../client";
import type { ApiResponse, CategoryResponse, CategoryRequest } from "@/types";

export function getCategories(): Promise<ApiResponse<CategoryResponse[]>> {
  return client.get("/categories").then((r) => r.data);
}

export function getCategoryBySlug(slug: string): Promise<ApiResponse<CategoryResponse>> {
  return client.get(`/categories/${slug}`).then((r) => r.data);
}

export function getAdminCategories(): Promise<ApiResponse<CategoryResponse[]>> {
  return client.get("/admin/categories").then((r) => r.data);
}

export function createCategory(data: CategoryRequest): Promise<ApiResponse<CategoryResponse>> {
  return client.post("/admin/categories", data).then((r) => r.data);
}

export function updateCategory(id: number, data: CategoryRequest): Promise<ApiResponse<CategoryResponse>> {
  return client.put(`/admin/categories/${id}`, data).then((r) => r.data);
}

export function deleteCategory(id: number): Promise<ApiResponse<null>> {
  return client.delete(`/admin/categories/${id}`).then((r) => r.data);
}
