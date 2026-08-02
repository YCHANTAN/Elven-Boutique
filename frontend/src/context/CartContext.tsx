import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product } from '../types';

export interface FlyingParticle {
  id: number;
  startX: number;
  startY: number;
  targetX: number;
  targetY: number;
  image?: string;
}

interface CartItem {
  product: Product;
  quantity: number;
}

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (product: Product, quantity?: number, event?: React.MouseEvent) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  subtotal: number;
  total: number;
  flyingParticles: FlyingParticle[];
  removeParticle: (id: number) => void;
  getItemInCartQty: (productId: number) => number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('elven_boutique_cart');
    return saved ? JSON.parse(saved) : [];
  });

  const [flyingParticles, setFlyingParticles] = useState<FlyingParticle[]>([]);

  useEffect(() => {
    localStorage.setItem('elven_boutique_cart', JSON.stringify(cartItems));
  }, [cartItems]);

  const removeParticle = (id: number) => {
    setFlyingParticles((prev) => prev.filter((p) => p.id !== id));
  };

  const getItemInCartQty = (productId: number) => {
    const item = cartItems.find((i) => i.product.id === productId);
    return item ? item.quantity : 0;
  };

  const addToCart = (product: Product, quantity: number = 1, event?: React.MouseEvent) => {
    setCartItems((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        // Limit quantity to available stock
        const newQty = Math.min(existing.quantity + quantity, product.stock);
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: newQty } : item
        );
      }
      return [...prev, { product, quantity: Math.min(quantity, product.stock) }];
    });

    if (event && event.currentTarget) {
      const buttonRect = (event.currentTarget as HTMLElement).getBoundingClientRect();
      const startX = buttonRect.left + buttonRect.width / 2;
      const startY = buttonRect.top + buttonRect.height / 2;

      const cartIconEl = document.getElementById('header-cart-icon');
      let targetX = window.innerWidth - 60;
      let targetY = 30;

      if (cartIconEl) {
        const cartRect = cartIconEl.getBoundingClientRect();
        targetX = cartRect.left + cartRect.width / 2;
        targetY = cartRect.top + cartRect.height / 2;
      }

      const particle: FlyingParticle = {
        id: Date.now() + Math.random(),
        startX,
        startY,
        targetX,
        targetY,
        image: product.image,
      };

      setFlyingParticles((prev) => [...prev, particle]);
    }
  };

  const removeFromCart = (productId: number) => {
    setCartItems((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateQuantity = (productId: number, quantity: number) => {
    setCartItems((prev) =>
      prev.map((item) => {
        if (item.product.id === productId) {
          const validQty = Math.max(1, Math.min(quantity, item.product.stock));
          return { ...item, quantity: validQty };
        }
        return item;
      })
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  const subtotal = cartItems.reduce((acc, item) => acc + item.product.price * item.quantity, 0);
  const total = subtotal; // Free delivery/taxes for simplicity

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        subtotal,
        total,
        flyingParticles,
        removeParticle,
        getItemInCartQty,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
