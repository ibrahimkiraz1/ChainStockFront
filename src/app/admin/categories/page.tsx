'use client';

import { useEffect, useState } from 'react';
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  type CreateCategoryRequest,
} from '@/lib/api/services/categoryService';
import type { Category } from '@/types';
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

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState<'create' | 'edit' | null>(null);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [name, setName] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadCategories = () => {
    setLoading(true);
    getCategories()
      .then((res) => {
        setCategories(res.data ?? []);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Kategoriler yüklenemedi'))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditingCategory(null);
    setName('');
    setOpenDialog('create');
  };

  const openEdit = (c: Category) => {
    setEditingCategory(c);
    setName(c.name);
    setOpenDialog('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      toast.error('Kategori adı girin.');
      return;
    }
    setSubmitting(true);
    try {
      if (openDialog === 'create') {
        const res = await createCategory({ name: name.trim() });
        if (res.isSuccess) {
          toast.success(res.message);
          setOpenDialog(null);
          loadCategories();
        } else toast.error(res.message);
      } else if (editingCategory) {
        const res = await updateCategory(editingCategory.id, { name: name.trim() });
        if (res.isSuccess) {
          toast.success(res.message);
          setOpenDialog(null);
          setEditingCategory(null);
          loadCategories();
        } else toast.error(res.message);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'İşlem başarısız');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu kategoriyi silmek istediğinize emin misiniz?')) return;
    try {
      const res = await deleteCategory(id);
      if (res.isSuccess) {
        toast.success(res.message);
        loadCategories();
      } else toast.error(res.message);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Silinemedi');
    }
  };

  if (loading && categories.length === 0) {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Kategoriler</h2>
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-2">Kategoriler</h2>
      <p className="text-muted-foreground mb-4">Kategori listesi ve yönetimi</p>

      <Button onClick={openCreate} className="mb-4">
        Yeni Kategori
      </Button>

      {error && <p className="text-destructive mb-4">{error}</p>}

      <div className="space-y-2">
        {categories.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Henüz kategori yok.
            </CardContent>
          </Card>
        ) : (
          categories.map((c) => (
            <Card key={c.id}>
              <CardContent className="py-3 flex flex-wrap items-center justify-between gap-2">
                <p className="font-medium">{c.name}</p>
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
              {openDialog === 'create' ? 'Yeni Kategori' : 'Kategori Düzenle'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="cat-name">Kategori adı</Label>
              <Input
                id="cat-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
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
