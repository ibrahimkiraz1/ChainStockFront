'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useRouter, useSearchParams } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import * as orderService from '@/lib/api/services/orderService';
import * as shippingService from '@/lib/api/services/shippingService';
import type { OrderDTO } from '@/types/order';
import type { ShipmentSummary } from '@/types/shipping';
import { isValidImageUrl } from '@/lib/utils';

export default function ProfilePage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const { user, isAuthenticated, isLoading, logout } = useAuth();
    const [orders, setOrders] = useState<OrderDTO[] | null>(null);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [ordersError, setOrdersError] = useState<string | null>(null);
    const [shipments, setShipments] = useState<ShipmentSummary[] | null>(null);
    const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);

    const tabParam = searchParams.get('tab') || 'profile';

    const loadOrders = useCallback(async () => {
        setOrdersLoading(true);
        setOrdersError(null);
        try {
            const [ordersList, shipmentsList] = await Promise.all([
                orderService.getMyOrders(),
                shippingService.getMyShipments(),
            ]);
            setOrders(ordersList);
            setShipments(shipmentsList);
        } catch (err) {
            setOrdersError(err instanceof Error ? err.message : 'Siparişler yüklenemedi');
            setOrders([]);
        } finally {
            setOrdersLoading(false);
        }
    }, []);

    useEffect(() => {
        loadOrders();
    }, [loadOrders]);

    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-[60vh]">
                <div className="w-8 h-8 border-2 border-brass border-t-transparent rounded-full animate-spin" />
            </div>
        );
    }

    if (!isAuthenticated || !user) {
        return (
            <div className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4 animate-fade-in">
                <div className="w-20 h-20 mb-6 rounded-full bg-muted flex items-center justify-center">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
                        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                        <circle cx="12" cy="7" r="4" />
                    </svg>
                </div>
                <h1 className="font-display font-bold text-2xl mb-2">Sign in required</h1>
                <p className="text-muted-foreground text-sm mb-6">You need to sign in to view your profile.</p>
                <Link href="/login">
                    <Button className="bg-brass text-obsidian hover:bg-brass-light font-display font-semibold">
                        Sign In
                    </Button>
                </Link>
            </div>
        );
    }

    const handleLogout = () => {
        logout();
        router.push('/');
    };

    return (
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 py-10">
            {/* Header */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6 mb-10 animate-fade-in">
                <div className="w-20 h-20 rounded-full bg-brass/20 flex items-center justify-center shrink-0">
                    <span className="font-display font-bold text-brass text-2xl">
                        {user.name.charAt(0).toUpperCase()}
                    </span>
                </div>
                <div className="flex-1">
                    <h1 className="font-display font-bold text-2xl sm:text-3xl">{user.name}</h1>
                    <p className="text-muted-foreground text-sm">{user.email}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                        Member since {new Date(user.joinedAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
                    </p>
                </div>
                <Button variant="outline" onClick={handleLogout} className="text-sm border-destructive/30 text-destructive hover:bg-destructive/10">
                    Log Out
                </Button>
            </div>

            <Tabs defaultValue={tabParam} className="animate-fade-in-up delay-100" style={{ animationFillMode: 'forwards', opacity: 0 }}>
                <TabsList className="mb-8 bg-muted">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="orders">Orders</TabsTrigger>
                    <TabsTrigger value="settings">Settings</TabsTrigger>
                </TabsList>

                <TabsContent value="profile">
                    <div className="bg-card border border-border/50 rounded-lg p-6">
                        <h2 className="font-display font-semibold text-lg mb-6">Personal Information</h2>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                            <div>
                                <label className="text-xs text-muted-foreground uppercase tracking-wider">Full Name</label>
                                <p className="font-medium mt-1">{user.name}</p>
                            </div>
                            <div>
                                <label className="text-xs text-muted-foreground uppercase tracking-wider">Email</label>
                                <p className="font-medium mt-1">{user.email}</p>
                            </div>
                            <div>
                                <label className="text-xs text-muted-foreground uppercase tracking-wider">Phone</label>
                                <p className="font-medium mt-1">{user.phone || 'Not set'}</p>
                            </div>
                            <div>
                                <label className="text-xs text-muted-foreground uppercase tracking-wider">Address</label>
                                <p className="font-medium mt-1">{user.address || 'Not set'}</p>
                            </div>
                        </div>
                        <Separator className="my-6" />
                        <Button variant="outline" className="text-sm border-brass/30 text-brass hover:bg-brass/10">
                            Edit Profile
                        </Button>
                    </div>
                </TabsContent>

                <TabsContent value="orders">
                    <div className="bg-card border border-border/50 rounded-lg p-6">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="font-display font-semibold text-lg">Order History</h2>
                            <Button
                                variant="ghost"
                                size="sm"
                                onClick={loadOrders}
                                disabled={ordersLoading}
                            >
                                {ordersLoading ? 'Yükleniyor...' : 'Yenile'}
                            </Button>
                        </div>
                        {ordersLoading && orders === null ? (
                            <div className="flex justify-center py-12">
                                <div className="w-8 h-8 border-2 border-brass border-t-transparent rounded-full animate-spin" />
                            </div>
                        ) : ordersError ? (
                            <div className="text-center py-12">
                                <p className="text-sm text-destructive mb-4">{ordersError}</p>
                                <Button variant="outline" onClick={loadOrders}>
                                    Tekrar Dene
                                </Button>
                            </div>
                        ) : !orders || orders.length === 0 ? (
                            <div className="text-center py-12">
                                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-muted flex items-center justify-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-muted-foreground">
                                        <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
                                        <line x1="3" y1="6" x2="21" y2="6" />
                                        <path d="M16 10a4 4 0 0 1-8 0" />
                                    </svg>
                                </div>
                                <p className="font-display font-semibold mb-1">No orders yet</p>
                                <p className="text-sm text-muted-foreground mb-4">Your order history will appear here.</p>
                                <Link href="/products">
                                    <Button variant="outline" className="text-sm border-brass/30 text-brass hover:bg-brass/10">
                                        Start Shopping
                                    </Button>
                                </Link>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                {orders.map((order) => (
                                    <div
                                        key={order.id}
                                        className="border border-border/50 rounded-lg overflow-hidden"
                                    >
                                        <button
                                            type="button"
                                            className="w-full flex items-center justify-between p-4 text-left hover:bg-muted/30 transition-colors"
                                            onClick={() => setExpandedOrderId(expandedOrderId === order.id ? null : order.id)}
                                        >
                                            <div>
                                                <p className="font-mono text-sm font-medium">{order.orderNumber}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(order.orderDate).toLocaleDateString('tr-TR')} · ${order.totalAmount.toFixed(2)}
                                                </p>
                                            </div>
                                            <span className="text-sm text-brass">{order.statusText}</span>
                                            <span className="text-muted-foreground">
                                                {expandedOrderId === order.id ? '−' : '+'}
                                            </span>
                                        </button>
                                        {expandedOrderId === order.id && (
                                            <div className="border-t border-border/50 p-4 bg-muted/20 space-y-4">
                                                <div className="text-sm">
                                                    <p><span className="text-muted-foreground">Teslimat:</span> {order.shippingAddress}</p>
                                                    <p><span className="text-muted-foreground">Şube:</span> {order.branchName}</p>
                                                    {order.estimatedDeliveryDate && (
                                                        <p><span className="text-muted-foreground">Tahmini teslimat:</span>{' '}
                                                            {new Date(order.estimatedDeliveryDate).toLocaleDateString('tr-TR')}
                                                        </p>
                                                    )}
                                                </div>
                                                {shipments && (() => {
                                                    const shipment = shipments.find((s) => s.orderId === order.id);
                                                    return shipment ? (
                                                        <div className="flex items-center gap-2">
                                                            <p className="text-sm">
                                                                <span className="text-muted-foreground">Kargo Takip No:</span>{' '}
                                                                <span className="font-mono">{shipment.trackingNumber}</span>
                                                            </p>
                                                            <Link href={`/track/${encodeURIComponent(shipment.trackingNumber)}`}>
                                                                <Button variant="outline" size="sm" className="text-xs">
                                                                    Kargo Takibi
                                                                </Button>
                                                            </Link>
                                                        </div>
                                                    ) : (
                                                        <p className="text-xs text-muted-foreground">Kargo henüz oluşturulmadı</p>
                                                    );
                                                })()}
                                                <Separator />
                                                <div className="space-y-2">
                                                    <p className="text-xs font-medium text-muted-foreground uppercase">Ürünler</p>
                                                    {order.items.map((item) => (
                                                        <div key={item.id} className="flex gap-3 py-2 border-b border-border/30 last:border-0">
                                                            <div className="relative w-12 h-12 rounded overflow-hidden bg-muted shrink-0">
                                                                {item.productImageUrl && isValidImageUrl(item.productImageUrl) ? (
                                                                    <Image
                                                                        src={item.productImageUrl}
                                                                        alt={item.productName}
                                                                        fill
                                                                        className="object-cover"
                                                                        sizes="48px"
                                                                    />
                                                                ) : (
                                                                    <div className="w-full h-full flex items-center justify-center text-muted-foreground">📦</div>
                                                                )}
                                                            </div>
                                                            <div className="flex-1 min-w-0">
                                                                <p className="text-sm font-medium">{item.productName}</p>
                                                                <p className="text-xs text-muted-foreground">{item.quantity} × ${item.unitPrice.toFixed(2)}</p>
                                                            </div>
                                                            <p className="text-sm font-semibold shrink-0">${item.totalPrice.toFixed(2)}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </TabsContent>

                <TabsContent value="settings">
                    <div className="bg-card border border-border/50 rounded-lg p-6 space-y-6">
                        <h2 className="font-display font-semibold text-lg">Account Settings</h2>
                        <div className="flex items-center justify-between py-3 border-b border-border/50">
                            <div>
                                <p className="font-medium text-sm">Email Notifications</p>
                                <p className="text-xs text-muted-foreground">Receive updates about orders and promotions</p>
                            </div>
                            <div className="w-10 h-6 bg-brass rounded-full relative cursor-pointer">
                                <div className="absolute top-0.5 right-0.5 w-5 h-5 bg-white rounded-full shadow transition-all" />
                            </div>
                        </div>
                        <div className="flex items-center justify-between py-3 border-b border-border/50">
                            <div>
                                <p className="font-medium text-sm">Two-Factor Authentication</p>
                                <p className="text-xs text-muted-foreground">Add an extra layer of security to your account</p>
                            </div>
                            <Button variant="outline" size="sm" className="text-xs">Enable</Button>
                        </div>
                        <Separator />
                        <div>
                            <h3 className="font-medium text-sm text-destructive mb-2">Danger Zone</h3>
                            <Button variant="outline" size="sm" className="text-xs border-destructive/30 text-destructive hover:bg-destructive/10">
                                Delete Account
                            </Button>
                        </div>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
}
