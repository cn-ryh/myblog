import client from "../client";
import type { ApiResponse, ArchiveResponse } from "@/types";

export function getArchives(): Promise<ApiResponse<ArchiveResponse>> {
  return client.get("/archives").then((r) => r.data);
}
