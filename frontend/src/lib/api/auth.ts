import client from "../client";
import type {
  ApiResponse,
  AuthResponse,
  LoginRequest,
  RegisterRequest,
  UpdateProfileRequest,
  ChangePasswordRequest,
  UserInfo,
  UserProfileResponse,
} from "@/types";

export function login(data: LoginRequest): Promise<ApiResponse<AuthResponse>> {
  return client.post("/auth/login", data).then((r) => r.data);
}

export function register(data: RegisterRequest): Promise<ApiResponse<AuthResponse>> {
  return client.post("/auth/register", data).then((r) => r.data);
}

export function verifyEmail(token: string): Promise<ApiResponse<{ message: string }>> {
  return client.post("/auth/verify-email", { token }).then((r) => r.data);
}

export function resendVerification(): Promise<ApiResponse<{ message: string }>> {
  return client.post("/auth/resend-verification").then((r) => r.data);
}

export function forgotPassword(email: string): Promise<ApiResponse<{ message: string }>> {
  return client.post("/auth/forgot-password", { email }).then((r) => r.data);
}

export function resetPassword(token: string, newPassword: string): Promise<ApiResponse<{ message: string }>> {
  return client.post("/auth/reset-password", { token, newPassword }).then((r) => r.data);
}

export function getMe(): Promise<ApiResponse<UserProfileResponse>> {
  return client.get("/auth/me").then((r) => r.data);
}

export function updateProfile(data: UpdateProfileRequest): Promise<ApiResponse<UserProfileResponse>> {
  return client.put("/auth/profile", data).then((r) => r.data);
}

export function changePassword(data: ChangePasswordRequest): Promise<ApiResponse<{ message: string }>> {
  return client.put("/auth/change-password", data).then((r) => r.data);
}
