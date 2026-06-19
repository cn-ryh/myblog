import client from "../client";
import type { ApiResponse, SiteStatisticsResponse } from "@/types";

export function getSiteStatistics(): Promise<ApiResponse<SiteStatisticsResponse>> {
  return client.get("/statistics").then((r) => r.data);
}
