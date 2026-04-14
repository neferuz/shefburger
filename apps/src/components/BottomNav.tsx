'use client';

import React, { useState, useEffect } from 'react';
import { Home, ShoppingCart, ClipboardList, User, ChevronLeft, Phone, Info } from 'lucide-react';
import { usePathname, useRouter } from 'next/navigation';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

export const BottomNav = () => {
    const pathname = usePathname();
    const router = useRouter();
    const { totalItems } = useCart();
    const [mounted, setMounted] = useState(false);

    useEffect(() => {
        setMounted(true);
    }, []);

    if (!mounted) return null;

    const isSearchPage = pathname === '/search';
    const isCartPage = pathname === '/cart' || pathname === '/checkout';

    const navItems = [
        {
            id: 'home',
            label: isSearchPage ? 'Назад' : 'Главная',
            icon: isSearchPage ? ChevronLeft : Home,
            href: '/',
            active: pathname === '/' || isSearchPage
        },
        {
            id: 'cart',
            label: 'Корзина',
            icon: ShoppingCart,
            href: '/cart',
            active: pathname === '/cart'
        },
        {
            id: 'orders',
            label: 'Заказы',
            icon: ClipboardList,
            href: '/orders',
            active: pathname === '/orders'
        },
        {
            id: 'profile',
            label: 'Профиль',
            icon: User,
            href: '/profile',
            active: pathname === '/profile'
        },
    ];

    return (
        <AnimatePresence>
            {!isCartPage && (
                <div key="nav-wrapper" className="fixed bottom-6 left-0 right-0 z-[60] flex justify-center px-4 pointer-events-none">
                    <motion.div
                        initial={{ y: 20, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 20, opacity: 0 }}
                        transition={{ duration: 0.15, ease: "easeOut" }}
                        className="pointer-events-auto flex items-center bg-[#1A1A1A]/95 backdrop-blur-md p-2 rounded-[2rem] border border-white/5"
                    >
                        <div className="flex items-center gap-1">
                            {navItems.map((item) => {
                                const isActive = item.active;
                                return (
                                    <Link
                                        key={item.id}
                                        href={item.href || '#'}
                                        onClick={(e) => {
                                            if (item.id === 'home' && isSearchPage) {
                                                e.preventDefault();
                                                router.back();
                                            }
                                        }}
                                        className={cn(
                                            "relative flex flex-col items-center justify-center min-w-[70px] sm:min-w-[85px] py-2.5 rounded-[1.5rem] transition-all duration-300",
                                            isActive ? "text-white" : "text-gray-500 hover:text-gray-500"
                                        )}
                                    >
                                        {isActive && (
                                            <motion.div
                                                layoutId="activeTabSelection"
                                                className="absolute inset-0 bg-[#D85527] rounded-[1.5rem] -z-10"
                                                transition={{ type: "spring", bounce: 0.1, duration: 0.5 }}
                                            />
                                        )}

                                        <item.icon className={cn("h-4.5 w-4.5 mb-1", isActive ? "text-white" : "text-gray-500")} strokeWidth={1.5} />
                                        <span className={cn("text-[8.5px] font-medium uppercase tracking-[0.05em]", isActive ? "opacity-100" : "opacity-40")}>
                                            {item.label}
                                        </span>

                                        {/* Cart Badge */}
                                        {item.id === 'cart' && totalItems > 0 && (
                                            <span className="absolute top-2.5 right-4 h-3.5 min-w-[14px] px-1 bg-[#D85527] text-white text-[8px] font-medium rounded-full flex items-center justify-center ring-2 ring-[#1A1A1A]">
                                                {totalItems}
                                            </span>
                                        )}
                                    </Link>
                                );
                            })}
                        </div>
                    </motion.div>
                </div>
            )}
        </AnimatePresence>
    );
};
