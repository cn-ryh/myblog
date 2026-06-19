import client from "../client";
import type { ApiResponse, FriendLinkResponse, FriendLinkRequest } from "@/types";

// Public
export function getFriendLinks(): Promise<ApiResponse<FriendLinkResponse[]>> {
  return client.get("/friends").then((r) => r.data);
}

// Admin
export function getAdminFriendLinks(): Promise<ApiResponse<FriendLinkResponse[]>> {
  return client.get("/admin/friends").then((r) => r.data);
}

export function createFriendLink(data: FriendLinkRequest): Promise<ApiResponse<FriendLinkResponse>> {
  return client.post("/admin/friends", data).then((r) => r.data);
}

export function updateFriendLink(id: number, data: FriendLinkRequest): Promise<ApiResponse<FriendLinkResponse>> {
  return client.put(`/admin/friends/${id}`, data).then((r) => r.data);
}

export function deleteFriendLink(id: number): Promise<ApiResponse<null>> {
  return client.delete(`/admin/friends/${id}`).then((r) => r.data);
}
