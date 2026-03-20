'use client';

import { CartProvider } from '@/context/CartContext';
import { FavoritesProvider } from '@/context/FavoritesContext';
import { AuthProvider } from '@/context/AuthContext';

export function Providers({ children }: { children: React.ReactNode }) {
    return (
        <AuthProvider>
            <CartProvider>
                <FavoritesProvider>{children}</FavoritesProvider>
            </CartProvider>
        </AuthProvider>
    );
}
