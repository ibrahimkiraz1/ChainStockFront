// ShipmentSummary (GET my-shipments item)
export interface ShipmentSummary {
  orderId: string;
  trackingNumber: string;
  carrier: string;
  currentStatus: number;
  currentStatusText: string;
  currentLocation: string;
  estimatedDelivery: string | null;
  actualDelivery: string | null;
  distanceKm: number;
  fromCity: string;
  toCity: string;
  createdAt: string;
}

// ShippingHistoryItem (track response history)
export interface ShippingHistoryItem {
  status: number;
  statusText: string;
  description: string;
  location: string | null;
  timestamp: string;
  notes: string | null;
}

// TrackResponse (GET track/{trackingNumber})
export interface TrackResponse {
  success: boolean;
  trackingNumber: string;
  carrier: string;
  currentStatus: number;
  currentStatusText: string;
  currentLocation: string;
  estimatedDelivery: string | null;
  actualDelivery: string | null;
  distanceKm: number;
  fromCity: string;
  toCity: string;
  notes: string | null;
  history: ShippingHistoryItem[];
}

// MyShipmentsResponse (GET my-shipments)
export interface MyShipmentsResponse {
  success: boolean;
  shipments: ShipmentSummary[];
}
