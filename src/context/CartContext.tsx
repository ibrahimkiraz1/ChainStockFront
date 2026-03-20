'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Product, CartItem } from '@/types';
import { ApiError, getToken } from '@/lib/api/client';
import * as cartService from '@/lib/api/services/cartService';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface CartContextType {
  items: CartItem[];
  addItem: (product: Product, quantity?: number) => void;
  removeItem: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
  clearCart: (options?: { silent?: boolean }) => void;
  itemCount: number;
  total: number;
  isInCart: (productId: string) => boolean;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<CartItem[]>([]);
  const { isAuthenticated } = useAuth();

  // Backend'den sepet verilerini yukle
  const loadCart = useCallback(async () => {
    if (!getToken()) return;
    try {
      const result = await cartService.getCart();
      if (result.success) {
        setItems(result.data.items);
      }
    } catch (error) {
      if (error instanceof ApiError && error.isAuthError) return;
      console.error('Sepet yuklenemedi:', error);
    }
  }, []);

  // Kimlik dogrulama durumu degistiginde sepeti yukle
  useEffect(() => {
    if (isAuthenticated) {
      loadCart();
    } else {
      setItems([]);
    }
  }, [isAuthenticated, loadCart]);

  const addItem = useCallback(
    async (product: Product, quantity: number = 1) => {
      if (!getToken()) {
        toast.error('Sepete eklemek icin giris yapin');
        return;
      }

      // Optimistic update
      setItems((prev) => {
        const existing = prev.find((item) => item.product.id === product.id);
        if (existing) {
          return prev.map((item) =>
            item.product.id === product.id
              ? { ...item, quantity: item.quantity + quantity }
              : item
          );
        }
        return [
          ...prev,
          { id: `temp-${Date.now()}`, product, quantity },
        ];
      });

      try {
        const result = await cartService.addToCart(product, quantity);
        if (result.success) {
          setItems(result.data.items);
          toast.success(`${product.name} sepete eklendi`);
        } else {
          // Basarisiz olursa geri al
          await loadCart();
          toast.error(result.message || 'Sepete eklenemedi');
        }
      } catch (error) {
        await loadCart();
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error('Sepete eklerken hata olustu');
        }
      }
    },
    [loadCart]
  );

  const removeItem = useCallback(
    async (productId: string) => {
      // cartItemId'yi bulmamiz lazim cunku backend cartItemId bekliyor
      const cartItem = items.find((i) => i.product.id === productId);
      if (!cartItem) return;

      const removedName = cartItem.product.name;

      // Optimistic update
      setItems((prev) => prev.filter((i) => i.product.id !== productId));

      try {
        const result = await cartService.removeFromCart(cartItem.id);
        if (result.success) {
          setItems(result.data.items);
          toast.info(`${removedName} sepetten kaldirildi`);
        } else {
          await loadCart();
          toast.error(result.message || 'Urun sepetten kaldirilamadi');
        }
      } catch (error) {
        await loadCart();
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error('Sepetten kaldirirken hata olustu');
        }
      }
    },
    [items, loadCart]
  );

  const updateQuantity = useCallback(
    async (productId: string, quantity: number) => {
      if (quantity <= 0) {
        removeItem(productId);
        return;
      }

      const cartItem = items.find((i) => i.product.id === productId);
      if (!cartItem) return;

      // Optimistic update
      setItems((prev) =>
        prev.map((item) =>
          item.product.id === productId ? { ...item, quantity } : item
        )
      );

      try {
        const result = await cartService.updateCartQuantity(
          cartItem.id,
          quantity
        );
        if (result.success) {
          setItems(result.data.items);
        } else {
          await loadCart();
          toast.error(result.message || 'Miktar guncellenemedi');
        }
      } catch (error) {
        await loadCart();
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error('Miktar guncellerken hata olustu');
        }
      }
    },
    [items, removeItem, loadCart]
  );

  const clearCartHandler = useCallback(async (options?: { silent?: boolean }) => {
    // Optimistic update
    setItems([]);

    try {
      const result = await cartService.clearCart();
      if (result.success) {
        if (!options?.silent) {
          toast.info('Sepet temizlendi');
        }
      } else {
        await loadCart();
        toast.error(result.message || 'Sepet temizlenemedi');
      }
    } catch (error) {
      await loadCart();
      if (error instanceof ApiError) {
        toast.error(error.message);
      } else {
        toast.error('Sepet temizlerken hata olustu');
      }
    }
  }, [loadCart]);

  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const total = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const isInCart = useCallback(
    (productId: string) => items.some((item) => item.product.id === productId),
    [items]
  );

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        removeItem,
        updateQuantity,
        clearCart: clearCartHandler,
        itemCount,
        total,
        isInCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error('useCart must be used within a CartProvider');
  return context;
}
