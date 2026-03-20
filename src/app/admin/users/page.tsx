'use client';

import { useEffect, useState } from 'react';
import { getAllUsers, assignRole, type AdminUserDto } from '@/lib/api/services/userService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { toast } from 'sonner';

const ROLES = ['Admin', 'Customer', 'Manager'];

export default function AdminUsersPage() {
  const [users, setUsers] = useState<AdminUserDto[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [assignEmail, setAssignEmail] = useState('');
  const [assignRoleValue, setAssignRoleValue] = useState('');
  const [assigning, setAssigning] = useState(false);

  const loadUsers = () => {
    setLoading(true);
    getAllUsers()
      .then((res) => {
        if (res.isSuccess && res.data) setUsers(res.data);
        else setUsers([]);
        setError(null);
      })
      .catch((err) => {
        setError(err.message || 'Kullanıcılar yüklenemedi');
      })
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    loadUsers();
  }, []);

  const handleAssignRole = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!assignEmail.trim() || !assignRoleValue) {
      toast.error('Email ve rol seçin.');
      return;
    }
    setAssigning(true);
    try {
      const res = await assignRole({ email: assignEmail.trim(), role: assignRoleValue });
      if (res.isSuccess) {
        toast.success(res.message);
        setAssignEmail('');
        setAssignRoleValue('');
        loadUsers();
      } else {
        toast.error(res.message);
      }
    } catch (err: unknown) {
      toast.error(err instanceof Error ? err.message : 'Rol atanamadı');
    } finally {
      setAssigning(false);
    }
  };

  if (loading && users.length === 0) {
    return (
      <div>
        <h2 className="font-display text-xl font-bold mb-4">Kullanıcılar</h2>
        <p className="text-muted-foreground">Yükleniyor...</p>
      </div>
    );
  }

  return (
    <div>
      <h2 className="font-display text-xl font-bold mb-2">Kullanıcılar</h2>
      <p className="text-muted-foreground mb-4">
        Kullanıcı listesi ve rol atama
      </p>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle className="text-base">Rol Ata</CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleAssignRole} className="flex flex-wrap items-end gap-3">
            <div className="space-y-2">
              <Label htmlFor="assign-email">Email</Label>
              <Input
                id="assign-email"
                type="email"
                placeholder="kullanici@email.com"
                value={assignEmail}
                onChange={(e) => setAssignEmail(e.target.value)}
                className="w-56"
              />
            </div>
            <div className="space-y-2">
              <Label>Rol</Label>
              <Select value={assignRoleValue} onValueChange={setAssignRoleValue}>
                <SelectTrigger className="w-36">
                  <SelectValue placeholder="Rol" />
                </SelectTrigger>
                <SelectContent>
                  {ROLES.map((r) => (
                    <SelectItem key={r} value={r}>
                      {r}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button type="submit" disabled={assigning}>
              {assigning ? 'Atanıyor...' : 'Rol Ata'}
            </Button>
          </form>
        </CardContent>
      </Card>

      {error && (
        <p className="text-destructive mb-4">{error}</p>
      )}

      <div className="space-y-2">
        {users.length === 0 ? (
          <Card>
            <CardContent className="py-8 text-center text-muted-foreground">
              Kullanıcı bulunamadı.
            </CardContent>
          </Card>
        ) : (
          users.map((u) => (
            <Card key={u.id}>
              <CardContent className="py-3 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-medium">
                    {u.name} {u.surname}
                  </p>
                  <p className="text-sm text-muted-foreground">{u.email ?? '-'}</p>
                </div>
                <p className="text-sm text-muted-foreground">{u.phoneNumber ?? '-'}</p>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}
