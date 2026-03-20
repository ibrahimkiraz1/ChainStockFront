import apiClient from '@/lib/api/client';
import type {
  UserAddressDTO,
  AddUserAddressRequest,
  AddUserAddressResponse,
} from '@/types/address';

export async function getMyAddresses(): Promise<UserAddressDTO[]> {
  const response = await apiClient.get<UserAddressDTO[]>('/api/UserAddress/my-addresses');
  return Array.isArray(response) ? response : [];
}

export async function addAddress(
  body: AddUserAddressRequest
): Promise<AddUserAddressResponse> {
  const response = await apiClient.post<AddUserAddressResponse>(
    '/api/UserAddress/add',
    body
  );
  return response;
}
