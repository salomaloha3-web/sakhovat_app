"use client";

import { useState } from "react";
import { useCartStore } from "@/lib/store";
import { motion } from "framer-motion";
import { ArrowLeft, CheckCircle2, ShieldCheck, MapPin, Phone, User, Clock } from "lucide-react";
import Link from "next/link";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { db } from "@/lib/firebase";

export default function CheckoutPage() {
  const { items, getTotalPrice, clearCart } = useCartStore();
  
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    comment: ""
  });
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  // If cart is empty and order is not success, show empty state
  if (items.length === 0 && !isSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-12 flex flex-col items-center justify-center text-center px-4">
        <h1 className="text-3xl font-black text-slate-800 mb-4">Корзина пуста</h1>
        <p className="text-slate-500 mb-8 max-w-md">Вы еще не добавили товары для оформления заказа.</p>
        <Link href="/" className="bg-[var(--primary-blue)] text-white font-bold py-3 px-8 rounded-full hover:shadow-lg transition-all hover:-translate-y-1">
          Вернуться в каталог
        </Link>
      </div>
    );
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      // 1. Create order document in Firestore
      const orderRef = await addDoc(collection(db, "orders"), {
        customerInfo: formData,
        items: items,
        totalAmount: getTotalPrice(),
        status: "new", // "new", "processing", "completed", "cancelled"
        createdAt: serverTimestamp(),
      });

      // 2. Clear cart
      clearCart();
      
      // 3. Show success screen
      setIsSuccess(true);
      
    } catch (error) {
      console.error("Error creating order:", error);
      alert("Произошла ошибка при оформлении заказа. Пожалуйста, попробуйте еще раз.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  if (isSuccess) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-12 flex flex-col items-center justify-center text-center px-4">
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", damping: 15 }}
          className="w-24 h-24 bg-lime-100 text-[var(--primary-lime)] rounded-full flex items-center justify-center mb-6"
        >
          <CheckCircle2 size={48} />
        </motion.div>
        <h1 className="text-4xl font-black text-slate-800 mb-4">Заказ успешно оформлен!</h1>
        <p className="text-slate-600 mb-8 max-w-md text-lg">
          Спасибо за выбор аптеки "Саховат"! Наш оператор свяжется с вами в течение 5 минут для подтверждения заказа.
        </p>
        <Link 
          href="/" 
          className="bg-[var(--primary-blue)] text-white font-bold py-3 px-8 rounded-full shadow-[0_10px_20px_rgba(0,74,173,0.2)] hover:shadow-[0_15px_30px_rgba(0,74,173,0.3)] hover:-translate-y-1 transition-all"
        >
          Вернуться на главную
        </Link>
      </div>
    );
  }

  const totalAmount = getTotalPrice();
  const deliveryCost = totalAmount >= 150 ? 0 : 20;

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20">
      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Header */}
        <div className="mb-10 flex items-center gap-4">
          <Link href="/" className="w-10 h-10 bg-white border border-slate-200 rounded-full flex items-center justify-center text-slate-500 hover:text-[var(--primary-blue)] transition-colors shadow-sm">
            <ArrowLeft size={18} />
          </Link>
          <h1 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">Оформление заказа</h1>
        </div>

        <div className="flex flex-col lg:flex-row gap-8 lg:gap-12">
          
          {/* Left: Form */}
          <div className="lg:w-2/3">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-[2rem] p-8 shadow-sm border border-slate-100"
            >
              <h2 className="text-xl font-black text-slate-800 mb-6 flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-blue-50 text-[var(--primary-blue)] flex items-center justify-center text-sm">1</span> 
                Данные покупателя
              </h2>

              <form onSubmit={handleSubmit} className="space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Name field */}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Имя и фамилия *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <User size={18} />
                      </div>
                      <input 
                        required
                        type="text" 
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[var(--primary-blue)] focus:bg-white focus:ring-4 ring-blue-50 transition-all font-medium text-slate-800 placeholder-slate-400"
                        placeholder="Например: Иван Иванов"
                      />
                    </div>
                  </div>

                  {/* Phone field */}
                  <div className="space-y-2">
                    <label className="text-sm font-bold text-slate-700 ml-1">Номер телефона *</label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none text-slate-400">
                        <Phone size={18} />
                      </div>
                      <input 
                        required
                        type="tel" 
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[var(--primary-blue)] focus:bg-white focus:ring-4 ring-blue-50 transition-all font-medium text-slate-800 placeholder-slate-400"
                        placeholder="+992 __ ___-__-__"
                      />
                    </div>
                  </div>
                </div>

                <div className="pt-4 border-t border-slate-100"></div>

                <h2 className="text-xl font-black text-slate-800 mb-4 flex items-center gap-3">
                  <span className="w-8 h-8 rounded-full bg-blue-50 text-[var(--primary-blue)] flex items-center justify-center text-sm">2</span> 
                  Доставка
                </h2>

                {/* Address field */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Адрес доставки *</label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 top-3.5 pl-4 pointer-events-none text-slate-400">
                      <MapPin size={18} />
                    </div>
                    <textarea 
                      required
                      name="address"
                      value={formData.address}
                      onChange={handleChange}
                      rows={3}
                      className="w-full pl-11 pr-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[var(--primary-blue)] focus:bg-white focus:ring-4 ring-blue-50 transition-all font-medium text-slate-800 placeholder-slate-400 resize-none"
                      placeholder="Улица, дом, квартира, ориентир..."
                    />
                  </div>
                </div>

                {/* Comment field */}
                <div className="space-y-2">
                  <label className="text-sm font-bold text-slate-700 ml-1">Комментарий к заказу</label>
                  <textarea 
                    name="comment"
                    value={formData.comment}
                    onChange={handleChange}
                    rows={2}
                    className="w-full px-4 py-3.5 bg-slate-50 border border-slate-200 rounded-xl outline-none focus:border-[var(--primary-blue)] focus:bg-white focus:ring-4 ring-blue-50 transition-all font-medium text-slate-800 placeholder-slate-400 resize-none"
                    placeholder="Дополнительные пожелания (необязательно)"
                  />
                </div>

                {/* Hidden submit button triggered by the sidebar */}
                <button id="submitOrderBtn" type="submit" className="hidden">Submit</button>
              </form>
            </motion.div>
          </div>

          {/* Right: Order Summary Sidebar */}
          <div className="lg:w-1/3">
            <motion.div 
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}
              className="bg-white rounded-[2rem] p-6 shadow-sm border border-slate-100 sticky top-24"
            >
              <h3 className="text-xl font-black text-slate-800 mb-6 pb-4 border-b border-slate-100">Ваш заказ</h3>
              
              {/* Mini Cart Items */}
              <div className="space-y-4 mb-6 max-h-60 overflow-y-auto pr-2">
                {items.map(item => (
                  <div key={item.id} className="flex gap-3">
                    <div className="w-12 h-12 bg-slate-50 rounded-lg flex items-center justify-center p-1 border border-slate-100 shrink-0">
                      <img src={item.imageUrl} alt={item.name} className="w-full h-full object-contain mix-blend-multiply" />
                    </div>
                    <div className="flex-1">
                      <h4 className="text-sm font-bold text-slate-800 leading-tight mb-1 line-clamp-1">{item.name}</h4>
                      <div className="text-xs text-slate-500 font-medium">{item.quantity} шт. × {item.price.toLocaleString('ru-RU')} сомони</div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Price Breakdown */}
              <div className="space-y-3 pt-6 border-t border-slate-100 mb-6">
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Товары ({items.length})</span>
                  <span>{totalAmount.toLocaleString('ru-RU')} сомони</span>
                </div>
                <div className="flex justify-between text-slate-600 font-medium">
                  <span>Доставка</span>
                  {deliveryCost === 0 ? (
                    <span className="text-[var(--primary-lime)] font-bold flex items-center gap-1"><CheckCircle2 size={14}/> Бесплатно</span>
                  ) : (
                    <span>{deliveryCost.toLocaleString('ru-RU')} сомони</span>
                  )}
                </div>
              </div>

              {/* Total */}
              <div className="pt-6 border-t border-slate-100 border-dashed mb-8">
                <div className="flex justify-between items-end mb-1">
                  <span className="text-lg font-black text-slate-800">К оплате</span>
                  <div className="text-3xl font-black text-slate-800 tracking-tight leading-none text-right">
                    {(totalAmount + deliveryCost).toLocaleString('ru-RU')} <span className="text-sm text-slate-500 font-bold block mt-1">сомони</span>
                  </div>
                </div>
              </div>

              {/* Call to action */}
              <button 
                onClick={() => document.getElementById("submitOrderBtn")?.click()}
                disabled={isSubmitting}
                className="w-full bg-[var(--primary-lime)] hover:bg-[#86c927] text-white font-black text-lg py-4 rounded-2xl shadow-[0_10px_20px_rgba(122,184,35,0.2)] hover:shadow-[0_15px_30px_rgba(122,184,35,0.3)] hover:-translate-y-1 transition-all flex items-center justify-center gap-2 group disabled:opacity-70 disabled:hover:translate-y-0"
              >
                {isSubmitting ? (
                  <div className="w-6 h-6 border-2 border-white/30 border-t-white rounded-full animate-spin"></div>
                ) : (
                  <>
                    <ShieldCheck size={20} className="opacity-80 group-hover:scale-110 transition-transform" />
                    Подтвердить заказ
                  </>
                )}
              </button>
              <p className="text-[11px] text-center text-slate-400 font-medium mt-4">
                Нажимая кнопку, вы подтверждаете заказ. Оплата производится курьеру при получении.
              </p>
            </motion.div>
          </div>

        </div>
      </div>
    </div>
  );
}
