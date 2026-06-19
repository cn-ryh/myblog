import client from "../client";
import type { ApiResponse, SiteSettings, SiteSettingRequest } from "@/types";

export function getPublicSettings(): Promise<ApiResponse<SiteSettings>> {
  return client.get("/settings/public").then((r) => r.data);
}

export function getAdminSettings(): Promise<ApiResponse<SiteSettings>> {
  return client.get("/admin/settings").then((r) => r.data);
}

export function updateSetting(data: SiteSettingRequest): Promise<ApiResponse<null>> {
  return client.put("/admin/settings", data).then((r) => r.data);
}
