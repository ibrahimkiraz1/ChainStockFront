'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { isValidImageUrl } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import AuthGuard from '@/components/auth/AuthGuard';

export default function CartPage() {
    const { items, removeItem, updateQuantity, clearCart, total, itemCount } = useCart();

    const content = items.length === 0 ? (
        <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in">
            <div className="w-20 h-20 mb-6 rounded-full bg-muted flex items-center justify-center">
                <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
                    <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                    <line x1="3" y1="6" x2="21" y2="6" />
                    <path d="M16 10a4 4 0 0 1-8 0" />
                </svg>
            </div>
            <h1 className="font-display font-bold text-2xl mb-2">Your cart is empty</h1>
            <p className="text-muted-foreground text-sm mb-6">Looks like you haven&apos;t added any items yet.</p>
            <Link href="/products">
                <Button className="bg-brass text-obsidian hover:bg-brass-light font-display font-semibold">
                    Start Shopping
                </Button>
            </Link>
        </div>
    ) : (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            {/* Header */}
            <div className="flex items-end justify-between mb-8 animate-fade-in">
                <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Shopping</p>
                    <h1 className="font-display font-bold text-3xl sm:text-4xl">Your Cart</h1>
                    <p className="text-muted-foreground text-sm mt-1">{itemCount} {itemCount === 1 ? 'item' : 'items'}</p>
                </div>
                <Button variant="ghost" onClick={clearCart} className="text-sm text-muted-foreground hover:text-destructive">
                    Clear Cart
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
                {/* Cart Items */}
                <div className="lg:col-span-2 space-y-4">
                    {items.map((item, i) => (
                        <div
                            key={item.id}
                            className="flex gap-4 p-4 bg-card rounded-lg border border-border/50 opacity-0 animate-fade-in-up"
                            style={{ animationDelay: `${i * 60}ms`, animationFillMode: 'forwards' }}
                        >
                            {/* Image */}
                            <Link href={`/product/${item.product.id}`} className="shrink-0">
                                <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-md overflow-hidden bg-muted img-zoom">
                                    {item.product.images.length > 0 && isValidImageUrl(item.product.images[0]) ? (
                                        <Image
                                            src={item.product.images[0]}
                                            alt={item.product.name}
                                            fill
                                            className="object-cover"
                                            sizes="112px"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-2xl">📦</div>
                                    )}
                                </div>
                            </Link>

                            {/* Info */}
                            <div className="flex-1 min-w-0">
                                <div className="flex items-start justify-between gap-2">
                                    <div>
                                        <p className="text-[10px] uppercase tracking-widest text-brass font-medium">{item.product.category}</p>
                                        <Link href={`/product/${item.product.id}`}>
                                            <h3 className="font-display font-semibold text-sm leading-tight hover:text-brass transition-colors">
                                                {item.product.name}
                                            </h3>
                                        </Link>
                                    </div>
                                    <button
                                        onClick={() => removeItem(item.product.id)}
                                        className="text-muted-foreground hover:text-destructive transition-colors shrink-0"
                                        aria-label="Remove item"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                            <line x1="18" y1="6" x2="6" y2="18" />
                                            <line x1="6" y1="6" x2="18" y2="18" />
                                        </svg>
                                    </button>
                                </div>

                                <div className="flex items-center justify-between mt-3">
                                    {/* Quantity */}
                                    <div className="flex items-center border border-border rounded h-8">
                                        <button
                                            onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                                            className="w-8 h-full text-xs text-muted-foreground hover:text-foreground flex items-center justify-center"
                                            aria-label="Decrease"
                                        >
                                            −
                                        </button>
                                        <span className="w-8 h-full text-xs font-medium flex items-center justify-center border-x border-border">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                                            className="w-8 h-full text-xs text-muted-foreground hover:text-foreground flex items-center justify-center"
                                            aria-label="Increase"
                                        >
                                            +
                                        </button>
                                    </div>

                                    {/* Price */}
                                    <p className="font-display font-bold text-sm">
                                        ${(item.product.price * item.quantity).toFixed(2)}
                                    </p>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-card border border-border/50 rounded-lg p-6 sticky top-24 animate-fade-in-up delay-200" style={{ animationFillMode: 'forwards', opacity: 0 }}>
                        <h2 className="font-display font-bold text-lg mb-4">Order Summary</h2>
                        <div className="space-y-3 text-sm">
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Subtotal</span>
                                <span className="font-medium">${total.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Shipping</span>
                                <span className="text-brass font-medium">Free</span>
                            </div>
                            <div className="flex justify-between">
                                <span className="text-muted-foreground">Tax (est.)</span>
                                <span className="font-medium">${(total * 0.08).toFixed(2)}</span>
                            </div>
                            <Separator />
                            <div className="flex justify-between text-base">
                                <span className="font-display font-bold">Total</span>
                                <span className="font-display font-bold">${(total * 1.08).toFixed(2)}</span>
                            </div>
                        </div>
                        <Button asChild className="w-full mt-6 h-12 bg-brass text-obsidian hover:bg-brass-light font-display font-semibold">
                            <Link href="/checkout">Proceed to Checkout</Link>
                        </Button>
                        <Link href="/products" className="block text-center text-sm text-muted-foreground hover:text-brass transition-colors mt-3">
                            Continue Shopping
                        </Link>
                    </div>
                </div>
            </div>
        </div>
    );

    return (
        <AuthGuard fallbackMessage="Sign in to view your cart.">
            {content}
        </AuthGuard>
    );
}
