'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Plus, Minus, Trash2, MessageSquare, PlusCircle, CheckCircle2 } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

// Example sauces
const SAUCES = [
    { id: 101, name: 'Чесночный соус', desc: 'Классический чесночный', weight: '30 гр', price: 5000, img: 'https://i.pinimg.com/736x/57/0c/49/570c496eefeb8602220405d58e958d94.jpg' },
    { id: 102, name: 'Острый соус', desc: 'Фирменный острый', weight: '30 гр', price: 5000, img: 'https://i.pinimg.com/736x/b3/f4/f5/b3f4f5d846ea7e1bc067297602413aa4.jpg' },
    { id: 103, name: 'Кетчуп', desc: 'Томатный', weight: '30 гр', price: 3000, img: 'https://i.pinimg.com/1200x/9a/da/68/9ada6890db0e8033a56f9a3e7bf079ad.jpg' },
];

export default function CartPage() {
    const router = useRouter();
    const { cart, addToCart, updateQuantity, removeFromCart, updateComment, totalPrice } = useCart();
    const [activeCommentId, setActiveCommentId] = useState<number | null>(null);
    const [itemToDelete, setItemToDelete] = useState<number | null>(null);

    if (cart.length === 0) {
        return (
            <div className="fixed inset-0 bg-[#191919] flex flex-col items-center justify-center p-6 text-center z-[70]">
                <div className="w-20 h-20 bg-[#262626] rounded-full flex items-center justify-center mb-6">
                    <ShoppingCartIcon className="w-8 h-8 text-gray-300" />
                </div>
                <h2 className="text-xl font-medium text-white mb-2 tracking-tight">Корзина пуста</h2>
                <p className="text-[14px] text-gray-500 mb-8 max-w-[210px] font-normal leading-relaxed">
                    Добавьте что-нибудь вкусное из нашего меню, чтобы сделать заказ
                </p>
                <button
                    onClick={() => router.push('/')}
                    className="bg-[#D85527] text-white px-10 py-3.5 rounded-2xl font-medium text-[15px] active:scale-95 transition-all shadow-lg shadow-[#D85527]/10"
                >
                    Перейти в меню
                </button>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-[#191919] font-manrope">
            {/* Cool Cart Header */}
            <div className="sticky top-0 z-[100] bg-[#191919]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4">
                <div className="max-w-2xl mx-auto flex items-center justify-between relative">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-gray-500 hover:text-white transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6" strokeWidth={1.8} />
                    </button>

                    <h1 className="text-[17px] font-medium text-white absolute left-1/2 -translate-x-1/2">Корзина</h1>

                    <div className="w-10" /> {/* Spacer for centering */}
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6 space-y-8 pb-56">
                {/* Cart Items */}
                <div className="space-y-4">
                    {cart.map((item) => (
                        <motion.div
                            key={item.id}
                            layout
                            initial={{ opacity: 0, scale: 0.98 }}
                            animate={{ opacity: 1, scale: 1 }}
                            className="bg-[#262626] rounded-[1.25rem] p-2 flex flex-col gap-2"
                        >
                            <div className="flex gap-3">
                                <div className="relative w-[4.5rem] h-[4.5rem] bg-[#191919] rounded-[1rem] flex-shrink-0 overflow-hidden">
                                    <Image src={item.img} alt={item.name} fill className="object-cover" />
                                </div>

                                <div className="flex-1 flex flex-col justify-between py-0.5">
                                    <div className="flex items-start justify-between">
                                        <div className="space-y-0.5">
                                            <h3 className="text-[13px] font-medium text-white leading-tight line-clamp-1">{item.name}</h3>
                                            <p className="text-[10px] text-gray-500 font-normal">{item.weight}</p>
                                        </div>
                                        <button
                                            onClick={() => setItemToDelete(item.id)}
                                            className="p-1 -mr-1 text-gray-300 hover:text-red-500 transition-colors"
                                        >
                                            <Trash2 className="w-3.5 h-3.5" />
                                        </button>
                                    </div>

                                    <div className="flex items-center justify-between mt-1">
                                        <span className="text-[14px] font-medium text-white">{formatPrice(item.price)} UZS</span>

                                        <div className="flex items-center bg-[#191919] rounded-lg p-0.5">
                                            <button
                                                onClick={() => updateQuantity(item.id, -1)}
                                                className="w-7 h-7 flex items-center justify-center text-gray-500 active:bg-[#222222] transition-colors"
                                            >
                                                <Minus className="w-3 h-3" />
                                            </button>
                                            <span className="w-5 text-center text-[12px] font-medium text-white">{item.quantity}</span>
                                            <button
                                                onClick={() => updateQuantity(item.id, 1)}
                                                className="w-7 h-7 flex items-center justify-center text-[#D85527] active:bg-[#D85527]/10 rounded-md transition-colors"
                                            >
                                                <Plus className="w-3 h-3" />
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Comment Section */}
                            <div className="border-t border-white/5 pt-2 px-1">
                                {activeCommentId === item.id ? (
                                    <motion.div
                                        initial={{ opacity: 0, height: 0 }}
                                        animate={{ opacity: 1, height: 'auto' }}
                                        className="flex flex-col gap-2"
                                    >
                                        <textarea
                                            placeholder="Например: без лука, побольше соуса..."
                                            value={item.comment || ''}
                                            onChange={(e) => updateComment(item.id, e.target.value)}
                                            className="w-full bg-[#191919] rounded-xl p-3 text-[13px] text-gray-600 outline-none border border-transparent focus:border-[#D85527]/20 placeholder:text-gray-300 resize-none h-20"
                                            autoFocus
                                        />
                                        <button
                                            onClick={() => setActiveCommentId(null)}
                                            className="text-[12px] font-bold text-[#D85527] self-end px-2"
                                        >
                                            Готово
                                        </button>
                                    </motion.div>
                                ) : (
                                    <button
                                        onClick={() => setActiveCommentId(item.id)}
                                        className="flex items-center gap-2 text-gray-500 transition-colors hover:text-gray-600"
                                    >
                                        <MessageSquare className="w-3.5 h-3.5" />
                                        <span className="text-[12px] font-medium">
                                            {item.comment ? 'Редактировать комментарий' : 'Добавить комментарий'}
                                        </span>
                                    </button>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Add something else - Compact 2 column grid with fixed heights */}
                <div className="space-y-4">
                    <h3 className="text-[13px] font-medium text-gray-500 uppercase tracking-[0.15em] px-1">Что-нибудь еще?</h3>
                    <div className="grid grid-cols-2 gap-3">
                        {SAUCES.map((sauce) => {
                            const cartItem = cart.find(i => i.id === sauce.id);
                            const quantity = cartItem?.quantity || 0;

                            return (
                                <motion.div
                                    key={sauce.id}
                                    className={cn(
                                        "rounded-[1.25rem] p-2 flex items-center gap-2.5 transition-all cursor-pointer h-[76px]",
                                        quantity > 0 ? "bg-[#D85527]/10/40 border-[1.5px] border-[#D85527]/20 shadow-[0_0_15px_rgba(216, 85, 39, 0.05)]" : "bg-[#262626] border-[1.5px] border-transparent"
                                    )}
                                    onClick={() => {
                                        if (quantity === 0) {
                                            addToCart(sauce, 1);
                                        } else {
                                            removeFromCart(sauce.id);
                                        }
                                    }}
                                    whileTap={{ scale: 0.98 }}
                                >
                                    <div className="relative w-14 h-14 bg-[#191919] rounded-[1rem] flex-shrink-0 overflow-hidden">
                                        <Image src={sauce.img} alt={sauce.name} fill className="object-cover" />
                                    </div>
                                    <div className="flex-1 flex flex-col justify-between py-1 h-full min-w-0">
                                        <h4 className="text-[11px] font-medium text-white leading-[1.2] line-clamp-2 pr-1">{sauce.name}</h4>
                                        <div className="flex items-center justify-between">
                                            <span className="text-[12px] font-medium text-[#D85527] tracking-tight">{formatPrice(sauce.price)}</span>

                                            <AnimatePresence mode="wait">
                                                {quantity > 0 ? (
                                                    <motion.button
                                                        key="added"
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.8 }}
                                                        whileTap={{ scale: 0.85 }}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            removeFromCart(sauce.id);
                                                        }}
                                                        className="p-1.5 bg-[#D85527]/5 hover:bg-[#D85527]/10 rounded-[0.5rem] transition-colors flex items-center justify-center text-[#D85527]"
                                                    >
                                                        <CheckCircle2 className="w-4 h-4" strokeWidth={2.5} />
                                                    </motion.button>
                                                ) : (
                                                    <motion.button
                                                        key="add"
                                                        initial={{ opacity: 0, scale: 0.8 }}
                                                        animate={{ opacity: 1, scale: 1 }}
                                                        exit={{ opacity: 0, scale: 0.8 }}
                                                        whileTap={{ scale: 0.85 }}
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            addToCart(sauce, 1);
                                                        }}
                                                        className="p-1.5 bg-[#D85527]/5 hover:bg-[#D85527]/10 rounded-[0.5rem] transition-colors flex items-center justify-center text-[#D85527]"
                                                    >
                                                        <PlusCircle className="w-4 h-4" strokeWidth={2.5} />
                                                    </motion.button>
                                                )}
                                            </AnimatePresence>
                                        </div>
                                    </div>
                                </motion.div>
                            );
                        })}
                    </div>
                </div>
            </div>


            {/* Unified Sticky Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-5 bg-[#191919] border-t border-white/5 shadow-[0_-10px_40px_-15px_rgba(0,0,0,0.05)] z-[60]">
                <div className="max-w-2xl mx-auto space-y-4">
                    {/* Summary Section - Compact Row Layout */}
                    <div className="bg-[#262626] rounded-[1.25rem] p-4 space-y-2.5">
                        <div className="flex items-center justify-between">
                            <span className="text-[13px] text-gray-500 font-medium">Сумма заказа</span>
                            <span className="text-[14px] text-white font-medium">{formatPrice(totalPrice)} UZS</span>
                        </div>
                        <div className="pt-2.5 border-t border-white/5 flex items-center justify-between">
                            <span className="text-[14px] text-white font-medium uppercase tracking-tight">Итого к оплате</span>
                            <span className="text-[16px] text-[#D85527] font-medium tracking-tight">{formatPrice(totalPrice)} UZS</span>
                        </div>
                    </div>

                    <button
                        onClick={() => router.push('/checkout')}
                        className="relative w-full bg-[#D85527] text-white h-14 rounded-[1.25rem] font-medium text-[16px] active:scale-95 transition-all flex items-center justify-center overflow-hidden"
                    >
                        <span className="font-medium text-[16px]">Оформить заказ</span>
                    </button>
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <AnimatePresence>
                {itemToDelete !== null && (
                    <>
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setItemToDelete(null)}
                            className="fixed inset-0 z-[110] bg-black/40 backdrop-blur-[2px]"
                        />
                        <motion.div
                            initial={{ opacity: 0, scale: 0.95, y: 20 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.95, y: 20 }}
                            className="fixed bottom-0 sm:bottom-1/2 sm:translate-y-1/2 inset-x-0 z-[120] p-4 flex justify-center pointer-events-none"
                        >
                            <div className="bg-[#191919] pointer-events-auto rounded-[1.5rem] p-5 w-full max-w-sm shadow-xl flex flex-col items-center text-center pb-8 sm:pb-5">
                                <div className="w-12 h-12 bg-red-500/10 text-red-500 rounded-full flex items-center justify-center mb-4">
                                    <Trash2 className="w-6 h-6" />
                                </div>
                                <h3 className="text-lg font-semibold text-white mb-1">Удалить товар?</h3>
                                <p className="text-sm text-gray-500 mb-6 font-normal">
                                    Вы уверены, что хотите удалить этот товар из корзины?
                                </p>
                                <div className="flex gap-3 w-full">
                                    <button
                                        onClick={() => setItemToDelete(null)}
                                        className="flex-1 bg-[#262626] text-gray-600 font-medium py-3 rounded-xl active:scale-95 transition-all text-sm"
                                    >
                                        Отмена
                                    </button>
                                    <button
                                        onClick={() => {
                                            removeFromCart(itemToDelete);
                                            setItemToDelete(null);
                                        }}
                                        className="flex-1 bg-red-500/100 text-white font-medium py-3 rounded-xl active:scale-95 transition-all text-sm shadow-lg shadow-red-500/20"
                                    >
                                        Удалить
                                    </button>
                                </div>
                            </div>
                        </motion.div>
                    </>
                )}
            </AnimatePresence>
        </div>
    );
}

function ShoppingCartIcon(props: any) {
    return (
        <svg
            {...props}
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
        >
            <circle cx="8" cy="21" r="1" />
            <circle cx="19" cy="21" r="1" />
            <path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12" />
        </svg>
    );
}
