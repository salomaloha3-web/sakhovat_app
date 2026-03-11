"use client";

import { useEffect, useState } from "react";
import { doc, getDoc } from "firebase/firestore";
import { db } from "@/lib/firebase";
import { motion } from "framer-motion";
import { ArrowLeft, ShoppingBag, ShieldCheck, Truck, Star, Heart, Share2, Info, CheckCircle2 } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useCartStore } from "@/lib/store";

export default function ProductDetailsPage() {
  const { id } = useParams();
  const [product, setProduct] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [activeImage, setActiveImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const addItem = useCartStore((state) => state.addItem);

  useEffect(() => {
    async function fetchProduct() {
      if (!id) return;
      try {
        const productDoc = await getDoc(doc(db, "products", id as string));
        if (productDoc.exists()) {
          setProduct({ id: productDoc.id, ...productDoc.data() });
        } else {
          console.error("Product not found");
        }
      } catch (error) {
        console.error("Error fetching product:", error);
      } finally {
        setLoading(false);
      }
    }
    fetchProduct();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center pt-24 pb-12">
        <div className="w-16 h-16 border-4 border-blue-200 border-t-[var(--primary-blue)] rounded-full animate-spin"></div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="min-h-screen bg-slate-50 pt-32 pb-12 flex flex-col items-center justify-center text-center px-4">
        <div className="w-24 h-24 bg-red-50 text-red-500 rounded-full flex items-center justify-center mb-6">
          <Info size={40} />
        </div>
        <h1 className="text-3xl font-black text-slate-800 mb-4">Товар не найден</h1>
        <p className="text-slate-500 mb-8 max-w-md">Извините, мы не смогли найти страницу этого препарата. Возможно, он был удален или снят с продажи.</p>
        <Link href="/" className="bg-[var(--primary-blue)] text-white font-bold py-3 px-8 rounded-full hover:shadow-lg transition-all hover:-translate-y-1">
          Вернуться на главную
        </Link>
      </div>
    );
  }

  // Placeholder images if the product doesn't have an images array
  const images = product.images && product.images.length > 0 
    ? product.images 
    : [product.imageUrl || "https://images.unsplash.com/photo-1584308666744-24d5e1dc862e?q=80&w=2000&auto=format&fit=crop"];

  return (
    <div className="min-h-screen bg-slate-50 pt-28 pb-20">
      <div className="container mx-auto px-6 lg:px-12">
        
        {/* Breadcrumbs */}
        <nav className="flex items-center gap-2 text-sm text-slate-500 font-medium mb-8">
          <Link href="/" className="hover:text-[var(--primary-blue)] transition-colors flex items-center gap-1">
             <ArrowLeft size={16} /> Назад
          </Link>
          <span className="text-slate-300">/</span>
          <Link href="/" className="hover:text-[var(--primary-blue)] transition-colors">Главная</Link>
          <span className="text-slate-300">/</span>
          <span className="text-slate-800 truncate">{product.name}</span>
        </nav>

        <div className="bg-white rounded-[2rem] shadow-sm border border-slate-100 p-6 md:p-10 lg:p-12">
          <div className="flex flex-col lg:flex-row gap-12 lg:gap-20">
            
            {/* Left: Image Gallery */}
            <div className="lg:w-1/2 flex flex-col gap-6">
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.5 }}
                className="aspect-square bg-slate-50 rounded-3xl border border-slate-100 flex items-center justify-center p-8 overflow-hidden relative group"
              >
                {/* Tag */}
                {product.isFeatured && (
                  <div className="absolute top-6 left-6 z-10 bg-gradient-to-r from-[var(--primary-lime)] to-[#7ab823] text-white text-xs font-black uppercase tracking-wider px-4 py-1.5 rounded-full shadow-md">
                    Хит продаж
                  </div>
                )}
                {product.discountPercentage && (
                  <div className="absolute top-6 right-6 z-10 bg-[var(--primary-red)] text-white text-sm font-black px-4 py-1.5 rounded-full shadow-md">
                    -{product.discountPercentage}%
                  </div>
                )}

                <img 
                  src={images[activeImage]} 
                  alt={product.name} 
                  className="w-full h-full object-contain mix-blend-multiply transition-transform duration-500 group-hover:scale-110" 
                />
              </motion.div>

              {/* Thumbnails (if multiple images exist, else hide) */}
              {images.length > 1 && (
                <div className="flex gap-4 overflow-x-auto pb-2 scrollbar-hide">
                  {images.map((img: string, idx: number) => (
                    <button 
                      key={idx}
                      onClick={() => setActiveImage(idx)}
                      className={`w-20 h-20 shrink-0 rounded-2xl border-2 overflow-hidden transition-all ${activeImage === idx ? 'border-[var(--primary-blue)] opacity-100 shadow-md transform scale-105' : 'border-slate-100 opacity-60 hover:opacity-100'}`}
                    >
                      <img src={img} alt="" className="w-full h-full object-cover mix-blend-multiply" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Right: Product Details & Add to Cart */}
            <div className="lg:w-1/2 flex flex-col">
              
              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}>
                <div className="text-[var(--primary-blue)] font-bold text-sm tracking-widest uppercase mb-3 flex items-center justify-between">
                  <span>Артикул: {product.id.slice(0, 8).toUpperCase()}</span>
                  <div className="flex items-center gap-3">
                     <button className="text-slate-400 hover:text-[var(--primary-red)] transition-colors"><Heart size={20} /></button>
                     <button className="text-slate-400 hover:text-[var(--primary-blue)] transition-colors"><Share2 size={20} /></button>
                  </div>
                </div>

                <h1 className="text-3xl md:text-4xl lg:text-5xl font-black text-slate-800 leading-tight mb-4">
                  {product.name}
                </h1>
                
                <div className="flex items-center gap-4 mb-8">
                  <div className="flex text-yellow-400 gap-0.5">
                    <Star fill="currentColor" size={18} />
                    <Star fill="currentColor" size={18} />
                    <Star fill="currentColor" size={18} />
                    <Star fill="currentColor" size={18} />
                    <Star fill="currentColor" size={18} className="opacity-40" />
                  </div>
                  <span className="text-slate-500 font-medium text-sm underline decoration-slate-300 underline-offset-4 cursor-pointer hover:text-slate-800 transition-colors">24 отзыва</span>
                  <div className="w-1.5 h-1.5 rounded-full bg-slate-300"></div>
                  <span className="text-[#7ab823] font-bold text-sm bg-lime-50 px-3 py-1 rounded-full flex items-center gap-1.5">
                    <CheckCircle2 size={14} /> В наличии
                  </span>
                </div>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
                className="bg-slate-50 rounded-[2rem] p-6 lg:p-8 mb-10 border border-slate-100/50"
              >
                <div className="flex flex-wrap items-end gap-x-6 gap-y-2 mb-6">
                  {product.discountPercentage ? (
                    <>
                      <div className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight leading-none">
                        {(product.price * (1 - product.discountPercentage / 100)).toLocaleString('ru-RU')} <span className="text-2xl text-slate-500 font-bold">сомони</span>
                      </div>
                      <div className="text-xl md:text-2xl font-bold text-slate-400 line-through decoration-[var(--primary-red)] decoration-2">
                        {product.price.toLocaleString('ru-RU')}
                      </div>
                    </>
                  ) : (
                    <div className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight leading-none">
                       {product.price?.toLocaleString('ru-RU') || "0"} <span className="text-2xl text-slate-500 font-bold">сомони</span>
                    </div>
                  )}
                </div>

                <div className="flex gap-4">
                  <div className="flex bg-white rounded-full border border-slate-200 p-1 w-32 shadow-sm">
                    <button 
                      onClick={() => setQuantity(Math.max(1, quantity - 1))}
                      className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-slate-800 hover:bg-slate-50 rounded-full font-bold transition-all"
                    >-</button>
                    <div className="flex-1 flex items-center justify-center font-black text-slate-800 text-lg">{quantity}</div>
                    <button 
                      onClick={() => setQuantity(quantity + 1)}
                      className="w-10 h-10 flex items-center justify-center text-slate-500 hover:text-[var(--primary-blue)] hover:bg-blue-50 rounded-full font-bold transition-all"
                    >+</button>
                  </div>
                  
                  <button 
                    onClick={() => {
                        addItem({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          imageUrl: images[0]
                        }, quantity);
                    }}
                    className="flex-1 bg-[var(--primary-blue)] hover:bg-blue-700 text-white rounded-full font-black text-lg py-3 flex items-center justify-center gap-3 shadow-[0_10px_20px_rgba(0,74,173,0.2)] hover:shadow-[0_15px_30px_rgba(0,74,173,0.3)] hover:-translate-y-1 transition-all overflow-hidden relative group"
                  >
                     <span className="relative z-10 transition-transform group-hover:-translate-x-2">В корзину</span>
                     <ShoppingBag size={22} className="relative z-10 opacity-0 -translate-x-6 group-hover:opacity-100 group-hover:translate-x-0 transition-all absolute right-12" />
                     <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
                  </button>
                </div>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}>
                <h3 className="text-xl font-black text-slate-800 mb-4">Описание</h3>
                <div className="text-slate-600 leading-relaxed mb-8 font-medium">
                  {product.description || "Подробное описание препарата в процессе заполнения..."}
                </div>

                {/* Features Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-4 p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-full bg-blue-50 flex items-center justify-center text-[var(--primary-blue)] shrink-0">
                      <ShieldCheck size={24} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 mb-0.5">Гарантия качества</div>
                      <div className="text-xs text-slate-500 font-medium">Сертифицированные препараты</div>
                    </div>
                  </div>
                  <div className="flex items-start gap-4 p-5 rounded-2xl border border-slate-100 bg-white shadow-sm hover:shadow-md transition-shadow">
                    <div className="w-12 h-12 rounded-full bg-lime-50 flex items-center justify-center text-[var(--primary-lime)] shrink-0">
                      <Truck size={24} />
                    </div>
                    <div>
                      <div className="font-bold text-slate-800 mb-0.5">Быстрая доставка</div>
                      <div className="text-xs text-slate-500 font-medium">От 30 минут по городу</div>
                    </div>
                  </div>
                </div>
              </motion.div>

            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
