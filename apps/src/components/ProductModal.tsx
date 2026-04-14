'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Plus, Minus, Star, Clock } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

interface MenuItem {
    id: number;
    name: string;
    desc: string;
    price: number;
    oldPrice?: number;
    discount?: string;
    weight: string;
    img: string;
}

interface ProductModalProps {
    isOpen: boolean;
    onClose: () => void;
    product: MenuItem | null;
    similarProducts: MenuItem[];
}

export const ProductModal = ({ isOpen, onClose, product, similarProducts }: ProductModalProps) => {
    const [count, setCount] = useState(1);
    const { addToCart } = useCart();

    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    if (!product) return null;

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop - Leaner look */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        className="fixed inset-0 z-[100] bg-black/30 backdrop-blur-[2px]"
                    />

                    {/* Modal Content - Draggable for better UX */}
                    <motion.div
                        initial={{ y: "100%" }}
                        animate={{ y: 0 }}
                        exit={{ y: "100%" }}
                        transition={{ type: "spring", damping: 32, stiffness: 300, mass: 0.8 }}
                        drag="y"
                        dragConstraints={{ top: 0 }}
                        dragElastic={0.15}
                        onDragEnd={(_, info) => {
                            if (info.offset.y > 150) {
                                onClose();
                            }
                        }}
                        className="fixed bottom-0 inset-x-0 z-[110] bg-[#1A1A1A] rounded-t-[2.5rem] max-h-[94vh] flex flex-col overflow-hidden shadow-none"
                    >
                        {/* Drag Handle & Header */}
                        <div className="flex flex-col items-center pt-3 pb-2 bg-[#1A1A1A] shrink-0">
                            <div className="w-12 h-1 bg-[#191919]/10 rounded-full mb-2" />
                            <div className="flex items-center justify-between w-full px-5">
                                <div className="w-9" />
                                <h3 className="text-sm font-semibold text-gray-500 font-manrope">Детали товара</h3>
                                <button
                                    onClick={onClose}
                                    className="flex items-center justify-center w-9 h-9 bg-[#222222] rounded-full text-gray-500 hover:text-gray-600 transition-colors"
                                >
                                    <X className="w-4.5 h-4.5" strokeWidth={2} />
                                </button>
                            </div>
                        </div>

                        <div className="flex-1 overflow-y-auto no-scrollbar px-5 pb-24">
                            <div className="max-w-xl mx-auto">
                                {/* Image Box - Scaled down for compactness */}
                                <div className="relative aspect-[1.1/1] w-full bg-[#262626] rounded-[1.5rem] p-3 mb-6 overflow-hidden">
                                    <div className="relative w-full h-full bg-[#191919] rounded-[1.2rem] flex items-center justify-center p-4">
                                        <Image
                                            src={product.img}
                                            alt={product.name}
                                            fill
                                            className="object-contain p-4 transition-transform duration-700 hover:scale-105"
                                        />
                                        {product.discount && (
                                            <div className="absolute top-4 left-4 px-2.5 py-1 bg-[#D85527] text-white rounded-full text-[10px] font-bold">
                                                {product.discount}
                                            </div>
                                        )}
                                    </div>
                                </div>

                                {/* Product Info - Refined Typography (Medium 500 weights) */}
                                <div className="space-y-4 mb-8">
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex-1">
                                            <h2 className="text-xl font-semibold text-white tracking-tight leading-tight mb-1.5">
                                                {product.name}
                                            </h2>
                                            <div className="flex items-center gap-3">
                                                <span className="text-[12px] font-medium text-gray-500 bg-[#222222] px-2 py-0.5 rounded-md">
                                                    {product.weight}
                                                </span>
                                                <div className="flex items-center gap-1.5 text-orange-500 font-medium text-[12px]">
                                                    <Star className="w-3.5 h-3.5 fill-amber-500" strokeWidth={2} />
                                                    <span>4.9 (50+)</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end shrink-0">
                                            <span className="text-xl font-medium text-[#D85527] tracking-tight">{formatPrice(product.price)} UZS</span>
                                            {product.oldPrice && (
                                                <span className="text-[11px] text-gray-300 line-through font-normal">
                                                    {formatPrice(product.oldPrice)} UZS
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <p className="text-gray-500 font-normal leading-relaxed text-sm lg:text-[15px]">
                                        {product.desc}
                                    </p>

                                    <div className="flex items-center gap-5 pt-1">
                                        <div className="flex items-center gap-1.5 text-gray-500 font-medium text-[12px]">
                                            <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                                            <span>Готовность 15-20 мин</span>
                                        </div>
                                    </div>
                                </div>

                                {/* Similar Products - Extra Compact */}
                                <div className="pt-6 border-t border-gray-50">
                                    <h3 className="text-[15px] font-semibold text-white mb-4">Рекомендуем к заказу</h3>
                                    <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2">
                                        {similarProducts.map((item) => (
                                            <div
                                                key={item.id}
                                                className="min-w-[130px] w-[130px] bg-[#262626] rounded-[1rem] p-1.5 cursor-pointer flex flex-col gap-1.5 group transition-colors hover:bg-[#333333]/50"
                                            >
                                                <div className="relative aspect-square bg-[#191919] rounded-[0.8rem] p-1.5">
                                                    <Image src={item.img} alt={item.name} fill className="object-contain p-1 group-hover:scale-105 transition-transform" />
                                                </div>
                                                <div className="px-1 space-y-0.5">
                                                    <p className="text-[11px] font-medium text-gray-200 truncate">{item.name}</p>
                                                    <p className="text-[11px] font-medium text-[#D85527]">{formatPrice(item.price)} UZS</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Sticky Bottom Actions - Lean and Sleek */}
                        <div className="absolute bottom-0 left-0 right-0 p-4 px-5 bg-[#191919]/95 backdrop-blur-md border-t border-gray-50 flex items-center gap-3">
                            {/* Counter - More compact */}
                            <div className="flex items-center bg-[#262626] rounded-xl p-1 justify-between flex-shrink-0">
                                <button
                                    onClick={() => setCount(Math.max(1, count - 1))}
                                    className="w-10 h-10 flex items-center justify-center bg-[#191919] rounded-lg text-gray-500 hover:text-[#D85527] transition-colors active:scale-95"
                                >
                                    <Minus className="w-4 h-4" strokeWidth={2} />
                                </button>
                                <span className="text-[15px] font-medium text-white px-4">{count}</span>
                                <button
                                    onClick={() => setCount(count + 1)}
                                    className="w-10 h-10 flex items-center justify-center bg-[#191919] rounded-lg text-[#D85527] transition-colors active:scale-95"
                                >
                                    <Plus className="w-4 h-4" strokeWidth={2} />
                                </button>
                            </div>

                            {/* Add to Cart Button - Thinner and clean */}
                            <button
                                onClick={() => {
                                    if (product) {
                                        addToCart(product, count);
                                        setCount(1); // Reset for next time
                                        onClose();
                                    }
                                }}
                                className="flex-1 bg-[#D85527] text-white h-12 rounded-xl font-medium text-[15px] active:scale-98 transition-all flex items-center justify-center gap-2"
                            >
                                В корзину — {formatPrice(product.price * count)}
                            </button>
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};
