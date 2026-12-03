import React, { createContext, useContext, useState, useEffect, useRef } from 'react';
import { api } from '../services/api';
import { useAuth } from './AuthContext';

const CartContext = createContext();

export function CartProvider({ children }) {
  const { isAuthenticated, userToken } = useAuth();
  const [items, setItems] = useState(() => {
    try {
      const saved = localStorage.getItem('ea_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const hydratedRef = useRef(false);

  useEffect(() => {
    localStorage.setItem('ea_cart', JSON.stringify(items));
  }, [items]);

  // Load & merge Supabase persisted cart when user logs in
  useEffect(() => {
    if (!isAuthenticated || !userToken) {
      hydratedRef.current = false;
      return;
    }
    let cancelled = false;
    api
      .getCart(userToken)
      .then((res) => {
        if (cancelled) return;
        const remote = Array.isArray(res.items) ? res.items : [];
        setItems((local) => {
          const merged = [...remote];
          for (const loc of local) {
            const existing = merged.find((m) => m.productId === loc.productId);
            if (existing) {
              existing.quantity = Math.max(existing.quantity, loc.quantity);
            } else {
              merged.push(loc);
            }
          }
          hydratedRef.current = true;
          if (merged.length !== remote.length) {
            api.saveCart(merged, userToken).catch(() => {});
          }
          return merged;
        });
      })
      .catch(() => {
        hydratedRef.current = true;
      });
    return () => {
      cancelled = true;
    };
  }, [isAuthenticated, userToken]);

  // Persist cart changes to Supabase for authenticated users
  useEffect(() => {
    if (!isAuthenticated || !userToken || !hydratedRef.current) return;
    api.saveCart(items, userToken).catch(() => {});
  }, [items, isAuthenticated, userToken]);

  const addToCart = (product, quantity = 1, openDrawer = true) => {
    setItems((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        return prev.map((i) =>
          i.productId === product.id
            ? { ...i, quantity: Math.min(product.stock || 20, i.quantity + quantity) }
            : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          subtitle: product.subtitle,
          image: product.images?.[0] || '/images/miracle-oil.jpg',
          priceInr: product.priceInr,
          mrpInr: product.mrpInr,
          weight: product.weight,
          stock: product.stock || 20,
          quantity,
        },
      ];
    });
    if (openDrawer) setDrawerOpen(true);
  };

  const updateQuantity = (productId, qty) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(i.stock || 20, qty) } : i
      )
    );
  };

  const removeFromCart = (productId) => {
    setItems((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => setItems([]);

  const itemCount = items.reduce((sum, i) => sum + i.quantity, 0);
  const subtotalInr = items.reduce((sum, i) => sum + i.priceInr * i.quantity, 0);

  return (
    <CartContext.Provider
      value={{
        items,
        itemCount,
        subtotalInr,
        drawerOpen,
        setDrawerOpen,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  return useContext(CartContext);
}
