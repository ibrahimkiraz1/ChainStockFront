'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import ProductCard from '@/components/ui/ProductCard';
import CampaignBanner from '@/components/ui/CampaignBanner';
import { Product, Campaign, Category } from '@/types';
import { isValidImageUrl } from '@/lib/utils';
import * as productService from '@/lib/api/services/productService';
import * as campaignService from '@/lib/api/services/campaignService';
import * as categoryService from '@/lib/api/services/categoryService';
import { Button } from '@/components/ui/button';

export default function HomePage() {
  const [featuredProducts, setFeaturedProducts] = useState<Product[]>([]);
  const [activeCampaigns, setActiveCampaigns] = useState<Campaign[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      setIsLoading(true);
      try {
        const [productsRes, campaignsRes, categoriesRes] = await Promise.all([
          productService.getFeaturedProducts(),
          campaignService.getActiveCampaigns(),
          categoryService.getCategories(),
        ]);

        if (productsRes.success) setFeaturedProducts(productsRes.data);
        if (campaignsRes.success) setActiveCampaigns(campaignsRes.data);
        if (categoriesRes.success) setCategories(categoriesRes.data);
      } catch (err) {
        console.error('Ana sayfa verileri yuklenemedi:', err);
      } finally {
        setIsLoading(false);
      }
    }
    loadData();
  }, []);

  return (
    <div>
      {/* ── Hero Section ───────────────────────────────────── */}
      <section className="relative h-[80vh] min-h-[600px] flex items-center overflow-hidden">
        {/* BG Image */}
        <Image
          src="https://picsum.photos/seed/hero-chain/1920/1080"
          alt="Hero"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian/90 via-obsidian/60 to-transparent" />

        {/* Content */}
        <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brass/15 border border-brass/25 mb-6 animate-fade-in">
              <div className="w-1.5 h-1.5 rounded-full bg-brass animate-pulse" />
              <span className="text-xs font-medium text-brass tracking-wide uppercase">
                Spring Collection 2026
              </span>
            </div>
            <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl lg:text-7xl text-ivory leading-[1.05] mb-5 animate-fade-in-up">
              Objects of
              <br />
              <span className="text-brass">Lasting Intent</span>
            </h1>
            <p className="text-ivory/60 text-base sm:text-lg max-w-lg mb-8 animate-fade-in-up delay-200" style={{ animationFillMode: 'forwards', opacity: 0 }}>
              Curated goods for the design-conscious. Every product is selected for its craft, material, and enduring quality.
            </p>
            <div className="flex flex-wrap gap-3 animate-fade-in-up delay-300" style={{ animationFillMode: 'forwards', opacity: 0 }}>
              <Link href="/products">
                <Button className="bg-brass text-obsidian hover:bg-brass-light font-display font-semibold px-7 h-12 text-sm">
                  Explore Collection
                </Button>
              </Link>
              <Link href="/about">
                <Button variant="outline" className="bg-transparent border-ivory/20 text-ivory hover:bg-ivory/20 hover:text-ivory font-display h-12 px-7 text-sm">
                  Our Story
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* Scroll Indicator */}
        <div className="absolute bottom-8 left-1/2 -translate-x-1/2 animate-float">
          <div className="w-6 h-10 rounded-full border-2 border-ivory/20 flex items-start justify-center pt-2">
            <div className="w-1 h-2.5 rounded-full bg-brass animate-pulse" />
          </div>
        </div>
      </section>

      {/* ── Featured Campaigns ─────────────────────────────── */}
      {activeCampaigns.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
          <div className="flex items-end justify-between mb-10">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Limited Time</p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl">Active Campaigns</h2>
            </div>
            <Link href="/campaigns" className="text-sm text-muted-foreground hover:text-brass transition-colors hidden sm:block">
              View All →
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {activeCampaigns.slice(0, 2).map((campaign, i) => (
              <CampaignBanner key={campaign.id} campaign={campaign} variant={i === 0 ? 'large' : 'compact'} index={i} />
            ))}
          </div>
        </section>
      )}

      {/* ── Featured Products ──────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pb-20">
        <div className="flex items-end justify-between mb-10">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Handpicked</p>
            <h2 className="font-display font-bold text-2xl sm:text-3xl">Featured Products</h2>
          </div>
          <Link href="/products" className="text-sm text-muted-foreground hover:text-brass transition-colors hidden sm:block">
            View All →
          </Link>
        </div>
        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((i) => (
              <div key={i} className="aspect-[3/4] bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : featuredProducts.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {featuredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} index={i} />
            ))}
          </div>
        ) : (
          <p className="text-center text-muted-foreground py-10">Henuz urun eklenmemis.</p>
        )}
      </section>

      {/* ── Categories ─────────────────────────────────────── */}
      {categories.length > 0 && (
        <section className="bg-obsidian py-20">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Browse</p>
              <h2 className="font-display font-bold text-2xl sm:text-3xl text-ivory">Shop by Category</h2>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              {categories.map((cat, i) => (
                <Link
                  key={cat.id}
                  href={`/products?category=${cat.slug}`}
                  className="group relative aspect-[4/3] rounded-lg overflow-hidden opacity-0 animate-fade-in-up"
                  style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}
                >
                  {cat.image && isValidImageUrl(cat.image) ? (
                    <Image
                      src={cat.image}
                      alt={cat.name}
                      fill
                      className="object-cover transition-transform duration-500 group-hover:scale-110"
                      sizes="(max-width: 768px) 50vw, 25vw"
                    />
                  ) : (
                    <div className="w-full h-full bg-charcoal" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-obsidian/80 via-obsidian/20 to-transparent" />
                  <div className="absolute inset-0 flex flex-col items-center justify-end p-4 text-center">
                    <span className="text-2xl mb-1">{cat.icon}</span>
                    <h3 className="font-display font-bold text-ivory text-sm sm:text-base">{cat.name}</h3>
                    <p className="text-ivory/50 text-xs">{cat.productCount} products</p>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── CTA Banner ─────────────────────────────────────── */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
        <div className="relative rounded-xl overflow-hidden bg-gradient-to-r from-obsidian to-charcoal p-12 md:p-16 text-center">
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, #c9a84c 0%, transparent 50%), radial-gradient(circle at 70% 80%, #c9a84c 0%, transparent 50%)' }} />
          <div className="relative z-10">
            <h2 className="font-display font-bold text-2xl sm:text-3xl md:text-4xl text-ivory mb-4">
              Join the ChainStock Community
            </h2>
            <p className="text-ivory/50 max-w-md mx-auto mb-8">
              Get early access to new arrivals, exclusive deals, and curated style guides.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center max-w-md mx-auto">
              <input
                type="email"
                placeholder="Your email address"
                className="flex-1 h-12 px-4 rounded-lg bg-ivory/10 border border-ivory/15 text-ivory placeholder:text-ivory/30 text-sm focus:outline-none focus:border-brass/50 transition-colors"
              />
              <Button className="bg-brass text-obsidian hover:bg-brass-light font-display font-semibold h-12 px-6">
                Subscribe
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
