'use client';

import { useEffect, useState } from 'react';
import {
  getCampaigns,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  type CreateCampaignRequest,
} from '@/lib/api/services/campaignService';
import type { Campaign } from '@/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';

function toFormDate(iso: string) {
  try {
    const d = new Date(iso);
    return d.toISOString().slice(0, 16);
  } catch {
    return '';
  }
}

export default function AdminCampaignsPage() {
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState<'create' | 'edit' | null>(null);
  const [editingCampaign, setEditingCampaign] = useState<Campaign | null>(null);
  const [form, setForm] = useState<CreateCampaignRequest>({
    name: '',
    description: '',
    discountPercentage: 0,
    deadline: '',
    isActive: true,
  });
  const [submitting, setSubmitting] = useState(false);

  const loadCampaigns = () => {
    setLoading(true);
    getCampaigns()
      .then((res) => {
        setCampaigns(res.data ?? []);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Kampanyalar yüklenemedi'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCampaigns();
  }, []);

  const openCreate = () => {
    setEditingCampaign(null);
    setForm({
      name: '',
      description: '',
      discountPercentage: 0,
      deadline: new Date().toISOString().slice(0, 16),
      isActive: true,
    });
    setOpenDialog('create');
  };

  const openEdit = (c: Campaign) => {
    setEditingCampaign(c);
    setForm({
      name: c.title,
      description: c.description || '',
      discountPercentage: c.discount,
      deadline: toFormDate(c.endDate) || toFormDate(c.startDate),
      isActive: c.isActive,
    });
    setOpenDialog('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Kampanya adı girin.');
      return;
    }
    const deadline = form.deadline
      ? new Date(form.deadline).toISOString()
      : new Date().toISOString();
    setSubmitting(true);
    try {
      const body = { ...form, deadline };
      if (openDialog === 'create') {
        const res = await createCampaign(body);
        if (res.isSuccess) {
          toast.success(res.message);
          setOpenDialog(null);
          loadCampaigns();
        } else toast.error(res.message);
      } else if (editingCampaign) {
        const res = await updateCampaign(editingCampaign.id, body);
        if (res.isSuccess) {
          toast.success(res.message);
          setOpenDialog(null);
          setEditingCampaign(null);
          loadCampaigns();
        } else toast.error(res.message);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'İşlem başarısız');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu kampanyayı silmek istediğinize emin misiniz?')) return;
    try {
      const res = await deleteCampaign(id);
      if (res.isSuccess) {
        toast.success(res.message);
        loadCampaigns();
      } else toast.error(res.message);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Silinemedi');
    }
  };

  if (loading && campaigns.length === 0) {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Kampanyalar</h2>
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-2">Kampanyalar</h2>
      <p className="text-muted-foreground mb-4">Kampanya listesi ve yönetimi</p>

      <Button onClick={openCreate} className="mb-4">
        Yeni Kampanya
      </Button>

      {error && <p className="text-destructive mb-4">{error}</p>}

      <div className="space-y-2">
        {campaigns.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Henüz kampanya yok.
            </CardContent>
          </Card>
        ) : (
          campaigns.map((c) => (
            <Card key={c.id}>
              <CardContent className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{c.title}</p>
                  <p className="text-sm text-muted-foreground">
                    %{c.discount} indirim · {c.isActive ? 'Aktif' : 'Pasif'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(c)}>
                    Düzenle
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive"
                    onClick={() => handleDelete(c.id)}
                  >
                    Sil
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>

      <Dialog open={openDialog !== null} onOpenChange={() => setOpenDialog(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {openDialog === 'create' ? 'Yeni Kampanya' : 'Kampanya Düzenle'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="camp-name">Ad</Label>
              <Input
                id="camp-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="camp-desc">Açıklama</Label>
              <Input
                id="camp-desc"
                value={form.description || ''}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="camp-discount">İndirim (%)</Label>
              <Input
                id="camp-discount"
                type="number"
                min={0}
                max={100}
                value={form.discountPercentage}
                onChange={(e) =>
                  setForm((f) => ({ ...f, discountPercentage: Number(e.target.value) || 0 }))
                }
              />
            </div>
            <div>
              <Label htmlFor="camp-deadline">Bitiş tarihi</Label>
              <Input
                id="camp-deadline"
                type="datetime-local"
                value={form.deadline}
                onChange={(e) => setForm((f) => ({ ...f, deadline: e.target.value }))}
              />
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="camp-active"
                checked={form.isActive}
                onChange={(e) => setForm((f) => ({ ...f, isActive: e.target.checked }))}
              />
              <Label htmlFor="camp-active">Aktif</Label>
            </div>
            <DialogFooter>
              <Button type="button" variant="outline" onClick={() => setOpenDialog(null)}>
                İptal
              </Button>
              <Button type="submit" disabled={submitting}>
                {submitting ? 'Kaydediliyor...' : 'Kaydet'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
