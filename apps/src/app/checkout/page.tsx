'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, MapPin, Truck, ShoppingBag, CreditCard, Banknote, Navigation, CheckCircle2, Circle } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { useCart } from '@/context/CartContext';

interface FormState {
    address: string;
    house: string;
    apartment: string;
    floor: string;
    entrance: string;
    courierComment: string;
    orderComment: string;
    phone: string;
}

export default function CheckoutPage() {
    const router = useRouter();
    const { cart, totalPrice, clearCart } = useCart();

    const [deliveryType, setDeliveryType] = useState<'delivery' | 'pickup'>('delivery');
    const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash'>('card');
    const [isSubmitting, setIsSubmitting] = useState(false);

    const [form, setForm] = useState<FormState>({
        address: '',
        house: '',
        apartment: '',
        floor: '',
        entrance: '',
        courierComment: '',
        orderComment: '',
        phone: '+998 ',
    });

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setForm(prev => ({ ...prev, [name]: value }));
    };

    const deliveryCost = deliveryType === 'delivery' ? 15000 : 0;
    const finalPrice = totalPrice + deliveryCost;

    if (cart.length === 0 && !isSubmitting) {
        return (
            <div className="fixed inset-0 bg-[#191919] flex flex-col items-center justify-center p-6 text-center z-[70]">
                <h2 className="text-xl font-medium text-white mb-2 tracking-tight">Корзина пуста</h2>
                <button
                    onClick={() => router.push('/')}
                    className="bg-[#D85527] text-white px-10 py-3.5 rounded-2xl font-medium text-[15px] active:scale-95 transition-all shadow-lg shadow-[#D85527]/10"
                >
                    Вернуться в меню
                </button>
            </div>
        );
    }

    const handleSubmit = async () => {
        setIsSubmitting(true);
        try {
            const payload = {
                customer: { name: "Гость", phone: form.phone || "+998" },
                type: deliveryType,
                table_id: null,
                items: cart.map(item => ({
                    ident: parseInt(item.id.toString().replace(/\D/g, '') || "100", 10),
                    qty: item.quantity,
                    price: item.price
                })),
                address: form.address,
                house: form.house,
                apartment: form.apartment,
                floor: form.floor,
                entrance: form.entrance,
                courier_comment: form.courierComment,
                order_comment: form.orderComment,
                payment_method: paymentMethod
            };

            const response = await fetch("http://localhost:8000/api/orders", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(payload)
            });

            if (!response.ok) {
                throw new Error("Failed to place order");
            }

            clearCart();
            router.push('/orders');
        } catch (error) {
            console.error(error);
            alert("Ошибка при оформлении заказа");
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-[#191919] font-manrope pb-40">
            {/* Header */}
            <div className="sticky top-0 z-[100] bg-[#191919]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4">
                <div className="max-w-2xl mx-auto flex items-center justify-between relative">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-gray-500 hover:text-white transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6" strokeWidth={1.8} />
                    </button>
                    <h1 className="text-[17px] font-medium text-white absolute left-1/2 -translate-x-1/2">Оформление</h1>
                    <div className="w-10" />
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6 space-y-8 pb-[280px]">

                {/* Delivery Type Selector */}
                <div className="bg-[#262626] p-1.5 rounded-[1.25rem] flex relative">
                    <div className="w-1/2 relative z-10">
                        <button
                            onClick={() => setDeliveryType('delivery')}
                            className={cn(
                                "w-full py-3.5 rounded-xl text-[14px] font-medium transition-all flex items-center justify-center gap-2",
                                deliveryType === 'delivery' ? "text-[#D85527]" : "text-gray-500 hover:text-gray-300"
                            )}
                        >
                            <Truck className="w-4 h-4" />
                            Доставка
                        </button>
                    </div>
                    <div className="w-1/2 relative z-10">
                        <button
                            onClick={() => setDeliveryType('pickup')}
                            className={cn(
                                "w-full py-3.5 rounded-xl text-[14px] font-medium transition-all flex items-center justify-center gap-2",
                                deliveryType === 'pickup' ? "text-[#D85527]" : "text-gray-500 hover:text-gray-300"
                            )}
                        >
                            <ShoppingBag className="w-4 h-4" />
                            Самовывоз
                        </button>
                    </div>

                    {/* Sliding Background */}
                    <motion.div
                        layout
                        initial={false}
                        animate={{
                            x: deliveryType === 'delivery' ? '0%' : '100%'
                        }}
                        transition={{ type: "spring", stiffness: 400, damping: 30 }}
                        className="absolute top-1.5 bottom-1.5 left-1.5 w-[calc(50%-0.375rem)] bg-[#191919] rounded-xl shadow-[0_2px_10px_rgba(0,0,0,0.04)] ring-1 ring-black/5"
                    />
                </div>

                <AnimatePresence mode="popLayout">
                    {deliveryType === 'delivery' && (
                        <motion.div
                            key="delivery-form"
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0, y: -10 }}
                            transition={{ duration: 0.2 }}
                            className="space-y-6"
                        >
                            <div className="space-y-4">
                                <h3 className="text-[13px] font-semibold text-white uppercase tracking-tight px-1">Куда доставить?</h3>

                                <div className="space-y-3">
                                    {/* Main Address Input */}
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
                                            <MapPin className="h-5 w-5 text-[#D85527]" />
                                        </div>
                                        <input
                                            type="text"
                                            name="address"
                                            value={form.address}
                                            onChange={handleInputChange}
                                            placeholder="Улица, район..."
                                            className="w-full bg-[#262626] rounded-[1.25rem] py-4 pl-12 pr-4 text-[15px] text-white outline-none border-[1.5px] border-transparent focus:border-[#D85527]/20 transition-all placeholder:text-gray-500 font-medium"
                                        />
                                        <button className="absolute inset-y-0 right-0 pr-4 flex items-center">
                                            <span className="text-[12px] font-bold text-[#D85527] bg-[#D85527]/10 px-2 py-1 rounded-lg">На карте</span>
                                        </button>
                                    </div>

                                    {/* Sub-inputs Grid */}
                                    <div className="grid grid-cols-2 gap-3">
                                        {['house', 'apartment', 'entrance', 'floor'].map((field, idx) => {
                                            const labels: Record<string, string> = { house: 'Дом', apartment: 'Кв.', entrance: 'Подъезд', floor: 'Этаж' };
                                            return (
                                                <div key={field} className="relative">
                                                    <input
                                                        type="text"
                                                        name={field}
                                                        value={form[field as keyof FormState]}
                                                        onChange={handleInputChange}
                                                        placeholder={labels[field]}
                                                        className="w-full bg-[#262626] rounded-xl py-3 px-3 text-[14px] text-center text-white outline-none border-[1.5px] border-transparent focus:border-[#D85527]/20 transition-all placeholder:text-gray-500 font-medium"
                                                    />
                                                </div>
                                            );
                                        })}
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-4">
                                <h3 className="text-[13px] font-semibold text-white uppercase tracking-tight px-1">Комментарий курьеру</h3>
                                <textarea
                                    name="courierComment"
                                    value={form.courierComment}
                                    onChange={handleInputChange}
                                    placeholder="Например: Позвонить за 10 минут, не работает домофон..."
                                    className="w-full bg-[#262626] rounded-[1.25rem] p-4 text-[14px] text-white outline-none border-[1.5px] border-transparent focus:border-[#D85527]/20 transition-all placeholder:text-gray-500 resize-none h-24"
                                />
                            </div>
                        </motion.div>
                    )}
                </AnimatePresence>

                <div className="space-y-6 pt-2">
                    {/* Common Details */}
                    <div className="space-y-4">
                        <h3 className="text-[13px] font-semibold text-white uppercase tracking-tight px-1">Контактные данные</h3>
                        <input
                            type="tel"
                            name="phone"
                            value={form.phone}
                            onChange={handleInputChange}
                            placeholder="+998 (__) ___-__-__"
                            className="w-full bg-[#262626] rounded-[1.25rem] py-4 px-4 text-[15px] text-white outline-none border-[1.5px] border-transparent focus:border-[#D85527]/20 transition-all placeholder:text-gray-500 font-medium"
                        />
                    </div>

                    <div className="space-y-4">
                        <h3 className="text-[13px] font-semibold text-white uppercase tracking-tight px-1">Комментарий к заказу</h3>
                        <textarea
                            name="orderComment"
                            value={form.orderComment}
                            onChange={handleInputChange}
                            placeholder="Например: Положить побольше салфеток..."
                            className="w-full bg-[#262626] rounded-[1.25rem] p-4 text-[14px] text-white outline-none border-[1.5px] border-transparent focus:border-[#D85527]/20 transition-all placeholder:text-gray-500 resize-none h-20"
                        />
                    </div>

                    {/* Payment Method */}
                    <div className="space-y-4">
                        <h3 className="text-[13px] font-semibold text-white uppercase tracking-tight px-1">Способ оплаты</h3>
                        <div className="grid grid-cols-2 gap-3">
                            {[
                                { id: 'card', name: 'Картой онлайн', icon: CreditCard },
                                { id: 'cash', name: 'Наличными', icon: Banknote }
                            ].map((method) => (
                                <motion.div
                                    key={method.id}
                                    whileTap={{ scale: 0.98 }}
                                    onClick={() => setPaymentMethod(method.id as 'card' | 'cash')}
                                    className={cn(
                                        "p-4 rounded-[1.25rem] cursor-pointer transition-all flex flex-col items-start gap-4 border-[1.5px]",
                                        paymentMethod === method.id
                                            ? "bg-[#D85527]/10/40 border-[#D85527]/30 shadow-[0_0_15px_rgba(216, 85, 39, 0.05)]"
                                            : "bg-[#262626] border-transparent"
                                    )}
                                >
                                    <div className="flex w-full justify-between items-start">
                                        <div className={cn(
                                            "p-2.5 rounded-xl transition-colors",
                                            paymentMethod === method.id ? "bg-[#D85527] text-white" : "bg-[#191919] text-gray-500"
                                        )}>
                                            <method.icon className="w-5 h-5" strokeWidth={1.5} />
                                        </div>
                                        {paymentMethod === method.id ? (
                                            <CheckCircle2 className="w-5 h-5 text-[#D85527]" />
                                        ) : (
                                            <Circle className="w-5 h-5 text-gray-300" />
                                        )}
                                    </div>
                                    <span className={cn(
                                        "text-[14px] font-medium leading-none",
                                        paymentMethod === method.id ? "text-[#D85527]" : "text-gray-600"
                                    )}>
                                        {method.name}
                                    </span>
                                </motion.div>
                            ))}
                        </div>
                    </div>



                    {/* Order Summary Form */}
                    <div className="pt-4 border-t border-white/5">
                        <div className="bg-[#262626] rounded-[1.25rem] p-5 space-y-4">
                            <h3 className="text-[17px] font-bold text-white tracking-tight mb-2">Ваш заказ</h3>

                            <div className="space-y-3">
                                {cart.map(item => (
                                    <div key={item.id} className="flex items-center gap-3">
                                        <div className="relative w-12 h-12 bg-[#191919] rounded-[0.75rem] flex-shrink-0 overflow-hidden">
                                            <Image src={item.img} alt={item.name} fill className="object-cover" />
                                        </div>
                                        <div className="flex-1 min-w-0">
                                            <h4 className="text-[13px] font-medium text-white leading-tight line-clamp-1">{item.name}</h4>
                                            <p className="text-[12px] text-gray-500 mt-0.5">{item.quantity} шт.</p>
                                        </div>
                                        <div className="text-[14px] font-medium text-white whitespace-nowrap">
                                            {formatPrice(item.price * item.quantity)} UZS
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                </div>
            </div>

            {/* Sticky Order Summary & Submit Button */}
            <div className="fixed bottom-0 left-0 right-0 p-5 pt-6 bg-[#191919] border-t border-white/10 shadow-[0_-15px_40px_-20px_rgba(0,0,0,0.1)] z-[60] backdrop-blur-xl rounded-t-[1.5rem]">
                <div className="max-w-2xl mx-auto flex flex-col gap-5">

                    <div className="space-y-3">
                        <div className="flex justify-between text-[14px]">
                            <span className="text-gray-500 font-medium">Стоимость товаров</span>
                            <span className="text-white font-medium">{formatPrice(totalPrice)} UZS</span>
                        </div>
                        <div className="flex justify-between text-[14px]">
                            <span className="text-gray-500 font-medium">Доставка</span>
                            <span className="text-white font-medium">{deliveryCost === 0 ? 'Бесплатно' : `${formatPrice(deliveryCost)} UZS`}</span>
                        </div>
                        <div className="pt-3 border-t border-white/5 flex items-center justify-between">
                            <span className="text-[17px] font-bold text-white uppercase tracking-tight">Итого</span>
                            <span className="text-[19px] font-bold text-[#D85527]">{formatPrice(finalPrice)} UZS</span>
                        </div>
                    </div>

                    <div className="flex flex-col">
                        <button
                            onClick={handleSubmit}
                            disabled={isSubmitting}
                            className={cn(
                                "relative w-full h-14 rounded-[1.25rem] transition-all flex items-center justify-center overflow-hidden",
                                isSubmitting ? "bg-[#333333] text-gray-500 cursor-not-allowed" : "bg-[#D85527] text-white active:scale-95 shadow-lg shadow-[#D85527]/20 hover:bg-[#B5411E]"
                            )}
                        >
                            {isSubmitting ? (
                                <motion.div
                                    animate={{ rotate: 360 }}
                                    transition={{ repeat: Infinity, duration: 1, ease: "linear" }}
                                    className="w-6 h-6 border-2 border-gray-300 border-t-[#D85527] rounded-full"
                                />
                            ) : (
                                <span className="font-medium text-[16px]">
                                    Заказать • {formatPrice(finalPrice)} UZS
                                </span>
                            )}
                        </button>
                        <p className="text-center text-[10px] text-gray-500 mt-3 uppercase tracking-wider font-semibold">
                            Нажимая кнопку, вы соглашаетесь с условиями доставки
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
