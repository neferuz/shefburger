'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';

export interface MenuItem {
    id: number;
    name: string;
    desc: string;
    price: number;
    oldPrice?: number;
    discount?: string;
    weight: string;
    img: string;
}

export interface CartItem extends MenuItem {
    quantity: number;
    comment?: string;
}

interface CartContextType {
    cart: CartItem[];
    addToCart: (item: MenuItem, quantity: number) => void;
    removeFromCart: (id: number) => void;
    updateQuantity: (id: number, delta: number) => void;
    updateComment: (id: number, comment: string) => void;
    clearCart: () => void;
    totalItems: number;
    totalPrice: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider = ({ children }: { children: React.ReactNode }) => {
    const [cart, setCart] = useState<CartItem[]>([]);

    const addToCart = (item: MenuItem, quantity: number) => {
        setCart(prev => {
            const existing = prev.find(i => i.id === item.id);
            if (existing) {
                return prev.map(i => i.id === item.id ? { ...i, quantity: i.quantity + quantity } : i);
            }
            return [...prev, { ...item, quantity }];
        });
    };

    const removeFromCart = (id: number) => {
        setCart(prev => prev.filter(item => item.id !== id));
    };

    const updateQuantity = (id: number, delta: number) => {
        setCart(prev => {
            const item = prev.find(i => i.id === id);
            if (!item) return prev;

            const newQty = item.quantity + delta;

            if (newQty < 1) {
                return prev.filter(i => i.id !== id);
            }

            return prev.map(i => i.id === id ? { ...i, quantity: newQty } : i);
        });
    };

    const updateComment = (id: number, comment: string) => {
        setCart(prev => prev.map(item => item.id === id ? { ...item, comment } : item));
    };

    const clearCart = () => setCart([]);

    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    const totalPrice = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

    return (
        <CartContext.Provider value={{
            cart, addToCart, removeFromCart, updateQuantity, updateComment, clearCart, totalItems, totalPrice
        }}>
            {children}
        </CartContext.Provider>
    );
};

export const useCart = () => {
    const context = useContext(CartContext);
    if (!context) throw new Error('useCart must be used within a CartProvider');
    return context;
};
