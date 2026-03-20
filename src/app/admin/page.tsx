'use client';

import Link from 'next/link';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const adminSections = [
  { href: '/admin/products', label: 'Ürünler', description: 'Ürün listesi, ekleme ve düzenleme' },
  { href: '/admin/campaigns', label: 'Kampanyalar', description: 'Kampanya yönetimi' },
  { href: '/admin/orders', label: 'Siparişler', description: 'Tüm siparişleri görüntüle' },
  { href: '/admin/categories', label: 'Kategoriler', description: 'Kategori listesi ve CRUD' },
  { href: '/admin/branches', label: 'Şubeler', description: 'Şube listesi ve CRUD' },
  { href: '/admin/users', label: 'Kullanıcılar', description: 'Kullanıcı listesi ve rol atama' },
];

export default function AdminPage() {
  return (
    <div>
      <h2 className="font-display text-2xl font-bold text-foreground mb-2">
        Yönetim paneline hoş geldiniz
      </h2>
      <p className="text-muted-foreground mb-6">
        Aşağıdaki bölümlere giderek içerikleri yönetebilirsiniz.
      </p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {adminSections.map((section) => (
          <Link key={section.href} href={section.href}>
            <Card className="h-full transition-colors hover:bg-muted/50">
              <CardHeader>
                <CardTitle className="text-lg">{section.label}</CardTitle>
                <CardDescription>{section.description}</CardDescription>
              </CardHeader>
            </Card>
          </Link>
        ))}
      </div>
    </div>
  );
}
