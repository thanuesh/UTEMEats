import React, { createContext, useState, useContext, useEffect } from 'react';
import { Alert } from 'react-native';
import { auth } from '../config/firebase';
import { onAuthStateChanged } from 'firebase/auth';

const CartContext = createContext();

export function CartProvider({ children }) {
  const [cartItems, setCartItems] = useState([]);

  // USER ISOLATION LAYER: Wipes state clear when user accounts shift
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCartItems([]);
    });
    return () => unsubscribe();
  }, []);

  const addToCart = (item) => {
    // SECURITY GUARDRAIL: Lock down cart to a single cafeId
    if (cartItems.length > 0 && cartItems[0].cafeId !== item.cafeId) {
      Alert.alert(
        "Different Cafeteria",
        "You can only order from one cafe at a time. Please empty your cart or complete your current preorder before adding items from another store."
      );
      return; 
    }

    const existingItem = cartItems.find(cartItem => cartItem.id === item.id);

    if (existingItem) {
      setCartItems(
        cartItems.map(cartItem =>
          cartItem.id === item.id ? { ...cartItem, quantity: cartItem.quantity + 1 } : cartItem
        )
      );
    } else {
      setCartItems([...cartItems, { ...item, quantity: 1 }]);
    }
  };

  const removeFromCart = (itemId) => {
    const existingItem = cartItems.find(cartItem => cartItem.id === itemId);
    if (!existingItem) return;

    if (existingItem.quantity === 1) {
      setCartItems(cartItems.filter(cartItem => cartItem.id !== itemId));
    } else {
      setCartItems(
        cartItems.map(cartItem =>
          cartItem.id === itemId ? { ...cartItem, quantity: cartItem.quantity - 1 } : cartItem
        )
      );
    }
  };

  const deleteItemFromCart = (itemId) => {
    setCartItems(cartItems.filter(cartItem => cartItem.id !== itemId));
  };

  const getCartTotal = () => {
    return cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
  };

  const clearCart = () => {
    setCartItems([]);
  };

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      deleteItemFromCart, 
      getCartTotal, 
      clearCart 
    }}>
      {children}
    </CartContext.Provider>
  );
}

export const useCart = () => useContext(CartContext);