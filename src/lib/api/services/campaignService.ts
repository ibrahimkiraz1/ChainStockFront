import apiClient from '@/lib/api/client';
import {
  Campaign,
  ApiResponse,
  BackendCampaignListResponse,
  BackendCampaignResponse,
  mapBackendCampaign,
} from '@/types';

interface BackendCampaignDetailResponse {
  campaign: BackendCampaignResponse;
  isSuccess: boolean;
  message: string;
}

export async function getCampaigns(): Promise<ApiResponse<Campaign[]>> {
  const res = await apiClient.get<BackendCampaignListResponse>('/api/Campaign');

  if (!res.isSuccess) {
    return {
      data: [],
      success: false,
      message: res.message,
    };
  }

  return {
    data: (res.campaigns || []).map(mapBackendCampaign),
    success: true,
  };
}

export async function getCampaignById(
  id: string
): Promise<ApiResponse<Campaign>> {
  const res = await apiClient.get<BackendCampaignDetailResponse>(
    `/api/Campaign/${id}`
  );

  if (!res.isSuccess || !res.campaign) {
    return {
      data: null as unknown as Campaign,
      success: false,
      message: res.message || 'Kampanya bulunamadi',
    };
  }

  return {
    data: mapBackendCampaign(res.campaign),
    success: true,
  };
}

export async function getActiveCampaigns(): Promise<ApiResponse<Campaign[]>> {
  const result = await getCampaigns();
  if (!result.success) return result;

  return {
    data: result.data.filter((c) => c.isActive),
    success: true,
  };
}

// ─── Admin ─────────────────────────────────────────────────

export interface CreateCampaignRequest {
  name: string;
  description?: string;
  discountPercentage: number;
  deadline: string; // ISO date
  isActive: boolean;
}

export interface UpdateCampaignRequest {
  name: string;
  description?: string;
  discountPercentage: number;
  deadline: string;
  isActive: boolean;
}

export interface AdminCampaignCommandResponse {
  isSuccess: boolean;
  message: string;
  id?: string;
}

export async function createCampaign(
  body: CreateCampaignRequest
): Promise<AdminCampaignCommandResponse> {
  return apiClient.post<AdminCampaignCommandResponse>('/api/Campaign', body);
}

export async function updateCampaign(
  id: string,
  body: UpdateCampaignRequest
): Promise<AdminCampaignCommandResponse> {
  return apiClient.put<AdminCampaignCommandResponse>(
    `/api/Campaign/${id}`,
    body
  );
}

export async function deleteCampaign(
  id: string
): Promise<AdminCampaignCommandResponse> {
  return apiClient.delete<AdminCampaignCommandResponse>(`/api/Campaign/${id}`);
}

export async function uploadCampaignImage(
  campaignId: string,
  file: File
): Promise<{ isSuccess: boolean; message: string }> {
  const formData = new FormData();
  formData.append('file', file);
  return apiClient.post<{ isSuccess: boolean; message: string }>(
    `/api/Campaign/${campaignId}/image`,
    formData
  );
}

export async function deleteCampaignImage(
  campaignId: string
): Promise<{ isSuccess: boolean; message: string }> {
  return apiClient.delete<{ isSuccess: boolean; message: string }>(
    `/api/Campaign/${campaignId}/image`
  );
}
