'use client';

import React from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import AuthGuard from '@/components/auth/AuthGuard';
import { Button } from '@/components/ui/button';

function SuccessContent() {
  const searchParams = useSearchParams();
  const orderId = searchParams.get('orderId');
  const orderNumber = searchParams.get('orderNumber');
  const trackingNumber = searchParams.get('trackingNumber');

  return (
    <div className="mx-auto max-w-2xl px-4 sm:px-6 lg:px-8 py-16 text-center">
      <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-green-500/20 flex items-center justify-center">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          width="40"
          height="40"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="text-green-600"
        >
          <path d="M20 6L9 17l-5-5" />
        </svg>
      </div>
      <h1 className="font-display font-bold text-2xl sm:text-3xl mb-2">Siparişiniz Alındı</h1>
      <p className="text-muted-foreground text-sm mb-6">
        Siparişiniz başarıyla oluşturuldu. En kısa sürede hazırlanacaktır.
      </p>
      {orderNumber && (
        <p className="font-mono text-sm bg-muted/50 px-4 py-2 rounded-lg inline-block mb-4">
          Sipariş No: {decodeURIComponent(orderNumber)}
        </p>
      )}
      {trackingNumber && (
        <div className="mb-8">
          <p className="font-mono text-sm bg-muted/50 px-4 py-2 rounded-lg inline-block mb-2">
            Kargo Takip No: {decodeURIComponent(trackingNumber)}
          </p>
          <Link href={`/track/${encodeURIComponent(trackingNumber)}`}>
            <Button variant="outline" size="sm" className="text-brass border-brass/30 hover:bg-brass/10">
              Kargo Takibi
            </Button>
          </Link>
        </div>
      )}
      <div className="flex flex-col sm:flex-row gap-4 justify-center">
        <Link href="/profile?tab=orders">
          <Button className="w-full sm:w-auto bg-brass text-obsidian hover:bg-brass-light font-display font-semibold">
            Siparişlerime Git
          </Button>
        </Link>
        <Link href="/products">
          <Button variant="outline" className="w-full sm:w-auto border-brass/30 text-brass hover:bg-brass/10">
            Alışverişe Devam
          </Button>
        </Link>
      </div>
    </div>
  );
}

export default function CheckoutSuccessPage() {
  return (
    <AuthGuard fallbackMessage="Sign in to view your order confirmation.">
      <SuccessContent />
    </AuthGuard>
  );
}
