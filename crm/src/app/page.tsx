"use client";

import React, { useState, useEffect } from "react";
import { format } from "date-fns";
import { ru } from "date-fns/locale";
import { motion, AnimatePresence } from "framer-motion";
import Image from "next/image";
import { Bell, RefreshCw, Send, CheckCircle2, Clock, XCircle, MapPin, Receipt, Phone, User, Bike, Truck, Package, ChevronRight, AlertTriangle, ShoppingBag, Info, ExternalLink, CreditCard, Banknote, Search } from "lucide-react";

// Mock API Call interfaces
import axios from "axios";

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
  type: 'delivery' | 'pickup' | 'dinein';
  table_id: number | null;
  total_amount: number;
  status: string;
  items: OrderItem[];
  created_at: string;
  // New Checkout Fields
  address?: string;
  house?: string;
  apartment?: string;
  entrance?: string;
  floor?: string;
  courier_comment?: string;
  order_comment?: string;
  payment_method?: 'card' | 'cash';
  rk_station_name?: string | null;
  courier_name?: string | null;
}

const API_BASE = "http://localhost:8000/api/admin/orders";

const formatPrice = (price: number) => {
  return new Intl.NumberFormat('ru-RU').format(price);
};

export default function CRMDashboard() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showConfirmModal, setShowConfirmModal] = useState(false);
  const [showCashierModal, setShowCashierModal] = useState(false);
  const [showCourierModal, setShowCourierModal] = useState(false);
  const [showDetailsDrawer, setShowDetailsDrawer] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState<string | null>(null);
  const [orderToSend, setOrderToSend] = useState<string | null>(null);
  const [orderToDeliver, setOrderToDeliver] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"pending" | "confirmed" | "shipped">("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [stations, setStations] = useState<{id: string, code: string, name: string}[]>([]);
  const [knownOrderIds, setKnownOrderIds] = useState<Set<string>>(new Set());
  const [now, setNow] = useState(new Date());
  const [successNotif, setSuccessNotif] = useState<string | null>(null);

  const parseUtcDate = (dateStr: string) => {
    return new Date(dateStr + (dateStr.endsWith('Z') ? '' : 'Z'));
  };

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

  const fetchStations = async () => {
    try {
      // Hardcode the admin base URL for stations if needed or map against it
      const res = await axios.get("http://localhost:8000/api/admin/stations");
      setStations(res.data);
    } catch (e) {
      console.error("Failed to fetch stations", e);
    }
  };

  const fetchOrders = async () => {
    setIsRefreshing(true);
    const startTime = Date.now();
    try {
      const res = await axios.get(`${API_BASE}?order_status=all`);
      const currentOrders = res.data as Order[];
      
      // Check for new orders
      const currentIds = currentOrders.map(o => o.id);
      if (knownOrderIds.size > 0) {
        const hasNew = currentIds.some(id => !knownOrderIds.has(id));
        if (hasNew) {
           const audio = new Audio("https://assets.mixkit.co/active_storage/sfx/2869/2869-preview.mp3");
           audio.play().catch(() => {}); // Ignore autoplay blocks
        }
      }
      setKnownOrderIds(new Set(currentIds));

      const elapsed = Date.now() - startTime;
      if (elapsed < 800) await new Promise(r => setTimeout(r, 800 - elapsed));
      setOrders(res.data);
    } catch (error) {
      console.error("Failed to fetch orders:", error);
    } finally {
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrders(); 
    fetchStations();
    const inter = setInterval(fetchOrders, 10000);
    const clockInter = setInterval(() => setNow(new Date()), 60000);
    return () => {
        clearInterval(inter);
        clearInterval(clockInter);
    };
  }, []);

  useEffect(() => {
    const isAnyModalOpen = showConfirmModal || showCashierModal || showCourierModal || showDetailsDrawer;
    if (isAnyModalOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => { document.body.style.overflow = "unset"; };
  }, [showConfirmModal, showCashierModal, showCourierModal, showDetailsDrawer]);

  useEffect(() => {
    if (error) {
      const timer = setTimeout(() => setError(null), 4000);
      return () => clearTimeout(timer);
    }
  }, [error]);

  useEffect(() => {
    if (successNotif) {
      const timer = setTimeout(() => setSuccessNotif(null), 3000);
      return () => clearTimeout(timer);
    }
  }, [successNotif]);

  const sendToRKeeper = (orderId: string) => {
    setOrderToSend(orderId);
    setShowCashierModal(true);
  };

  const confirmSend = async (stationId: string, stationName: string) => {
    if (!orderToSend) return;
    try {
      await axios.post(`${API_BASE}/${orderToSend}/send-to-rkeeper`, { 
        cashier_id: stationId,
        cashier_name: stationName
      });
      setSuccessNotif("Заказ успешно отправлен в кассу!");
      fetchOrders();
    } catch (e) {
      setError("Ошибка при отправке в кассу");
    } finally {
      setShowCashierModal(false);
      setOrderToSend(null);
    }
  };

  const cancelOrder = (orderId: string) => {
    setOrderToCancel(orderId);
    setShowConfirmModal(true);
  };

  const confirmCancel = async () => {
    if (!orderToCancel) return;
    try {
      await axios.post(`${API_BASE}/${orderToCancel}/cancel`);
      fetchOrders();
    } catch (e) {
      setError("Ошибка при отмене заказа");
    } finally {
      setShowConfirmModal(false);
      setOrderToCancel(null);
    }
  };

  const assignCourier = (orderId: string) => {
    setOrderToDeliver(orderId);
    setShowCourierModal(true);
  };

  const confirmDelivery = async (courierId: string) => {
    if (!orderToDeliver) return;
    const courierNames: Record<string, string> = {
        'c1': 'Умид',
        'c2': 'Азиз',
        'c3': 'Кахрамон',
        'c4': 'Анвар',
        'c5': 'Руслан'
    };
    const courierName = courierNames[courierId] || 'Курьер';
    try {
      await axios.post(`${API_BASE}/${orderToDeliver}/assign-courier`, { 
        courier_id: courierId,
        courier_name: courierName
      });
      fetchOrders();
    } catch (e) {
      setError("Ошибка при назначении курьера");
    } finally {
      setShowCourierModal(false);
      setOrderToDeliver(null);
    }
  };

  const openOrderDetails = (order: Order) => {
    setSelectedOrder(order);
    setShowDetailsDrawer(true);
  };

  const filteredOrders = orders.filter(order => {
    const query = searchQuery.toLowerCase();
    const id = (order.id.split('-')[1] || order.id.slice(0, 5)).toLowerCase();
    return (
      id.includes(query) ||
      order.customer_name.toLowerCase().includes(query) ||
      order.customer_phone.includes(query)
    );
  });

  const pendingOrders = filteredOrders.filter(o => o.status === "PENDING" || o.status === "pending" || o.status === "NEW");
  const confirmedOrders = filteredOrders.filter(o => o.status === "CONFIRMED" || o.status === "confirmed" || o.status === "READY");
  const shippedOrders = filteredOrders.filter(o => o.status === "SHIPPED" || o.status === "shipped" || o.status === "DELIVERING");

  const currentOrders = activeTab === "pending" ? pendingOrders : activeTab === "confirmed" ? confirmedOrders : shippedOrders;

  return (
    <div className="min-h-screen flex flex-col pb-12">
      <div className="sticky top-0 z-[100] glass border-b border-white/5 p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-lg shadow-[#D85527]/10">
            <Image src="/logo.png" alt="Shef-Burger Logo" fill className="object-contain" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight text-white leading-none">
                Shef-Burger <span className="text-[#D85527]">OS</span>
            </h1>
            <div className="flex items-center gap-1.5 mt-1">
                <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse"></span>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">Система Активна</p>
            </div>
          </div>
        </div>

        {/* Search Input in Header */}
        <div className="flex-1 max-w-md mx-8 hidden md:block">
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-gray-500 group-focus-within:text-[#D85527] transition-colors">
              <Search className="w-4 h-4" />
            </div>
            <input
              type="text"
              placeholder="Поиск по ID, имени или номеру..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white/5 border border-white/5 rounded-2xl py-2.5 pl-11 pr-4 text-[13px] text-white outline-none focus:border-[#D85527]/30 focus:bg-white/[0.08] transition-all placeholder:text-gray-600 font-medium"
            />
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center justify-end w-[140px]">
            <AnimatePresence>
              {isRefreshing && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#D85527]/10 border border-[#D85527]/20 whitespace-nowrap"
                >
                  <div className="w-1.5 h-1.5 rounded-full bg-[#D85527] animate-pulse" />
                  <span className="text-[9px] font-black text-[#D85527] uppercase tracking-widest leading-none">Обновление</span>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
          <button 
            onClick={fetchOrders} 
            disabled={isRefreshing}
            className={`w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white transition-all active:scale-90 border border-white/5 ${isRefreshing ? "bg-[#D85527]/5 text-[#D85527]" : ""}`}
          >
            <RefreshCw className={`w-4 h-4 ${isRefreshing ? "animate-spin" : ""}`} />
          </button>
          <div className="relative">
            <button className="w-11 h-11 rounded-xl bg-white/5 flex items-center justify-center text-gray-400 hover:text-white border border-white/5">
              <Bell className="w-4 h-4" />
            </button>
            {pendingOrders.length > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-[#D85527] rounded-lg border-2 border-[#111111] flex items-center justify-center text-[10px] font-bold text-white">
                {pendingOrders.length}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="flex-1 max-w-[1500px] w-full mx-auto p-4 md:p-6 space-y-6">
        <div className="flex items-center justify-between px-1">
            <div className="flex p-1.5 bg-white/5 rounded-2xl border border-white/5">
                {(["pending", "confirmed", "shipped"] as const).map((tab) => (
                  <button 
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-6 py-2 rounded-xl text-[14px] font-bold transition-all ${activeTab === tab ? "bg-[#D85527] text-white shadow-lg shadow-[#D85527]/20" : "text-gray-500 hover:text-white"}`}
                  >
                    {tab === "pending" ? "Активные" : tab === "confirmed" ? "Готовится" : "Доставка"}
                    <span className="ml-1.5 opacity-60 font-medium">
                      {tab === "pending" ? pendingOrders.length : tab === "confirmed" ? confirmedOrders.length : shippedOrders.length}
                    </span>
                  </button>
                ))}
            </div>
            <div className="hidden md:flex items-center gap-2.5 text-[12px] font-bold uppercase tracking-widest text-gray-600">
                <div className="w-2.5 h-2.5 rounded-full bg-[#D85527]"></div>
                Живая очередь
            </div>
        </div>

        <div className="grid gap-6 grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {currentOrders.length === 0 && !isRefreshing && (
              <motion.div 
                initial={{ opacity: 0, scale: 0.98 }} 
                animate={{ opacity: 1, scale: 1 }} 
                className="py-32 text-center flex flex-col items-center col-span-full bg-white/[0.02] rounded-[2.5rem] border border-dashed border-white/10"
              >
                <div className="w-16 h-16 bg-white/5 rounded-full flex items-center justify-center mb-6">
                  <Receipt className="w-8 h-8 text-gray-600" />
                </div>
                <h3 className="text-lg font-bold text-gray-500 uppercase tracking-widest">Список пуст</h3>
              </motion.div>
            )}

            {currentOrders.map((order) => (
              <motion.div
                key={order.id}
                layout
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                className="flex flex-col bg-white/[0.03] rounded-[2rem] border border-white/5 glass hover:bg-white/[0.05] hover:border-white/10 transition-all duration-300 overflow-hidden group/card cursor-pointer"
                onClick={() => openOrderDetails(order)}
              >
                <div className="p-5 flex justify-between items-start border-b border-white/5">
                  <div className="space-y-1.5">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-black bg-white/10 text-white px-2 py-0.5 rounded-md border border-white/10 tracking-widest leading-none">
                          {order.type === 'delivery' ? 'ДОСТАВКА' : `СТОЛ №${order.table_id || '?'}`}
                        </span>
                        <span className="text-[12px] font-bold text-gray-500">#{order.id.split('-')[1] || order.id.slice(0, 5)}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-[10px] font-bold text-gray-500 bg-white/5 px-2 py-1 rounded-lg border border-white/5">
                        <Clock className="w-3 h-3 text-[#D85527]" />
                        <span suppressHydrationWarning>{format(parseUtcDate(order.created_at), "HH:mm")}</span>
                        <span className="opacity-40">({getMinutesAgo(order.created_at)})</span>
                      </div>
                  </div>
                    <div className="flex flex-col gap-1 items-end text-right">
                        <span className="text-[13px] font-black text-white">{formatPrice(order.total_amount)} сум</span>
                        <div className="flex gap-1.5 flex-wrap justify-end mt-1">
                          {order.payment_method === 'card' && (
                              <span className="text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 px-1.5 py-0.5 rounded border border-blue-500/20">Карта</span>
                          )}
                          {order.rk_station_name && (
                              <span className="text-[9px] font-black uppercase tracking-widest bg-orange-500/10 text-orange-400 px-1.5 py-0.5 rounded border border-orange-500/20">Касса: {order.rk_station_name}</span>
                          )}
                          {order.courier_name ? (
                              <span className="text-[10px] font-bold uppercase tracking-widest bg-green-500/20 text-green-400 px-2 py-1 rounded-lg border border-green-500/30 flex items-center gap-1.5 animate-pulse shadow-lg shadow-green-500/10">
                                <Bike className="w-3 h-3" />
                                {order.courier_name}
                              </span>
                          ) : order.status.toUpperCase() === 'SHIPPED' ? (
                              <span className="text-[10px] font-bold uppercase tracking-widest bg-yellow-500/10 text-yellow-500 px-2 py-1 rounded-lg border border-yellow-500/20 flex items-center gap-1.5">
                                <Bike className="w-3 h-3" />
                                Ожидание...
                              </span>
                          ) : null}
                        </div>
                    </div>
                </div>

                <div className="p-5 flex-1 space-y-5">
                    <div className="flex items-center gap-3.5">
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-white/10 to-transparent flex items-center justify-center text-[14px] font-black text-white border border-white/10">
                            {order.customer_name.charAt(0)}
                        </div>
                        <div className="min-w-0">
                            <p className="text-[14px] font-bold text-white truncate leading-tight">{order.customer_name}</p>
                            <p className="text-[11px] text-gray-500 font-bold flex items-center gap-1.5 mt-1">
                                <Phone className="w-3 h-3 text-[#D85527]" /> {order.customer_phone}
                            </p>
                        </div>
                    </div>

                    <div className="space-y-2 py-1 max-h-[140px] overflow-y-auto no-scrollbar">
                        {order.items.map((item, idx) => (
                            <div key={idx} className="flex items-start justify-between text-[13px] group/item bg-white/[0.02] p-2 rounded-lg border border-transparent hover:border-white/5 transition-all">
                                <div className="flex items-center gap-3 max-w-[80%]">
                                    <span className="w-6 h-6 rounded-md bg-[#D85527]/10 flex items-center justify-center text-[10px] font-black text-[#D85527] border border-[#D85527]/20 shrink-0">
                                        {item.qty}
                                    </span>
                                    <span className="text-gray-300 font-medium truncate">{item.dish_name}</span>
                                </div>
                                <span className="text-gray-500 font-bold text-[11px] pt-1 transition-colors">
                                    {formatPrice(item.price * item.qty)}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                <div className="p-4 bg-black/20 border-t border-white/5 flex gap-3" onClick={(e) => e.stopPropagation()}>
                    <button 
                        onClick={() => cancelOrder(order.id)} 
                        className="w-12 h-12 bg-white/5 hover:bg-red-500/10 text-gray-500 hover:text-red-500 rounded-xl flex items-center justify-center transition-all active:scale-95 border border-white/5"
                    >
                        <XCircle className="w-6 h-6" />
                    </button>
                    <button 
                        onClick={() => {
                          if (activeTab === "pending") sendToRKeeper(order.id);
                          else if (activeTab === "confirmed") assignCourier(order.id);
                        }} 
                        disabled={activeTab === "shipped"}
                        className={`flex-1 h-12 bg-gradient-to-r ${activeTab === "shipped" ? "from-green-600 to-green-700 opacity-50" : "from-[#D85527] to-[#B5411E] hover:from-[#E1663A] hover:to-[#C64A22]"} text-white text-[13px] font-black rounded-xl flex items-center justify-center gap-2.5 transition-all active:scale-95 shadow-lg shadow-[#D85527]/10 uppercase tracking-widest`}
                    >
                        {activeTab === "pending" && <Send className="w-4 h-4" />}
                        {activeTab === "confirmed" && <Bike className="w-4 h-4" />}
                        {activeTab === "shipped" && <CheckCircle2 className="w-4 h-4" />}
                        {activeTab === "pending" ? "В КАССУ" : activeTab === "confirmed" ? "КУРЬЕР" : "В ПУТИ"}
                    </button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      </div>

      <div className="mt-auto pt-16 pb-8 flex flex-col items-center justify-center gap-2 opacity-20 hover:opacity-100 transition-opacity duration-700">
          <div className="h-[1px] w-16 bg-gradient-to-r from-transparent via-white/20 to-transparent mb-1" />
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-white/50">
              Powered by <span className="text-[#D85527]">Pro AI</span>
          </p>
          <p className="text-[8px] font-bold text-gray-600 tracking-widest">
              v2.4.0 • SECURE NODE • SHEF OS
          </p>
      </div>

      {/* Confirmation Modal */}
      <AnimatePresence>
        {showConfirmModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowConfirmModal(false)} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-sm bg-[#191919] border border-white/10 rounded-[2.5rem] p-8 glass overflow-hidden">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-red-500/10 rounded-full flex items-center justify-center mb-6 border border-red-500/20"><XCircle className="w-8 h-8 text-red-500" /></div>
                <h3 className="text-xl font-bold text-white mb-2">Отмена заказа</h3>
                <p className="text-sm text-gray-400 mb-8">Вы уверены? Это действие нельзя отменить.</p>
                <div className="flex w-full gap-3">
                    <button onClick={() => setShowConfirmModal(false)} className="flex-1 h-12 bg-white/5 text-white font-bold rounded-2xl border border-white/5">Назад</button>
                    <button onClick={confirmCancel} className="flex-1 h-12 bg-red-500 text-white font-bold rounded-2xl shadow-lg shadow-red-500/20">Отменить</button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Cashier Modal */}
      <AnimatePresence>
        {showCashierModal && (
          <div className="fixed inset-0 z-[200] flex items-center justify-center p-4">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCashierModal(false)} className="absolute inset-0 bg-black/60 backdrop-blur-md" />
            <motion.div initial={{ opacity: 0, scale: 0.9, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9, y: 20 }} className="relative w-full max-w-md bg-[#191919] border border-white/10 rounded-[2.5rem] p-8 glass overflow-hidden">
              <div className="flex flex-col items-center text-center">
                <div className="w-16 h-16 bg-[#D85527]/10 rounded-full flex items-center justify-center mb-6 border border-[#D85527]/20 text-[#D85527]"><MapPin className="w-8 h-8" /></div>
                <h3 className="text-xl font-bold text-white mb-2">Выберите кассу</h3>
                <div className="grid grid-cols-2 gap-4 w-full mb-8">
                    {stations.length > 0 ? stations.map((station) => (
                        <button key={station.id} onClick={() => confirmSend(station.code, station.name)} className="p-4 rounded-2xl bg-white/5 border border-white/5 hover:border-[#D85527]/50 hover:bg-[#D85527]/10 transition-all flex flex-col items-center gap-2 group">
                            <span className="text-2xl group-hover:scale-110 transition-transform">📍</span>
                            <span className="text-xs font-bold text-white/70">{station.name}</span>
                        </button>
                    )) : (
                        <p className="col-span-2 text-sm text-gray-400">Нет доступных касс...</p>
                    )}
                </div>
                <button onClick={() => setShowCashierModal(false)} className="w-full h-12 bg-white/5 text-white font-bold rounded-2xl border border-white/5">Отмена</button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Courier Drawer */}
      <AnimatePresence>
        {showCourierModal && (
          <div className="fixed inset-0 z-[300] flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowCourierModal(false)} className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="relative w-full max-w-[400px] h-full bg-[#161616] border-l border-white/10 shadow-2xl flex flex-col overflow-hidden">
              <div className="p-8 pb-6 border-b border-white/5 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-[#D85527]/10 rounded-2xl flex items-center justify-center border border-[#D85527]/20 text-[#D85527]"><Bike className="w-6 h-6" /></div>
                    <div><h3 className="text-xl font-bold text-white">Назначить курьера</h3></div>
                  </div>
                  <button onClick={() => setShowCourierModal(false)} className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center text-gray-500 hover:text-white"><XCircle className="w-5 h-5" /></button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-3 space-y-2 no-scrollbar">
                {[
                    { id: 'c1', name: 'Умид', type: 'Собственный', icon: <User className="w-4 h-4" />, status: 'Свободен' },
                    { id: 'c2', name: 'Азиз', type: 'Яндекс Go', icon: <Bike className="w-4 h-4" />, status: 'Занят' },
                    { id: 'c3', name: 'Кахрамон', type: 'Uzum Express', icon: <Truck className="w-4 h-4" />, status: 'Свободен' },
                    { id: 'c4', name: 'Анвар', type: 'Резерв', icon: <User className="w-4 h-4" />, status: 'Свободен' },
                    { id: 'c5', name: 'Руслан', type: 'Собственный (Вело)', icon: <Bike className="w-4 h-4" />, status: 'Свободен' },
                ].map((courier) => (
                    <button key={courier.id} disabled={courier.status === 'Занят'} onClick={() => confirmDelivery(courier.id)} className={`w-full p-4 rounded-2xl bg-white/[0.02] border border-white/5 flex items-center justify-between transition-all group ${courier.status === 'Занят' ? 'opacity-30 cursor-not-allowed' : 'hover:bg-[#D85527]/10'}`}>
                        <div className="flex items-center gap-3">
                          <div className={`w-9 h-9 rounded-lg flex items-center justify-center border transition-all ${courier.status === 'Занят' ? 'text-gray-500' : 'text-[#D85527] group-hover:bg-[#D85527] group-hover:text-white'}`}>{courier.icon}</div>
                          <div className="text-left">
                            <p className="text-[14px] font-black text-white leading-none">{courier.name}</p>
                            <p className="text-[10px] font-bold text-gray-500 uppercase mt-1 opacity-60">{courier.type}</p>
                          </div>
                        </div>
                        <span className={`text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded border ${courier.status === 'Занят' ? 'bg-red-500/10 border-red-500/20 text-red-500' : 'bg-green-500/10 border-green-500/20 text-green-500'}`}>{courier.status}</span>
                    </button>
                ))}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Details Drawer */}
      <AnimatePresence>
        {showDetailsDrawer && selectedOrder && (
          <div className="fixed inset-0 z-[400] flex justify-end">
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setShowDetailsDrawer(false)} className="absolute inset-0 bg-black/70 backdrop-blur-sm" />
            <motion.div initial={{ x: "100%" }} animate={{ x: 0 }} exit={{ x: "100%" }} transition={{ type: "spring", damping: 25, stiffness: 200 }} className="relative w-full max-w-[450px] h-full bg-[#141414] border-l border-white/10 shadow-2xl flex flex-col overflow-hidden">
              <div className="p-6 border-b border-white/5 bg-[#191919]/30">
                <div className="flex items-center justify-between mb-5">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-[#D85527]/10 rounded-xl flex items-center justify-center border border-[#D85527]/20 text-[#D85527]"><ShoppingBag className="w-5 h-5" /></div>
                    <div><h3 className="text-[18px] font-black text-white">Детали заказа</h3><p className="text-[10px] text-gray-600 font-bold uppercase mt-1">#{selectedOrder.id.split('-')[1] || selectedOrder.id.slice(0, 5)}</p></div>
                  </div>
                  <button onClick={() => setShowDetailsDrawer(false)} className="w-9 h-9 rounded-lg bg-white/5 flex items-center justify-center text-gray-500 hover:text-white"><XCircle className="w-5 h-5" /></button>
                </div>
                <div className="grid grid-cols-3 gap-2">
                  <div className="bg-white/5 p-2 rounded-xl border border-white/5 text-center"><p className="text-[8px] text-gray-600 font-bold uppercase">Время</p><p className="text-[12px] font-black text-white">{format(parseUtcDate(selectedOrder.created_at), "HH:mm")}</p></div>
                  <div className="bg-white/5 p-2 rounded-xl border border-white/5 text-center"><p className="text-[8px] text-gray-600 font-bold uppercase">Тип</p><p className="text-[12px] font-black text-white uppercase">{selectedOrder.type === 'delivery' ? 'Дост' : 'Зал'}</p></div>
                  <div className="bg-white/5 p-2 rounded-xl border border-white/5 text-center">
                    <p className="text-[8px] text-[#D85527] font-bold uppercase">Курьер</p>
                    <p className="text-[12px] font-black text-white uppercase truncate">{selectedOrder.courier_name || '—'}</p>
                  </div>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto p-6 space-y-8 no-scrollbar">
                <section>
                  <h4 className="text-[9px] font-black text-gray-600 uppercase tracking-[0.2em] mb-3 border-l-2 border-[#D85527] pl-2">Клиент</h4>
                  <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-[#D85527] flex items-center justify-center text-[16px] font-black text-white shadow-lg shadow-[#D85527]/20">
                        {selectedOrder.customer_name.charAt(0)}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[14px] font-black text-white truncate">{selectedOrder.customer_name}</p>
                        <p className="text-[12px] text-gray-500 font-bold mt-1.5 flex items-center gap-2"><Phone className="w-3 h-3 text-[#D85527]" /> {selectedOrder.customer_phone}</p>
                      </div>
                    </div>
                    <div className="text-right">
                       <p className="text-[8px] text-gray-600 font-bold uppercase tracking-widest mb-1">Оплата</p>
                       <div className="flex items-center gap-1.5 justify-end text-[#D85527]">
                          {selectedOrder.payment_method === 'card' ? <CreditCard className="w-3.5 h-3.5" /> : <Banknote className="w-3.5 h-3.5" />}
                          <span className="text-[11px] font-black uppercase tracking-tighter">{selectedOrder.payment_method === 'card' ? 'Карта' : 'Нал'}</span>
                       </div>
                    </div>
                  </div>
                </section>

                {/* Address Section - Only for Delivery */}
                {selectedOrder.type === 'delivery' && (
                  <section>
                    <h4 className="text-[9px] font-black text-gray-600 uppercase tracking-[0.2em] mb-3 border-l-2 border-[#D85527] pl-2">Адрес доставки</h4>
                    <div className="bg-white/[0.02] p-4 rounded-2xl border border-white/5 space-y-3">
                      <div className="flex items-start gap-3">
                        <MapPin className="w-4 h-4 text-[#D85527] mt-0.5" />
                        <div className="flex-1">
                          <p className="text-[13px] font-bold text-white leading-tight">{selectedOrder.address || 'Адрес не указан'}</p>
                          <div className="flex flex-wrap gap-x-4 gap-y-1 mt-2">
                            {selectedOrder.house && <div className="text-[11px]"><span className="text-gray-600 font-black uppercase text-[8px] mr-1">Дом:</span><span className="text-white font-black">{selectedOrder.house}</span></div>}
                            {selectedOrder.apartment && <div className="text-[11px]"><span className="text-gray-600 font-black uppercase text-[8px] mr-1">Кв:</span><span className="text-white font-black">{selectedOrder.apartment}</span></div>}
                            {selectedOrder.entrance && <div className="text-[11px]"><span className="text-gray-600 font-black uppercase text-[8px] mr-1">Под:</span><span className="text-white font-black">{selectedOrder.entrance}</span></div>}
                            {selectedOrder.floor && <div className="text-[11px]"><span className="text-gray-600 font-black uppercase text-[8px] mr-1">Эт:</span><span className="text-white font-black">{selectedOrder.floor}</span></div>}
                          </div>
                        </div>
                      </div>
                      
                      {selectedOrder.courier_comment && (
                        <div className="mt-2 pt-2 border-t border-white/5 flex items-start gap-2">
                          <Info className="w-3 h-3 text-blue-400 mt-0.5" />
                          <p className="text-[11px] text-gray-500 font-medium italic leading-snug">{selectedOrder.courier_comment}</p>
                        </div>
                      )}
                    </div>
                  </section>
                )}
                <section>
                  <div className="flex items-center justify-between mb-3 px-1"><h4 className="text-[9px] font-black text-gray-600 uppercase tracking-[0.2em] border-l-2 border-[#D85527] pl-2">Состав</h4><span className="text-[9px] font-black text-gray-600 px-2 py-0.5 bg-white/5 rounded-md">{selectedOrder.items.length} ПОЗ</span></div>
                  <div className="space-y-1.5">
                    {selectedOrder.items.map((item, idx) => (
                      <div key={idx} className="bg-white/[0.02] p-3 rounded-xl border border-white/5 flex items-center justify-between group hover:bg-[#D85527]/5">
                        <div className="flex items-center gap-3"><span className="w-7 h-7 rounded bg-[#D85527]/10 flex items-center justify-center text-[10px] font-black text-[#D85527] border border-[#D85527]/20">{item.qty}</span><p className="text-[13px] font-bold text-gray-300 group-hover:text-white transition-colors">{item.dish_name}</p></div>
                        <span className="text-[13px] font-black text-white/50">{formatPrice(item.price * item.qty)}</span>
                      </div>
                    ))}
                  </div>
                </section>
                {/* Comment Section */}
                {selectedOrder.order_comment && (
                  <div className="bg-[#D85527]/5 p-4 rounded-2xl border border-[#D85527]/10 flex items-start gap-3">
                      <Info className="w-3.5 h-3.5 text-[#D85527] mt-0.5" />
                      <div className="flex-1">
                        <p className="text-[8px] text-[#D85527] font-bold uppercase tracking-widest mb-1">Комментарий к заказу</p>
                        <p className="text-[12px] text-gray-500 font-bold leading-snug italic">{selectedOrder.order_comment}</p>
                      </div>
                  </div>
                )}
              </div>
              <div className="p-6 pb-8 border-t border-white/5 bg-[#191919]/80 backdrop-blur-md">
                  <div className="flex items-center justify-between mb-5"><span className="text-[12px] font-bold text-gray-500 uppercase tracking-widest">К оплате</span><div className="text-right"><span className="text-[26px] font-black text-white leading-none">{formatPrice(selectedOrder.total_amount)}</span><span className="text-[12px] font-black text-[#D85527] ml-2">UZS</span></div></div>
                  <button onClick={() => setShowDetailsDrawer(false)} className="w-full h-12 bg-white/5 text-white font-black rounded-xl border border-white/10 flex items-center justify-center gap-2 uppercase tracking-[0.1em] text-[11px]">Закрыть <ChevronRight className="w-4 h-4" /></button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Error Notification */}
      <AnimatePresence>
        {error && (
          <motion.div initial={{ opacity: 0, y: 50, scale: 0.9 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20, scale: 0.9 }} className="fixed bottom-10 left-1/2 -translate-x-1/2 z-[500] min-w-[320px]">
            <div className="bg-[#191919]/80 backdrop-blur-xl border border-red-500/30 p-4 rounded-2xl flex items-center gap-4 shadow-2xl">
              <div className="w-10 h-10 rounded-xl bg-red-500/20 flex items-center justify-center text-red-500 shrink-0"><AlertTriangle className="w-5 h-5" /></div>
              <div className="flex-1"><p className="text-[13px] font-bold text-white">{error}</p></div>
              <button onClick={() => setError(null)} className="w-8 h-8 rounded-lg hover:bg-white/5 flex items-center justify-center text-gray-500 hover:text-white transition-all"><XCircle className="w-4 h-4" /></button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {successNotif && (
          <motion.div
            initial={{ opacity: 0, x: 50, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            className="fixed top-6 right-6 z-[200] bg-[#1a1a1a] border border-green-500/30 p-4 rounded-xl shadow-2xl flex items-center gap-3 backdrop-blur-xl"
          >
            <div className="w-8 h-8 rounded-full bg-green-500/10 flex items-center justify-center">
               <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>
            <div>
               <p className="text-[14px] font-bold text-white">Успешно</p>
               <p className="text-[11px] text-gray-500">{successNotif}</p>
            </div>
            <button onClick={() => setSuccessNotif(null)} className="ml-2 text-gray-600 hover:text-white"><XCircle className="w-4 h-4" /></button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
