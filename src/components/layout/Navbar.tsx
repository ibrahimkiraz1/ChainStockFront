'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from '@/components/ui/sheet';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';

const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/products', label: 'Products' },
    { href: '/campaigns', label: 'Campaigns' },
    { href: '/about', label: 'About' },
];

export default function Navbar() {
    const pathname = usePathname();
    const { itemCount } = useCart();
    const { favoriteCount } = useFavorites();
    const { user, isAuthenticated, logout } = useAuth();
    const [mobileOpen, setMobileOpen] = useState(false);

    return (
        <header className="sticky top-0 z-50 w-full glass border-b border-border/50">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                <div className="flex h-16 items-center justify-between">
                    {/* Logo */}
                    <Link href="/" className="flex items-center gap-2 group">
                        <div className="w-8 h-8 bg-brass rounded-sm flex items-center justify-center transition-transform group-hover:rotate-12 duration-300">
                            <span className="font-display font-bold text-obsidian text-sm">CS</span>
                        </div>
                        <span className="font-display font-bold text-xl tracking-tight hidden sm:block">
                            Chain<span className="text-brass">Stock</span>
                        </span>
                    </Link>

                    {/* Desktop Nav */}
                    <nav className="hidden md:flex items-center gap-1">
                        {navLinks.map((link) => (
                            <Link
                                key={link.href}
                                href={link.href}
                                className={`px-4 py-2 text-sm font-medium rounded-md transition-all duration-200 ${pathname === link.href
                                        ? 'text-brass bg-brass/10'
                                        : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}
                    </nav>

                    {/* Actions */}
                    <div className="flex items-center gap-1">
                        {/* Favorites - only when authenticated */}
                        {isAuthenticated && (
                            <Link href="/favorites">
                                <Button variant="ghost" size="icon" className="relative">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                                    </svg>
                                    {favoriteCount > 0 && (
                                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-brass text-obsidian text-[10px] font-bold rounded-full flex items-center justify-center">
                                            {favoriteCount}
                                        </span>
                                    )}
                                </Button>
                            </Link>
                        )}

                        {/* Cart - only when authenticated */}
                        {isAuthenticated && (
                            <Link href="/cart">
                                <Button variant="ghost" size="icon" className="relative">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                        <line x1="3" y1="6" x2="21" y2="6" />
                                        <path d="M16 10a4 4 0 0 1-8 0" />
                                    </svg>
                                    {itemCount > 0 && (
                                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-brass text-obsidian text-[10px] font-bold rounded-full flex items-center justify-center">
                                            {itemCount}
                                        </span>
                                    )}
                                </Button>
                            </Link>
                        )}

                        {/* User Menu */}
                        {isAuthenticated ? (
                            <DropdownMenu>
                                <DropdownMenuTrigger asChild>
                                    <Button variant="ghost" size="icon" className="rounded-full">
                                        <div className="w-7 h-7 bg-brass/20 rounded-full flex items-center justify-center">
                                            <span className="text-xs font-bold text-brass">
                                                {user?.name?.charAt(0).toUpperCase() || 'U'}
                                            </span>
                                        </div>
                                    </Button>
                                </DropdownMenuTrigger>
                                <DropdownMenuContent align="end" className="w-48">
                                    <div className="px-2 py-1.5">
                                        <p className="text-sm font-medium">{user?.name}</p>
                                        <p className="text-xs text-muted-foreground">{user?.email}</p>
                                    </div>
                                    <DropdownMenuSeparator />
                                    {user?.role === 'Admin' && (
                                        <DropdownMenuItem asChild>
                                            <Link href="/admin">Yönetim Paneli</Link>
                                        </DropdownMenuItem>
                                    )}
                                    <DropdownMenuItem asChild>
                                        <Link href="/profile">Profile</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuItem asChild>
                                        <Link href="/favorites">Favorites</Link>
                                    </DropdownMenuItem>
                                    <DropdownMenuSeparator />
                                    <DropdownMenuItem onClick={logout} className="text-destructive">
                                        Log Out
                                    </DropdownMenuItem>
                                </DropdownMenuContent>
                            </DropdownMenu>
                        ) : (
                            <Link href="/login">
                                <Button variant="ghost" size="sm" className="text-sm font-medium">
                                    Sign In
                                </Button>
                            </Link>
                        )}

                        {/* Mobile Menu */}
                        <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
                            <SheetTrigger asChild className="md:hidden">
                                <Button variant="ghost" size="icon">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="3" y1="6" x2="21" y2="6" />
                                        <line x1="3" y1="12" x2="21" y2="12" />
                                        <line x1="3" y1="18" x2="21" y2="18" />
                                    </svg>
                                </Button>
                            </SheetTrigger>
                            <SheetContent side="right" className="w-72">
                                <SheetTitle className="font-display text-lg mb-6">Menu</SheetTitle>
                                <nav className="flex flex-col gap-1">
                                    {navLinks.map((link) => (
                                        <Link
                                            key={link.href}
                                            href={link.href}
                                            onClick={() => setMobileOpen(false)}
                                            className={`px-4 py-3 text-sm font-medium rounded-md transition-colors ${pathname === link.href
                                                    ? 'text-brass bg-brass/10'
                                                    : 'text-muted-foreground hover:text-foreground hover:bg-muted'
                                                }`}
                                        >
                                            {link.label}
                                        </Link>
                                    ))}
                                    {isAuthenticated && (
                                        <>
                                            <div className="my-4 border-t border-border" />
                                            <Link
                                                href="/cart"
                                                onClick={() => setMobileOpen(false)}
                                                className="px-4 py-3 text-sm font-medium rounded-md text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-between"
                                            >
                                                Cart
                                                {itemCount > 0 && (
                                                    <span className="ml-2 px-2 py-0.5 bg-brass/10 text-brass text-xs rounded-full">
                                                        {itemCount}
                                                    </span>
                                                )}
                                            </Link>
                                            <Link
                                                href="/favorites"
                                                onClick={() => setMobileOpen(false)}
                                                className="px-4 py-3 text-sm font-medium rounded-md text-muted-foreground hover:text-foreground hover:bg-muted flex items-center justify-between"
                                            >
                                                Favorites
                                                {favoriteCount > 0 && (
                                                    <span className="ml-2 px-2 py-0.5 bg-brass/10 text-brass text-xs rounded-full">
                                                        {favoriteCount}
                                                    </span>
                                                )}
                                            </Link>
                                            {user?.role === 'Admin' && (
                                                <Link
                                                    href="/admin"
                                                    onClick={() => setMobileOpen(false)}
                                                    className="px-4 py-3 text-sm font-medium rounded-md text-muted-foreground hover:text-foreground hover:bg-muted"
                                                >
                                                    Yönetim Paneli
                                                </Link>
                                            )}
                                        </>
                                    )}
                                </nav>
                            </SheetContent>
                        </Sheet>
                    </div>
                </div>
            </div>
        </header>
    );
}
