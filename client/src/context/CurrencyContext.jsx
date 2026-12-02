import React, { createContext, useContext } from 'react';

const INR_CURRENCY = {
  code: 'INR',
  symbol: '₹',
  name: 'Indian Rupee',
  rate: 1,
  region: 'India & Worldwide (INR)',
};

const CurrencyContext = createContext();

export function CurrencyProvider({ children }) {
  const formatPrice = (inrAmount) => {
    const amountInr = Number(inrAmount) || 0;
    return `₹${amountInr.toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  return (
    <CurrencyContext.Provider
      value={{
        currencies: [INR_CURRENCY],
        currencyCode: 'INR',
        currentCurrency: INR_CURRENCY,
        setCurrencyCode: () => {},
        formatPrice,
        convertFromInr: (inrAmount) => Number(inrAmount) || 0,
        isIndia: true,
      }}
    >
      {children}
    </CurrencyContext.Provider>
  );
}

export function useCurrency() {
  return useContext(CurrencyContext);
}
