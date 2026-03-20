import Link from 'next/link';
import Image from 'next/image';
import { Campaign } from '@/types';
import { isValidImageUrl } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';

interface CampaignBannerProps {
    campaign: Campaign;
    variant?: 'large' | 'compact';
    index?: number;
}

export default function CampaignBanner({ campaign, variant = 'compact', index = 0 }: CampaignBannerProps) {
    const isLarge = variant === 'large';

    return (
        <div
            className="opacity-0 animate-fade-in-up"
            style={{ animationDelay: `${index * 120}ms`, animationFillMode: 'forwards' }}
        >
            <Link
                href={campaign.categorySlug ? `/products?category=${campaign.categorySlug}` : '/products'}
                className={`group relative block overflow-hidden rounded-lg ${isLarge ? 'aspect-[21/9]' : 'aspect-[16/9]'
                    }`}
            >
                {/* Background Image */}
                {campaign.image && isValidImageUrl(campaign.image) ? (
                    <Image
                        src={campaign.image}
                        alt={campaign.title}
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                        sizes="(max-width: 768px) 100vw, 50vw"
                    />
                ) : (
                    <div className="absolute inset-0 bg-charcoal" />
                )}

                {/* Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/40 to-transparent" />

                {/* Content */}
                <div className="absolute inset-0 flex flex-col justify-end p-6 md:p-8">
                    {campaign.discount > 0 && (
                        <Badge className="w-fit bg-brass text-obsidian font-bold text-xs px-3 py-1 mb-3 border-0">
                            {campaign.discount}% OFF — Code: {campaign.code}
                        </Badge>
                    )}
                    <h3
                        className={`font-display font-bold text-ivory leading-tight mb-1 ${isLarge ? 'text-3xl md:text-4xl' : 'text-xl md:text-2xl'
                            }`}
                    >
                        {campaign.title}
                    </h3>
                    <p className="text-ivory/70 text-sm mb-1">{campaign.subtitle}</p>
                    {isLarge && (
                        <p className="text-ivory/50 text-sm max-w-lg hidden md:block">{campaign.description}</p>
                    )}
                    <span className="inline-flex items-center gap-1 text-brass text-sm font-medium mt-3 group-hover:gap-2 transition-all duration-300">
                        Shop Now
                        <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <line x1="5" y1="12" x2="19" y2="12" />
                            <polyline points="12 5 19 12 12 19" />
                        </svg>
                    </span>
                </div>
            </Link>
        </div>
    );
}
