import React, { createContext, useState, useEffect, ReactNode } from 'react';
import { CartItem } from '../types';

interface CartContextType {
  cartItems: CartItem[];
  addToCart: (item: CartItem) => void;
  removeFromCart: (id: string, selectedSize?: string, selectedColor?: string) => void;
  updateQty: (id: string, qty: number, selectedSize?: string, selectedColor?: string) => void;
  clearCart: () => void;
}

export const CartContext = createContext<CartContextType>({
  cartItems: [],
  addToCart: () => {},
  removeFromCart: () => {},
  updateQty: () => {},
  clearCart: () => {},
});

export const CartProvider = ({ children }: { children: ReactNode }) => {
  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    const saved = localStorage.getItem('cartItems');
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem('cartItems', JSON.stringify(cartItems));
  }, [cartItems]);

  const addToCart = (item: CartItem) => {
    setCartItems((prev) => {
      const existItem = prev.find((x) => x._id === item._id && x.selectedSize === item.selectedSize && x.selectedColor === item.selectedColor);
      if (existItem) {
        return prev.map((x) =>
          (x._id === existItem._id && x.selectedSize === existItem.selectedSize && x.selectedColor === existItem.selectedColor) 
          ? { ...existItem, qty: existItem.qty + item.qty } 
          : x
        );
      } else {
        return [...prev, item];
      }
    });
  };

  const removeFromCart = (id: string, selectedSize?: string, selectedColor?: string) => {
    setCartItems((prev) => prev.filter((x) => !(x._id === id && x.selectedSize === selectedSize && x.selectedColor === selectedColor)));
  };

  const updateQty = (id: string, qty: number, selectedSize?: string, selectedColor?: string) => {
    setCartItems((prev) => prev.map((x) => 
      (x._id === id && x.selectedSize === selectedSize && x.selectedColor === selectedColor) 
      ? { ...x, qty } 
      : x
    ));
  };
  
  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{ cartItems, addToCart, removeFromCart, updateQty, clearCart }}>
      {children}
    </CartContext.Provider>
  );
};
