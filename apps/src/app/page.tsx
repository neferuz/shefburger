'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { motion, AnimatePresence } from 'framer-motion';
import { Plus, Minus } from 'lucide-react';
import { cn, formatPrice } from '@/lib/utils';
import { ProductModal } from '@/components/ProductModal';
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

interface MenuCategory {
  id: string;
  title: string;
  items: MenuItem[];
}

const menuData: MenuCategory[] = [
  {
    id: 'promo',
    title: 'Акции',
    items: [
      {
        id: 1,
        name: 'Комбо Дуэт',
        desc: 'Два классических донера, две картошки фри и две колы. Идеально для двоих!',
        price: 85000,
        oldPrice: 105000,
        discount: '-20%',
        weight: '1200 гр',
        img: 'https://i.pinimg.com/1200x/37/c0/e1/37c0e1b9a4f1c381fb6e2f3015a4d467.jpg'
      },
      {
        id: 2,
        name: 'Семейный сет',
        desc: '3 донера, наггетсы, большая картошка и напиток 1.5л. Хватит на всю семью!',
        price: 120000,
        oldPrice: 150000,
        discount: '-20%',
        weight: '1800 гр',
        img: 'https://i.pinimg.com/1200x/98/8f/58/988f5819915aac8ad4c9a567d40110e4.jpg'
      }
    ]
  },
  {
    id: 'doner',
    title: 'Донера',
    items: [
      {
        id: 3,
        name: 'Классик Донер',
        desc: 'Сочная говядина, свежие томаты, огурцы, фирменный чесночный соус и лаваш.',
        price: 45000,
        weight: '350 гр',
        img: 'https://i.pinimg.com/736x/57/0c/49/570c496eefeb8602220405d58e958d94.jpg'
      },
      {
        id: 4,
        name: 'Чикен Донер',
        desc: 'Куриное филе гриль, соус тар-тар, хрустящая капуста и помидоры.',
        price: 38000,
        weight: '320 гр',
        img: 'https://i.pinimg.com/736x/b3/f4/f5/b3f4f5d846ea7e1bc067297602413aa4.jpg'
      },
      {
        id: 5,
        name: 'Мега Донер',
        desc: 'Двойная порция мяса, сыр чеддер, маринованный лук и острый халапеньо.',
        price: 65000,
        weight: '550 гр',
        img: 'https://i.pinimg.com/1200x/9a/da/68/9ada6890db0e8033a56f9a3e7bf079ad.jpg'
      }
    ]
  },
  {
    id: 'combo',
    title: 'Комбо',
    items: [
      {
        id: 6,
        name: 'Одинокий волк',
        desc: 'Донер на выбор + Золотистый Фри + Освежающая Кола 0.5.',
        price: 55000,
        oldPrice: 65000,
        weight: '650 гр',
        img: 'https://i.pinimg.com/1200x/98/8f/58/988f5819915aac8ad4c9a567d40110e4.jpg'
      }
    ]
  }
];

const categories = [
  { id: 'promo', label: 'Акции' },
  { id: 'doner', label: 'Донера' },
  { id: 'combo', label: 'Комбо' },
  { id: 'sides', label: 'Гарниры' },
  { id: 'drinks', label: 'Напитки' },
];

