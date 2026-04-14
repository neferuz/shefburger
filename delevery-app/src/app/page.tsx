"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { 
  MapPin, 
  Phone, 
  Clock, 
  CheckCircle2, 
  Navigation, 
  Package, 
  User, 
  RefreshCw,
  CreditCard,
  Banknote,
  LayoutDashboard,
  Info,
  ClipboardList,
  ChevronRight,
  LogOut,
  Settings,
  ShieldCheck,
  Star,
  History,
  TrendingUp,
  Wallet,
  Calendar,
  Filter,
  Search
} from "lucide-react";
import axios from "axios";
import { format, isSameDay, parseISO, startOfDay, subDays } from "date-fns";
import { ru } from "date-fns/locale";
import Image from "next/image";

// Types matching Backend
interface OrderItem {
  dish_name: string;
  qty: number;
}

interface Order {
  id: string;
  customer_name: string;
  customer_phone: string;
  address: string;
  house?: string;
  apartment?: string;
  entrance?: string;
  floor?: string;
  courier_comment?: string;
  order_comment?: string;
  payment_method: 'card' | 'cash';
  total_amount: number;
  status: 'READY' | 'SHIPPED' | 'CONFIRMED' | 'PENDING' | 'CANCELLED' | 'DELIVERED';
  created_at: string;
  items: OrderItem[];
}

const API_BASE = "http://localhost:8000/api/admin/orders";

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-RU').format(price);
};

