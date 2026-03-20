import apiClient from '@/lib/api/client';
import type {
  ShipmentSummary,
  TrackResponse,
  MyShipmentsResponse,
} from '@/types/shipping';

export async function getMyShipments(): Promise<ShipmentSummary[]> {
  const response = await apiClient.get<MyShipmentsResponse>(
    '/api/Shipping/my-shipments'
  );
  if (response?.success && Array.isArray(response.shipments)) {
    return response.shipments;
  }
  return [];
}

export async function trackShipment(
  trackingNumber: string
): Promise<TrackResponse | null> {
  try {
    const response = await apiClient.get<TrackResponse>(
      `/api/Shipping/track/${encodeURIComponent(trackingNumber)}`
    );
    if (response?.success) {
      return response;
    }
  } catch {
    // 404 veya diger hatalar - null dondur
  }
  return null;
}
