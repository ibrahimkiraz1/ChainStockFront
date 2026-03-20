import apiClient from '@/lib/api/client';
import {
  Category,
  ApiResponse,
  BackendCategoryListResponse,
  BackendCategoryResponse,
  mapBackendCategory,
} from '@/types';

interface BackendCategoryDetailResponse {
  category: BackendCategoryResponse;
  isSuccess: boolean;
  message: string;
}

export async function getCategories(): Promise<ApiResponse<Category[]>> {
  const res = await apiClient.get<BackendCategoryListResponse>('/api/Category');

  if (!res.isSuccess) {
    return {
      data: [],
      success: false,
      message: res.message,
    };
  }

  return {
    data: (res.categories || []).map(mapBackendCategory),
    success: true,
  };
}

export async function getCategoryById(
  id: string
): Promise<ApiResponse<Category>> {
  const res = await apiClient.get<BackendCategoryDetailResponse>(
    `/api/Category/${id}`
  );

  if (!res.isSuccess || !res.category) {
    return {
      data: null as unknown as Category,
      success: false,
      message: res.message || 'Kategori bulunamadi',
    };
  }

  return {
    data: mapBackendCategory(res.category),
    success: true,
  };
}

// ─── Admin ─────────────────────────────────────────────────

export interface CreateCategoryRequest {
  name: string;
}

export interface UpdateCategoryRequest {
  name: string;
}

export interface AdminCategoryCommandResponse {
  isSuccess: boolean;
  message: string;
  id?: string;
}

export async function createCategory(
  body: CreateCategoryRequest
): Promise<AdminCategoryCommandResponse> {
  return apiClient.post<AdminCategoryCommandResponse>('/api/Category', body);
}

export async function updateCategory(
  id: string,
  body: UpdateCategoryRequest
): Promise<AdminCategoryCommandResponse> {
  return apiClient.put<AdminCategoryCommandResponse>(
    `/api/Category/${id}`,
    body
  );
}

export async function deleteCategory(
  id: string
): Promise<AdminCategoryCommandResponse> {
  return apiClient.delete<AdminCategoryCommandResponse>(`/api/Category/${id}`);
}

export async function uploadCategoryImage(
  categoryId: string,
  file: File
): Promise<{ isSuccess: boolean; message: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post<{ isSuccess: boolean; message: string }>(
    `/api/Category/${categoryId}/image`,
    formData
  );
}

export async function deleteCategoryImage(
  categoryId: string
): Promise<{ isSuccess: boolean; message: string }> {
  return apiClient.delete<{ isSuccess: boolean; message: string }>(
    `/api/Category/${categoryId}/image`
  );
}
