'use client';

import React, { Suspense, useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import ProductCard from '@/components/ui/ProductCard';
import { Product, Category } from '@/types';
import * as productService from '@/lib/api/services/productService';
import * as categoryService from '@/lib/api/services/categoryService';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { ProductGridSkeleton } from '@/components/ui/LoadingSkeleton';

function ProductsContent() {
    const searchParams = useSearchParams();
    const initialCategory = searchParams.get('category') || '';

    const [products, setProducts] = useState<Product[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    const [search, setSearch] = useState('');
    const [category, setCategory] = useState(initialCategory);
    const [sortBy, setSortBy] = useState('newest');

    // Backend'den verileri yukle
    useEffect(() => {
        async function loadData() {
            setIsLoading(true);
            setError(null);
            try {
                const [productsRes, categoriesRes] = await Promise.all([
                    productService.getProducts(),
                    categoryService.getCategories(),
                ]);

                if (productsRes.success) {
                    setProducts(productsRes.data);
                } else {
                    setError(productsRes.message || 'Urunler yuklenemedi');
                }

                if (categoriesRes.success) {
                    setCategories(categoriesRes.data);
                }
            } catch (err) {
                setError('Veriler yuklenirken bir hata olustu');
            } finally {
                setIsLoading(false);
            }
        }
        loadData();
    }, []);

    const filteredProducts = useMemo(() => {
        let result = [...products];

        if (search) {
            const q = search.toLowerCase();
            result = result.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.description.toLowerCase().includes(q) ||
                    p.tags.some((t) => t.toLowerCase().includes(q))
            );
        }

        if (category) {
            result = result.filter((p) => p.categorySlug === category);
        }

        switch (sortBy) {
            case 'price-asc':
                result.sort((a, b) => a.price - b.price);
                break;
            case 'price-desc':
                result.sort((a, b) => b.price - a.price);
                break;
            case 'name':
                result.sort((a, b) => a.name.localeCompare(b.name));
                break;
            case 'rating':
                result.sort((a, b) => b.rating - a.rating);
                break;
            case 'newest':
                result.sort(
                    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
                );
                break;
        }

        return result;
    }, [products, search, category, sortBy]);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-8">
                    <div className="h-4 w-24 bg-muted rounded mb-2" />
                    <div className="h-9 w-48 bg-muted rounded mb-2" />
                    <div className="h-4 w-32 bg-muted rounded" />
                </div>
                <ProductGridSkeleton count={8} />
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="text-center py-20 animate-fade-in">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-destructive/10 flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-destructive">
                            <circle cx="12" cy="12" r="10" />
                            <line x1="15" y1="9" x2="9" y2="15" />
                            <line x1="9" y1="9" x2="15" y2="15" />
                        </svg>
                    </div>
                    <h3 className="font-display font-semibold text-lg mb-2">Bir hata olustu</h3>
                    <p className="text-muted-foreground text-sm mb-4">{error}</p>
                    <button
                        onClick={() => window.location.reload()}
                        className="text-sm text-brass hover:text-brass-light transition-colors"
                    >
                        Tekrar Dene
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            {/* Header */}
            <div className="mb-8 animate-fade-in">
                <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Collection</p>
                <h1 className="font-display font-bold text-3xl sm:text-4xl mb-2">
                    {category
                        ? categories.find((c) => c.slug === category)?.name || 'Products'
                        : 'All Products'}
                </h1>
                <p className="text-muted-foreground text-sm">
                    {filteredProducts.length} {filteredProducts.length === 1 ? 'product' : 'products'} found
                </p>
            </div>

            {/* Filters Bar */}
            <div className="flex flex-col sm:flex-row gap-3 mb-8 animate-fade-in-up delay-100" style={{ animationFillMode: 'forwards', opacity: 0 }}>
                {/* Search */}
                <div className="relative flex-1 max-w-md">
                    <svg
                        className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                        xmlns="http://www.w3.org/2000/svg"
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="1.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <circle cx="11" cy="11" r="8" />
                        <line x1="21" y1="21" x2="16.65" y2="16.65" />
                    </svg>
                    <Input
                        placeholder="Search products..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="pl-10 h-10"
                    />
                </div>

                {/* Category Filter */}
                <Select value={category || 'all'} onValueChange={(v) => setCategory(v === 'all' ? '' : v)}>
                    <SelectTrigger className="w-full sm:w-44 h-10">
                        <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="all">All Categories</SelectItem>
                        {categories.map((cat) => (
                            <SelectItem key={cat.slug} value={cat.slug}>
                                {cat.icon} {cat.name}
                            </SelectItem>
                        ))}
                    </SelectContent>
                </Select>

                {/* Sort */}
                <Select value={sortBy} onValueChange={setSortBy}>
                    <SelectTrigger className="w-full sm:w-44 h-10">
                        <SelectValue placeholder="Sort by" />
                    </SelectTrigger>
                    <SelectContent>
                        <SelectItem value="newest">Newest</SelectItem>
                        <SelectItem value="price-asc">Price: Low → High</SelectItem>
                        <SelectItem value="price-desc">Price: High → Low</SelectItem>
                        <SelectItem value="name">Name A-Z</SelectItem>
                        <SelectItem value="rating">Top Rated</SelectItem>
                    </SelectContent>
                </Select>
            </div>

            {/* Active Filters */}
            {(category || search) && (
                <div className="flex flex-wrap gap-2 mb-6">
                    {category && (
                        <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1 cursor-pointer hover:bg-destructive/10" onClick={() => setCategory('')}>
                            {categories.find((c) => c.slug === category)?.name}
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </Badge>
                    )}
                    {search && (
                        <Badge variant="secondary" className="flex items-center gap-1 px-3 py-1 cursor-pointer hover:bg-destructive/10" onClick={() => setSearch('')}>
                            &quot;{search}&quot;
                            <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                <line x1="18" y1="6" x2="6" y2="18" />
                                <line x1="6" y1="6" x2="18" y2="18" />
                            </svg>
                        </Badge>
                    )}
                </div>
            )}

            {/* Product Grid */}
            {filteredProducts.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                    {filteredProducts.map((product, i) => (
                        <ProductCard key={product.id} product={product} index={i} />
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 animate-fade-in">
                    <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
                            <circle cx="11" cy="11" r="8" />
                            <line x1="21" y1="21" x2="16.65" y2="16.65" />
                        </svg>
                    </div>
                    <h3 className="font-display font-semibold text-lg mb-2">No products found</h3>
                    <p className="text-muted-foreground text-sm">Try adjusting your filters or search terms.</p>
                </div>
            )}
        </div>
    );
}

export default function ProductsPage() {
    return (
        <Suspense fallback={
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-8">
                    <div className="h-4 w-24 bg-muted rounded mb-2" />
                    <div className="h-9 w-48 bg-muted rounded mb-2" />
                    <div className="h-4 w-32 bg-muted rounded" />
                </div>
                <ProductGridSkeleton count={8} />
            </div>
        }>
            <ProductsContent />
        </Suspense>
    );
}
