'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function TrackPage() {
  const router = useRouter();
  const [trackingNumber, setTrackingNumber] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = trackingNumber.trim();
    if (trimmed) {
      router.push(`/track/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-16">
      <div className="text-center mb-10">
        <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">
          Kargo Takibi
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl mb-2">
          Kargo Takip No ile Sorgula
        </h1>
        <p className="text-muted-foreground text-sm">
          Takip numaranizi girerek kargonuzun durumunu ogrenebilirsiniz
        </p>
      </div>
      <form
        onSubmit={handleSubmit}
        className="bg-card border border-border/50 rounded-lg p-6 space-y-4"
      >
        <div>
          <Label htmlFor="trackingNumber">Takip Numarasi</Label>
          <Input
            id="trackingNumber"
            value={trackingNumber}
            onChange={(e) => setTrackingNumber(e.target.value)}
            placeholder="Ornek: CHAIN123456789"
            required
            className="mt-2"
          />
        </div>
        <Button
          type="submit"
          className="w-full h-12 bg-brass text-obsidian hover:bg-brass-light font-display font-semibold"
        >
          Sorgula
        </Button>
      </form>
      <p className="text-center text-sm text-muted-foreground mt-6">
        Siparis verdiniz mi?{' '}
        <Link href="/profile?tab=orders" className="text-brass hover:underline">
          Siparislerime git
        </Link>
      </p>
    </div>
  );
}
