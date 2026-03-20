'use client';

import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import * as shippingService from '@/lib/api/services/shippingService';
import type { TrackResponse } from '@/types/shipping';

export default function TrackDetailPage() {
  const params = useParams();
  const router = useRouter();
  const trackingNumber = decodeURIComponent((params.trackingNumber as string) || '');
  const [data, setData] = useState<TrackResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!trackingNumber) {
      setLoading(false);
      setError('Takip numarasi gecersiz');
      return;
    }
    shippingService
      .trackShipment(trackingNumber)
      .then((res) => {
        setData(res || null);
        if (!res) setError('Kargo bulunamadi');
      })
      .catch(() => {
        setError('Sorgulama sirasinda hata olustu');
      })
      .finally(() => setLoading(false));
  }, [trackingNumber]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-brass border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="mx-auto max-w-xl px-4 sm:px-6 lg:px-8 py-16 text-center">
        <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            className="text-muted-foreground"
          >
            <circle cx="12" cy="12" r="10" />
            <line x1="12" y1="8" x2="12" y2="12" />
            <line x1="12" y1="16" x2="12.01" y2="16" />
          </svg>
        </div>
        <h1 className="font-display font-bold text-xl mb-2">Kargo Bulunamadi</h1>
        <p className="text-muted-foreground text-sm mb-6">{error}</p>
        <Link href="/track">
          <Button variant="outline">Baska Takip Sorgula</Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <Link
          href="/track"
          className="text-sm text-muted-foreground hover:text-brass transition-colors"
        >
          Baska takip sorgula
        </Link>
      </div>

      <div className="bg-card border border-border/50 rounded-lg p-6 space-y-6">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-1">
            Takip No
          </p>
          <p className="font-mono text-lg font-bold">{data.trackingNumber}</p>
        </div>

        <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
          <span className="text-brass font-semibold">{data.currentStatusText}</span>
          <span className="text-muted-foreground text-sm">
            {data.carrier} - {data.currentLocation}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
          <div>
            <p className="text-muted-foreground text-xs uppercase">Gonderim</p>
            <p className="font-medium">{data.fromCity}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs uppercase">Varis</p>
            <p className="font-medium">{data.toCity}</p>
          </div>
          <div>
            <p className="text-muted-foreground text-xs uppercase">Mesafe</p>
            <p className="font-medium">{data.distanceKm.toFixed(0)} km</p>
          </div>
          {data.estimatedDelivery && (
            <div>
              <p className="text-muted-foreground text-xs uppercase">
                Tahmini Teslimat
              </p>
              <p className="font-medium">
                {new Date(data.estimatedDelivery).toLocaleDateString('tr-TR')}
              </p>
            </div>
          )}
          {data.actualDelivery && (
            <div>
              <p className="text-muted-foreground text-xs uppercase">
                Teslim Tarihi
              </p>
              <p className="font-medium">
                {new Date(data.actualDelivery).toLocaleDateString('tr-TR')}
              </p>
            </div>
          )}
        </div>

        <Separator />

        <div>
          <h2 className="font-display font-semibold text-lg mb-4">
            Durum Gecmisi
          </h2>
          <div className="space-y-3">
            {data.history
              .slice()
              .sort(
                (a, b) =>
                  new Date(b.timestamp).getTime() -
                  new Date(a.timestamp).getTime()
              )
              .map((item, i) => (
                <div
                  key={i}
                  className="flex gap-3 p-3 rounded-lg border border-border/50"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm">{item.statusText}</p>
                    <p className="text-xs text-muted-foreground">
                      {item.description}
                    </p>
                    {item.location && (
                      <p className="text-xs text-muted-foreground mt-1">
                        Konum: {item.location}
                      </p>
                    )}
                  </div>
                  <p className="text-xs text-muted-foreground shrink-0">
                    {new Date(item.timestamp).toLocaleString('tr-TR')}
                  </p>
                </div>
              ))}
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <Link href="/track">
          <Button variant="outline" size="sm">
            Baska Takip Sorgula
          </Button>
        </Link>
      </div>
    </div>
  );
}
