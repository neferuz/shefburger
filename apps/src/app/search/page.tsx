'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, Search as SearchIcon, X, Plus } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { ProductModal } from '@/components/ProductModal';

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

// Re-using data for search demo
const searchItems: MenuItem[] = [
    {
        id: 101,
        name: 'Бокс Сет #1',
        desc: 'Комбо из двух донеров, фри и двух напитков',
        price: 95000,
        oldPrice: 110000,
        discount: '-15%',
        weight: '1400 гр',
        img: 'https://i.pinimg.com/1200x/37/c0/e1/37c0e1b9a4f1c381fb6e2f3015a4d467.jpg'
    },
    {
        id: 102,
        name: 'Сет Донер Мания',
        desc: '4 классических донера для большой компании',
        price: 160000,
        oldPrice: 200000,
        discount: '-20%',
        weight: '1600 гр',
        img: 'https://i.pinimg.com/1200x/98/8f/58/988f5819915aac8ad4c9a567d40110e4.jpg'
    },
    {
        id: 103,
        name: 'Офисный перекус',
        desc: '3 малых донера и литр колы',
        price: 89000,
        weight: '1100 гр',
        img: 'https://i.pinimg.com/1200x/9a/da/68/9ada6890db0e8033a56f9a3e7bf079ad.jpg'
    }
];

export default function SearchPage() {
    const router = useRouter();
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);

    const filteredItems = searchQuery.trim() === ''
        ? searchItems
        : searchItems.filter(item =>
            item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            item.desc.toLowerCase().includes(searchQuery.toLowerCase())
        );

    return (
        <div className="min-h-screen bg-[#191919] font-manrope">
            {/* Search Header - Sticky */}
            <div className="sticky top-0 z-50 bg-[#191919]/95 backdrop-blur-md border-b border-gray-50 px-4 py-3 sm:px-6">
                <div className="flex items-center gap-4 max-w-[1440px] mx-auto">
                    <button
                        onClick={() => router.back()}
                        className="p-2 -ml-2 text-gray-500 hover:text-white transition-colors"
                    >
                        <ChevronLeft className="w-6 h-6" strokeWidth={2.5} />
                    </button>

                    <div className="flex-1 relative">
                        <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none">
                            <SearchIcon className="w-4.5 h-4.5 text-[#D85527]" strokeWidth={2} />
                        </div>
                        <input
                            autoFocus
                            type="text"
                            placeholder="Что вы ищете?"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full bg-[#262626] border-none rounded-xl py-2.5 pl-10 pr-10 text-[15px] font-medium text-white outline-none placeholder:text-gray-500 placeholder:font-normal"
                        />
                        {searchQuery && (
                            <button
                                onClick={() => setSearchQuery('')}
                                className="absolute inset-y-0 right-3 flex items-center text-gray-300 hover:text-gray-500"
                            >
                                <X className="w-4 h-4" />
                            </button>
                        )}
                    </div>
                </div>
            </div>

            {/* Results Content */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 py-8">
                {searchQuery.trim() === '' && (
                    <h3 className="text-[13px] font-bold text-gray-500 uppercase tracking-wider mb-6">Возможно, вам понравится</h3>
                )}

                {filteredItems.length > 0 ? (
                    <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                        {filteredItems.map((item) => (
                            <motion.div
                                key={item.id}
                                layout
                                initial={{ opacity: 0, scale: 0.98 }}
                                animate={{ opacity: 1, scale: 1 }}
                                onClick={() => setSelectedProduct(item)}
                                className="group relative flex flex-col bg-[#262626] rounded-[1.2rem] p-2 transition-all duration-300 active:scale-[0.98] cursor-pointer"
                            >
                                <div className="relative aspect-square w-full bg-[#191919] rounded-[1.2rem] flex items-center justify-center overflow-hidden">
                                    <Image
                                        src={item.img}
                                        alt={item.name}
                                        fill
                                        className="object-cover transition-transform duration-700 group-hover:scale-[1.1]"
                                    />
                                    {item.discount && (
                                        <div className="absolute top-2 left-2 px-2.5 py-1 bg-[#D85527] text-white rounded-full text-[10px] font-bold">
                                            {item.discount}
                                        </div>
                                    )}
                                    <div className="absolute bottom-2 right-2 px-2 py-0.5 bg-black/20 backdrop-blur-sm rounded-lg text-[9px] font-medium text-white">
                                        {item.weight}
                                    </div>
                                </div>

                                <div className="px-1.5 py-3.5 flex-1 flex flex-col justify-between gap-2.5">
                                    <div className="space-y-0.5">
                                        <h4 className="text-[14px] font-medium text-gray-200 leading-tight line-clamp-1">{item.name}</h4>
                                        <p className="text-[10px] text-gray-500 font-normal leading-tight line-clamp-1">{item.desc}</p>
                                    </div>

                                    <div className="flex items-center justify-between mt-0.5">
                                        <div className="flex flex-col">
                                            <span className="text-[14px] font-medium text-[#D85527] tracking-tight">{formatPrice(item.price)} UZS</span>
                                            {item.oldPrice && (
                                                <span className="text-[10px] text-gray-300 font-normal line-through">
                                                    {formatPrice(item.oldPrice)} UZS
                                                </span>
                                            )}
                                        </div>
                                        <button className="h-8 w-8 rounded-lg bg-[#191919] flex items-center justify-center text-[#D85527] transition-all active:scale-90">
                                            <Plus className="h-4 w-4" strokeWidth={2.5} />
                                        </button>
                                    </div>
                                </div>
                            </motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-20 text-center">
                        <div className="bg-[#222222] p-6 rounded-full mb-4">
                            <SearchIcon className="w-10 h-10 text-gray-200" strokeWidth={1} />
                        </div>
                        <p className="text-gray-500 font-medium">Ничего не найдено</p>
                    </div>
                )}
            </div>

            <ProductModal
                isOpen={!!selectedProduct}
                onClose={() => setSelectedProduct(null)}
                product={selectedProduct}
                similarProducts={searchItems.filter(p => !selectedProduct || p.id !== selectedProduct.id)}
            />
        </div>
    );
}
