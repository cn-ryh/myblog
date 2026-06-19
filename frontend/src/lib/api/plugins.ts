import client from "../client";
import type { ApiResponse, PluginStateResponse, PluginMenuResponse, PluginWidgetResponse, PluginConfigRequest } from "@/types";

export function getPlugins(): Promise<ApiResponse<PluginStateResponse[]>> {
  return client.get("/admin/plugins").then((r) => r.data);
}

export function getPlugin(pluginId: string): Promise<ApiResponse<PluginStateResponse>> {
  return client.get(`/admin/plugins/${pluginId}`).then((r) => r.data);
}

export function installPlugin(file: File): Promise<ApiResponse<PluginStateResponse>> {
  const formData = new FormData();
  formData.append("file", file);
  return client
    .post("/admin/plugins/install", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    })
    .then((r) => r.data);
}

export function enablePlugin(pluginId: string): Promise<ApiResponse<PluginStateResponse>> {
  return client.post(`/admin/plugins/${pluginId}/enable`).then((r) => r.data);
}

export function disablePlugin(pluginId: string): Promise<ApiResponse<PluginStateResponse>> {
  return client.post(`/admin/plugins/${pluginId}/disable`).then((r) => r.data);
}

export function uninstallPlugin(pluginId: string): Promise<ApiResponse<null>> {
  return client.delete(`/admin/plugins/${pluginId}`).then((r) => r.data);
}

export function getPluginConfig(pluginId: string): Promise<ApiResponse<string>> {
  return client.get(`/admin/plugins/${pluginId}/config`).then((r) => r.data);
}

export function updatePluginConfig(pluginId: string, data: PluginConfigRequest): Promise<ApiResponse<null>> {
  return client.put(`/admin/plugins/${pluginId}/config`, data).then((r) => r.data);
}

export function getPluginSchema(pluginId: string): Promise<ApiResponse<string>> {
  return client.get(`/admin/plugins/${pluginId}/schema`).then((r) => r.data);
}

export function getPluginMenus(): Promise<ApiResponse<PluginMenuResponse[]>> {
  return client.get("/admin/plugins/menus").then((r) => r.data);
}

export function getPluginWidgets(): Promise<ApiResponse<PluginWidgetResponse[]>> {
  return client.get("/plugins/widgets").then((r) => r.data);
}
