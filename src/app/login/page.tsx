'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export default function LoginPage() {
    const router = useRouter();
    const { login, isLoading } = useAuth();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [errors, setErrors] = useState<{ email?: string; password?: string }>({});

    const validate = () => {
        const newErrors: { email?: string; password?: string } = {};
        if (!email) newErrors.email = 'Email is required';
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = 'Invalid email format';
        if (!password) newErrors.password = 'Password is required';
        else if (password.length < 6) newErrors.password = 'Password must be at least 6 characters';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validate()) return;
        const success = await login({ email, password });
        if (success) router.push('/profile');
    };

    return (
        <div className="min-h-[70vh] flex items-center justify-center px-4 py-12">
            <div className="w-full max-w-md animate-scale-in">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-brass rounded-sm flex items-center justify-center mx-auto mb-4">
                        <span className="font-display font-bold text-obsidian text-lg">CS</span>
                    </div>
                    <h1 className="font-display font-bold text-2xl sm:text-3xl mb-1">Welcome back</h1>
                    <p className="text-muted-foreground text-sm">Sign in to your ChainStock account</p>
                </div>

                <form onSubmit={handleSubmit} className="bg-card border border-border/50 rounded-lg p-6 sm:p-8 space-y-5">
                    <div className="space-y-2">
                        <Label htmlFor="email">Email</Label>
                        <Input
                            id="email"
                            type="email"
                            placeholder="you@example.com"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className={errors.email ? 'border-destructive' : ''}
                            autoComplete="email"
                        />
                        {errors.email && <p className="text-xs text-destructive">{errors.email}</p>}
                    </div>

                    <div className="space-y-2">
                        <div className="flex items-center justify-between">
                            <Label htmlFor="password">Password</Label>
                            <a href="#" className="text-xs text-brass hover:text-brass-light transition-colors">Forgot password?</a>
                        </div>
                        <Input
                            id="password"
                            type="password"
                            placeholder="••••••••"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className={errors.password ? 'border-destructive' : ''}
                            autoComplete="current-password"
                        />
                        {errors.password && <p className="text-xs text-destructive">{errors.password}</p>}
                    </div>

                    <Button
                        type="submit"
                        disabled={isLoading}
                        className="w-full h-11 bg-brass text-obsidian hover:bg-brass-light font-display font-semibold"
                    >
                        {isLoading ? 'Signing in...' : 'Sign In'}
                    </Button>

                    <p className="text-center text-sm text-muted-foreground">
                        Don&apos;t have an account?{' '}
                        <Link href="/register" className="text-brass hover:text-brass-light font-medium transition-colors">
                            Create one
                        </Link>
                    </p>
                </form>

                <p className="text-center text-xs text-muted-foreground mt-6">
                    Demo: use any email &amp; password (min 6 chars)
                </p>
            </div>
        </div>
    );
}
