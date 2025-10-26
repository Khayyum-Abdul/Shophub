/**
 * Shared code between client and server
 * Useful to share types between client and server
 * and/or small pure JS functions that can be used on both client and server
 */

// Auth
export interface User {
  id: string;
  username: string;
  role: "CUSTOMER" | "ADMIN";
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface LoginRequest {
  username: string;
  password: string;
}

export interface RegisterRequest {
  username: string;
  password: string;
}

// Products
export interface Product {
  id: string;
  name: string;
  category: string;
  price: number;
  stock: number;
  discountType: "NONE" | "FLAT" | "PERCENT";
  discountValue: number;
  image: string;
}

export interface ProductsResponse {
  products: Product[];
}

export interface CreateProductRequest {
  name: string;
  category: string;
  price: number;
  stock: number;
  discountType: "NONE" | "FLAT" | "PERCENT";
  discountValue: number;
  image: string;
}

// Cart
export interface CartItem {
  productId: string;
  quantity: number;
  price: number;
  name: string;
  image: string;
}

export interface Cart {
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
}

// Orders
export interface Order {
  id: string;
  userId: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  total: number;
  paymentMethod: "CARD" | "UPI";
  status: "PLACED" | "PAID" | "FAILED" | "CANCELLED";
  createdAt: string;
}

export interface CheckoutRequest {
  items: CartItem[];
  paymentMethod: "CARD" | "UPI";
}

export interface CheckoutResponse {
  success: boolean;
  order?: Order;
  message: string;
}
