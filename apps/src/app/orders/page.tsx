'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, Clock, Package, MapPin, Search, Receipt, ArrowRight, ChevronRight, X } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { ru } from 'date-fns/locale';

// Match Python backend schema
interface OrderItem {
    id: string;
    dish_ident: number;
    dish_name: string;
    qty: number;
    price: number;
}

interface Order {
    id: string;
    customer_name: string;
    customer_phone: string;
    type: string;
    status: string;
    table_id?: number | null;
    total_amount: number;
    created_at: string;
    rk_order_id?: string | null;
    items: OrderItem[];
}

const getStatusConfig = (status: string) => {
    const s = status.toLowerCase();
    switch (s) {
        case 'pending':
        case 'new': 
            return { label: 'Новый', color: 'text-orange-500', bg: 'bg-orange-500/10', icon: Clock };
        case 'confirmed':
        case 'preparing': 
            return { label: 'Готовится', color: 'text-yellow-500', bg: 'bg-yellow-500/10', icon: Package };
        case 'ready': 
            return { label: 'Готов', color: 'text-[#D85527]', bg: 'bg-[#D85527]/10', icon: Package };
        case 'delivered':
        case 'finished':
            return { label: 'Завершен', color: 'text-green-500', bg: 'bg-green-500/10', icon: CheckCircle2 };
        case 'cancelled':
            return { label: 'Отменен', color: 'text-red-500', bg: 'bg-red-500/10', icon: X };
        default: 
            return { label: status, color: 'text-gray-500', bg: 'bg-[#222222]/10', icon: Package };
    }
};

