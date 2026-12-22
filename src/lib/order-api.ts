import { apiRequest } from './api';

export interface OrderItem {
  product?: string | { _id: string; name?: string; image?: string };
  name: string;
  image?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

export interface DeliveryAddress {
  fullName: string;
  phone: string;
  address: string;
  city: string;
  postalCode?: string;
}

export type OrderStatus =
  | 'pending'
  | 'processing'
  | 'ready_for_delivery'
  | 'out_for_delivery'
  | 'delivered'
  | 'cancelled'
  // Legacy values from older orders
  | 'confirmed'
  | 'shipped';

export interface Order {
  _id: string;
  orderNumber?: string;
  items: OrderItem[];
  deliveryAddress: DeliveryAddress;
  paymentMethod: 'cod' | 'stripe';
  paymentStatus?: 'pending' | 'paid' | 'failed';
  status: OrderStatus;
  subtotal: number;
  deliveryCharge: number;
  totalAmount: number;
  createdAt: string;
}

export const OrderApi = {
  getMyOrders: () => apiRequest<{ data: Order[] }>('/orders/my-orders'),
  cancelOrder: (orderId: string) =>
    apiRequest<{ data: Order; message?: string }>(`/orders/${orderId}/cancel`, {
      method: 'PATCH',
    }),
};