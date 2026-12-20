import { apiRequest } from './api';

export interface CartProduct {
  _id: string;
  name: string;
  image?: string;
  unit?: string;
  price?: number;
  discountPrice?: number | null;
  storeName?: string;
  stock?: number;
}

export interface CartItem {
  product: CartProduct;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface CartResponseData {
  _id?: string;
  userId?: string;
  items: CartItem[];
  totalItems: number;
  subtotal: number;
}

export const CartApi = {
  getCart: () => apiRequest<{ data: CartResponseData }>('/cart'),
  addItem: (productId: string, quantity = 1) =>
    apiRequest<{ data: CartResponseData }>('/cart/items', {
      method: 'POST',
      body: JSON.stringify({ productId, quantity }),
    }),
  updateItem: (productId: string, quantity: number) =>
    apiRequest<{ data: CartResponseData }>(`/cart/items/${productId}`, {
      method: 'PATCH',
      body: JSON.stringify({ quantity }),
    }),
  removeItem: (productId: string) =>
    apiRequest<{ data: CartResponseData }>(`/cart/items/${productId}`, {
      method: 'DELETE',
    }),
  clearCart: () =>
    apiRequest<{ data: CartResponseData }>('/cart/clear', {
      method: 'DELETE',
    }),
};