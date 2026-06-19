import client from "../client";
import type { ApiResponse, PostListResponse } from "@/types";

export function searchPosts(q: string, page = 0, size = 10): Promise<ApiResponse<PostListResponse>> {
  return client.get("/posts/search", { params: { q, page, size } }).then((r) => r.data);
}
