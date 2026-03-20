import Link from 'next/link';
import { Separator } from '@/components/ui/separator';

const footerLinks = {
    Shop: [
        { href: '/products', label: 'All Products' },
        { href: '/products?category=electronics', label: 'Electronics' },
        { href: '/products?category=clothing', label: 'Clothing' },
        { href: '/products?category=accessories', label: 'Accessories' },
        { href: '/products?category=home', label: 'Home' },
    ],
    Company: [
        { href: '/about', label: 'About Us' },
        { href: '/campaigns', label: 'Campaigns' },
        { href: '#', label: 'Careers' },
        { href: '#', label: 'Press' },
    ],
    Support: [
        { href: '#', label: 'Contact' },
        { href: '#', label: 'Shipping' },
        { href: '#', label: 'Returns' },
        { href: '#', label: 'FAQ' },
    ],
};

export default function Footer() {
    return (
        <footer className="bg-obsidian text-ivory/80 mt-auto">
            <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 pt-16 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 mb-12">
                    {/* Brand */}
                    <div className="lg:col-span-2">
                        <Link href="/" className="inline-flex items-center gap-2 mb-4">
                            <div className="w-8 h-8 bg-brass rounded-sm flex items-center justify-center">
                                <span className="font-display font-bold text-obsidian text-sm">CS</span>
                            </div>
                            <span className="font-display font-bold text-xl text-ivory tracking-tight">
                                Chain<span className="text-brass">Stock</span>
                            </span>
                        </Link>
                        <p className="text-sm text-ivory/50 max-w-xs leading-relaxed mb-6">
                            Curated goods for the design-conscious. Every product is selected for its craft, material, and lasting quality.
                        </p>
                        {/* Social Icons */}
                        <div className="flex gap-3">
                            {['X', 'IG', 'FB', 'YT'].map((social) => (
                                <a
                                    key={social}
                                    href="#"
                                    className="w-9 h-9 rounded-full border border-ivory/15 flex items-center justify-center text-xs font-medium text-ivory/40 hover:text-brass hover:border-brass/40 transition-colors duration-200"
                                >
                                    {social}
                                </a>
                            ))}
                        </div>
                    </div>

                    {/* Link Columns */}
                    {Object.entries(footerLinks).map(([title, links]) => (
                        <div key={title}>
                            <h4 className="font-display font-semibold text-sm text-ivory mb-4 tracking-wide uppercase">
                                {title}
                            </h4>
                            <ul className="space-y-2.5">
                                {links.map((link) => (
                                    <li key={link.label}>
                                        <Link
                                            href={link.href}
                                            className="text-sm text-ivory/45 hover:text-brass transition-colors duration-200"
                                        >
                                            {link.label}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    ))}
                </div>

                <Separator className="bg-ivory/10 mb-6" />

                {/* Bottom */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-ivory/30">
                    <p>© 2026 ChainStock. All rights reserved.</p>
                    <div className="flex gap-6">
                        <Link href="#" className="hover:text-ivory/60 transition-colors">Privacy</Link>
                        <Link href="#" className="hover:text-ivory/60 transition-colors">Terms</Link>
                        <Link href="#" className="hover:text-ivory/60 transition-colors">Cookies</Link>
                    </div>
                </div>
            </div>
        </footer>
    );
}
