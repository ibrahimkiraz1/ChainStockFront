'use client';

import React from 'react';
import Link from 'next/link';
import { useFavorites } from '@/context/FavoritesContext';
import ProductCard from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/button';
import AuthGuard from '@/components/auth/AuthGuard';

export default function FavoritesPage() {
    const { favorites } = useFavorites();

    const content = favorites.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in">
            <div className="w-20 h-20 mb-6 rounded-full bg-muted flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
                    <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                </svg>
            </div>
            <h1 className="font-display font-bold text-2xl mb-2">No favorites yet</h1>
            <p className="text-muted-foreground text-sm mb-6">Start adding products you love to your favorites.</p>
            <Link href="/products">
                <Button className="bg-brass text-obsidian hover:bg-brass-light font-display font-semibold">
                    Browse Products
                </Button>
            </Link>
        </div>
    ) : (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            <div className="mb-8 animate-fade-in">
                <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Saved</p>
                <h1 className="font-display font-bold text-3xl sm:text-4xl mb-2">Your Favorites</h1>
                <p className="text-muted-foreground text-sm">
                    {favorites.length} {favorites.length === 1 ? 'item' : 'items'} saved
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {favorites.map((fav, i) => (
                    <ProductCard key={fav.id} product={fav.product} index={i} />
                ))}
            </div>
        </div>
    );

    return (
        <AuthGuard fallbackMessage="Sign in to view your favorites.">
            {content}
        </AuthGuard>
    );
}
