export type ID = number | string;

export type OrderStatus = 'pending' | 'processing' | 'shipped' | 'delivered' | 'cancelled';

export interface Shoe {
  id: number;
  name: string;
  brand?: string;
  price: number;
  image: string;
  rating?: number;
  sizes: (number | string)[];
  inStock: boolean;
  quantity: number;
  description?: string;
  category?: string;
}

export interface User {
  id: number;
  name: string;
  email: string;
  password: string;
  isAdmin?: boolean;
  notifications?: NotificationItem[];
}

export interface CartItem {
  id: number; // shoe id
  name: string;
  price: number;
  image: string;
  size: number | string | null;
  quantity: number;
}

export interface OrderItem {
  shoeId: number;
  name: string;
  price: number;
  size: number | string | null;
  quantity: number;
}

export interface Order {
  id: number;
  userEmail: string;
  userName?: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string; // ISO string
}

export interface NotificationItem {
  id: string;
  message: string;
  createdAt: string; // ISO string
  read?: boolean;
}

export interface SupportMessage {
  id: string;
  email: string;
  description: string;
  question: string;
  createdAt: string; // ISO string
  status?: 'new' | 'replied';
  adminReply?: string;
  repliedAt?: string; // ISO string
}

export interface PersistedState {
  shoes: Shoe[];
  users: User[];
  orders: Order[];
  supportMessages: SupportMessage[];
}
