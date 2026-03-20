'use client';

import React, { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Image from 'next/image';
import { useCart } from '@/context/CartContext';
import { isValidImageUrl } from '@/lib/utils';
import AuthGuard from '@/components/auth/AuthGuard';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { AddAddressForm } from '@/components/checkout/AddAddressForm';
import * as userAddressService from '@/lib/api/services/userAddressService';
import * as orderService from '@/lib/api/services/orderService';
import type { UserAddressDTO, PaymentInfo } from '@/types';
import { toast } from 'sonner';

function CheckoutContent() {
  const router = useRouter();
  const { items, total, clearCart } = useCart();
  const [addresses, setAddresses] = useState<UserAddressDTO[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string | null>(null);
  const [addressLoading, setAddressLoading] = useState(true);
  const [addAddressOpen, setAddAddressOpen] = useState(false);
  const [payment, setPayment] = useState<PaymentInfo>({
    cardNumber: '',
    cardHolderName: '',
    expiryMonth: '',
    expiryYear: '',
    cvv: '',
    amount: 0,
  });
  const [submitting, setSubmitting] = useState(false);
  const checkoutSuccessRef = useRef(false);

  // Boş sepet kontrolü (checkout başarılıysa redirect yapma - success sayfasına gideceğiz)
  useEffect(() => {
    if (items.length === 0 && !checkoutSuccessRef.current) {
      router.replace('/cart');
    }
  }, [items.length, router]);

  // Adresleri yükle
  useEffect(() => {
    async function loadAddresses() {
      setAddressLoading(true);
      try {
        const list = await userAddressService.getMyAddresses();
        setAddresses(list);
        if (list.length > 0 && !selectedAddressId) {
          const defaultAddr = list.find((a) => a.isDefault) || list[0];
          setSelectedAddressId(defaultAddr.id);
        }
      } catch {
        toast.error('Adresler yüklenemedi');
      } finally {
        setAddressLoading(false);
      }
    }
    loadAddresses();
  }, []);

  const updatePayment = (key: keyof PaymentInfo, value: string | number) => {
    setPayment((prev) => ({ ...prev, [key]: value }));
  };

  const handleAddressSuccess = (newAddresses: UserAddressDTO[]) => {
    setAddresses(newAddresses);
    if (newAddresses.length > 0 && !selectedAddressId) {
      const last = newAddresses[newAddresses.length - 1];
      setSelectedAddressId(last.id);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedAddressId) {
      toast.error('Lütfen bir teslimat adresi seçin');
      return;
    }
    if (!payment.cardNumber || !payment.cardHolderName || !payment.expiryMonth || !payment.expiryYear || !payment.cvv) {
      toast.error('Lütfen ödeme bilgilerini eksiksiz doldurun');
      return;
    }
    if (payment.cardNumber.replace(/\s/g, '').length !== 16) {
      toast.error('Kart numarası 16 haneli olmalıdır');
      return;
    }
    if (payment.cardHolderName.trim().length < 3) {
      toast.error('Kart sahibi adı en az 3 karakter olmalıdır');
      return;
    }
    if (!/^(0[1-9]|1[0-2])$/.test(payment.expiryMonth)) {
      toast.error('Geçerli bir son kullanma ayı girin (01-12)');
      return;
    }
    if (!/^\d{4}$/.test(payment.expiryYear) || parseInt(payment.expiryYear, 10) < new Date().getFullYear()) {
      toast.error('Geçerli bir son kullanma yılı girin');
      return;
    }
    if (!/^\d{3,4}$/.test(payment.cvv)) {
      toast.error('CVV 3 veya 4 haneli olmalıdır');
      return;
    }

    setSubmitting(true);
    try {
      const res = await orderService.checkout({
        userAddressId: selectedAddressId,
        paymentInfo: {
          ...payment,
          cardNumber: payment.cardNumber.replace(/\s/g, ''),
          amount: total,
        },
      });
      if (res.isSuccess) {
        checkoutSuccessRef.current = true;
        const params = new URLSearchParams({
          orderId: res.orderId,
          orderNumber: res.orderNumber,
        });
        if (res.trackingNumber) {
          params.set('trackingNumber', res.trackingNumber);
        }
        router.push(`/checkout/success?${params.toString()}`);
        clearCart({ silent: true });
      } else {
        toast.error(res.message || 'Sipariş oluşturulamadı');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Sipariş oluşturulurken hata oluştu');
    } finally {
      setSubmitting(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="w-8 h-8 border-2 border-brass border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <p className="text-xs uppercase tracking-[0.2em] text-brass font-medium mb-2">Checkout</p>
        <h1 className="font-display font-bold text-3xl sm:text-4xl">Siparişi Tamamla</h1>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
          {/* Sol: Sipariş özeti */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-card border border-border/50 rounded-lg p-6">
              <h2 className="font-display font-bold text-lg mb-4">Sipariş Özeti</h2>
              <div className="space-y-3">
                {items.map((item, i) => (
                  <div key={item.id} className="flex gap-4 py-3 border-b border-border/50 last:border-0">
                    <div className="relative w-16 h-16 rounded-md overflow-hidden bg-muted shrink-0">
                      {item.product.images.length > 0 && isValidImageUrl(item.product.images[0]) ? (
                        <Image
                          src={item.product.images[0]}
                          alt={item.product.name}
                          fill
                          className="object-cover"
                          sizes="64px"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-muted-foreground text-lg">📦</div>
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm">{item.product.name}</p>
                      <p className="text-xs text-muted-foreground">Adet: {item.quantity} × ${item.product.price.toFixed(2)}</p>
                    </div>
                    <p className="font-semibold text-sm shrink-0">${(item.product.price * item.quantity).toFixed(2)}</p>
                  </div>
                ))}
              </div>
              <Separator className="my-4" />
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Ara Toplam</span>
                  <span className="font-medium">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Kargo</span>
                  <span className="text-brass font-medium">Ücretsiz</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tahmini vergi (%8)</span>
                  <span className="font-medium">${(total * 0.08).toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between text-base">
                  <span className="font-display font-bold">Toplam</span>
                  <span className="font-display font-bold">${(total * 1.08).toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Sağ: Adres + Ödeme */}
          <div className="lg:col-span-1 space-y-6">
            {/* Adres seçimi */}
            <div className="bg-card border border-border/50 rounded-lg p-6">
              <h2 className="font-display font-bold text-lg mb-4">Teslimat Adresi</h2>
              {addressLoading ? (
                <div className="flex justify-center py-6">
                  <div className="w-6 h-6 border-2 border-brass border-t-transparent rounded-full animate-spin" />
                </div>
              ) : addresses.length === 0 ? (
                <div className="text-center py-4">
                  <p className="text-sm text-muted-foreground mb-4">Henüz adres eklemediniz.</p>
                  <Button type="button" variant="outline" onClick={() => setAddAddressOpen(true)}>
                    Yeni Adres Ekle
                  </Button>
                </div>
              ) : (
                <div className="space-y-3">
                  {addresses.map((addr) => (
                    <label
                      key={addr.id}
                      className={`flex items-start gap-3 p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedAddressId === addr.id ? 'border-brass bg-brass/5' : 'border-border/50 hover:border-brass/30'
                      }`}
                    >
                      <input
                        type="radio"
                        name="address"
                        value={addr.id}
                        checked={selectedAddressId === addr.id}
                        onChange={() => setSelectedAddressId(addr.id)}
                        className="mt-1"
                      />
                      <div>
                        <p className="font-medium text-sm">{addr.title}</p>
                        <p className="text-xs text-muted-foreground">{addr.address}</p>
                        <p className="text-xs text-muted-foreground">{addr.city}, {addr.district}</p>
                      </div>
                    </label>
                  ))}
                  <Button type="button" variant="ghost" size="sm" onClick={() => setAddAddressOpen(true)}>
                    + Yeni Adres Ekle
                  </Button>
                </div>
              )}
            </div>

            {/* Ödeme formu */}
            <div className="bg-card border border-border/50 rounded-lg p-6">
              <h2 className="font-display font-bold text-lg mb-4">Ödeme Bilgileri</h2>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="cardNumber">Kart Numarası</Label>
                  <Input
                    id="cardNumber"
                    value={payment.cardNumber}
                    onChange={(e) => updatePayment('cardNumber', e.target.value.replace(/\D/g, '').slice(0, 16))}
                    placeholder="1234 5678 9012 3456"
                    maxLength={19}
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="cardHolderName">Kart Sahibi Adı</Label>
                  <Input
                    id="cardHolderName"
                    value={payment.cardHolderName}
                    onChange={(e) => updatePayment('cardHolderName', e.target.value)}
                    placeholder="AD SOYAD"
                    required
                    minLength={3}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiryMonth">Son Kullanma Ayı</Label>
                    <Input
                      id="expiryMonth"
                      value={payment.expiryMonth}
                      onChange={(e) => updatePayment('expiryMonth', e.target.value.replace(/\D/g, '').slice(0, 2))}
                      placeholder="01"
                      maxLength={2}
                      required
                    />
                  </div>
                  <div>
                    <Label htmlFor="expiryYear">Son Kullanma Yılı</Label>
                    <Input
                      id="expiryYear"
                      value={payment.expiryYear}
                      onChange={(e) => updatePayment('expiryYear', e.target.value.replace(/\D/g, '').slice(0, 4))}
                      placeholder="2028"
                      maxLength={4}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label htmlFor="cvv">CVV</Label>
                  <Input
                    id="cvv"
                    type="password"
                    value={payment.cvv}
                    onChange={(e) => updatePayment('cvv', e.target.value.replace(/\D/g, '').slice(0, 4))}
                    placeholder="123"
                    maxLength={4}
                    required
                  />
                </div>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 bg-brass text-obsidian hover:bg-brass-light font-display font-semibold"
              disabled={submitting || addresses.length === 0}
            >
              {submitting ? (
                <span className="flex items-center justify-center gap-2">
                  <span className="w-4 h-4 border-2 border-obsidian border-t-transparent rounded-full animate-spin" />
                  İşleniyor...
                </span>
              ) : (
                'Siparişi Tamamla'
              )}
            </Button>
            <Link href="/cart" className="block text-center text-sm text-muted-foreground hover:text-brass transition-colors">
              Sepete Dön
            </Link>
          </div>
        </div>
      </form>

      <AddAddressForm
        open={addAddressOpen}
        onOpenChange={setAddAddressOpen}
        onSuccess={handleAddressSuccess}
      />
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <AuthGuard fallbackMessage="Sign in to complete checkout.">
      <CheckoutContent />
    </AuthGuard>
  );
}
