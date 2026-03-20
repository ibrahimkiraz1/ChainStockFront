import apiClient from '@/lib/api/client';

export interface Branch {
  id: string;
  name: string;
  city: string;
  address: string;
  createdAt: string;
  productStockCount: number;
}

interface GetAllBranchResponse {
  isSuccess: boolean;
  message: string;
  branches: Branch[];
  totalCount: number;
}

interface GetByIdBranchResponse {
  isSuccess: boolean;
  message: string;
  branch?: Branch;
}

export interface CreateBranchRequest {
  name: string;
  city: string;
  address: string;
}

export interface UpdateBranchRequest {
  name: string;
  city: string;
  address: string;
}

export interface AdminBranchCommandResponse {
  isSuccess: boolean;
  message: string;
  id?: string;
}

export async function getAllBranches(): Promise<GetAllBranchResponse> {
  const res = await apiClient.get<GetAllBranchResponse>('/api/Branch');
  return res;
}

export async function getBranchById(
  id: string
): Promise<GetByIdBranchResponse> {
  return apiClient.get<GetByIdBranchResponse>(`/api/Branch/${id}`);
}

export async function createBranch(
  body: CreateBranchRequest
): Promise<AdminBranchCommandResponse> {
  return apiClient.post<AdminBranchCommandResponse>('/api/Branch', body);
}

export async function updateBranch(
  id: string,
  body: UpdateBranchRequest
): Promise<AdminBranchCommandResponse> {
  return apiClient.put<AdminBranchCommandResponse>(`/api/Branch/${id}`, body);
}

export async function deleteBranch(
  id: string
): Promise<AdminBranchCommandResponse> {
  return apiClient.delete<AdminBranchCommandResponse>(`/api/Branch/${id}`);
}
