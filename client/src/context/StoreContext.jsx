import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';

const StoreContext = createContext();

export function StoreProvider({ children }) {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [currencies, setCurrencies] = useState([]);
  const [activeCoupons, setActiveCoupons] = useState([]);
  const [featuredReviews, setFeaturedReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);

  const notify = useCallback((message, type = 'success') => {
    setToast({ id: Date.now(), message, type });
    setTimeout(() => {
      setToast((curr) => (curr && Date.now() - curr.id >= 3200 ? null : curr));
    }, 3400);
  }, []);

  const refreshStore = useCallback(async () => {
    try {
      const [metaRes, prodRes] = await Promise.all([api.getMeta(), api.getProducts()]);
      setCategories(metaRes.categories || []);
      setCurrencies(metaRes.currencies || []);
      setActiveCoupons(metaRes.activeCoupons || []);
      setFeaturedReviews(metaRes.featuredReviews || []);
      setProducts(prodRes.products || []);
    } catch (err) {
      console.error('Failed to load store data:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStore();
  }, [refreshStore]);

  return (
    <StoreContext.Provider
      value={{
        categories,
        products,
        currencies,
        activeCoupons,
        featuredReviews,
        loading,
        refreshStore,
        notify,
        toast,
        clearToast: () => setToast(null),
      }}
    >
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  return useContext(StoreContext);
}
