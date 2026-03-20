'use client';

import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from '@/components/ui/dialog';
import * as userAddressService from '@/lib/api/services/userAddressService';
import type { AddUserAddressRequest, UserAddressDTO } from '@/types/address';
import { toast } from 'sonner';

interface AddAddressFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: (addresses: UserAddressDTO[]) => void;
}

const emptyForm: AddUserAddressRequest = {
  title: '',
  city: '',
  district: '',
  neighborhood: '',
  street: '',
  buildingNumber: '',
  apartmentNumber: '',
  floor: '',
  description: '',
  postalCode: '',
  isDefault: false,
};

export function AddAddressForm({
  open,
  onOpenChange,
  onSuccess,
}: AddAddressFormProps) {
  const [form, setForm] = useState<AddUserAddressRequest>(emptyForm);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const body: AddUserAddressRequest = {
        ...form,
        apartmentNumber: form.apartmentNumber || undefined,
        floor: form.floor || undefined,
        description: form.description || undefined,
        postalCode: form.postalCode || undefined,
      };
      const res = await userAddressService.addAddress(body);
      if (res.isSuccess) {
        toast.success(res.message || 'Adres eklendi');
        setForm(emptyForm);
        onOpenChange(false);
        const addresses = await userAddressService.getMyAddresses();
        onSuccess(addresses);
      } else {
        toast.error(res.message || 'Adres eklenemedi');
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Adres eklenirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const update = (key: keyof AddUserAddressRequest, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Yeni Adres Ekle</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <Label htmlFor="title">Adres Başlığı</Label>
            <Input
              id="title"
              value={form.title}
              onChange={(e) => update('title', e.target.value)}
              placeholder="Ev, İş vb."
              required
              minLength={2}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="city">Şehir</Label>
              <Input
                id="city"
                value={form.city}
                onChange={(e) => update('city', e.target.value)}
                placeholder="İstanbul"
                required
                minLength={2}
              />
            </div>
            <div>
              <Label htmlFor="district">İlçe</Label>
              <Input
                id="district"
                value={form.district}
                onChange={(e) => update('district', e.target.value)}
                placeholder="Kadıköy"
                required
                minLength={2}
              />
            </div>
          </div>
          <div>
            <Label htmlFor="neighborhood">Mahalle</Label>
            <Input
              id="neighborhood"
              value={form.neighborhood}
              onChange={(e) => update('neighborhood', e.target.value)}
              placeholder="Mahalle adı"
              required
              minLength={2}
            />
          </div>
          <div>
            <Label htmlFor="street">Sokak / Cadde</Label>
            <Input
              id="street"
              value={form.street}
              onChange={(e) => update('street', e.target.value)}
              placeholder="Sokak ve cadde adı"
              required
              minLength={3}
            />
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="buildingNumber">Bina No</Label>
              <Input
                id="buildingNumber"
                value={form.buildingNumber}
                onChange={(e) => update('buildingNumber', e.target.value)}
                placeholder="12"
                required
              />
            </div>
            <div>
              <Label htmlFor="apartmentNumber">Daire No (opsiyonel)</Label>
              <Input
                id="apartmentNumber"
                value={form.apartmentNumber || ''}
                onChange={(e) => update('apartmentNumber', e.target.value)}
                placeholder="5"
              />
            </div>
          </div>
          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="isDefault"
              checked={form.isDefault}
              onChange={(e) => update('isDefault', e.target.checked)}
            />
            <Label htmlFor="isDefault">Varsayılan adres olarak ayarla</Label>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              İptal
            </Button>
            <Button type="submit" disabled={loading}>
              {loading ? 'Ekleniyor...' : 'Adres Ekle'}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
