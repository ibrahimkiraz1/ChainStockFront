import apiClient from '@/lib/api/client';

export interface AdminUserDto {
  id: string;
  name: string;
  surname: string;
  email: string | null;
  phoneNumber: string | null;
  address: string | null;
  createdAt: string;
}

interface GetAllUsersResponse {
  isSuccess: boolean;
  data: AdminUserDto[];
  message: string;
}

export interface AssignRoleRequest {
  email: string;
  role: string;
}

interface AssignRoleResponse {
  isSuccess: boolean;
  message: string;
}

export async function getAllUsers(): Promise<GetAllUsersResponse> {
  return apiClient.get<GetAllUsersResponse>('/api/User');
}

export async function assignRole(
  body: AssignRoleRequest
): Promise<AssignRoleResponse> {
  return apiClient.post<AssignRoleResponse>('/api/User/assign-role', body);
}
