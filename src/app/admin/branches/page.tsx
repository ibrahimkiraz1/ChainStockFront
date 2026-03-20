'use client';

import { useEffect, useState } from 'react';
import {
  getAllBranches,
  createBranch,
  updateBranch,
  deleteBranch,
  type Branch,
  type CreateBranchRequest,
} from '@/lib/api/services/branchService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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

export default function AdminBranchesPage() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState<'create' | 'edit' | null>(null);
  const [editingBranch, setEditingBranch] = useState<Branch | null>(null);
  const [form, setForm] = useState<CreateBranchRequest>({
    name: '',
    city: '',
    address: '',
  });
  const [submitting, setSubmitting] = useState(false);

  const loadBranches = () => {
    setLoading(true);
    getAllBranches()
      .then((res) => {
        setBranches(res.branches ?? []);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Şubeler yüklenemedi'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadBranches();
  }, []);

  const openCreate = () => {
    setForm({ name: '', city: '', address: '' });
    setEditingBranch(null);
    setOpenDialog('create');
  };

  const openEdit = (b: Branch) => {
    setEditingBranch(b);
    setForm({ name: b.name, city: b.city, address: b.address });
    setOpenDialog('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.city.trim() || !form.address.trim()) {
      toast.error('Tüm alanları doldurun.');
      return;
    }
    setSubmitting(true);
    try {
      if (openDialog === 'create') {
        const res = await createBranch(form);
        if (res.isSuccess) {
          toast.success(res.message);
          setOpenDialog(null);
          loadBranches();
        } else toast.error(res.message);
      } else if (editingBranch) {
        const res = await updateBranch(editingBranch.id, form);
        if (res.isSuccess) {
          toast.success(res.message);
          setOpenDialog(null);
          setEditingBranch(null);
          loadBranches();
        } else toast.error(res.message);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'İşlem başarısız');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu şubeyi silmek istediğinize emin misiniz?')) return;
    try {
      const res = await deleteBranch(id);
      if (res.isSuccess) {
        toast.success(res.message);
        loadBranches();
      } else toast.error(res.message);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Silinemedi');
    }
  };

  if (loading && branches.length === 0) {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Şubeler</h2>
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-2">Şubeler</h2>
      <p className="text-muted-foreground mb-4">Şube listesi ve yönetimi</p>

      <Button onClick={openCreate} className="mb-4">
        Yeni Şube
      </Button>

      {error && <p className="text-destructive mb-4">{error}</p>}

      <div className="space-y-2">
        {branches.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Henüz şube yok.
            </CardContent>
          </Card>
        ) : (
          branches.map((b) => (
            <Card key={b.id}>
              <CardContent className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">{b.name}</p>
                  <p className="text-sm text-muted-foreground">
                    {b.city} – {b.address}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEdit(b)}>
                    Düzenle
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive"
                    onClick={() => handleDelete(b.id)}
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
              {openDialog === 'create' ? 'Yeni Şube' : 'Şube Düzenle'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="branch-name">Ad</Label>
              <Input
                id="branch-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="branch-city">Şehir</Label>
              <Input
                id="branch-city"
                value={form.city}
                onChange={(e) => setForm((f) => ({ ...f, city: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="branch-address">Adres</Label>
              <Input
                id="branch-address"
                value={form.address}
                onChange={(e) => setForm((f) => ({ ...f, address: e.target.value }))}
              />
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