export default function Home() {
  const [activeCategory, setActiveCategory] = useState('promo');
  const [selectedProduct, setSelectedProduct] = useState<MenuItem | null>(null);
  const { cart, addToCart, updateQuantity } = useCart();

  const scrollToSection = (id: string) => {
    setActiveCategory(id);
    const element = document.getElementById(id);
    if (element) {
      const offset = 180;
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = element.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  // Get similar products (excluding currently selected)
  const allProducts = menuData.flatMap(cat => cat.items);
  const similarProducts = allProducts
    .filter(p => !selectedProduct || p.id !== selectedProduct.id)
    .slice(0, 5);

  return (
    <div className="flex flex-col min-h-screen bg-[#191919] pb-32 font-manrope">

      {/* Banner Section */}
      <section className="px-4 sm:px-6 pt-2 pb-1 max-w-[1440px] mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, scale: 0.99 }}
          animate={{ opacity: 1, scale: 1 }}
          className="relative aspect-[21/9] sm:aspect-[25/7] w-full overflow-hidden rounded-[1.2rem] bg-[#222222] border border-white/5 group"
        >
          <Image
            src="https://i.pinimg.com/1200x/b5/f3/cf/b5f3cfe547f35a08e969e4301dad9656.jpg"
            alt="Banner"
            fill
            className="object-cover"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent pointer-events-none" />
          <div className="absolute bottom-6 left-6 sm:bottom-8 sm:left-8 text-white z-10 hidden sm:block">
            <h2 className="text-3xl lg:text-4xl font-bold tracking-tight">
              Самый сочный <span className="text-[#D85527]">Донер</span> в городе
            </h2>
          </div>
        </motion.div>
      </section>

      {/* Categories Filter (Sticky) */}
      <section className="sticky top-[108px] z-40 bg-[#191919]/95 backdrop-blur-lg py-1.5 border-b border-white/5 mb-4 overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 overflow-hidden">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar scroll-smooth">
            {categories.map((cat) => (
              <button
                key={cat.id}
                onClick={() => scrollToSection(cat.id)}
                className={cn(
                  "relative px-4 py-2 rounded-xl text-[13px] font-medium whitespace-nowrap transition-all duration-300",
                  activeCategory === cat.id
                    ? "text-[#D85527] bg-[#D85527]/10"
                    : "text-gray-500 hover:text-white hover:bg-[#191919]/5"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Menu Content */}
      <div className="space-y-12 max-w-[1440px] mx-auto px-4 sm:px-6 w-full">
        {menuData.map((category) => (
          <section key={category.id} id={category.id} className="scroll-mt-48">
            <h3 className="text-lg font-semibold text-white tracking-tight mb-5">{category.title}</h3>

            <div className="grid grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4 md:gap-5">
              {category.items.map((item) => {
                const cartItem = cart.find(i => i.id === item.id);
                const quantity = cartItem?.quantity || 0;

                return (
                  <motion.div
                    key={item.id}
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true }}
                    onClick={() => setSelectedProduct(item)}
                    className="group relative flex flex-col bg-[#262626] rounded-[1.2rem] p-2 transition-all duration-300 active:scale-[0.98] cursor-pointer"
                  >
                    <div className="relative aspect-square w-full bg-[#1A1A1A] rounded-[1.2rem] flex items-center justify-center overflow-hidden">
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
                        <h4 className="text-[14px] font-medium text-white leading-tight line-clamp-1">{item.name}</h4>
                        <p className="text-[10px] text-gray-500 font-normal leading-tight line-clamp-1">{item.desc}</p>
                      </div>

                      <div className="flex items-center justify-between mt-0.5">
                        <div className="flex flex-col">
                          <span className="text-[13px] font-medium text-white tracking-tight">{formatPrice(item.price)} UZS</span>
                          {item.oldPrice && (
                            <span className="text-[9px] text-white/30 font-normal line-through">
                              {formatPrice(item.oldPrice)} UZS
                            </span>
                          )}
                        </div>

                        {quantity > 0 ? (
                          <div className="flex items-center bg-[#191919] rounded-lg p-0.5">
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateQuantity(item.id, -1);
                              }}
                              className="h-6 w-6 flex items-center justify-center text-gray-500 active:bg-[#222222] transition-colors"
                            >
                              <Minus className="h-3 w-3" />
                            </button>
                            <span className="w-5 text-center text-[11px] font-medium text-white">{quantity}</span>
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                updateQuantity(item.id, 1);
                              }}
                              className="h-6 w-6 flex items-center justify-center text-[#D85527] active:bg-[#D85527]/10 rounded-md transition-colors"
                            >
                              <Plus className="h-3 w-3" />
                            </button>
                          </div>
                        ) : (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(item, 1);
                            }}
                            className="h-7 w-7 rounded-lg bg-[#333333] flex items-center justify-center text-[#D85527] active:scale-90 transition-all"
                          >
                            <Plus className="h-3.5 w-3.5" strokeWidth={2.5} />
                          </button>
                        )}
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </section>
        ))}
      </div>

      {/* Product Detail Modal */}
      <ProductModal
        isOpen={!!selectedProduct}
        onClose={() => setSelectedProduct(null)}
        product={selectedProduct}
        similarProducts={similarProducts}
      />
    </div>
  );
}