export default function CourierApp() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<'available' | 'active'>('available');
  const [activeMenu, setActiveMenu] = useState<'dashboard' | 'history' | 'profile'>('dashboard');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [knownOrderIds, setKnownOrderIds] = useState<Set<string>>(new Set());
  const [now, setNow] = useState(new Date());
  
  // History Filters
  const [historyFilter, setHistoryFilter] = useState<'today' | 'yesterday' | 'week'>('today');
  const [sortOrder, setSortOrder] = useState<'desc' | 'asc'>('desc');

  const parseUtcDate = (dateStr: string) => {
    return new Date(dateStr + (dateStr.endsWith('Z') ? '' : 'Z'));
  };

  const fetchOrders = async () => {
    setIsRefreshing(true);
    try {
      const res = await axios.get(`${API_BASE}?order_status=all`);
      const currentOrders = res.data as Order[];

      // TING sound for new orders
      const currentIds = currentOrders.map(o => o.id);
      if (knownOrderIds.size > 0) {
        const hasNew = currentIds.some(id => !knownOrderIds.has(id));
        if (hasNew) {
           const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
           audio.play().catch(() => {});
        }
      }
      setKnownOrderIds(new Set(currentIds));

      setOrders(currentOrders);
    } catch (e) {
      console.error(e);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    const interval = setInterval(fetchOrders, 15000);
    const timeInterval = setInterval(() => setNow(new Date()), 60000); // Update every min for 'minutes ago'
    return () => {
        clearInterval(interval);
        clearInterval(timeInterval);
    };
  }, []);

  const getMinutesAgo = (dateStr: string) => {
    const past = parseUtcDate(dateStr);
    const diffMs = now.getTime() - past.getTime();
    const diffMins = Math.floor(diffMs / 60000);
    
    if (diffMins < 1) return "только что";
    if (diffMins < 60) return `${diffMins} мин. назад`;
    
    const diffHours = Math.floor(diffMins / 60);
    if (diffHours < 24) return `${diffHours} ч. назад`;
    
    const diffDays = Math.floor(diffHours / 24);
    return `${diffDays} дн. назад`;
  };

  const updateStatus = async (orderId: string, newStatus: string) => {
    try {
      if (newStatus === 'SHIPPED') {
          await axios.post(`http://localhost:8000/api/admin/orders/${orderId}/shipped`); 
      } else if (newStatus === 'DELIVERED') {
          await axios.post(`http://localhost:8000/api/admin/orders/${orderId}/mark-delivered`); 
      }
      fetchOrders();
      setSelectedOrder(null);
    } catch (e) {
      console.error(e);
    }
  };

  const getFilteredByDate = (list: Order[]) => {
    // console.log("Filtering list of size:", list.length, "with filter:", historyFilter);
    return list.filter(o => {
      if (!o.created_at) return false;
      const orderDate = parseUtcDate(o.created_at);
      const today = new Date();
      if (historyFilter === 'today') return isSameDay(orderDate, today);
      if (historyFilter === 'yesterday') return isSameDay(orderDate, subDays(today, 1));
      if (historyFilter === 'week') return orderDate >= subDays(today, 7);
      return true;
    });
  };

  // Grouping with explicit lower-case normalization just in case
  const availableOrders = getFilteredByDate(orders.filter(o => 
    o.status.toUpperCase() === 'READY' || o.status.toUpperCase() === 'CONFIRMED'
  ));
  const activeOrders = getFilteredByDate(orders.filter(o => 
    o.status.toUpperCase() === 'SHIPPED'
  ));
  const currentList = activeTab === 'available' ? availableOrders : activeOrders;

  // --- RENDERING HELPERS ---

  const renderDashboard = () => (
    <>
      <div className="px-5 pt-4">
          <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-2">
              {[
                  { id: 'today', label: 'Сегодня' },
                  { id: 'yesterday', label: 'Вчера' },
                  { id: 'week', label: 'Неделя' }
              ].map((filter) => (
                  <button
                    key={filter.id}
                    onClick={() => setHistoryFilter(filter.id as any)}
                    className={`h-8 px-4 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all border shrink-0 ${historyFilter === filter.id ? 'bg-[#D85527] border-[#D85527] text-white' : 'bg-[#262626] border-white/5 text-gray-500'}`}
                  >
                    {filter.label}
                  </button>
              ))}
          </div>
      </div>
      <div className="px-5 my-2">
        <div className="bg-[#262626] p-1 rounded-[1.25rem] flex relative shadow-inner border border-white/5">
          <button 
            onClick={() => setActiveTab('available')}
            className={`relative z-10 flex-1 py-2.5 text-[11px] font-bold uppercase tracking-wider transition-all ${activeTab === 'available' ? 'text-white' : 'text-gray-500'}`}
          >
            Свободные <span className="ml-0.5 opacity-50">{availableOrders.length}</span>
          </button>
          <button 
            onClick={() => setActiveTab('active')}
            className={`relative z-10 flex-1 py-2.5 text-[11px] font-bold uppercase tracking-wider transition-all ${activeTab === 'active' ? 'text-white' : 'text-gray-500'}`}
          >
            В работе <span className="ml-0.5 opacity-50">{activeOrders.length}</span>
          </button>
          <motion.div 
            layout
            transition={{ type: "spring", stiffness: 400, damping: 30 }}
            className="absolute top-1 bottom-1 w-[calc(50%-0.25rem)] bg-[#D85527] rounded-xl shadow-lg"
            style={{ left: activeTab === 'available' ? '0.25rem' : 'calc(50% + 0.25rem)' }}
          />
        </div>
      </div>

      <main className="flex-1 px-5 pb-32 overflow-y-auto no-scrollbar space-y-3">
        <AnimatePresence mode="popLayout">
          {currentList.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="flex flex-col items-center justify-center py-16 text-center space-y-3 rounded-[1.5rem]"
            >
               <div className="w-14 h-14 rounded-full bg-white/5 flex items-center justify-center">
                 <Package className="w-7 h-7 text-white/10" />
               </div>
               <div>
                   <h3 className="text-[14px] font-bold text-gray-400">Заказов пока нет</h3>
               </div>
            </motion.div>
          ) : (
            currentList.map((order) => (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98 }}
                onClick={() => setSelectedOrder(order)}
                className="bg-[#262626] border border-white/5 rounded-2xl p-4 active:scale-[0.98] transition-all cursor-pointer shadow-sm relative overflow-hidden"
              >
                <div className="absolute top-0 left-0 bottom-0 w-0.5 bg-[#D85527] opacity-60" />
                <div className="flex justify-between items-center mb-3">
                   <div className="bg-[#D85527]/10 px-1.5 py-0.5 rounded border border-[#D85527]/10">
                      <p className="text-[8px] font-black text-[#D85527] uppercase tracking-widest">#{order.id.split('-')[1] || order.id.slice(0, 5)}</p>
                   </div>
                    <div className="flex items-center gap-1 text-gray-400">
                      <Clock className="w-3 h-3" />
                      <span className="text-[10px] font-bold">
                        {format(parseUtcDate(order.created_at), "HH:mm")}
                        <span className="ml-1 opacity-50 font-medium">({getMinutesAgo(order.created_at)})</span>
                      </span>
                   </div>
                </div>
                <div className="flex items-start gap-2.5 pr-2">
                    <MapPin className="w-3.5 h-3.5 text-[#D85527] mt-0.5 shrink-0" />
                    <h3 className="text-[13px] font-medium text-white leading-tight line-clamp-1">{order.address || 'Адрес не указан'}</h3>
                </div>
                <div className="mt-3.5 pt-3 border-t border-white/5 flex items-center justify-between">
                   <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-full bg-white/5 flex items-center justify-center text-[10px] font-black text-gray-400 border border-white/5 shrink-0">
                        {order.customer_name.charAt(0).toUpperCase()}
                      </div>
                      <p className="text-[12px] font-medium text-gray-400 truncate max-w-[100px]">{order.customer_name}</p>
                   </div>
                   <p className="text-[14px] font-black text-white leading-none whitespace-nowrap">{formatPrice(order.total_amount)} <span className="text-[8px] text-[#D85527]">UZS</span></p>
                </div>
              </motion.div>
            ))
          )}
        </AnimatePresence>
      </main>
    </>
  );

  const getHistoryOrders = () => {
    const deliveredOrders = orders.filter(o => o.status === 'DELIVERED'); 
    const now = new Date();
    
    let filtered = deliveredOrders.filter(o => {
        const orderDate = parseUtcDate(o.created_at);
        if (historyFilter === 'today') return isSameDay(orderDate, now);
        if (historyFilter === 'yesterday') return isSameDay(orderDate, subDays(now, 1));
        if (historyFilter === 'week') return orderDate >= subDays(now, 7);
        return true;
    });

    filtered.sort((a, b) => {
        const tA = parseUtcDate(a.created_at).getTime();
        const tB = parseUtcDate(b.created_at).getTime();
        return sortOrder === 'desc' ? tB - tA : tA - tB;
    });

    return filtered;
  };

  const renderHistory = () => {
    const historyOrders = getHistoryOrders();
    const totalHistoryAmount = historyOrders.reduce((acc, curr) => acc + curr.total_amount, 0);

    return (
        <motion.div 
          initial={{ opacity: 0, scale: 0.98 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex-1 flex flex-col overflow-hidden"
        >
          {/* Quick Stats Header */}
          <div className="px-5 py-4 grid grid-cols-2 gap-3">
              <div className="bg-[#262626]/50 rounded-[1.25rem] p-4 border border-white/5">
                  <p className="text-[14px] font-black text-white">{historyOrders.length}</p>
                  <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">Доставлено</p>
              </div>
              <div className="bg-[#222] rounded-[1.25rem] p-4 border border-[#D85527]/20">
                  <p className="text-[14px] font-black text-[#D85527]">{formatPrice(totalHistoryAmount)}</p>
                  <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mt-1">Заработано</p>
              </div>
          </div>

          {/* Date Filters Chips */}
          <div className="px-5 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                  {[
                      { id: 'today', label: 'Сегодня' },
                      { id: 'yesterday', label: 'Вчера' },
                      { id: 'week', label: 'Неделя' }
                  ].map((filter) => (
                      <button
                        key={filter.id}
                        onClick={() => setHistoryFilter(filter.id as any)}
                        className={`h-9 px-4 rounded-full text-[11px] font-bold uppercase tracking-wider transition-all border shrink-0 ${historyFilter === filter.id ? 'bg-[#D85527] border-[#D85527] text-white shadow-lg shadow-[#D85527]/20' : 'bg-[#262626] border-white/5 text-gray-500 hover:text-gray-300'}`}
                      >
                        {filter.label}
                      </button>
                  ))}
              </div>
              <button 
                  onClick={() => setSortOrder(prev => prev === 'desc' ? 'asc' : 'desc')}
                  className="w-9 h-9 flex items-center justify-center bg-[#262626] border border-white/5 rounded-full text-white shrink-0 hover:bg-[#D85527]/10 hover:text-[#D85527] transition-all ml-2"
              >
                  <Filter className={`w-4 h-4 transition-transform duration-300 ${sortOrder === 'asc' ? 'rotate-180' : ''}`} />
              </button>
          </div>

          {/* History List */}
          <main className="flex-1 px-5 pb-32 overflow-y-auto no-scrollbar">
              <div className="space-y-3">
                  {historyOrders.length === 0 ? (
                      <div className="flex flex-col items-center justify-center py-20 text-center space-y-3 opacity-30">
                          <History className="w-12 h-12" />
                          <p className="text-[12px] font-bold">Ничего не найдено</p>
                      </div>
                  ) : (
                      historyOrders.map((order) => (
                          <div 
                            key={order.id} 
                            onClick={() => setSelectedOrder(order)}
                            className="bg-[#222]/50 border border-white/5 rounded-2xl p-4 flex items-center justify-between active:scale-[0.98] transition-all cursor-pointer"
                          >
                             <div className="flex items-center gap-4">
                                <div className="w-10 h-10 rounded-xl bg-green-500/10 flex items-center justify-center border border-green-500/10">
                                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                                </div>
                                <div>
                                    <h4 className="text-[13px] font-medium text-white line-clamp-1 max-w-[150px]">{order.address}</h4>
                                    <p className="text-[9px] font-bold text-gray-600 mt-1 uppercase tracking-widest">{format(parseUtcDate(order.created_at), "d MMMM, HH:mm", { locale: ru })}</p>
                                </div>
                             </div>
                             <div className="text-right shrink-0">
                                <p className="text-[14px] font-black text-white">{formatPrice(order.total_amount)}</p>
                                <p className="text-[9px] font-bold text-[#D85527] uppercase tracking-widest mt-0.5">UZS</p>
                             </div>
                          </div>
                      ))
                  )}
              </div>
          </main>
        </motion.div>
    );
  };

  const renderProfile = () => (
    <motion.div 
      initial={{ opacity: 0, y: 15 }}
      animate={{ opacity: 1, y: 0 }}
      className="flex-1 px-5 pb-32 overflow-y-auto no-scrollbar space-y-4 pt-4"
    >
        {/* Profile Card - More Compact */}
        <div className="bg-[#262626] rounded-[1.5rem] p-5 border border-white/5 relative overflow-hidden">
            <div className="flex items-center gap-4 relative z-10">
                <div className="relative shrink-0">
                    <div className="w-16 h-16 rounded-2xl bg-[#1A1A1A] border border-white/5 p-1">
                        <div className="w-full h-full rounded-xl bg-gradient-to-br from-[#D85527] to-[#B5411E] flex items-center justify-center">
                            <span className="text-xl font-black text-white">U</span>
                        </div>
                    </div>
                    <div className="absolute -bottom-0.5 -right-0.5 w-5 h-5 bg-green-500 border-[3px] border-[#262626] rounded-full" />
                </div>
                <div className="space-y-0.5 overflow-hidden">
                    <h2 className="text-[17px] font-black text-white tracking-tight truncate">Умид Рахимов</h2>
                    <p className="text-[9px] font-bold text-gray-500 uppercase tracking-widest truncate">ID #RK-4022</p>
                    <div className="flex items-center gap-1.5 mt-1.5">
                        <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded-md border border-white/5">
                            <Star className="w-2.5 h-2.5 text-yellow-500 fill-yellow-500" />
                            <span className="text-[9px] font-black text-white">4.95</span>
                        </div>
                        <div className="flex items-center gap-1 bg-white/5 px-1.5 py-0.5 rounded-md border border-white/5">
                            <ShieldCheck className="w-2.5 h-2.5 text-blue-400" />
                            <span className="text-[9px] font-black text-white">PRO</span>
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-between mt-6 pt-5 border-t border-white/5">
                <div className="flex-1 text-center border-r border-white/5">
                    <p className="text-[14px] font-black text-white leading-none">1,240</p>
                    <p className="text-[8px] font-bold text-gray-500 uppercase tracking-[0.1em] mt-1">Заказов</p>
                </div>
                <div className="flex-1 text-center border-r border-white/5">
                    <p className="text-[14px] font-black text-white leading-none">98 %</p>
                    <p className="text-[8px] font-bold text-gray-500 uppercase tracking-[0.1em] mt-1">Успех</p>
                </div>
                <div className="flex-1 text-center">
                    <p className="text-[14px] font-black text-white leading-none">2 г.</p>
                    <p className="text-[8px] font-bold text-gray-500 uppercase tracking-[0.1em] mt-1">Стаж</p>
                </div>
            </div>
        </div>

        {/* Financial Block - More Compact */}
        <div className="grid grid-cols-2 gap-3">
            <div className="bg-[#262626] p-4 rounded-[1.25rem] border border-white/5 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-green-500/10 flex items-center justify-center shrink-0">
                    <Wallet className="w-4.5 h-4.5 text-green-500" />
                </div>
                <div className="overflow-hidden">
                    <p className="text-[14px] font-black text-white leading-none truncate">425,000</p>
                    <p className="text-[7px] font-bold text-gray-500 uppercase tracking-widest mt-1">Кошелек</p>
                </div>
            </div>
            <div className="bg-[#262626] p-4 rounded-[1.25rem] border border-white/5 flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-blue-500/10 flex items-center justify-center shrink-0">
                    <TrendingUp className="w-4.5 h-4.5 text-blue-500" />
                </div>
                <div className="overflow-hidden">
                    <p className="text-[14px] font-black text-white leading-none truncate">+84,500</p>
                    <p className="text-[7px] font-bold text-gray-500 uppercase tracking-widest mt-1">Сегодня</p>
                </div>
            </div>
        </div>

        {/* Menu Items - Compact & Aligned */}
        <div className="bg-[#262626] rounded-[1.5rem] border border-white/5 overflow-hidden">
            {[
                { icon: History, label: 'История заказов', color: 'text-gray-400' },
                { icon: Settings, label: 'Настройки', color: 'text-gray-400' },
                { icon: LogOut, label: 'Завершить смену', color: 'text-red-500' }
            ].map((item, idx) => (
                <button key={idx} className="w-full flex items-center justify-between p-4 px-5 hover:bg-white/5 transition-all border-b border-white/5 last:border-0 active:bg-white/[0.02]">
                    <div className="flex items-center gap-3.5">
                        <item.icon className="w-4 h-4 text-gray-500 group-hover:text-white transition-colors" />
                        <span className={`text-[12px] font-medium ${item.icon === LogOut ? 'text-red-500' : 'text-gray-200'}`}>{item.label}</span>
                    </div>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-700" />
                </button>
            ))}
        </div>

        {/* Support Block - Compact */}
        <div className="bg-gradient-to-r from-[#D85527] to-[#B5411E] p-4 rounded-[1.25rem] flex items-center justify-between shadow-lg shadow-[#D85527]/10">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center backdrop-blur-md">
                    <Phone className="w-4 h-4 text-white" />
                </div>
                <div>
                    <h3 className="text-[12px] font-black text-white uppercase tracking-tight">Поддержка</h3>
                    <p className="text-[9px] text-white/60 font-medium">Круглосуточная связь</p>
                </div>
            </div>
            <button className="h-8 px-4 bg-white/10 hover:bg-white/20 rounded-lg text-[10px] font-black text-white uppercase transition-all backdrop-blur-md">
                Вызов
            </button>
        </div>
    </motion.div>
  );

  const currentMenuRender = () => {
    switch(activeMenu) {
        case 'dashboard': return renderDashboard();
        case 'history': return renderHistory();
        case 'profile': return renderProfile();
        default: return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-[#191919] text-white flex flex-col font-manrope max-w-[480px] mx-auto relative overflow-hidden">
      
      {/* Background Ornaments */}
      <div className="fixed top-[-15%] left-[-20%] w-[300px] h-[300px] bg-[#D85527]/10 rounded-full blur-[100px] pointer-events-none" />
      <div className="fixed bottom-[-10%] right-[-10%] w-[250px] h-[250px] bg-white/[0.03] rounded-full blur-[80px] pointer-events-none" />

      {/* Header - Compact */}
      <header className="px-5 py-5 flex items-center justify-between sticky top-0 bg-[#191919]/90 backdrop-blur-xl z-[50] border-b border-white/5">
        <div className="flex items-center gap-3">
          <div className="relative w-8 h-8 rounded-lg bg-[#222] flex items-center justify-center p-1 border border-white/5 overflow-hidden">
            <Image src="/logo.png" alt="Shef-Burger" fill className="object-contain" />
          </div>
          <div>
            <h1 className="text-[15px] font-black tracking-tight leading-none text-white">
                {activeMenu === 'profile' ? 'ПРОФИЛЬ' : activeMenu === 'history' ? 'ИСТОРИЯ' : 'SHEF DRIVE'}
            </h1>
          </div>
        </div>
        <button 
            onClick={fetchOrders} 
            className={`w-8 h-8 rounded-lg bg-white/5 border border-white/5 flex items-center justify-center transition-all active:scale-90 ${isRefreshing ? "text-[#D85527]" : "text-gray-500"}`}
        >
           <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin" : ""}`} />
        </button>
      </header>

      {/* Dynamic Content */}
      <AnimatePresence mode="wait">
        <motion.div 
           key={activeMenu}
           initial={{ opacity: 0, scale: 0.99 }} 
           animate={{ opacity: 1, scale: 1 }}
           exit={{ opacity: 0, scale: 0.99 }}
           transition={{ duration: 0.1 }}
           className="flex-1 flex flex-col overflow-hidden"
        >
          {currentMenuRender()}
        </motion.div>
      </AnimatePresence>

      {/* Modern Order Bottom Sheet / Drawer */}
      <AnimatePresence>
        {selectedOrder && (
          <>
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setSelectedOrder(null)} className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[100]" />
             <motion.div
               initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
               transition={{ type: "spring", damping: 30, stiffness: 300 }}
               className="fixed bottom-0 left-0 right-0 bg-[#1A1A1A] border-t border-white/5 rounded-t-[1.5rem] flex flex-col z-[110] max-h-[85vh] max-w-[480px] mx-auto overflow-hidden shadow-2xl"
             >
                <div className="w-full h-5 flex items-center justify-center shrink-0" onClick={() => setSelectedOrder(null)}>
                    <div className="w-10 h-1 bg-white/10 rounded-full" />
                </div>
                
                <div className="flex-1 overflow-y-auto px-5 pb-4 space-y-5 no-scrollbar">
                    <div className="flex items-center justify-between pt-1">
                       <div className="space-y-0.5">
                          <p className="text-[8px] font-black text-[#D85527] uppercase tracking-[0.2em] opacity-80">#{selectedOrder.id.split('-')[1] || selectedOrder.id.slice(0, 5)}</p>
                          <h2 className="text-[18px] font-black text-white">{formatPrice(selectedOrder.total_amount)} <span className="text-[10px] text-gray-500 font-medium">UZS</span></h2>
                       </div>
                       <div className={`px-2 py-1 rounded-lg flex items-center gap-1 ${selectedOrder.payment_method === 'card' ? 'bg-[#D85527]/10 text-[#D85527]' : 'bg-green-500/10 text-green-500'}`}>
                          {selectedOrder.payment_method === 'card' ? <CreditCard className="w-3 h-3" /> : <Banknote className="w-3 h-3" />}
                          <span className="text-[9px] font-black uppercase">{selectedOrder.payment_method === 'card' ? 'Карта' : 'Нал'}</span>
                       </div>
                    </div>

                    <div className="bg-[#222] rounded-2xl p-4 border border-white/5">
                       <div className="flex items-start gap-3">
                          <MapPin className="w-4 h-4 text-[#D85527] mt-0.5 shrink-0" />
                          <div className="flex-1 space-y-2.5">
                             <p className="text-[13px] font-medium text-white leading-tight">{selectedOrder.address || 'Адрес не указан'}</p>
                             <div className="flex flex-wrap gap-x-4 gap-y-1">
                                {selectedOrder.house && <div className="text-[11px]"><span className="text-gray-500 uppercase text-[8px] mr-1 font-bold">Дом</span><span className="text-white font-medium">{selectedOrder.house}</span></div>}
                                {selectedOrder.apartment && <div className="text-[11px]"><span className="text-gray-500 uppercase text-[8px] mr-1 font-bold">Кв</span><span className="text-white font-medium">{selectedOrder.apartment}</span></div>}
                             </div>
                             {(selectedOrder.courier_comment || selectedOrder.order_comment) && (
                               <div className="pt-2 border-t border-white/5 space-y-2 items-start">
                                  <p className="text-[10px] text-gray-400 font-medium italic leading-relaxed">
                                    {selectedOrder.courier_comment || selectedOrder.order_comment}
                                  </p>
                               </div>
                             )}
                          </div>
                       </div>
                    </div>

                    <div className="bg-[#222] rounded-2xl p-3 px-4 border border-white/5 flex items-center justify-between">
                       <div className="overflow-hidden">
                          <p className="text-[8px] font-bold text-gray-500 uppercase tracking-widest mb-0.5">Клиент</p>
                          <p className="text-[13px] font-medium text-white truncate">{selectedOrder.customer_name}</p>
                       </div>
                       <a href={`tel:${selectedOrder.customer_phone}`} className="h-9 px-4 rounded-lg bg-green-500 flex items-center justify-center gap-2 text-white active:scale-95 transition-all">
                          <Phone className="w-3.5 h-3.5" />
                          <span className="text-[10px] font-black uppercase">Связь</span>
                       </a>
                    </div>

                    <div className="px-1 space-y-2">
                        <h4 className="text-[8px] font-bold text-gray-500 uppercase tracking-[0.2em]">Состав заказа</h4>
                        <div className="space-y-1">
                           {selectedOrder.items.map((item, idx) => (
                             <div key={idx} className="flex items-center justify-between border-b border-white/5 pb-1.5 last:border-0">
                               <div className="flex items-center gap-2">
                                  <span className="text-[11px] font-black text-[#D85527]">{item.qty}x</span>
                                  <span className="text-[12px] font-medium text-gray-300">{item.dish_name}</span>
                               </div>
                             </div>
                           ))}
                        </div>
                    </div>
                </div>

                <div className="p-4 bg-[#1A1A1A] border-t border-white/5">
                   {activeTab === 'available' ? (
                       <button onClick={() => updateStatus(selectedOrder.id, 'SHIPPED')} className="w-full h-11 bg-[#D85527] text-white rounded-lg font-black uppercase text-[11px] flex items-center justify-center gap-2 active:scale-95 transition-all">
                         <Navigation className="w-3.5 h-3.5" /> Взять заказ
                       </button>
                   ) : (
                       <button onClick={() => updateStatus(selectedOrder.id, 'DELIVERED')} className="w-full h-11 bg-white/5 text-white rounded-lg font-black uppercase text-[11px] flex items-center justify-center gap-2 border border-white/5 active:scale-95 transition-all">
                         <CheckCircle2 className="w-3.5 h-3.5 text-green-500" /> Доставлен
                       </button>
                   )}
                </div>
             </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Modern Floating Bottom Nav */}
      <div className="fixed bottom-6 left-0 right-0 z-[40] flex justify-center px-6 pointer-events-none">
          <div className="pointer-events-auto flex items-center bg-[#262626]/90 backdrop-blur-xl p-1.5 rounded-full border border-white/10 shadow-2xl">
              {[
                  { id: 'dashboard', icon: LayoutDashboard },
                  { id: 'history', icon: ClipboardList },
                  { id: 'profile', icon: User }
              ].map((item) => (
                  <button
                      key={item.id}
                      onClick={() => setActiveMenu(item.id as any)}
                      className={`relative flex items-center justify-center w-[64px] h-[40px] rounded-full transition-all duration-300 ${activeMenu === item.id ? 'text-white' : 'text-gray-500'}`}
                  >
                      {activeMenu === item.id && (
                          <motion.div layoutId="activeTabSelection" className="absolute inset-0 bg-[#D85527] rounded-full -z-10 shadow-lg" transition={{ type: "spring", stiffness: 400, damping: 35 }} />
                      )}
                      <item.icon className="h-4 w-4" strokeWidth={activeMenu === item.id ? 2 : 1.5} />
                  </button>
              ))}
          </div>
      </div>
    </div>
  );
}
