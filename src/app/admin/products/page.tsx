'use client';

import { useEffect, useState } from 'react';
import {
  getProducts,
  createProduct,
  updateProduct,
  deleteProduct,
  uploadProductImages,
  type CreateProductRequest,
  type UpdateProductRequest,
} from '@/lib/api/services/productService';
import { getCategories } from '@/lib/api/services/categoryService';
import type { Product } from '@/types';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';

export default function AdminProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [openDialog, setOpenDialog] = useState<'create' | 'edit' | null>(null);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [form, setForm] = useState<CreateProductRequest>({
    name: '',
    description: '',
    price: 0,
    categoryId: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [imageFiles, setImageFiles] = useState<File[]>([]);

  const loadProducts = () => {
    setLoading(true);
    getProducts()
      .then((res) => {
        setProducts(res.data ?? []);
        setError(null);
      })
      .catch((err) => setError(err.message || 'Ürünler yüklenemedi'))
      .finally(() => setLoading(false));
  };

  const loadCategories = () => {
    getCategories().then((res) => setCategories(res.data ?? []));
  };

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const openCreate = () => {
    setEditingProduct(null);
    setForm({ name: '', description: '', price: 0, categoryId: '' });
    setImageFiles([]);
    setOpenDialog('create');
  };

  // Find categoryId from categories by matching slug or name when we only have product.categorySlug
  const getCategoryIdForProduct = (p: Product): string => {
    const cat = categories.find(
      (c) => c.slug === p.categorySlug || c.name === p.category
    );
    return cat?.id ?? '';
  };

  const openEditFixed = (p: Product) => {
    setEditingProduct(p);
    const categoryId = getCategoryIdForProduct(p);
    setForm({
      name: p.name,
      description: p.description || '',
      price: p.price,
      categoryId,
    });
    setImageFiles([]);
    setOpenDialog('edit');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) {
      toast.error('Ürün adı girin.');
      return;
    }
    if (!form.categoryId) {
      toast.error('Kategori seçin.');
      return;
    }
    setSubmitting(true);
    try {
      if (openDialog === 'create') {
        const res = await createProduct(form);
        if (res.isSuccess && res.id) {
          if (imageFiles.length > 0) {
            await uploadProductImages(res.id, imageFiles);
          }
          toast.success(res.message);
          setOpenDialog(null);
          loadProducts();
        } else toast.error(res.message || 'Oluşturulamadı');
      } else if (editingProduct) {
        const res = await updateProduct(editingProduct.id, form);
        if (res.isSuccess) {
          if (imageFiles.length > 0) {
            await uploadProductImages(editingProduct.id, imageFiles);
          }
          toast.success(res.message);
          setOpenDialog(null);
          setEditingProduct(null);
          loadProducts();
        } else toast.error(res.message || 'Güncellenemedi');
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'İşlem başarısız');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Bu ürünü silmek istediğinize emin misiniz?')) return;
    try {
      const res = await deleteProduct(id);
      if (res.isSuccess) {
        toast.success(res.message);
        loadProducts();
      } else toast.error(res.message);
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Silinemedi');
    }
  };

  if (loading && products.length === 0) {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Ürünler</h2>
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-2">Ürünler</h2>
      <p className="text-muted-foreground mb-4">Ürün listesi ve yönetimi</p>

      <Button onClick={openCreate} className="mb-4">
        Yeni Ürün
      </Button>

      {error && <p className="text-destructive mb-4">{error}</p>}

      <div className="space-y-2">
        {products.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Henüz ürün yok.
            </CardContent>
          </Card>
        ) : (
          products.map((p) => (
            <Card key={p.id}>
              <CardContent className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-3">
                  {p.images?.[0] && (
                    <img
                      src={p.images[0]}
                      alt=""
                      className="w-12 h-12 object-cover rounded"
                    />
                  )}
                  <div>
                    <p className="font-medium">{p.name}</p>
                    <p className="text-sm text-muted-foreground">
                      ₺{p.price.toFixed(2)} · {p.category}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" size="sm" onClick={() => openEditFixed(p)}>
                    Düzenle
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-destructive"
                    onClick={() => handleDelete(p.id)}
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
              {openDialog === 'create' ? 'Yeni Ürün' : 'Ürün Düzenle'}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="prod-name">Ürün adı</Label>
              <Input
                id="prod-name"
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="prod-desc">Açıklama</Label>
              <Input
                id="prod-desc"
                value={form.description || ''}
                onChange={(e) => setForm((f) => ({ ...f, description: e.target.value }))}
              />
            </div>
            <div>
              <Label htmlFor="prod-price">Fiyat (₺)</Label>
              <Input
                id="prod-price"
                type="number"
                min={0}
                step={0.01}
                value={form.price || ''}
                onChange={(e) =>
                  setForm((f) => ({ ...f, price: Number(e.target.value) || 0 }))
                }
              />
            </div>
            <div>
              <Label>Kategori</Label>
              <Select
                value={form.categoryId}
                onValueChange={(v) => setForm((f) => ({ ...f, categoryId: v }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Kategori seçin" />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label>Resimler (opsiyonel)</Label>
              <Input
                type="file"
                accept="image/*"
                multiple
                onChange={(e) =>
                  setImageFiles(e.target.files ? Array.from(e.target.files) : [])
                }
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
