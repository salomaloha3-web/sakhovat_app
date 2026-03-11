"use client";

import { motion, AnimatePresence } from "framer-motion";
import { X, ShoppingBag, Plus, Minus, Trash2, ArrowRight } from "lucide-react";
import { useCartStore } from "@/lib/store";
import Link from "next/link";

export default function CartDrawer() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, getTotalPrice } = useCartStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeCart}
            className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-[100]"
          />

          {/* Drawer */}
          <motion.div
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "spring", damping: 25, stiffness: 200 }}
            className="fixed top-0 right-0 h-full w-full max-w-md bg-white shadow-2xl z-[101] flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-slate-100 bg-white">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-50 text-[var(--primary-blue)] rounded-full flex items-center justify-center">
                  <ShoppingBag size={20} />
                </div>
                <h2 className="text-xl font-black text-slate-800 tracking-tight">Корзина</h2>
                <span className="bg-slate-100 text-slate-500 font-bold text-xs px-2.5 py-1 rounded-full">{items.length}</span>
              </div>
              <button 
                onClick={closeCart}
                className="w-10 h-10 flex items-center justify-center text-slate-400 hover:text-slate-700 hover:bg-slate-100 rounded-full transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content (Items List) */}
            <div className="flex-1 overflow-y-auto p-6 bg-slate-50/50">
              {items.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-4 opacity-70">
                  <div className="w-24 h-24 mb-6 relative">
                    <div className="absolute inset-0 bg-slate-200 rounded-full blur-xl mix-blend-multiply opacity-50"></div>
                    <div className="w-full h-full bg-slate-100 rounded-full flex items-center justify-center relative z-10 text-slate-300">
                      <ShoppingBag size={48} />
                    </div>
                  </div>
                  <h3 className="text-xl font-bold text-slate-700 mb-2">Корзина пуста</h3>
                  <p className="text-slate-500 text-sm max-w-[250px]">Похоже, вы еще ничего не добавили. Перейдите в каталог, чтобы начать покупки.</p>
                  <button onClick={closeCart} className="mt-8 text-[var(--primary-blue)] font-bold text-sm hover:underline">
                    Вернуться к покупкам
                  </button>
                </div>
              ) : (
                <div className="flex flex-col gap-4">
                  <AnimatePresence initial={false}>
                    {items.map((item) => (
                      <motion.div
                        key={item.id}
                        layout
                        initial={{ opacity: 0, scale: 0.95, y: 10 }}
                        animate={{ opacity: 1, scale: 1, y: 0 }}
                        exit={{ opacity: 0, scale: 0.95, x: -20 }}
                        transition={{ duration: 0.2 }}
                        className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 flex gap-4"
                      >
                        {/* Img */}
                        <div className="w-20 h-20 bg-slate-50 rounded-xl overflow-hidden shrink-0 flex items-center justify-center p-2 border border-slate-50">
                           <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                        </div>
                        
                        {/* Details */}
                        <div className="flex-1 flex flex-col py-1">
                          <h4 className="font-bold text-slate-800 text-sm leading-snug line-clamp-2 mb-1">{item.name}</h4>
                          <div className="text-[var(--primary-blue)] font-black mb-auto">
                            {(item.price * item.quantity).toLocaleString('ru-RU')} <span className="text-xs font-bold text-slate-400">сомони</span>
                          </div>
                          
                          {/* Actions */}
                          <div className="flex items-center justify-between mt-3">
                            <div className="flex bg-slate-50 rounded-lg p-0.5 border border-slate-100 w-24">
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity - 1)}
                                className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-white rounded-md transition-all shadow-sm"
                              >
                                <Minus size={14} />
                              </button>
                              <div className="flex-1 flex items-center justify-center font-bold text-slate-800 text-sm">{item.quantity}</div>
                              <button 
                                onClick={() => updateQuantity(item.id, item.quantity + 1)}
                                className="w-7 h-7 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-white rounded-md transition-all shadow-sm"
                              >
                                <Plus size={14} />
                              </button>
                            </div>

                            <button 
                              onClick={() => removeItem(item.id)}
                              className="w-8 h-8 rounded-full flex items-center justify-center text-slate-300 hover:text-[var(--primary-red)] hover:bg-red-50 transition-colors"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </div>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              )}
            </div>

            {/* Footer / Checkout Button */}
            {items.length > 0 && (
              <div className="p-6 bg-white border-t border-slate-100 shadow-[0_-10px_20px_rgba(0,0,0,0.02)]">
                <div className="flex items-center justify-between mb-6">
                  <span className="text-slate-500 font-bold">Итого:</span>
                  <div className="text-2xl font-black text-slate-800 tracking-tight">
                     {getTotalPrice().toLocaleString('ru-RU')} <span className="text-sm font-bold text-slate-400">сомони</span>
                  </div>
                </div>
                
                {/* Note about delivery */}
                <div className="bg-lime-50 rounded-xl p-3 mb-4 border border-lime-100 flex items-start gap-3">
                  <div className="w-6 h-6 bg-[var(--primary-lime)] rounded-full text-white flex items-center justify-center shrink-0 mt-0.5"><ShoppingBag size={12}/></div>
                  <p className="text-xs text-slate-600 font-medium leading-relaxed">Бесплатная доставка по городу при заказе от 150 сомони. Оплата при получении.</p>
                </div>

                <Link
                   href="/checkout"
                   onClick={closeCart}
                   className="w-full bg-gradient-to-r from-[var(--primary-blue)] to-blue-700 text-white font-black text-lg py-4 rounded-2xl shadow-[0_10px_20px_rgba(0,74,173,0.2)] hover:shadow-[0_15px_30px_rgba(0,74,173,0.3)] hover:-translate-y-1 transition-all flex items-center justify-center gap-3 overflow-hidden relative group"
                >
                  <span className="relative z-10 transition-transform group-hover:-translate-x-2">Оформить заказ</span>
                  <ArrowRight size={20} className="relative z-10 opacity-0 -translate-x-6 group-hover:opacity-100 group-hover:translate-x-0 transition-all absolute right-[35%]" />
                  <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                </Link>
              </div>
            )}
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
