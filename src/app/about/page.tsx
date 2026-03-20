import React from 'react';
import Image from 'next/image';
import { Separator } from '@/components/ui/separator';

const values = [
    {
        icon: '✦',
        title: 'Curated Selection',
        description: 'Every product is hand-selected for its design integrity, material quality, and lasting value.',
    },
    {
        icon: '◆',
        title: 'Transparent Craft',
        description: 'We partner directly with makers, ensuring fair practices and authentic provenance.',
    },
    {
        icon: '▲',
        title: 'Built to Last',
        description: 'We believe in fewer, better things. Products that age well and become more yours over time.',
    },
    {
        icon: '●',
        title: 'Design-First',
        description: 'Form follows function, but never at the cost of beauty. We celebrate intentional design.',
    },
];

const team = [
    { name: 'Jordan Kale', role: 'Founder & Creative Director', image: 'https://picsum.photos/seed/team1/400/400' },
    { name: 'Morgan Reeves', role: 'Head of Product', image: 'https://picsum.photos/seed/team2/400/400' },
    { name: 'Casey Orin', role: 'Design Lead', image: 'https://picsum.photos/seed/team3/400/400' },
    { name: 'Riley Sato', role: 'Operations Director', image: 'https://picsum.photos/seed/team4/400/400' },
];

export default function AboutPage() {
    return (
        <div>
            {/* Hero */}
            <section className="relative h-[50vh] min-h-[400px] flex items-center">
                <Image
                    src="https://picsum.photos/seed/about-hero/1920/800"
                    alt="About ChainStock"
                    fill
                    className="object-cover"
                    priority
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/90 via-obsidian/50 to-obsidian/30" />
                <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
                    <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-3 animate-fade-in">Our Story</p>
                    <h1 className="font-display font-extrabold text-4xl sm:text-5xl md:text-6xl text-ivory leading-tight animate-fade-in-up">
                        Objects that
                        <br />
                        matter.
                    </h1>
                </div>
            </section>

            {/* Story */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
                    <div className="animate-fade-in-up">
                        <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-3">Est. 2024</p>
                        <h2 className="font-display font-bold text-2xl sm:text-3xl mb-6">
                            We started with a simple question: <em className="text-brass">what if every purchase felt intentional?</em>
                        </h2>
                        <div className="space-y-4 text-muted-foreground leading-relaxed">
                            <p>
                                ChainStock was born from a frustration with the disposable nature of modern commerce. In an age of endless options, we believed there was space for a store that curates fewer, better things.
                            </p>
                            <p>
                                We work directly with designers and artisans who share our obsession with material quality, functional beauty, and lasting craft. Every product on our platform has been tested, evaluated, and chosen because it represents something worth owning.
                            </p>
                            <p>
                                Our name reflects our philosophy: every link in the supply chain matters. From raw material to your doorstep, we maintain visibility and accountability at every stage.
                            </p>
                        </div>
                    </div>
                    <div className="relative aspect-[4/5] rounded-lg overflow-hidden animate-fade-in-up delay-200" style={{ animationFillMode: 'forwards', opacity: 0 }}>
                        <Image
                            src="https://picsum.photos/seed/about-story/800/1000"
                            alt="Our workshop"
                            fill
                            className="object-cover"
                            sizes="(max-width: 1024px) 100vw, 50vw"
                        />
                    </div>
                </div>
            </section>

            {/* Values */}
            <section className="bg-obsidian py-20">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-14">
                        <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Principles</p>
                        <h2 className="font-display font-bold text-2xl sm:text-3xl text-ivory">What We Stand For</h2>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {values.map((value, i) => (
                            <div
                                key={value.title}
                                className="p-6 rounded-lg border border-ivory/10 opacity-0 animate-fade-in-up"
                                style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}
                            >
                                <span className="text-brass text-2xl">{value.icon}</span>
                                <h3 className="font-display font-bold text-ivory mt-4 mb-2">{value.title}</h3>
                                <p className="text-ivory/50 text-sm leading-relaxed">{value.description}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center mb-14">
                    <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">The People</p>
                    <h2 className="font-display font-bold text-2xl sm:text-3xl">Our Team</h2>
                </div>
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
                    {team.map((member, i) => (
                        <div
                            key={member.name}
                            className="group text-center opacity-0 animate-fade-in-up"
                            style={{ animationDelay: `${i * 100}ms`, animationFillMode: 'forwards' }}
                        >
                            <div className="relative aspect-square rounded-lg overflow-hidden mb-4 img-zoom">
                                <Image
                                    src={member.image}
                                    alt={member.name}
                                    fill
                                    className="object-cover"
                                    sizes="(max-width: 768px) 50vw, 25vw"
                                />
                            </div>
                            <h3 className="font-display font-semibold text-sm">{member.name}</h3>
                            <p className="text-xs text-muted-foreground mt-1">{member.role}</p>
                        </div>
                    ))}
                </div>
            </section>

            {/* Stats */}
            <section className="border-t border-border">
                <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-16">
                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
                        {[
                            { value: '2,400+', label: 'Products Curated' },
                            { value: '120+', label: 'Artisan Partners' },
                            { value: '35K', label: 'Happy Customers' },
                            { value: '12', label: 'Countries Served' },
                        ].map((stat, i) => (
                            <div key={stat.label} className="opacity-0 animate-fade-in" style={{ animationDelay: `${i * 150}ms`, animationFillMode: 'forwards' }}>
                                <p className="font-display font-extrabold text-3xl sm:text-4xl text-brass">{stat.value}</p>
                                <Separator className="max-w-12 mx-auto my-3" />
                                <p className="text-sm text-muted-foreground">{stat.label}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    );
}
