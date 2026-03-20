'use client';

import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Product } from '@/types';
import { useCart } from '@/context/CartContext';
import { isValidImageUrl } from '@/lib/utils';
import { useFavorites } from '@/context/FavoritesContext';
import { Badge } from '@/components/ui/badge';

interface ProductCardProps {
    product: Product;
    index?: number;
}

export default function ProductCard({ product, index = 0 }: ProductCardProps) {
    const { addItem } = useCart();
    const { isFavorite, addFavorite, removeFavorite } = useFavorites();
    const liked = isFavorite(product.id);
    const hasDiscount = product.originalPrice && product.originalPrice > product.price;
    const discountPercent = hasDiscount
        ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
        : 0;

    return (
        <div
            className="group opacity-0 animate-fade-in-up"
            style={{ animationDelay: `${index * 80}ms`, animationFillMode: 'forwards' }}
        >
            <div className="relative bg-card rounded-lg border border-border/50 overflow-hidden transition-all duration-300 hover:shadow-lg hover:shadow-brass/5 hover:border-brass/20">
                {/* Image */}
                <Link href={`/product/${product.id}`} className="block img-zoom">
                    <div className="relative aspect-square bg-muted">
                        {product.images.length > 0 && isValidImageUrl(product.images[0]) ? (
                            <Image
                                src={product.images[0]}
                                alt={product.name}
                                fill
                                className="object-cover"
                                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                            />
                        ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                <span className="text-4xl">📦</span>
                            </div>
                        )}
                        {/* Badges */}
                        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
                            {hasDiscount && (
                                <Badge className="bg-brass text-obsidian font-bold text-[10px] px-2 py-0.5 border-0">
                                    −{discountPercent}%
                                </Badge>
                            )}
                            {product.featured && (
                                <Badge variant="secondary" className="text-[10px] px-2 py-0.5">
                                    Featured
                                </Badge>
                            )}
                            {!product.inStock && (
                                <Badge variant="destructive" className="text-[10px] px-2 py-0.5">
                                    Out of Stock
                                </Badge>
                            )}
                        </div>
                    </div>
                </Link>

                {/* Favorite Button */}
                <button
                    onClick={() => (liked ? removeFavorite(product.id) : addFavorite(product))}
                    className="absolute top-3 right-3 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center transition-all duration-200 hover:scale-110 z-10"
                    aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
                >
                    <svg
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill={liked ? '#c9a84c' : 'none'}
                        stroke={liked ? '#c9a84c' : 'currentColor'}
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                    </svg>
                </button>

                {/* Info */}
                <div className="p-4">
                    <p className="text-[11px] uppercase tracking-widest text-brass font-medium mb-1">
                        {product.category}
                    </p>
                    <Link href={`/product/${product.id}`}>
                        <h3 className="font-display font-semibold text-sm leading-tight mb-2 line-clamp-2 group-hover:text-brass transition-colors duration-200">
                            {product.name}
                        </h3>
                    </Link>

                    {/* Rating */}
                    <div className="flex items-center gap-1 mb-3">
                        <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <svg
                                    key={star}
                                    xmlns="http://www.w3.org/2000/svg"
                                    width="12"
                                    height="12"
                                    viewBox="0 0 24 24"
                                    fill={star <= Math.round(product.rating) ? '#c9a84c' : 'none'}
                                    stroke="#c9a84c"
                                    strokeWidth="1.5"
                                >
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-[11px] text-muted-foreground">({product.reviewCount})</span>
                    </div>

                    {/* Price + Add to Cart */}
                    <div className="flex items-center justify-between">
                        <div className="flex items-baseline gap-2">
                            <span className="font-display font-bold text-base">
                                ${product.price.toFixed(2)}
                            </span>
                            {hasDiscount && (
                                <span className="text-xs text-muted-foreground line-through">
                                    ${product.originalPrice!.toFixed(2)}
                                </span>
                            )}
                        </div>
                        <button
                            onClick={() => addItem(product)}
                            disabled={!product.inStock}
                            className="w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center transition-all duration-200 hover:bg-brass hover:scale-110 disabled:opacity-40 disabled:cursor-not-allowed disabled:hover:scale-100"
                            aria-label="Add to cart"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="12" y1="5" x2="12" y2="19" />
                                <line x1="5" y1="12" x2="19" y2="12" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}
