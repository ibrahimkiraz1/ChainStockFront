'use client';

import React, { useState, useEffect, use } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Product } from '@/types';
import * as productService from '@/lib/api/services/productService';
import { useCart } from '@/context/CartContext';
import { useFavorites } from '@/context/FavoritesContext';
import ProductCard from '@/components/ui/ProductCard';
import { Button } from '@/components/ui/button';
import { isValidImageUrl } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';

export default function ProductDetailPage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = use(params);
    const { addItem, isInCart } = useCart();
    const { isFavorite, addFavorite, removeFavorite } = useFavorites();
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState(0);

    const [product, setProduct] = useState<Product | null>(null);
    const [relatedProducts, setRelatedProducts] = useState<Product[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadProduct() {
            setIsLoading(true);
            setError(null);
            try {
                const res = await productService.getProductById(id);
                if (res.success && res.data) {
                    setProduct(res.data);
                    // Ilgili urunleri yukle
                    const relatedRes = await productService.getRelatedProducts(id, res.data.categorySlug);
                    if (relatedRes.success) {
                        setRelatedProducts(relatedRes.data);
                    }
                } else {
                    setError(res.message || 'Urun bulunamadi');
                }
            } catch (err) {
                setError('Urun yuklenirken hata olustu');
            } finally {
                setIsLoading(false);
            }
        }
        loadProduct();
    }, [id]);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16">
                    <div className="aspect-square rounded-lg bg-muted animate-pulse" />
                    <div className="space-y-4">
                        <div className="h-4 w-20 bg-muted rounded" />
                        <div className="h-10 w-3/4 bg-muted rounded" />
                        <div className="h-4 w-1/2 bg-muted rounded" />
                        <div className="h-8 w-32 bg-muted rounded" />
                        <div className="h-20 w-full bg-muted rounded" />
                    </div>
                </div>
            </div>
        );
    }

    if (error || !product) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4">
                <h1 className="font-display font-bold text-3xl mb-4">Product Not Found</h1>
                <p className="text-muted-foreground mb-6">{error || 'The product you\'re looking for doesn\'t exist.'}</p>
                <Link href="/products">
                    <Button className="bg-brass text-obsidian hover:bg-brass-light">Back to Products</Button>
                </Link>
            </div>
        );
    }

    const liked = isFavorite(product.id);
    const inCart = isInCart(product.id);
    const hasDiscount = product.originalPrice && product.originalPrice > product.price;
    const discountPercent = hasDiscount
        ? Math.round(((product.originalPrice! - product.price) / product.originalPrice!) * 100)
        : 0;

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            {/* Breadcrumb */}
            <nav className="flex items-center gap-2 text-sm text-muted-foreground mb-8 animate-fade-in">
                <Link href="/" className="hover:text-foreground transition-colors">Home</Link>
                <span>/</span>
                <Link href="/products" className="hover:text-foreground transition-colors">Products</Link>
                <span>/</span>
                <Link href={`/products?category=${product.categorySlug}`} className="hover:text-foreground transition-colors">{product.category}</Link>
                <span>/</span>
                <span className="text-foreground">{product.name}</span>
            </nav>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 mb-20">
                {/* Images */}
                <div className="space-y-3 animate-fade-in-up">
                    <div className="relative aspect-square rounded-lg overflow-hidden bg-muted">
                        {(() => {
                            const mainUrl = product.images[selectedImage] || product.images[0];
                            if (mainUrl && isValidImageUrl(mainUrl)) {
                                return (
                                    <Image
                                        src={mainUrl}
                                        alt={product.name}
                                        fill
                                        className="object-cover"
                                        priority
                                        sizes="(max-width: 1024px) 100vw, 50vw"
                                    />
                                );
                            }
                            return (
                                <div className="w-full h-full flex items-center justify-center text-muted-foreground">
                                    <span className="text-6xl">📦</span>
                                </div>
                            );
                        })()}
                        {hasDiscount && (
                            <Badge className="absolute top-4 left-4 bg-brass text-obsidian font-bold border-0">
                                −{discountPercent}% OFF
                            </Badge>
                        )}
                    </div>
                    {product.images.length > 1 && (
                        <div className="flex gap-2">
                            {product.images.map((img, i) => (
                                <button
                                    key={i}
                                    onClick={() => setSelectedImage(i)}
                                    className={`relative w-20 h-20 rounded-md overflow-hidden border-2 transition-all ${selectedImage === i ? 'border-brass' : 'border-transparent opacity-60 hover:opacity-100'
                                        }`}
                                >
                                    {isValidImageUrl(img) ? (
                                        <Image src={img} alt={`${product.name} view ${i + 1}`} fill className="object-cover" sizes="80px" />
                                    ) : (
                                        <div className="w-full h-full bg-muted flex items-center justify-center text-muted-foreground text-xl">📦</div>
                                    )}
                                </button>
                            ))}
                        </div>
                    )}
                </div>

                {/* Product Info */}
                <div className="animate-fade-in-up delay-200" style={{ animationFillMode: 'forwards', opacity: 0 }}>
                    <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">{product.category}</p>
                    <h1 className="font-display font-bold text-2xl sm:text-3xl lg:text-4xl mb-4">{product.name}</h1>

                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-6">
                        <div className="flex">
                            {[1, 2, 3, 4, 5].map((star) => (
                                <svg key={star} xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill={star <= Math.round(product.rating) ? '#c9a84c' : 'none'} stroke="#c9a84c" strokeWidth="1.5">
                                    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
                                </svg>
                            ))}
                        </div>
                        <span className="text-sm text-muted-foreground">{product.rating} ({product.reviewCount} reviews)</span>
                    </div>

                    {/* Price */}
                    <div className="flex items-baseline gap-3 mb-6">
                        <span className="font-display font-bold text-3xl">${product.price.toFixed(2)}</span>
                        {hasDiscount && (
                            <span className="text-lg text-muted-foreground line-through">${product.originalPrice!.toFixed(2)}</span>
                        )}
                    </div>

                    <Separator className="mb-6" />

                    {/* Description */}
                    <p className="text-muted-foreground leading-relaxed mb-6">{product.description}</p>

                    {/* Stock Status */}
                    <div className="flex items-center gap-2 mb-6">
                        <div className={`w-2 h-2 rounded-full ${product.inStock ? 'bg-green-500' : 'bg-destructive'}`} />
                        <span className="text-sm font-medium">
                            {product.inStock ? `In Stock (${product.stockCount} available)` : 'Out of Stock'}
                        </span>
                    </div>

                    {/* Quantity + Actions */}
                    <div className="flex flex-col sm:flex-row gap-3 mb-6">
                        {/* Quantity */}
                        <div className="flex items-center border border-border rounded-lg h-12">
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-12 h-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                                aria-label="Decrease quantity"
                            >
                                −
                            </button>
                            <span className="w-12 h-full flex items-center justify-center font-medium text-sm border-x border-border">
                                {quantity}
                            </span>
                            <button
                                onClick={() => setQuantity(Math.min(product.stockCount, quantity + 1))}
                                className="w-12 h-full flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
                                aria-label="Increase quantity"
                            >
                                +
                            </button>
                        </div>
                        <Button
                            onClick={() => addItem(product, quantity)}
                            disabled={!product.inStock}
                            className="flex-1 h-12 bg-brass text-obsidian hover:bg-brass-light font-display font-semibold text-sm"
                        >
                            {inCart ? 'Add More to Cart' : 'Add to Cart'}
                        </Button>
                        <Button
                            onClick={() => (liked ? removeFavorite(product.id) : addFavorite(product))}
                            variant="outline"
                            className={`h-12 w-12 sm:w-12 ${liked ? 'border-brass text-brass' : 'border-border'}`}
                            aria-label={liked ? 'Remove from favorites' : 'Add to favorites'}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill={liked ? '#c9a84c' : 'none'} stroke={liked ? '#c9a84c' : 'currentColor'} strokeWidth="1.5">
                                <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
                            </svg>
                        </Button>
                    </div>

                    {/* Tags */}
                    {product.tags.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                            {product.tags.map((tag) => (
                                <Badge key={tag} variant="secondary" className="text-xs capitalize">
                                    {tag}
                                </Badge>
                            ))}
                        </div>
                    )}
                </div>
            </div>

            {/* Related Products */}
            {relatedProducts.length > 0 && (
                <section>
                    <div className="flex items-end justify-between mb-8">
                        <div>
                            <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-1">More from {product.category}</p>
                            <h2 className="font-display font-bold text-2xl">Related Products</h2>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {relatedProducts.map((p, i) => (
                            <ProductCard key={p.id} product={p} index={i} />
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
