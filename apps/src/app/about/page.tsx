'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, Info, Heart, ShieldCheck, Zap, Smile } from 'lucide-react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';

const FEATURES = [
    {
        icon: Zap,
        title: "Быстрая доставка",
        desc: "Мы доставляем еду за 45 минут или дарим бонус.",
        color: "text-orange-500",
        bg: "bg-amber-50"
    },
    {
        icon: ShieldCheck,
        title: "Качество продуктов",
        desc: "Используем только свежее мясо и овощи от проверенных фермеров.",
        color: "text-green-500",
        bg: "bg-green-50"
    },
    {
        icon: Heart,
        title: "Сделано с любовью",
        desc: "Каждый донер готовится вручную с соблюдением всех традиций.",
        color: "text-rose-500",
        bg: "bg-rose-50"
    },
    {
        icon: Smile,
        title: "Довольные клиенты",
        desc: "Более 50 000 человек выбирают нас каждый месяц.",
        color: "text-[#D85527]",
        bg: "bg-[#D85527]/10"
    }
];

export default function AboutPage() {
    const router = useRouter();

    return (
        <div className="min-h-screen bg-[#191919] font-manrope pb-32">

            {/* Minimal Header */}
            <div className="sticky top-0 z-[100] bg-[#191919]/95 backdrop-blur-xl border-b border-white/10 px-4 py-4">
                <div className="max-w-2xl mx-auto flex items-center justify-between relative">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-gray-500 hover:text-white transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6" strokeWidth={1.8} />
                    </button>
                    <h1 className="text-[17px] font-bold text-white absolute left-1/2 -translate-x-1/2 tracking-tight">О компании</h1>
                    <div className="w-10"></div>
                </div>
            </div>

            <div className="max-w-2xl mx-auto px-4 py-6 space-y-8">

                {/* Hero Section */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative aspect-[16/9] w-full rounded-[2rem] overflow-hidden bg-[#222222] border border-white/5 group"
                >
                    <Image
                        src="https://images.unsplash.com/photo-1541544741938-0af808871cc0?auto=format&fit=crop&q=80&w=800"
                        alt="Restautant"
                        fill
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent p-6 flex flex-col justify-end">
                        <h2 className="text-white text-2xl font-bold tracking-tight mb-1">Shef-Burger Shef-Burger</h2>
                        <p className="text-white/80 text-[14px] font-medium max-w-[200px] leading-[1.3]">Демонстрационное приложение</p>
                    </div>
                </motion.div>

                {/* Main Story */}
                <div className="space-y-4 px-1">
                    <h3 className="text-lg font-bold text-white tracking-tight">Наша история</h3>
                    <p className="text-[14px] text-gray-500 font-medium leading-[1.6]">
                        Мы начали свой путь в 2018 году с одного небольшого фуд-трака. С самого первого дня нашей главной целью было создание идеального донера, который объединяет в себе качество, вкус и доступность.
                    </p>
                    <p className="text-[14px] text-gray-500 font-medium leading-[1.6]">
                        Это демонстрационное приложение, созданное командой Shef-Burger для демонстрации возможностей и интерфейса.
                    </p>
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-2 gap-3.5">
                    {FEATURES.map((feature, idx) => (
                        <motion.div
                            key={idx}
                            initial={{ opacity: 0, y: 10 }}
                            whileInView={{ opacity: 1, y: 0 }}
                            viewport={{ once: true }}
                            transition={{ delay: idx * 0.1 }}
                            className="bg-[#262626] rounded-[1.5rem] p-4 flex flex-col gap-3"
                        >
                            <div className={`w-10 h-10 rounded-xl ${feature.bg} flex items-center justify-center`}>
                                <feature.icon className={`w-5 h-5 ${feature.color}`} strokeWidth={2.5} />
                            </div>
                            <div className="space-y-1">
                                <h4 className="text-[14px] font-bold text-white tracking-tight leading-tight">{feature.title}</h4>
                                <p className="text-[11px] text-gray-500 font-medium leading-normal">{feature.desc}</p>
                            </div>
                        </motion.div>
                    ))}
                </div>

                {/* Developer Credit */}
                <div className="pt-6 pb-2 text-center flex flex-col items-center justify-center opacity-40">
                    <p className="text-[10px] font-medium text-gray-500">Powered by</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                        <div className="w-1.5 h-1.5 rounded-full bg-[#D85527]/100"></div>
                        <span className="text-[13px] font-bold text-gray-500 tracking-wider uppercase tracking-[4px]">Shef-Burger</span>
                    </div>
                </div>

            </div>
        </div>
    );
}
