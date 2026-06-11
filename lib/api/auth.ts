/**
 * Auth API — swap MOCK_MODE = false when backend is ready.
 */
import apiClient from "./client";
import type { AuthResponse, LoginPayload, RegisterPayload, ApiResponse } from "@/types";

export const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE !== "false";

export async function registerUser(payload: RegisterPayload): Promise<AuthResponse> {
  if (MOCK_MODE) {
    await delay(800);
    const user = {
      id: "user_" + Math.random().toString(36).slice(2),
      name: payload.name,
      phone: payload.phone,
      age: payload.age,
      gender: payload.gender as "male" | "female" | "other",
      city: payload.city,
      interests: payload.interests,
      budget: payload.budget,
      simVerified: !!payload.simId,
      simId: payload.simId,
      avatar: payload.name.slice(0, 2).toUpperCase(),
      joinedAt: new Date().toISOString(),
      totalSaved: 0,
      ordersCount: 0,
    };
    return { user, accessToken: "mock_token", refreshToken: "mock_refresh" };
  }
  const { data } = await apiClient.post<ApiResponse<AuthResponse>>("/auth/register", payload);
  return data.data;
}

export async function sendOtp(phone: string): Promise<void> {
  if (MOCK_MODE) { await delay(500); return; }
  await apiClient.post("/auth/otp/send", { phone });
}

export async function verifySimEsim(phone: string): Promise<{ simId: string; verified: boolean }> {
  if (MOCK_MODE) {
    await delay(1800);
    return { simId: "SIM_" + Math.random().toString(36).slice(2, 10).toUpperCase(), verified: true };
  }
  const { data } = await apiClient.post("/auth/sim/verify", { phone });
  return data.data;
}

export async function loginUser(payload: LoginPayload): Promise<AuthResponse> {
  if (MOCK_MODE) {
    await delay(600);
    throw new Error("Mock mode: use register flow");
  }
  const { data } = await apiClient.post<ApiResponse<AuthResponse>>("/auth/login", payload);
  return data.data;
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
