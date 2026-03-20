import apiClient from '@/lib/api/client';
import type {
  OrderDTO,
  CheckoutRequest,
  CheckoutResponse,
  GetAllOrdersResponse,
} from '@/types/order';

export async function getMyOrders(): Promise<OrderDTO[]> {
  const response = await apiClient.get<OrderDTO[]>('/api/Order/my-orders');
  return Array.isArray(response) ? response : [];
}

export async function checkout(body: CheckoutRequest): Promise<CheckoutResponse> {
  const response = await apiClient.post<CheckoutResponse>('/api/Order/checkout', body);
  return response;
}

export async function getAllOrders(params?: {
  page?: number;
  size?: number;
}): Promise<GetAllOrdersResponse> {
  const searchParams = new URLSearchParams();
  if (params?.page != null) searchParams.set('page', String(params.page));
  if (params?.size != null) searchParams.set('size', String(params.size));
  const query = searchParams.toString();
  const url = query ? `/api/Order?${query}` : '/api/Order';
  return apiClient.get<GetAllOrdersResponse>(url);
}
