'use client';

import { create } from 'zustand';
import { INITIAL_ORDERS, OrderRecord, Product, ProductSwatch } from '@/data/products';

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  image: string;
  backdrop: string;
  swatch: ProductSwatch;
  price: number;
  quantity: number;
}

export interface ToastState {
  id: number;
  title: string;
  actionLabel?: string;
}

interface ECOMStore {
  cart: CartItem[];
  orders: OrderRecord[];
  isBagOpen: boolean;
  isSearchOpen: boolean;
  toast: ToastState | null;

  openBag: () => void;
  closeBag: () => void;
  toggleBag: () => void;
  openSearch: () => void;
  closeSearch: () => void;

  addToCart: (product: Product, swatch: ProductSwatch, quantity?: number) => void;
  updateQuantity: (key: string, delta: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;

  showToast: (title: string, actionLabel?: string) => void;
  dismissToast: () => void;

  placeOrder: (payload: {
    customer: string;
    district: string;
    deliverySpeed: 'Standard' | 'Express';
    total: number;
  }) => OrderRecord;
  markOrderShipped: (orderId: string) => void;
}

export const VIP_THRESHOLD = 3000000;
export const VIP_RATE = 0.05;

export const useStore = create<ECOMStore>((set, get) => ({
  cart: [],
  orders: INITIAL_ORDERS,
  isBagOpen: false,
  isSearchOpen: false,
  toast: null,

  openBag: () => set({ isBagOpen: true }),
  closeBag: () => set({ isBagOpen: false }),
  toggleBag: () => set((s) => ({ isBagOpen: !s.isBagOpen })),
  openSearch: () => set({ isSearchOpen: true }),
  closeSearch: () => set({ isSearchOpen: false }),

  addToCart: (product, swatch, quantity = 1) => {
    const key = `${product.id}::${swatch.id}`;
    set((state) => {
      const existing = state.cart.find((i) => i.key === key);
      const nextCart = existing
        ? state.cart.map((i) =>
            i.key === key ? { ...i, quantity: i.quantity + quantity } : i
          )
        : [
            ...state.cart,
            {
              key,
              productId: product.id,
              slug: product.slug,
              name: product.name,
              image: product.image,
              backdrop: product.backdrop,
              swatch,
              price: product.price,
              quantity,
            },
          ];
      return { cart: nextCart };
    });
    get().showToast(`${product.name} добавлен в корзину`, 'Открыть корзину');
  },

  updateQuantity: (key, delta) => {
    set((state) => ({
      cart: state.cart
        .map((item) =>
          item.key === key ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0),
    }));
  },

  removeFromCart: (key) => {
    set((state) => ({
      cart: state.cart.filter((item) => item.key !== key),
    }));
  },

  clearCart: () => set({ cart: [] }),

  showToast: (title, actionLabel) => {
    const id = Date.now();
    set({ toast: { id, title, actionLabel } });
    setTimeout(() => {
      if (get().toast?.id === id) {
        set({ toast: null });
      }
    }, 3600);
  },

  dismissToast: () => set({ toast: null }),

  placeOrder: ({ customer, district, deliverySpeed, total }) => {
    const cart = get().cart;
    const itemCount = cart.reduce((acc, i) => acc + i.quantity, 0);
    const itemsSummary =
      cart.map((i) => (i.quantity > 1 ? `${i.name} (×${i.quantity})` : i.name)).join(' + ') ||
      'Индивидуальный проект';

    const num = 2642 + get().orders.length - INITIAL_ORDERS.length;
    const now = new Date();
    const hh = String(now.getHours()).padStart(2, '0');
    const mm = String(now.getMinutes()).padStart(2, '0');

    const newOrder: OrderRecord = {
      id: `ELO-${num}`,
      customer: customer || 'Клиент Алматы',
      district: district || 'Алматы',
      date: `Сегодня, ${hh}:${mm}`,
      itemsSummary,
      itemCount: Math.max(1, itemCount),
      total,
      deliverySpeed,
      status: 'Paid',
    };

    set((state) => ({
      orders: [newOrder, ...state.orders],
      cart: [],
    }));
    return newOrder;
  },

  markOrderShipped: (orderId) => {
    set((state) => ({
      orders: state.orders.map((o) =>
        o.id === orderId ? { ...o, status: 'Shipped' } : o
      ),
    }));
    get().showToast(`Заказ ${orderId} переведён в статус Shipped`);
  },
}));

export function getCartTotals(cart: CartItem[]) {
  const count = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const hasVip = subtotal >= VIP_THRESHOLD;
  const discount = hasVip ? Math.round((subtotal * VIP_RATE) / 1000) * 1000 : 0;
  const total = subtotal - discount;
  const toVip = Math.max(0, VIP_THRESHOLD - subtotal);
  return { count, subtotal, hasVip, discount, total, toVip };
}
