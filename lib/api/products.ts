/**
 * Products API — uses mock data until NEXT_PUBLIC_MOCK_MODE=false
 */
import apiClient from "./client";
import { MOCK_PRODUCTS } from "@/lib/data";
import type { Product, PaginatedResponse, ApiResponse } from "@/types";

const MOCK_MODE = process.env.NEXT_PUBLIC_MOCK_MODE !== "false";

export async function getProducts(params?: {
  category?: string;
  search?: string;
  page?: number;
  limit?: number;
  interests?: string[];
}): Promise<PaginatedResponse<Product>> {
  if (MOCK_MODE) {
    await delay(300);
    let items = [...MOCK_PRODUCTS];

    if (params?.category && params.category !== "all") {
      items = items.filter((p) => p.category === params.category);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (p) =>
          p.nameRu.toLowerCase().includes(q) ||
          p.name.toLowerCase().includes(q) ||
          p.marketplace.toLowerCase().includes(q)
      );
    }
    if (params?.interests?.length) {
      items = [
        ...items.filter((p) => params.interests!.includes(p.category)),
        ...items.filter((p) => !params.interests!.includes(p.category)),
      ];
    }

    const page = params?.page ?? 1;
    const limit = params?.limit ?? 20;
    const start = (page - 1) * limit;
    return {
      data: items.slice(start, start + limit),
      total: items.length,
      page,
      limit,
      hasMore: start + limit < items.length,
    };
  }

  const { data } = await apiClient.get<ApiResponse<PaginatedResponse<Product>>>("/products", {
    params,
  });
  return data.data;
}

export async function getProduct(id: string): Promise<Product | null> {
  if (MOCK_MODE) {
    await delay(200);
    return MOCK_PRODUCTS.find((p) => p.id === id) ?? null;
  }
  const { data } = await apiClient.get<ApiResponse<Product>>(`/products/${id}`);
  return data.data;
}

export async function joinGroupBuy(productId: string): Promise<{ success: boolean }> {
  if (MOCK_MODE) {
    await delay(500);
    return { success: true };
  }
  const { data } = await apiClient.post<ApiResponse<{ success: boolean }>>(`/group-buys/${productId}/join`);
  return data.data;
}

export async function leaveGroupBuy(productId: string): Promise<{ success: boolean }> {
  if (MOCK_MODE) {
    await delay(500);
    return { success: true };
  }
  const { data } = await apiClient.post<ApiResponse<{ success: boolean }>>(`/group-buys/${productId}/leave`);
  return data.data;
}

function delay(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
