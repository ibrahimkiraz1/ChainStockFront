import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function NotFound() {
    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4">
            <div className="text-center animate-scale-in">
                {/* Large 404 */}
                <div className="relative mb-8">
                    <span className="font-display font-extrabold text-[8rem] sm:text-[12rem] leading-none text-muted/50 select-none">
                        404
                    </span>
                    <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-16 h-16 rounded-full bg-brass/10 flex items-center justify-center animate-float">
                            <svg xmlns="http://www.w3.org/2000/svg" width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-brass">
                                <circle cx="12" cy="12" r="10" />
                                <path d="M16 16s-1.5-2-4-2-4 2-4 2" />
                                <line x1="9" y1="9" x2="9.01" y2="9" />
                                <line x1="15" y1="9" x2="15.01" y2="9" />
                            </svg>
                        </div>
                    </div>
                </div>

                <h1 className="font-display font-bold text-2xl sm:text-3xl mb-3">
                    Page not found
                </h1>
                <p className="text-muted-foreground max-w-md mx-auto mb-8">
                    The page you&apos;re looking for doesn&apos;t exist or has been moved. Let&apos;s get you back on track.
                </p>

                <div className="flex flex-wrap gap-3 justify-center">
                    <Link href="/">
                        <Button className="bg-brass text-obsidian hover:bg-brass-light font-display font-semibold px-6">
                            Go Home
                        </Button>
                    </Link>
                    <Link href="/products">
                        <Button variant="outline" className="font-display px-6">
                            Browse Products
                        </Button>
                    </Link>
                </div>
            </div>
        </div>
    );
}
