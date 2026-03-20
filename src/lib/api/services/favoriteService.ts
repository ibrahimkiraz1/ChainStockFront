import apiClient from '@/lib/api/client';
import {
  FavoriteItem,
  Product,
  ApiResponse,
  BackendFavoriteListResponse,
  BackendCreateFavoriteResponse,
  BackendGenericResponse,
  mapBackendFavorite,
} from '@/types';

export async function getFavorites(): Promise<ApiResponse<FavoriteItem[]>> {
  const res = await apiClient.get<BackendFavoriteListResponse>('/api/Favorite');

  if (!res.isSuccess) {
    return {
      data: [],
      success: false,
      message: res.message,
    };
  }

  return {
    data: (res.favorites || []).map(mapBackendFavorite),
    success: true,
  };
}

export async function addFavorite(
  product: Product
): Promise<ApiResponse<FavoriteItem[]>> {
  const res = await apiClient.post<BackendCreateFavoriteResponse>(
    '/api/Favorite',
    {
      productId: product.id,
    }
  );

  if (!res.isSuccess) {
    return {
      data: [],
      success: false,
      message: res.message || 'Favorilere eklenemedi',
    };
  }

  // Guncel favori listesini backend'den al
  return getFavorites();
}

export async function removeFavorite(
  productId: string
): Promise<ApiResponse<FavoriteItem[]>> {
  const res = await apiClient.delete<BackendGenericResponse>(
    `/api/Favorite/product/${productId}`
  );

  if (!res.isSuccess) {
    return {
      data: [],
      success: false,
      message: res.message || 'Favori kaldirilirken hata olustu',
    };
  }

  return getFavorites();
}

export async function isFavorite(productId: string): Promise<boolean> {
  const result = await getFavorites();
  if (!result.success) return false;
  return result.data.some((f) => f.product.id === productId);
}
