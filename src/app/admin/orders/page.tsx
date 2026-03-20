'use client';

import { useEffect, useState } from 'react';
import { getAllOrders } from '@/lib/api/services/orderService';
import type { AdminOrderResponseItem } from '@/types/order';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

// Backend OrderStatus enum: 1=Pending, 2=Confirmed, 3=Preparing, 4=Shipped, 5=Delivered, 6=Cancelled
const statusLabels: Record<number, string> = {
  1: 'Beklemede',
  2: 'Onaylandı',
  3: 'Hazırlanıyor',
  4: 'Kargoda',
  5: 'Teslim Edildi',
  6: 'İptal',
};

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrderResponseItem[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    getAllOrders()
      .then((res) => {
        if (!cancelled) {
          setOrders(res.orders ?? []);
          setTotalCount(res.totalCount ?? 0);
          setError(null);
        }
      })
      .catch((err) => {
        if (!cancelled) setError(err.message || 'Siparişler yüklenemedi');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Siparişler</h2>
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Siparişler</h2>
        <p className="text-destructive">{error}</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-2">Siparişler</h2>
      <p className="text-muted-foreground mb-4">
        Toplam {totalCount} sipariş
      </p>
      <div className="space-y-3">
        {orders.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Henüz sipariş yok.
            </CardContent>
          </Card>
        ) : (
          orders.map((order) => (
            <Card key={order.id}>
              <CardHeader className="py-3">
                <CardTitle className="text-base flex flex-wrap items-center justify-between gap-2">
                  <span>#{order.id.slice(0, 8)}</span>
                  <span className="text-muted-foreground font-normal text-sm">
                    {statusLabels[order.status as keyof typeof statusLabels] ?? 'Bilinmiyor'}
                  </span>
                </CardTitle>
              </CardHeader>
              <CardContent className="py-0 pb-3 text-sm space-y-1">
                <p>
                  <span className="text-muted-foreground">Müşteri:</span>{' '}
                  {order.userName}
                </p>
                <p>
                  <span className="text-muted-foreground">Tutar:</span>{' '}
                  ₺{Number(order.totalAmount).toFixed(2)}
                </p>
                <p>
                  <span className="text-muted-foreground">Tarih:</span>{' '}
                  {order.createdAt ? new Date(order.createdAt).toLocaleString('tr-TR') : '-'}
                </p>
                <p>
                  <span className="text-muted-foreground">Kalem:</span>{' '}
                  {order.itemCount} ürün
                </p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
