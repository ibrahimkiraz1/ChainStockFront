import apiClient from '@/lib/api/client';
import {
  Cart,
  ApiResponse,
  BackendCartResponse,
  BackendAddToCartResponse,
  BackendGenericResponse,
  Product,
  mapBackendCartItem,
} from '@/types';

export async function getCart(): Promise<ApiResponse<Cart>> {
  const res = await apiClient.get<BackendCartResponse>('/api/Cart/items');

  if (!res.isSuccess) {
    return {
      data: { items: [], totalItems: 0, totalPrice: 0 },
      success: false,
      message: res.message,
    };
  }

  const items = (res.cartItems || []).map(mapBackendCartItem);
  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  return {
    data: { items, totalItems, totalPrice },
    success: true,
  };
}

export async function addToCart(
  product: Product,
  quantity: number = 1
): Promise<ApiResponse<Cart>> {
  const res = await apiClient.post<BackendAddToCartResponse>(
    '/api/Cart/add-item',
    {
      productId: product.id,
      quantity,
    }
  );

  if (!res.isSuccess) {
    return {
      data: { items: [], totalItems: 0, totalPrice: 0 },
      success: false,
      message: res.message || 'Sepete eklenemedi',
    };
  }

  // Guncel sepet verisini backend'den al
  return getCart();
}

export async function removeFromCart(
  productId: string
): Promise<ApiResponse<Cart>> {
  // Backend cartItemId bekliyor, productId degil.
  // CartContext'te cartItem.id gonderilmeli.
  const res = await apiClient.delete<BackendGenericResponse>(
    `/api/Cart/remove-item/${productId}`
  );

  if (!res.isSuccess) {
    return {
      data: { items: [], totalItems: 0, totalPrice: 0 },
      success: false,
      message: res.message || 'Urun sepetten kaldirilirken hata olustu',
    };
  }

  return getCart();
}

export async function updateCartQuantity(
  cartItemId: string,
  quantity: number
): Promise<ApiResponse<Cart>> {
  const res = await apiClient.put<BackendGenericResponse>(
    '/api/Cart/update-quantity',
    {
      cartItemId,
      quantity,
    }
  );

  if (!res.isSuccess) {
    return {
      data: { items: [], totalItems: 0, totalPrice: 0 },
      success: false,
      message: res.message || 'Miktar guncellenemedi',
    };
  }

  return getCart();
}

export async function clearCart(): Promise<ApiResponse<Cart>> {
  const res = await apiClient.delete<BackendGenericResponse>('/api/Cart/clear');

  if (!res.isSuccess) {
    return {
      data: { items: [], totalItems: 0, totalPrice: 0 },
      success: false,
      message: res.message || 'Sepet temizlenemedi',
    };
  }

  return {
    data: { items: [], totalItems: 0, totalPrice: 0 },
    success: true,
    message: 'Sepet temizlendi',
  };
}