export default function OrdersPage() {
    const router = useRouter();
    const [activeTab, setActiveTab] = useState<'active' | 'history'>('active');
    const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
    const [orders, setOrders] = useState<Order[]>([]);
    const [loading, setLoading] = useState(true);

    const fetchOrders = async () => {
        try {
            const res = await fetch("http://127.0.0.1:8000/api/admin/orders?order_status=all");
            if (res.ok) {
                const data = await res.json();
                setOrders(data);
            }
        } catch (e) {
            console.error("Fetch orders failed", e);
        } finally {
            setLoading(false);
        }
    };

    React.useEffect(() => {
        fetchOrders();
        const interval = setInterval(fetchOrders, 10000);
        return () => clearInterval(interval);
    }, []);

    React.useEffect(() => {
        if (selectedOrder) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
    }, [selectedOrder]);

    const activeOrders = orders.filter(o => !['delivered', 'finished', 'cancelled'].includes(o.status.toLowerCase()));
    const historyOrders = orders.filter(o => ['delivered', 'finished', 'cancelled'].includes(o.status.toLowerCase()));
    const displayOrders = activeTab === 'active' ? activeOrders : historyOrders;

    return (
        <div className="min-h-screen bg-[#191919] font-manrope pb-32">

            {/* Minimal Header */}
            <div className="sticky top-0 z-[100] bg-[#191919]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4">
                <div className="max-w-2xl mx-auto flex items-center justify-between relative">
                    <div className="w-10">
                        {/* Empty space for flex balance if we ever add a back button */}
                    </div>
                    <h1 className="text-[17px] font-bold text-white absolute left-1/2 -translate-x-1/2 tracking-tight">Мои заказы</h1>
                    <button className="w-10 h-10 flex items-center justify-center bg-[#222222] rounded-full active:scale-95 transition-all text-gray-500 hover:text-white">
                        <Search className="w-5 h-5" strokeWidth={2} />
                    </button>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6">

                {/* Custom Tabs */}
                <div className="bg-[#262626] p-1.5 rounded-[1.25rem] flex relative mb-6">
                    <div className="w-1/2 relative z-10 flex">
                        <button
                            onClick={() => setActiveTab('active')}
                            className={cn(
                                "flex-1 py-3 rounded-xl text-[14px] font-medium transition-all flex items-center justify-center gap-2",
                                activeTab === 'active' ? "text-[#D85527]" : "text-gray-500 hover:text-gray-300"
                            )}
                        >
                            <Clock className="w-4 h-4" strokeWidth={2} />
                            <span>Активные {activeOrders.length > 0 && <span className="ml-0.5 text-[11px] bg-[#191919] text-[#D85527] px-1.5 py-0.5 rounded-full font-bold shadow-sm">{activeOrders.length}</span>}</span>
                        </button>
                    </div>
                    <div className="w-1/2 relative z-10 flex">
                        <button
                            onClick={() => setActiveTab('history')}
                            className={cn(
                                "flex-1 py-3 rounded-xl text-[14px] font-medium transition-all flex items-center justify-center gap-2",
                                activeTab === 'history' ? "text-[#D85527]" : "text-gray-500 hover:text-gray-300"
                            )}
                        >
                            <Receipt className="w-4 h-4" strokeWidth={2} />
                            <span>История</span>
                        </button>
                    </div>

                    {/* Sliding Background */}
                    <motion.div
                        layout
                        initial={false}
                        animate={{
                            x: activeTab === 'active' ? '0%' : '100%'
                        }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-0.375rem)] bg-[#191919] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] ring-1 ring-black/5"
                    />
                </div>

                {/* Orders List */}
                <div className="space-y-4">
                    <AnimatePresence mode="popLayout" initial={false}>
                        {displayOrders.length > 0 ? (
                            displayOrders.map((order) => {
                                const StatusConfig = getStatusConfig(order.status);

                                return (
                                    <motion.div
                                        layout
                                        key={order.id}
                                        initial={{ opacity: 0, scale: 0.95 }}
                                        animate={{ opacity: 1, scale: 1 }}
                                        exit={{ opacity: 0, scale: 0.95 }}
                                        transition={{ duration: 0.2 }}
                                        className="bg-[#262626] rounded-[1.25rem] p-3.5 flex flex-col gap-2"
                                    >
                                        {/* Order Header */}
                                        <div className="flex items-start justify-between border-b border-white/5 pb-2.5">
                                            <div>
                                                <span className="text-[11px] text-gray-500 font-medium block mb-0.5">{format(new Date(order.created_at), "d MMMM, HH:mm", { locale: ru })}</span>
                                                <span className="text-[15px] text-white font-bold tracking-tight">Заказ №{order.id.split('-')[1] || order.id}</span>
                                            </div>
                                            <div className={cn("px-2 py-1 rounded-[0.5rem] flex items-center gap-1", StatusConfig.bg)}>
                                                <StatusConfig.icon className={cn("w-3 h-3", StatusConfig.color)} strokeWidth={2.5} />
                                                <span className={cn("text-[10px] font-bold uppercase tracking-widest", StatusConfig.color)}>
                                                    {StatusConfig.label}
                                                </span>
                                            </div>
                                        </div>

                                        {/* Order Items & Address */}
                                        <div
                                            onClick={() => setSelectedOrder(order)}
                                            className="flex items-center gap-3 mt-1 cursor-pointer active:opacity-70 transition-opacity"
                                        >

                                            {/* Overlapping small item images */}
                                            <div className="flex -space-x-2.5 flex-shrink-0">
                                                {order.items.slice(0, 3).map((item, idx) => (
                                                    <div key={idx} className="relative w-9 h-9 rounded-full border-[1.5px] border-[#222222] bg-[#191919] flex items-center justify-center overflow-hidden z-10 text-[10px] text-white font-bold">
                                                        {item.dish_name.charAt(0)}
                                                    </div>
                                                ))}
                                                {order.items.length > 3 && (
                                                    <div className="relative w-9 h-9 rounded-full border-[1.5px] border-[#F3F3F3] bg-[#191919] flex items-center justify-center z-0">
                                                        <span className="text-[10px] font-bold text-gray-500">+{order.items.length - 3}</span>
                                                    </div>
                                                )}
                                            </div>

                                            <div className="flex-1 min-w-0 pr-1">
                                                <p className="text-[12px] text-gray-200 font-medium leading-[1.3] line-clamp-1">
                                                    {order.items.map(i => i.dish_name).join(', ')}
                                                </p>
                                                <div className="flex items-center gap-1 mt-1 text-gray-500">
                                                    <MapPin className="w-3 h-3 flex-shrink-0" strokeWidth={2} />
                                                    <span className="text-[11px] font-medium truncate">{order.type === 'delivery' ? 'Доставка' : 'В заведении'}</span>
                                                </div>
                                            </div>

                                            <div className="flex-shrink-0 self-center">
                                                <ChevronRight className="w-4 h-4 text-gray-300" />
                                            </div>
                                        </div>

                                        {/* Order Footer Actions & Total */}
                                        <div className="pt-3 mt-1.5 border-t border-white/5 flex items-center justify-between">
                                            <span className="text-[15px] font-medium text-white">{formatPrice(order.total_amount)} UZS</span>

                                            {activeTab === 'active' ? (
                                                <button className="bg-[#191919] text-[#D85527] font-bold text-[12px] py-1.5 px-4 rounded-[0.75rem] active:scale-95 transition-all text-center flex items-center gap-1 hover:bg-[#222222] border border-white/5">
                                                    Отследить
                                                </button>
                                            ) : (
                                                <button className="bg-[#D85527] text-white font-medium text-[12px] py-1.5 px-4 rounded-[0.75rem] active:scale-95 transition-all text-center flex items-center gap-1 hover:bg-[#B5411E]">
                                                    Повторить
                                                    <ArrowRight className="w-3 h-3" strokeWidth={2} />
                                                </button>
                                            )}
                                        </div>
                                    </motion.div>
                                );
                            })
                        ) : (
                            <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="flex flex-col items-center justify-center py-16 text-center"
                            >
                                <div className="w-20 h-20 bg-[#222222] rounded-full flex items-center justify-center mb-4">
                                    <Receipt className="w-8 h-8 text-gray-300" />
                                </div>
                                <h3 className="text-[17px] font-bold text-white tracking-tight mb-2">
                                    Пока нет заказов
                                </h3>
                                <p className="text-sm text-gray-500 mb-6 max-w-[200px]">
                                    {activeTab === 'active'
                                        ? "Ваши текущие заказы будут отображаться здесь"
                                        : "История ваших доставок пуста"}
                                </p>
                                <button
                                    onClick={() => router.push('/')}
                                    className="bg-[#D85527] text-white font-medium text-[14px] py-3.5 px-8 rounded-2xl active:scale-95 transition-all"
                                >
                                    Перейти в меню
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

            </div>

            {/* Order Details Bottom Sheet */}
            <AnimatePresence>
                {selectedOrder && (
                    <>
                        {/* Backdrop */}
                        <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            exit={{ opacity: 0 }}
                            onClick={() => setSelectedOrder(null)}
                            className="fixed inset-0 bg-black/40 z-[110] backdrop-blur-sm"
                        />

                        {/* Bottom Sheet */}
                        <motion.div
                            initial={{ y: "100%" }}
                            animate={{ y: 0 }}
                            exit={{ y: "100%" }}
                            transition={{ type: "spring", damping: 25, stiffness: 200 }}
                            className="fixed bottom-0 left-0 right-0 z-[120] bg-[#1A1A1A] rounded-t-[1.5rem] flex flex-col max-h-[90vh] pb-8 overflow-hidden"
                        >
                            <div className="w-full flex items-center justify-center pt-3 pb-2 flex-shrink-0">
                                <div className="w-10 h-1.5 rounded-full bg-gray-300" />
                            </div>

                            <div className="px-5 pb-4 border-b border-gray-200">
                                <div className="flex justify-between items-start mb-1">
                                    <h2 className="text-[18px] font-bold text-white tracking-tight">Заказ №{selectedOrder.id}</h2>
                                    <button
                                        onClick={() => setSelectedOrder(null)}
                                        className="p-1 -mr-2 text-gray-500 hover:text-white bg-[#333333] rounded-full"
                                    >
                                        <X className="w-5 h-5" />
                                    </button>
                                </div>
                                <p className="text-[13px] text-gray-500">{selectedOrder.date}</p>
                            </div>

                            <div className="overflow-y-auto px-5 py-4 space-y-4">
                                <div>
                                    <h3 className="text-[14px] font-bold text-white tracking-tight mb-3">Состав заказа</h3>
                                    <div className="bg-[#191919] rounded-[1.25rem] p-4 flex flex-col gap-3.5 border border-white/5">
                                        {selectedOrder.items.map((item, idx) => (
                                            <div key={idx} className="flex items-center gap-3">
                                                <div className="relative w-12 h-12 bg-[#262626] rounded-[0.75rem] flex-shrink-0 flex items-center justify-center text-white font-bold">
                                                    {item.dish_name.charAt(0)}
                                                </div>
                                                <div className="flex-1 min-w-0">
                                                    <h4 className="text-[13px] font-medium text-white leading-tight">{item.dish_name}</h4>
                                                    <p className="text-[12px] text-gray-500 mt-0.5">{item.qty} шт.</p>
                                                </div>
                                                <div className="text-[14px] font-medium text-white whitespace-nowrap">
                                                    {formatPrice(item.price * item.qty)} UZS
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="bg-[#191919] rounded-[1.25rem] p-4 border border-white/5 space-y-2.5">
                                    <div className="flex justify-between text-[13px]">
                                        <span className="text-gray-400 font-medium tracking-tight">Тип заказа</span>
                                    </div>
                                    <div className="flex items-start gap-2">
                                        <Package className="w-4 h-4 text-[#D85527] flex-shrink-0 mt-0.5" strokeWidth={2.5} />
                                        <span className="text-[14px] font-medium text-white leading-[1.3]">
                                            {selectedOrder.type === 'delivery' ? 'Доставка' : 'В заведении'}
                                        </span>
                                    </div>
                                </div>

                                <div className="bg-[#191919] rounded-[1.25rem] p-4 border border-white/5 space-y-2.5">
                                    <div className="flex justify-between text-[14px]">
                                        <span className="text-gray-400 font-medium">Стоимость:</span>
                                        <span className="text-[16px] font-medium text-white">{formatPrice(selectedOrder.total_amount)} UZS</span>
                                    </div>
                                </div>

                            </div>


                        </motion.div>
                    </>
                )}
            </AnimatePresence>

        </div>
    );
}
