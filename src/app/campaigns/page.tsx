'use client';

import React, { useState, useEffect } from 'react';
import CampaignBanner from '@/components/ui/CampaignBanner';
import { Campaign } from '@/types';
import * as campaignService from '@/lib/api/services/campaignService';
import { Badge } from '@/components/ui/badge';

export default function CampaignsPage() {
    const [campaigns, setCampaigns] = useState<Campaign[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        async function loadCampaigns() {
            setIsLoading(true);
            setError(null);
            try {
                const res = await campaignService.getCampaigns();
                if (res.success) {
                    setCampaigns(res.data);
                } else {
                    setError(res.message || 'Kampanyalar yuklenemedi');
                }
            } catch (err) {
                setError('Kampanyalar yuklenirken hata olustu');
            } finally {
                setIsLoading(false);
            }
        }
        loadCampaigns();
    }, []);

    if (isLoading) {
        return (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="mb-10">
                    <div className="h-4 w-24 bg-muted rounded mb-2" />
                    <div className="h-9 w-48 bg-muted rounded mb-2" />
                    <div className="h-4 w-64 bg-muted rounded" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {[1, 2, 3, 4].map((i) => (
                        <div key={i} className="h-48 bg-muted rounded-lg animate-pulse" />
                    ))}
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
                <div className="text-center py-20">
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

    const activeCampaigns = campaigns.filter((c) => c.isActive);
    const expiredCampaigns = campaigns.filter((c) => !c.isActive);

    return (
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
            {/* Header */}
            <div className="mb-10 animate-fade-in">
                <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Deals & Offers</p>
                <h1 className="font-display font-bold text-3xl sm:text-4xl mb-2">Campaigns</h1>
                <p className="text-muted-foreground">Discover our latest promotions and exclusive offers.</p>
            </div>

            {/* Active Campaigns */}
            {activeCampaigns.length > 0 && (
                <section className="mb-16">
                    <div className="flex items-center gap-3 mb-6">
                        <h2 className="font-display font-semibold text-xl">Active Now</h2>
                        <Badge className="bg-green-500/10 text-green-600 border-green-500/20 text-xs">
                            {activeCampaigns.length} active
                        </Badge>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {activeCampaigns.map((campaign, i) => (
                            <CampaignBanner key={campaign.id} campaign={campaign} variant={i === 0 ? 'large' : 'compact'} index={i} />
                        ))}
                    </div>
                </section>
            )}

            {/* Campaign Details Cards */}
            {activeCampaigns.length > 0 && (
                <section className="mb-16">
                    <h2 className="font-display font-semibold text-xl mb-6">Campaign Details</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {activeCampaigns.map((campaign, i) => (
                            <div
                                key={campaign.id}
                                className="bg-card rounded-lg border border-border/50 p-6 hover:border-brass/20 transition-all duration-300 opacity-0 animate-fade-in-up"
                                style={{ animationDelay: `${i * 80}ms`, animationFillMode: 'forwards' }}
                            >
                                <div className="flex items-start justify-between mb-4">
                                    <div>
                                        <h3 className="font-display font-bold text-lg">{campaign.title}</h3>
                                        <p className="text-sm text-muted-foreground">{campaign.subtitle}</p>
                                    </div>
                                    {campaign.discount > 0 && (
                                        <Badge className="bg-brass text-obsidian font-bold border-0 shrink-0">
                                            {campaign.discount}% OFF
                                        </Badge>
                                    )}
                                </div>
                                <p className="text-sm text-muted-foreground leading-relaxed mb-4">{campaign.description}</p>
                                <div className="flex items-center justify-between text-xs text-muted-foreground">
                                    <div className="flex items-center gap-2">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                                            <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                                            <line x1="16" y1="2" x2="16" y2="6" />
                                            <line x1="8" y1="2" x2="8" y2="6" />
                                            <line x1="3" y1="10" x2="21" y2="10" />
                                        </svg>
                                        <span>{new Date(campaign.startDate).toLocaleDateString()} — {new Date(campaign.endDate).toLocaleDateString()}</span>
                                    </div>
                                    {campaign.code && (
                                        <code className="px-2 py-1 bg-brass/10 text-brass rounded text-xs font-mono">
                                            {campaign.code}
                                        </code>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </section>
            )}

            {/* Empty state */}
            {campaigns.length === 0 && (
                <div className="text-center py-20">
                    <h3 className="font-display font-semibold text-lg mb-2">Henuz kampanya yok</h3>
                    <p className="text-muted-foreground text-sm">Yakinda yeni kampanyalar eklenecek.</p>
                </div>
            )}

            {/* Expired */}
            {expiredCampaigns.length > 0 && (
                <section>
                    <h2 className="font-display font-semibold text-xl mb-6 text-muted-foreground">Past Campaigns</h2>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 opacity-50">
                        {expiredCampaigns.map((campaign) => (
                            <div key={campaign.id} className="bg-card rounded-lg border border-border/50 p-6">
                                <h3 className="font-display font-bold">{campaign.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1">{campaign.subtitle}</p>
                            </div>
                        ))}
                    </div>
                </section>
            )}
        </div>
    );
}
