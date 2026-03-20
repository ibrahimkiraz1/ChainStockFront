// OrderDTO (GET /api/Order/my-orders response)
export interface OrderItemDTO {
  id: string;
  productName: string;
  productImageUrl: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
  status: number; // OrderItemStatus enum
}

export interface OrderDTO {
  id: string;
  orderNumber: string;
  orderDate: string;
  status: number; // OrderStatus enum
  statusText: string;
  paymentStatus: number;
  totalAmount: number;
  branchName: string;
  shippingAddress: string;
  estimatedDeliveryDate: string | null;
  items: OrderItemDTO[];
}

// Checkout request (POST /api/Order/checkout)
export interface PaymentInfo {
  cardNumber: string;
  cardHolderName: string;
  expiryMonth: string;
  expiryYear: string;
  cvv: string;
  amount: number;
}

export interface CheckoutRequest {
  userAddressId: string;
  paymentInfo: PaymentInfo;
}

// Checkout response
export interface CheckoutResponse {
  isSuccess: boolean;
  orderId: string;
  orderNumber: string;
  branchName: string;
  branchAddress: string;
  branchDistance: number;
  estimatedDeliveryDate: string | null;
  totalAmount: number;
  message: string;
  estimatedDeliveryDays: number;
  distanceKm: number;
  userAddress: string;
  deliveryFactors: string[];
  deliveryDescription: string;
  trackingNumber?: string | null;
}

// Admin: GET /api/Order (all orders) response
export interface AdminOrderResponseItem {
  id: string;
  userId: string;
  userName: string;
  totalAmount: number;
  status: number;
  userAddress: string | null;
  createdAt: string;
  itemCount: number;
}

export interface GetAllOrdersResponse {
  orders: AdminOrderResponseItem[];
  totalCount: number;
  isSuccess: boolean;
  message: string;
}
