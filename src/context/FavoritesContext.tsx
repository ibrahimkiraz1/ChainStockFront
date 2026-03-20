'use client';

import React, { createContext, useContext, useState, useCallback, useEffect, ReactNode } from 'react';
import { Product, FavoriteItem } from '@/types';
import { ApiError, getToken } from '@/lib/api/client';
import * as favoriteService from '@/lib/api/services/favoriteService';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

interface FavoritesContextType {
  favorites: FavoriteItem[];
  addFavorite: (product: Product) => void;
  removeFavorite: (productId: string) => void;
  isFavorite: (productId: string) => boolean;
  favoriteCount: number;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export function FavoritesProvider({ children }: { children: ReactNode }) {
  const [favorites, setFavorites] = useState<FavoriteItem[]>([]);
  const { isAuthenticated } = useAuth();

  // Backend'den favorileri yukle
  const loadFavorites = useCallback(async () => {
    if (!getToken()) return;
    try {
      const result = await favoriteService.getFavorites();
      if (result.success) {
        setFavorites(result.data);
      }
    } catch (error) {
      if (error instanceof ApiError && error.isAuthError) return;
      console.error('Favoriler yuklenemedi:', error);
    }
  }, []);

  // Kimlik dogrulama durumu degistiginde favorileri yukle
  useEffect(() => {
    if (isAuthenticated) {
      loadFavorites();
    } else {
      setFavorites([]);
    }
  }, [isAuthenticated, loadFavorites]);

  const addFavorite = useCallback(
    async (product: Product) => {
      if (!getToken()) {
        toast.error('Favorilere eklemek icin giris yapin');
        return;
      }

      // Zaten favori mi kontrol et
      if (favorites.some((f) => f.product.id === product.id)) {
        return;
      }

      // Optimistic update
      const tempFav: FavoriteItem = {
        id: `temp-${Date.now()}`,
        product,
        addedAt: new Date().toISOString(),
      };
      setFavorites((prev) => [...prev, tempFav]);

      try {
        const result = await favoriteService.addFavorite(product);
        if (result.success) {
          setFavorites(result.data);
          toast.success(`${product.name} favorilere eklendi`);
        } else {
          // Basarisiz olursa geri al
          await loadFavorites();
          toast.error(result.message || 'Favorilere eklenemedi');
        }
      } catch (error) {
        await loadFavorites();
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error('Favorilere eklerken hata olustu');
        }
      }
    },
    [favorites, loadFavorites]
  );

  const removeFavorite = useCallback(
    async (productId: string) => {
      const item = favorites.find((f) => f.product.id === productId);
      const removedName = item?.product.name;

      // Optimistic update
      setFavorites((prev) => prev.filter((f) => f.product.id !== productId));

      try {
        const result = await favoriteService.removeFavorite(productId);
        if (result.success) {
          setFavorites(result.data);
          if (removedName) {
            toast.info(`${removedName} favorilerden kaldirildi`);
          }
        } else {
          await loadFavorites();
          toast.error(result.message || 'Favori kaldirilamadi');
        }
      } catch (error) {
        await loadFavorites();
        if (error instanceof ApiError) {
          toast.error(error.message);
        } else {
          toast.error('Favori kaldirirken hata olustu');
        }
      }
    },
    [favorites, loadFavorites]
  );

  const isFavorite = useCallback(
    (productId: string) => favorites.some((f) => f.product.id === productId),
    [favorites]
  );

  const favoriteCount = favorites.length;

  return (
    <FavoritesContext.Provider
      value={{ favorites, addFavorite, removeFavorite, isFavorite, favoriteCount }}
    >
      {children}
    </FavoritesContext.Provider>
  );
}

export function useFavorites() {
  const context = useContext(FavoritesContext);
  if (!context) throw new Error('useFavorites must be used within a FavoritesProvider');
  return context;
}
