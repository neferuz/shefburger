'use client';

import React, { useState, useEffect } from 'react';
import Image from 'next/image';
import { motion } from 'framer-motion';
import {
    User,
    Settings,
    MapPin,
    CreditCard,
    Bell,
    HelpCircle,
    LogOut,
    ChevronRight,
    Store,
    Phone,
    Info
} from 'lucide-react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { cn } from '@/lib/utils';

export default function ProfilePage() {
    const router = useRouter();
    const [user, setUser] = useState({
        name: 'Феруз',
        phone: '', 
        photo: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'
    });
    const [isPhoneVerified, setIsPhoneVerified] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const tg = (window as any).Telegram?.WebApp;
        if (tg) {
            tg.ready();
            tg.expand();
            const tgUser = tg.initDataUnsafe?.user;
            
            if (tgUser) {
                const fetchUserData = async () => {
                    try {
                        const res = await fetch(`http://localhost:8000/api/admin/users/${tgUser.id}`);
                        if (res.ok) {
                            const data = await res.json();
                            setUser({
                                name: data.first_name || `${tgUser.first_name || ''} ${tgUser.last_name || ''}`.trim(),
                                phone: data.phone_number,
                                photo: tgUser.photo_url || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=200'
                            });
                            setIsPhoneVerified(true);
                        } else {
                            setUser(prev => ({
                                ...prev,
                                name: `${tgUser.first_name || ''} ${tgUser.last_name || ''}`.trim(),
                                photo: tgUser.photo_url || prev.photo
                            }));
                        }
                    } catch (e) {
                        console.error("Error fetching user data", e);
                    } finally {
                        setIsLoading(false);
                    }
                };
                fetchUserData();
            } else {
                setIsLoading(false);
            }
        } else {
            setIsLoading(false);
        }
    }, []);

    // Removed handleConfirmPhone as it is handled by the bot

    const menuBlocks = [
        {
            title: "Мои данные",
            items: [
                { icon: MapPin, label: "Мои адреса", href: "#", color: "text-[#D85527]", bg: "bg-[#D85527]/10" },
                { icon: CreditCard, label: "Способы оплаты", href: "#", color: "text-purple-500", bg: "bg-purple-50" },
            ]
        },
        {
            title: "О нас",
            items: [
                { icon: Store, label: "Наши филиалы", href: "/branches", color: "text-orange-500", bg: "bg-orange-50" },
                { icon: Phone, label: "Контакты", href: "/contacts", color: "text-green-500", bg: "bg-green-50" },
                { icon: Info, label: "О компании", href: "/about", color: "text-indigo-500", bg: "bg-indigo-50" },
            ]
        },
        {
            title: "Настройки",
            items: [
                { icon: Bell, label: "Уведомления", href: "#", color: "text-yellow-500", bg: "bg-yellow-50" },
                { icon: HelpCircle, label: "Служба поддержки", href: "#", color: "text-rose-500", bg: "bg-rose-50" },
            ]
        }
    ];

    return (
        <div className="min-h-screen bg-[#191919] font-manrope pb-32">

            {/* Minimal Header */}
            <div className="sticky top-0 z-[100] bg-[#191919]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4">
                <div className="max-w-2xl mx-auto flex items-center justify-between relative">
                    <div className="w-10"></div>
                    <h1 className="text-[17px] font-bold text-white absolute left-1/2 -translate-x-1/2 tracking-tight">Профиль</h1>
                    <button className="w-10 h-10 flex items-center justify-center bg-[#222222] rounded-full active:scale-95 transition-all text-gray-500 hover:text-white">
                        <Settings className="w-5 h-5" strokeWidth={2} />
                    </button>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6 space-y-8">

                {/* User Card */}
                <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-[#262626] rounded-[1.5rem] p-4 flex items-center gap-4 relative overflow-hidden"
                >
                    <div className="relative w-16 h-16 rounded-full bg-[#191919] border border-white/5 flex items-center justify-center flex-shrink-0 overflow-hidden z-10">
                        {/* Avatar from Telegram */}
                        <Image
                            src={user.photo}
                            alt="Avatar"
                            fill
                            className="object-cover"
                        />
                    </div>

                    <div className="flex-1 min-w-0 z-10">
                        <h2 className="text-[18px] font-medium text-white tracking-tight leading-tight truncate">{user.name}</h2>
                        <div className="flex items-center gap-2 mt-0.5">
                            <p className="text-[14px] font-medium text-gray-500 truncate">{user.phone || (isLoading ? 'Загрузка...' : 'Номер не подтвержден')}</p>
                            {isPhoneVerified ? (
                                <div className="w-4 h-4 rounded-full bg-green-500/20 flex items-center justify-center">
                                    <div className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                </div>
                            ) : (
                                !isLoading && <div className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                            )}
                        </div>
                    </div>

                    <button className="w-10 h-10 flex items-center justify-center bg-[#191919] rounded-full flex-shrink-0 border border-white/5 active:scale-95 transition-all z-10 text-gray-500">
                        <ChevronRight className="w-5 h-5" strokeWidth={2} />
                    </button>
                </motion.div>

                {/* Menu Blocks */}
                <div className="space-y-6">
                    {menuBlocks.map((block, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.1 * (idx + 1) }}
                            className="space-y-2"
                        >
                            <h3 className="text-[13px] font-medium text-gray-500 uppercase tracking-widest pl-1">{block.title}</h3>
                            <div className="bg-[#262626] rounded-[1.5rem] overflow-hidden flex flex-col">
                                {block.items.map((item, itemIdx) => (
                                    <Link
                                        key={itemIdx}
                                        href={item.href}
                                        className="w-full flex items-center justify-between p-3.5 active:bg-gray-200 transition-colors border-b last:border-0 border-white/5"
                                    >
                                        <div className="flex items-center gap-3">
                                            <div className={cn("w-10 h-10 rounded-[0.75rem] flex items-center justify-center flex-shrink-0", item.bg)}>
                                                <item.icon className={cn("w-5 h-5", item.color)} strokeWidth={2} />
                                            </div>
                                            <span className="text-[15px] font-medium text-white">{item.label}</span>
                                        </div>
                                        <ChevronRight className="w-5 h-5 text-gray-300" strokeWidth={2} />
                                    </Link>
                                ))}
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Logout Button */}
                <motion.button
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                    className="w-full bg-[#262626] p-3.5 rounded-[1.5rem] flex items-center justify-center gap-2 text-rose-500 active:bg-rose-50 transition-colors"
                >
                    <LogOut className="w-5 h-5" strokeWidth={2} />
                    <span className="text-[14px] font-medium">Выйти из аккаунта</span>
                </motion.button>

                {/* Developer Credit */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    className="pt-6 pb-2 text-center flex flex-col items-center justify-center opacity-60"
                >
                    <p className="text-[11px] font-medium text-gray-500">Powered by</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse shadow-sm shadow-blue-500/50"></div>
                        <span className="text-[13px] font-black text-white/50 tracking-wider">PRO <span className="text-blue-500">AI</span> AGENCY</span>
                    </div>
                    <p className="text-[9px] font-medium text-gray-300 mt-2 tracking-tighter opacity-10">Версия 1.0.0</p>
                </motion.div>

            </div>
        </div>
    );
}
