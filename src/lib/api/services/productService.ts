import apiClient from '@/lib/api/client';
import {
  Product,
  Category,
  ProductFilters,
  ApiResponse,
  PaginatedResponse,
  BackendProductListResponse,
  BackendProductDetailResponse,
  BackendCategoryListResponse,
  mapBackendProduct,
  mapBackendCategory,
} from '@/types';

export async function getProducts(
  filters?: ProductFilters
): Promise<PaginatedResponse<Product>> {
  const res = await apiClient.get<BackendProductListResponse>('/api/Product');

  if (!res.isSuccess) {
    return {
      data: [],
      success: false,
      message: res.message,
      total: 0,
      page: 1,
      pageSize: 0,
      totalPages: 0,
    };
  }

  let products = res.products.map(mapBackendProduct);

  // Client-side filtering (backend desteklemiyorsa)
  if (filters?.category) {
    products = products.filter((p) => p.categorySlug === filters.category);
  }
  if (filters?.search) {
    const q = filters.search.toLowerCase();
    products = products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q)
    );
  }
  if (filters?.minPrice !== undefined) {
    products = products.filter((p) => p.price >= filters.minPrice!);
  }
  if (filters?.maxPrice !== undefined) {
    products = products.filter((p) => p.price <= filters.maxPrice!);
  }
  if (filters?.inStock) {
    products = products.filter((p) => p.inStock);
  }

  // Sort
  switch (filters?.sortBy) {
    case 'price-asc':
      products.sort((a, b) => a.price - b.price);
      break;
    case 'price-desc':
      products.sort((a, b) => b.price - a.price);
      break;
    case 'name':
      products.sort((a, b) => a.name.localeCompare(b.name));
      break;
    case 'rating':
      products.sort((a, b) => b.rating - a.rating);
      break;
    case 'newest':
      products.sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
  }

  return {
    data: products,
    success: true,
    total: res.totalCount,
    page: 1,
    pageSize: products.length,
    totalPages: 1,
  };
}

export async function getProductById(
  id: string
): Promise<ApiResponse<Product>> {
  const res = await apiClient.get<BackendProductDetailResponse>(
    `/api/Product/${id}`
  );

  if (!res.isSuccess || !res.product) {
    return {
      data: null as unknown as Product,
      success: false,
      message: res.message || 'Urun bulunamadi',
    };
  }

  return {
    data: mapBackendProduct(res.product),
    success: true,
  };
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
    data: res.categories.map(mapBackendCategory),
    success: true,
  };
}

export async function searchProducts(
  query: string
): Promise<ApiResponse<Product[]>> {
  const result = await getProducts({ search: query });
  return {
    data: result.data,
    success: result.success,
    message: result.message,
  };
}

export async function getFeaturedProducts(): Promise<ApiResponse<Product[]>> {
  const result = await getProducts();
  return {
    data: result.data.slice(0, 8),
    success: result.success,
    message: result.message,
  };
}

export async function getRelatedProducts(
  productId: string,
  categorySlug: string
): Promise<ApiResponse<Product[]>> {
  const result = await getProducts({ category: categorySlug });
  return {
    data: result.data.filter((p) => p.id !== productId).slice(0, 4),
    success: result.success,
    message: result.message,
  };
}

// ─── Admin ─────────────────────────────────────────────────

export interface CreateProductRequest {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
}

export interface UpdateProductRequest {
  name: string;
  description?: string;
  price: number;
  categoryId: string;
}

export interface AdminProductCommandResponse {
  isSuccess: boolean;
  message: string;
  id?: string;
  name?: string;
}

export async function createProduct(
  body: CreateProductRequest
): Promise<AdminProductCommandResponse> {
  const res = await apiClient.post<AdminProductCommandResponse>(
    '/api/Product',
    body
  );
  return res;
}

export async function updateProduct(
  id: string,
  body: UpdateProductRequest
): Promise<AdminProductCommandResponse> {
  const res = await apiClient.put<AdminProductCommandResponse>(
    `/api/Product/${id}`,
    body
  );
  return res;
}

export async function deleteProduct(
  id: string
): Promise<AdminProductCommandResponse> {
  const res = await apiClient.delete<AdminProductCommandResponse>(
    `/api/Product/${id}`
  );
  return res;
}

export async function uploadProductImages(
  productId: string,
  files: File[]
): Promise<{ isSuccess: boolean; message: string }> {
  const formData = new FormData();
  files.forEach((file) => formData.append('files', file));
  const res = await apiClient.post<{ isSuccess: boolean; message: string }>(
    `/api/Product/${productId}/images`,
    formData
  );
  return res;
}

export async function deleteProductImage(
  productId: string,
  imageId: string
): Promise<{ isSuccess: boolean; message: string }> {
  const res = await apiClient.delete<{ isSuccess: boolean; message: string }>(
    `/api/Product/${productId}/images/${imageId}`
  );
  return res;
}
