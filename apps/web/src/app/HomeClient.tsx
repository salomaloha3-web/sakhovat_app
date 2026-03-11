"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { motion } from "framer-motion";
import { MapPin, Phone, Clock, Search, ShoppingBag, ArrowRight, Instagram, Send, Heart, ShieldCheck, Pill, Truck, CreditCard, Star, Award, CheckCircle2, ChevronDown, HelpCircle, ThumbsUp, MessageSquare } from "lucide-react";
import Link from "next/link";
import { useCartStore } from "@/lib/store";

interface HomeClientProps {
  initialWebsiteSettings: any;
  initialCategories: any[];
  initialProducts: any[];
}

export default function HomeClient({ initialWebsiteSettings, initialCategories, initialProducts }: HomeClientProps) {
  const [websiteSettings, setWebsiteSettings] = useState<any>(initialWebsiteSettings);
  const [products, setProducts] = useState<any[]>(initialProducts);
  const [categories, setCategories] = useState<any[]>(initialCategories);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [scrolled, setScrolled] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Array of modern premium pharmacy/health images for the carousel
  const defaultCarouselImages = [
    "/medicines_custom.jpg",
    "/cosmetics_custom.jpg",
    "/vitamins_custom.jpg",
    "/mother_baby_custom.jpg"
  ];

  const [activeCarouselImages, setActiveCarouselImages] = useState<string[]>(() => {
    if (initialWebsiteSettings?.heroBanner?.imageUrls && initialWebsiteSettings.heroBanner.imageUrls.length > 0) {
      return initialWebsiteSettings.heroBanner.imageUrls;
    } else if (initialWebsiteSettings?.heroBanner?.imageUrl) {
       return [initialWebsiteSettings.heroBanner.imageUrl, ...defaultCarouselImages.slice(0, 3)];
    }
    return defaultCarouselImages;
  });

  useEffect(() => {
    // Auto-play carousel
    const slideInterval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % activeCarouselImages.length);
    }, 4500); // Change image every 4.5 seconds

    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => {
      window.removeEventListener("scroll", handleScroll);
      clearInterval(slideInterval);
    };
  }, [activeCarouselImages.length]);

  useEffect(() => {
    // If props update (e.g. from ISR refetch), sync state
    setWebsiteSettings(initialWebsiteSettings);
    if (initialWebsiteSettings?.heroBanner?.imageUrls && initialWebsiteSettings.heroBanner.imageUrls.length > 0) {
      setActiveCarouselImages(initialWebsiteSettings.heroBanner.imageUrls);
    } else if (initialWebsiteSettings?.heroBanner?.imageUrl) {
       setActiveCarouselImages([initialWebsiteSettings.heroBanner.imageUrl, ...defaultCarouselImages.slice(0, 3)]);
    } else {
       setActiveCarouselImages(defaultCarouselImages);
    }
    setCategories(initialCategories);
    setProducts(initialProducts);
  }, [initialWebsiteSettings, initialCategories, initialProducts]);

  const hero = websiteSettings?.heroBanner || { title: "", subtitle: "", buttonText: "", stat1Num: "", stat1Text: "", stat2Num: "", stat2Text: "" };
  const contact = websiteSettings?.contactInfo || { phone: "", addresses: [], address: "", workingHours: "" };
  const addresses = contact.addresses && contact.addresses.length > 0 ? contact.addresses : (contact.address ? [contact.address] : []);
  const mapUrl = contact.mapUrl || "";
  const social = websiteSettings?.socialLinks || {};
  const tgLink = social.telegram || "";
  const igLink = social.instagram || "";
  const waLink = social.whatsapp || "";

  const delivery = websiteSettings?.delivery || {
    title: "",
    deliveryText: "",
    paymentText: ""
  };

  const about = websiteSettings?.about || {
    title: "",
    description: "",
    statsLabel1: "",
    statsValue1: "",
    statsLabel2: "",
    statsValue2: ""
  };

  const faq = websiteSettings?.faq || [];

  const brands = websiteSettings?.brands || [];

  const uiTexts = websiteSettings?.uiTexts || {
    infoCard1Title: "",
    infoCard1Desc: "",
    infoCard2Title: "",
    infoCard2Desc: "",
    infoCard3Title: "",
    infoCard3Desc: "",
    heroBadge1: "",
    heroBadge2Title: "",
    heroBadge2Desc: "",
    heroBadge3Title: "",
    heroBadge3Desc: "",
    sectionTitleCategories: "",
    sectionTitleCatalogPrefix: "",
    sectionTitleCatalog1: "",
    sectionTitleCatalog2: "",
    sectionTitleFaq1: "",
    sectionTitleFaq2: "",
    sectionTitleFaqDesc: "",
  };

  // No early return for mounted to avoid "disappearing" content

  return (
    <main className="min-h-screen bg-[#F8FAFC] text-slate-800 font-sans overflow-x-hidden selection:bg-[var(--primary-lime)] selection:text-white relative">

      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-[0.03] pointer-events-none"
        style={{ backgroundImage: 'radial-gradient(#004AAD 1px, transparent 1px)', backgroundSize: '24px 24px' }}>
      </div>

      {/* HEADER */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-500 flex flex-col ${scrolled ? 'bg-white/95 backdrop-blur-xl shadow-[0_10px_30px_-10px_rgba(0,74,173,0.15)]' : 'bg-transparent pt-4 pb-2'}`}>
        

        {/* Main Navigation Bar */}
        <div className={`container mx-auto px-6 lg:px-12 flex items-center justify-between transition-all duration-300 ${scrolled ? 'py-3' : 'py-3'}`}>
          
          {/* 1. Enlarged Logo with Wrapper */}
          <div className="flex items-center gap-3">
            <div className={`relative transition-all duration-300 bg-white p-1 rounded-full shadow-[0_8px_20px_rgba(0,74,173,0.12)] border-2 border-slate-50 flex items-center justify-center overflow-hidden z-20 group cursor-pointer w-14 h-14`}>
              <div className="absolute inset-0 bg-gradient-to-tr from-blue-50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity"></div>
              <img src="/logo.png" alt="САХОВАТ" className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110 scale-[1.3] mt-0.5" />
            </div>
            
            {/* Optional Brand Text (Visible only before scroll on larger screens) */}
            <div className={`hidden lg:block transition-all duration-300 origin-left ${scrolled ? 'opacity-0 scale-95 w-0 overflow-hidden' : 'opacity-100 scale-100 w-auto ml-2'}`}>
               <span className="block text-xl font-black text-slate-800 tracking-tight leading-none bg-clip-text text-transparent bg-gradient-to-r from-[var(--primary-blue)] to-blue-800">САХОВАТ</span>
               <span className="block text-xs font-bold text-slate-400 tracking-widest uppercase mt-0.5">Аптечная сеть</span>
            </div>
          </div>

          {/* Center Menu Links (Only visible before scroll) */}
          <div className={`hidden md:flex flex-1 items-center justify-center gap-8 font-bold text-[14px] transition-all duration-300 ${scrolled ? 'opacity-0 scale-95 w-0 overflow-hidden pointer-events-none' : 'opacity-100 scale-100 w-auto'}`}>
            <a href="#catalog" className="text-slate-700 hover:text-[var(--primary-blue)] transition-colors relative group py-2">
              Каталог
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[var(--primary-blue)] transition-all group-hover:w-full"></span>
            </a>
            <a href="#address" className="text-slate-700 hover:text-[var(--primary-blue)] transition-colors relative group py-2">
              Аптеки
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[var(--primary-blue)] transition-all group-hover:w-full"></span>
            </a>
            <a href="#" className="text-slate-700 hover:text-[var(--primary-blue)] transition-colors relative group py-2">
              О нас
              <span className="absolute bottom-0 left-0 w-0 h-0.5 bg-[var(--primary-blue)] transition-all group-hover:w-full"></span>
            </a>
          </div>

          {/* 2. Sticky Search Bar (Main search bar in header, visible on scroll for both mobile and desktop) */}
          <div className={`flex-1 max-w-2xl mx-1 md:mx-6 transition-all duration-500 origin-center ${scrolled ? 'opacity-100 translate-y-0 scale-100 pointer-events-auto' : 'opacity-0 translate-y-4 scale-95 pointer-events-none absolute left-1/2 -translate-x-1/2 hidden'}`}>
             <div className="relative flex items-center bg-slate-100/80 border border-slate-200/60 rounded-full py-1.5 md:py-2 px-2 md:px-3 shadow-inner hover:bg-white hover:border-blue-200 hover:shadow-[0_4px_15px_rgba(0,0,0,0.05)] focus-within:bg-white focus-within:border-[var(--primary-blue)] focus-within:shadow-[0_8px_25px_rgba(0,74,173,0.12)] focus-within:ring-2 ring-blue-100 transition-all group">
                <Search size={16} className="text-slate-400 ml-1 md:ml-2 shrink-0 md:size-[18px] group-focus-within:text-[var(--primary-blue)] transition-colors" />
                <input 
                  type="text" 
                  suppressHydrationWarning
                  placeholder="Поиск лекарств, брендов..." 
                  className="flex-1 bg-transparent border-none outline-none px-2 md:px-3 text-[13px] md:text-sm font-medium text-slate-700 placeholder-slate-400 w-full"
                />
                <button className="bg-[var(--primary-blue)] hover:bg-blue-700 text-white text-[11px] md:text-xs font-bold px-3 py-1.5 md:px-4 md:py-1.5 rounded-full transition-all shadow-[0_4px_10px_rgba(0,74,173,0.2)] hover:shadow-[0_8px_15px_rgba(0,74,173,0.3)] hover:-translate-y-0.5">
                  Найти
                </button>
             </div>
          </div>

          {/* 3. Action Buttons (Phone & Cart) - Refined Sizes */}
          <div className="flex items-center gap-3 lg:gap-5 relative z-20">
            {/* Phone Button */}
            <div className={`hidden sm:flex items-center gap-2.5 bg-white border border-slate-100 shadow-sm hover:shadow-md transition-all rounded-full group cursor-pointer ${scrolled ? 'py-1.5 px-4' : 'py-2 px-5'}`}>
              <div className={`rounded-full bg-blue-50 flex items-center justify-center transition-all group-hover:bg-[var(--primary-blue)] group-hover:text-white ${scrolled ? 'w-7 h-7' : 'w-8 h-8'}`}>
                <Phone size={scrolled ? 12 : 14} className="text-[var(--primary-blue)] group-hover:text-white transition-colors" />
              </div>
              <div className="flex flex-col">
                {!scrolled && <span className="text-[10px] font-bold text-slate-400 leading-none uppercase tracking-wider mb-0.5">Звонок бесплатный</span>}
                <span className={`text-slate-800 font-black tracking-wide leading-none ${scrolled ? 'text-sm' : 'text-[15px]'}`}>{contact.phone}</span>
              </div>
            </div>

            {/* Cart Button */}
            <button 
              onClick={() => useCartStore.getState().openCart()}
              className={`relative bg-gradient-to-br from-[var(--primary-lime)] to-[#7ab823] text-white rounded-full flex items-center justify-center shadow-[0_8px_15px_rgba(122,184,35,0.3)] hover:shadow-[0_12px_20px_rgba(122,184,35,0.4)] hover:scale-105 transition-all group border-2 border-white/50 overflow-hidden ${scrolled ? 'w-11 h-11' : 'w-12 h-12'}`}
            >
              <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform"></div>
              <ShoppingBag size={scrolled ? 18 : 20} className="relative z-10" />
              
              {/* Dynamic Cart Badge */}
              <CartBadge />
            </button>
          </div>
        </div>
      </nav>

      {/* LIGHT HERO SECTION WITH WOW FACTOR AND CAROUSEL */}
      <section className="relative pt-44 pb-20 md:pt-52 md:pb-32 overflow-hidden">
        {/* Soft Decorative Elements - More pronounced */}
        <div className="absolute top-0 right-0 w-[40vw] h-[40vw] max-w-[800px] max-h-[800px] bg-gradient-to-bl from-blue-100 via-transparent to-transparent opacity-80 rounded-bl-full pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-[30vw] h-[30vw] max-w-[600px] max-h-[600px] bg-gradient-to-tr from-lime-50 via-transparent to-transparent opacity-80 rounded-tr-full pointer-events-none"></div>

        <div className="absolute top-1/4 left-10 w-[300px] h-[300px] bg-blue-400 rounded-full mix-blend-multiply filter blur-[120px] opacity-10 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-0 w-[400px] h-[400px] bg-[var(--primary-lime)] rounded-full mix-blend-multiply filter blur-[150px] opacity-10 animate-pulse" style={{ animationDelay: '2s' }}></div>

        <div className="container mx-auto px-6 lg:px-12 flex flex-col lg:flex-row items-center gap-16 relative z-10">
          <div className="lg:w-1/2 relative">
            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white shadow-md border border-blue-50 text-[var(--primary-blue)] font-bold text-sm mb-8"
            >
              <div className="relative flex h-3 w-3 mr-1">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[var(--primary-lime)] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-3 w-3 bg-[var(--primary-lime)]"></span>
              </div>
              {uiTexts.heroBadge1}
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.1 }}
              className="text-4xl md:text-5xl lg:text-7xl font-black tracking-tighter mb-4 md:mb-6 text-slate-800 leading-[1.05]"
            >
              {hero.title.split(' ').map((word: string, i: number) => {
                const isHighlight = i === 1 || i === 2; // e.g. "здоровья прямо"
                if (isHighlight) return <span key={i} className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary-blue)] to-blue-500">{word} </span>;
                return <span key={i}>{word} </span>;
              })}
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.2 }}
              className="text-lg md:text-xl text-slate-500 font-medium mb-8 md:mb-12 max-w-xl leading-relaxed"
            >
              {hero.subtitle}
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3 }}
              className="relative max-w-2xl mb-12"
            >
              <div className="relative flex items-center bg-white/70 backdrop-blur-xl border border-white/50 rounded-full p-2.5 shadow-[0_8px_30px_rgb(0,0,0,0.04)] hover:shadow-[0_20px_40px_rgba(0,0,0,0.08)] hover:bg-white focus-within:bg-white focus-within:shadow-[0_20px_50px_rgba(0,74,173,0.15)] focus-within:border-blue-100 focus-within:ring-4 ring-blue-50/50 transition-all duration-300 group">
                <div className="bg-blue-50/50 group-hover:bg-blue-50 p-3.5 rounded-full ml-1 md:ml-2 transition-colors">
                  <Search className="text-[var(--primary-blue)] group-focus-within:animate-pulse" size={22} />
                </div>
                <input
                  type="text"
                  suppressHydrationWarning
                  placeholder="Найти препарат или бренд..."
                  className="flex-1 bg-transparent border-none outline-none px-4 md:px-6 text-base md:text-lg font-bold text-slate-700 placeholder-slate-400 w-full"
                />
                <button className="bg-[var(--primary-blue)] hover:bg-blue-700 text-white font-black px-6 md:px-10 py-3.5 md:py-4 md:mr-1 rounded-full shadow-[0_8px_20px_rgba(0,74,173,0.25)] hover:shadow-[0_12px_25px_rgba(0,74,173,0.35)] transition-all flex items-center justify-center gap-2 overflow-hidden relative group/btn shrink-0 hover:-translate-y-0.5 active:translate-y-0">
                  <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-400 opacity-0 group-hover/btn:opacity-100 transition-opacity"></div>
                  <span className="relative z-10 transition-transform md:group-hover/btn:-translate-x-1 hidden sm:inline tracking-wide">ПОИСК</span>
                  <Search size={20} className="relative z-10 sm:hidden" />
                  <ArrowRight size={18} className="relative z-10 opacity-0 -translate-x-4 group-hover/btn:opacity-100 group-hover/btn:translate-x-0 transition-all absolute right-5 hidden md:block" />
                </button>
              </div>
            </motion.div>

          </div>

          {/* 4. Modern Auto-Playing Image Carousel - Desktop Only */}
          <div className="hidden lg:block lg:w-1/2 relative">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }} animate={{ opacity: 1, scale: 1, y: 0 }} transition={{ duration: 0.8, type: "spring" }}
              className="relative rounded-[2.5rem] overflow-hidden shadow-[0_30px_60px_-15px_rgba(0,74,173,0.2)] border-[8px] border-white/80 backdrop-blur-sm z-10"
            >
              <div className="relative w-full min-h-[350px] md:min-h-[450px] aspect-square md:aspect-[4/3] bg-slate-100 overflow-hidden group">
                {/* Carousel Images Mapping */}
                {activeCarouselImages.map((img, idx) => (
                  <motion.div
                    key={idx}
                    className="absolute inset-0 w-full h-full"
                    initial={false}
                    animate={{
                      opacity: currentSlide === idx ? 1 : 0,
                      scale: currentSlide === idx ? 1.05 : 1.1, // Slight zoom-in effect on active slide
                      zIndex: currentSlide === idx ? 10 : 0
                    }}
                    transition={{ duration: 1.5, ease: "easeInOut" }} // Smooth slow crossfade
                  >
                    <img src={img} alt={`Pharmacy view ${idx + 1}`} className="absolute inset-0 w-full h-full object-cover" />
                    {/* Overlay gradient to ensure text readability if needed, and premium feel */}
                    <div className="absolute inset-0 bg-gradient-to-tr from-blue-900/30 via-transparent to-transparent mix-blend-overlay"></div>
                  </motion.div>
                ))}

                {/* Carousel Progress Indicators */}
                <div className="absolute bottom-6 left-1/2 -translate-x-1/2 z-20 flex gap-2.5 bg-white/30 backdrop-blur-md px-4 py-2 rounded-full border border-white/20">
                  {activeCarouselImages.map((_, idx) => (
                    <button
                      key={idx}
                      onClick={() => setCurrentSlide(idx)}
                      className={`h-1.5 rounded-full transition-all duration-300 ${currentSlide === idx ? 'w-6 bg-[var(--primary-lime)] shadow-[0_0_10px_rgba(147,233,26,0.8)]' : 'w-1.5 bg-white/70 hover:bg-white'}`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>

            {/* Floating Decorative Cards */}
            {uiTexts.heroBadge2Title && (
              <motion.div
                initial={{ opacity: 0, x: -30, y: 20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.6, delay: 0.5 }}
                className="absolute -bottom-4 left-2 md:bottom-12 md:-left-16 bg-white p-3 md:p-6 rounded-2xl md:rounded-[2rem] shadow-[0_20px_40px_-10px_rgba(0,0,0,0.12)] flex items-center gap-3 md:gap-5 border border-slate-50 z-20 hover:-translate-y-2 transition-transform cursor-default"
              >
                <div className="w-14 h-14 md:w-16 md:h-16 bg-blue-50 rounded-2xl flex items-center justify-center text-[var(--primary-blue)] relative overflow-hidden shrink-0">
                  <Pill size={28} className="relative z-10" />
                  <div className="absolute -bottom-2 -right-2 w-8 h-8 md:w-10 md:h-10 bg-blue-100 rounded-full"></div>
                </div>
                <div>
                  <div className="text-2xl md:text-3xl font-black text-slate-800 tracking-tight leading-none mb-1">{uiTexts.heroBadge2Title}</div>
                  <div className="text-xs md:text-sm font-bold text-slate-400">{uiTexts.heroBadge2Desc}</div>
                </div>
              </motion.div>
            )}

            {uiTexts.heroBadge3Title && (
              <motion.div
                initial={{ opacity: 0, x: 30, y: -20 }} animate={{ opacity: 1, x: 0, y: 0 }} transition={{ duration: 0.6, delay: 0.7 }}
                className="absolute -top-4 right-2 md:top-10 md:-right-12 bg-white/95 backdrop-blur-md p-3 md:p-5 rounded-2xl md:rounded-3xl shadow-[0_20px_40px_-10px_rgba(147,233,26,0.2)] flex items-center gap-2 md:gap-4 border border-white z-20 hover:-translate-y-2 transition-transform cursor-default"
              >
                <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-[var(--primary-lime)] to-[#7ab823] rounded-full flex items-center justify-center text-white shadow-inner shrink-0">
                  <Clock size={18} />
                </div>
                <div className="font-bold text-slate-700 text-sm md:text-base leading-tight">{uiTexts.heroBadge3Title}<br /><span className="text-[10px] md:text-xs text-slate-400 font-medium whitespace-nowrap">{uiTexts.heroBadge3Desc}</span></div>
              </motion.div>
            )}
          </div>
        </div>
      </section>

      {/* INFO CARDS (Glassmorphism & Gradients) */}
      <section id="address" className="container mx-auto px-6 lg:px-12 relative z-20 -mt-10 md:-mt-16">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
            className="bg-white rounded-[2rem] p-8 md:p-10 hover:-translate-y-2 transition-all duration-300 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_30px_60px_-15px_rgba(0,74,173,0.15)] group relative overflow-hidden border border-slate-100"
          >
            <div className="absolute top-0 right-0 w-32 h-32 bg-blue-50 rounded-full mix-blend-multiply blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 flex items-center justify-center text-[var(--primary-blue)] mb-6 group-hover:scale-110 transition-transform relative z-10 shadow-inner">
              <ShieldCheck size={32} />
            </div>
            <h3 className="text-2xl font-black mb-3 text-slate-800 relative z-10">{uiTexts.infoCard1Title}</h3>
            <p className="text-slate-500 font-medium relative z-10 leading-relaxed">{uiTexts.infoCard1Desc}</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.1 }}
            className="bg-white rounded-[2rem] p-8 md:p-10 hover:-translate-y-2 transition-all duration-300 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_30px_60px_-15px_rgba(0,74,173,0.15)] group relative overflow-hidden border border-slate-100 flex flex-col h-full"
          >
            <div className="absolute top-0 left-0 w-32 h-32 bg-blue-50/80 rounded-full mix-blend-multiply blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <div className="absolute top-6 right-8 opacity-5 group-hover:rotate-12 group-hover:scale-110 transition-transform duration-500 text-[var(--primary-blue)]">
              <MapPin size={100} />
            </div>
            <div className="relative z-10 flex flex-col flex-1">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-blue-50 to-blue-100/50 flex items-center justify-center text-[var(--primary-blue)] mb-6 group-hover:scale-110 transition-transform shadow-inner border border-blue-100 bg-white">
                <MapPin size={32} />
              </div>
              <h3 className="text-2xl font-black mb-3 text-slate-800 tracking-tight">{uiTexts.infoCard2Title}</h3>
              <p className="text-slate-500 font-medium mb-6 leading-relaxed">{uiTexts.infoCard2Desc}</p>
              
              <div className="mt-auto">
                <button onClick={() => document.getElementById('pharmacies')?.scrollIntoView({ behavior: 'smooth' })} className="w-full flex items-center justify-center gap-2 bg-slate-50 hover:bg-blue-50 text-[var(--primary-blue)] font-bold py-3.5 rounded-2xl transition-colors group/btn border border-slate-100 hover:border-blue-100">
                  Смотреть на карте <ChevronDown size={18} className="group-hover/btn:translate-y-1 transition-transform" />
                </button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5, delay: 0.2 }}
            className="bg-white rounded-[2rem] p-8 md:p-10 hover:-translate-y-2 transition-all duration-300 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.05)] hover:shadow-[0_30px_60px_-15px_rgba(147,233,26,0.15)] group relative overflow-hidden border border-slate-100"
          >
            <div className="absolute bottom-0 left-0 w-32 h-32 bg-lime-50 rounded-full mix-blend-multiply blur-2xl group-hover:scale-150 transition-transform duration-700"></div>
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-lime-50 to-lime-100/50 flex items-center justify-center text-[var(--primary-lime)] mb-6 group-hover:scale-110 transition-transform relative z-10 shadow-inner border border-lime-100">
              <Phone size={32} />
            </div>
            <h3 className="text-2xl font-black mb-3 text-slate-800 relative z-10">{uiTexts.infoCard3Title}</h3>
            <p className="text-slate-500 font-medium mb-6 relative z-10 leading-relaxed">{uiTexts.infoCard3Desc}</p>
            <div className="mt-auto relative z-10 flex flex-col gap-4">
              <div className="text-2xl font-black text-slate-800 tracking-tight">
                {contact.phone}
              </div>
              <a 
                href={`tel:${contact.phone}`}
                className="flex md:hidden items-center justify-center gap-2 w-full bg-gradient-to-r from-[var(--primary-lime)] to-[#7ab823] text-white font-black py-4 rounded-2xl shadow-lg shadow-lime-100 hover:shadow-xl transition-all active:scale-95"
              >
                <Phone size={20} fill="white" />
                ВЫЗОВ
              </a>
              <a 
                href={`tel:${contact.phone}`}
                className="hidden md:flex items-center justify-center gap-2 w-full bg-slate-50 hover:bg-blue-50 text-[var(--primary-blue)] font-bold py-3.5 rounded-2xl transition-colors group/btn border border-slate-100 hover:border-blue-100"
              >
                Позвонить сейчас
              </a>

              <div className="flex items-center justify-center gap-4 pt-1">
                <a 
                  href={tgLink || "#"} target="_blank" rel="noopener noreferrer"
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-[#0088cc] text-white shadow-[0_4px_12px_rgba(0,136,204,0.4)] hover:shadow-[0_6px_20px_rgba(0,136,204,0.5)] hover:scale-110 active:scale-95 transition-all"
                >
                  <Send size={20} />
                </a>
                <a 
                  href={waLink ? (waLink.startsWith('http') ? waLink : `https://wa.me/${waLink.replace(/\D/g, '')}`) : "#"} target="_blank" rel="noopener noreferrer"
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-[#25D366] text-white shadow-[0_4px_12px_rgba(37,211,102,0.4)] hover:shadow-[0_6px_20px_rgba(37,211,102,0.5)] hover:scale-110 active:scale-95 transition-all"
                >
                  <svg viewBox="0 0 24 24" width="22" height="22" fill="white"><path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/></svg>
                </a>
                <a 
                  href={igLink || "#"} target="_blank" rel="noopener noreferrer"
                  className="w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] text-white shadow-[0_4px_12px_rgba(220,39,67,0.4)] hover:shadow-[0_6px_20px_rgba(220,39,67,0.5)] hover:scale-110 active:scale-95 transition-all"
                >
                  <Instagram size={20} />
                </a>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* CATEGORIES (Bento Grid) */}
      <section className="py-20 bg-white relative z-20 shadow-[0_-20px_40px_-20px_rgba(0,0,0,0.05)] rounded-t-[3rem] mt-10">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex items-center justify-between mb-12">
            <h2 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight">{uiTexts.sectionTitleCategories}</h2>
          </div>

          <div className="flex overflow-x-auto pb-8 -mx-6 px-6 lg:mx-0 lg:px-0 gap-4 md:gap-6 lg:gap-8 snap-x snap-mandatory no-scrollbar">
            {categories.map((category, idx) => (
              <motion.div
                key={category.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: (idx % 4) * 0.1 }}
                className="group flex flex-col cursor-pointer w-[280px] md:w-[380px] lg:w-[460px] shrink-0 snap-center"
              >
                {/* Image Container - Significantly Enlarged */}
                <div className="relative w-full aspect-[4/3] rounded-[2rem] overflow-hidden shadow-sm hover:shadow-xl transition-all duration-500 border border-slate-100 mb-5 bg-slate-100">
                  {category.imageUrl ? (
                    <img src={category.imageUrl} alt={category.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : category.name.toLowerCase().includes("витамин") || category.name.toLowerCase().includes("бад") ? (
                    <img src="/vitamins_custom.jpg" alt={category.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : category.name.toLowerCase().includes("косметик") || category.name.toLowerCase().includes("уход") ? (
                    <img src="/cosmetics_custom.jpg" alt={category.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : category.name.toLowerCase().includes("лекарств") || category.name.toLowerCase().includes("препарат") ? (
                    <img src="/medicines_custom.jpg" alt={category.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : category.name.toLowerCase().includes("мама") || category.name.toLowerCase().includes("малыш") || category.name.toLowerCase().includes("детск") ? (
                    <img src="/mother_baby_custom.jpg" alt={category.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-700" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-[var(--primary-blue)] opacity-20 bg-blue-50">
                      <Pill size={64} />
                    </div>
                  )}
                </div>
                
                {/* Text Content Below Image */}
                <div className="flex flex-col items-center text-center px-2">
                  <h3 className="font-black text-slate-800 text-xl md:text-2xl leading-tight mb-2 group-hover:text-[var(--primary-blue)] transition-colors line-clamp-2">
                    {category.name}
                  </h3>
                  <div className="flex items-center justify-center gap-1.5 text-slate-500 font-bold text-sm md:text-base group-hover:text-[var(--primary-lime)] transition-colors duration-300">
                    Перейти <ArrowRight size={16} className="group-hover:translate-x-1 transition-transform" />
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CATALOG (Premium Grid) */}
      <section id="catalog" className="py-24 relative bg-[#F8FAFC]">
        <div className="container mx-auto px-6 lg:px-12 relative z-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-16 gap-6">
            <div>
              <div className="text-[var(--primary-blue)] font-bold tracking-widest uppercase mb-3 text-sm flex items-center gap-2">
                <span className="w-8 h-0.5 bg-[var(--primary-blue)]"></span> {uiTexts.sectionTitleCatalogPrefix}
              </div>
              <h2 className="text-3xl md:text-5xl lg:text-6xl font-black text-slate-800 tracking-tight leading-none">{uiTexts.sectionTitleCatalog1} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary-blue)] to-[var(--primary-lime)]">{uiTexts.sectionTitleCatalog2}</span></h2>
            </div>
            <button className="bg-white border text-slate-700 font-black flex items-center justify-center gap-3 hover:border-[var(--primary-blue)] hover:text-[var(--primary-blue)] py-3 md:py-4 px-6 md:px-8 rounded-full transition-all shadow-sm w-full md:w-auto">
              Весь каталог <ArrowRight size={20} />
            </button>
          </div>

          <div className="flex overflow-x-auto pb-8 -mx-6 px-6 lg:mx-0 lg:px-0 lg:grid lg:grid-cols-4 gap-4 md:gap-6 lg:gap-8 snap-x snap-mandatory no-scrollbar">
            {products.map((product, idx) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.5, delay: (idx % 4) * 0.1 }}
                className="w-[260px] md:w-[280px] lg:w-auto shrink-0 snap-center bg-white rounded-[2rem] p-5 border border-slate-100 shadow-[0_10px_30px_-15px_rgba(0,0,0,0.05)] hover:shadow-[0_30px_60px_-15px_rgba(0,74,173,0.15)] hover:-translate-y-2 hover:border-blue-100 transition-all duration-500 flex flex-col group relative"
              >
                <Link href={`/product/${product.id}`} className="absolute inset-0 z-20"></Link>
                {/* Status Tags */}
                {product.stock === 0 && (
                  <div className="absolute top-4 left-4 z-10 bg-slate-800 text-white font-bold px-3 py-1.5 rounded-lg text-xs shadow-md">
                    Нет в наличии
                  </div>
                )}
                {idx < 2 && product.stock > 0 && (
                  <div className="absolute top-4 right-4 z-10 bg-[var(--primary-red)] text-white font-black px-3 py-1.5 rounded-lg text-xs uppercase tracking-wider flex items-center gap-1 shadow-[0_5px_15px_rgba(255,13,41,0.3)]">
                    <Heart size={12} className="fill-current" /> Хит
                  </div>
                )}

                <div className="aspect-square bg-slate-50/50 rounded-2xl mb-5 flex items-center justify-center p-4 group-hover:bg-blue-50/50 transition-colors relative overflow-hidden">
                  <img
                    src={product.imageUrl ? product.imageUrl : `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name.charAt(0))}&background=fff&color=004AAD&size=200&font-size=0.4&rounded=true&bold=true`}
                    alt={product.name}
                    className="w-full h-full object-contain filter drop-shadow-md group-hover:scale-110 group-hover:drop-shadow-xl transition-all duration-700"
                  />
                </div>

                <div className="flex-1 flex flex-col px-2">
                  <h3 className="font-bold text-[17px] text-slate-800 mb-2 leading-snug line-clamp-2 transition-colors group-hover:text-[var(--primary-blue)]">{product.name}</h3>

                  <div className="mt-auto flex items-end justify-between items-center pt-5 border-t border-slate-100 border-dashed">
                    <div>
                      <span className="block text-[11px] text-slate-400 font-bold mb-1 uppercase tracking-widest">Цена</span>
                      <span className="font-black text-2xl tracking-tight text-slate-800">{product.price.toLocaleString()} <span className="text-sm font-bold text-slate-400">сомони</span></span>
                    </div>
                    <button
                      disabled={product.stock === 0}
                      onClick={(e) => {
                        e.preventDefault(); // Prevent navigating to product details
                        useCartStore.getState().addItem({
                          id: product.id,
                          name: product.name,
                          price: product.price,
                          imageUrl: `https://ui-avatars.com/api/?name=${encodeURIComponent(product.name.charAt(0))}&background=fff&color=004AAD&size=200&font-size=0.4&rounded=true&bold=true`
                        });
                      }}
                      className="w-14 h-14 rounded-2xl bg-white border-2 border-slate-100 text-slate-600 flex items-center justify-center hover:bg-[var(--primary-blue)] hover:border-[var(--primary-blue)] hover:text-white transition-all duration-300 disabled:opacity-50 disabled:bg-slate-50 disabled:text-slate-400 disabled:border-slate-100 shadow-sm hover:shadow-[0_10px_20px_rgba(0,74,173,0.3)] hover:-translate-y-1 group/btn relative z-30 shrink-0 ml-2"
                    >
                      <ShoppingBag size={24} className="group-hover/btn:scale-110 transition-transform" />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* PHARMACIES MAP & LIST */}
      <section id="pharmacies" className="py-20 bg-[#F8FAFC] relative z-20 border-y border-slate-100">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="flex flex-col md:flex-row items-start justify-between mb-12 gap-6">
            <div>
              <h2 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight flex items-center gap-4">
                Наши филиалы
                <span className="bg-[var(--primary-blue)] text-white text-base md:text-lg px-4 py-1.5 rounded-full font-bold shadow-md">
                  {addresses.length}
                </span>
              </h2>
              <p className="text-slate-500 mt-2 font-medium">Найдите ближайшую к вам аптеку сети САХОВАТ</p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: List of Addresses */}
            <div className="lg:col-span-5 flex flex-col gap-4 max-h-[500px] overflow-y-auto pr-2 custom-scrollbar">
              {addresses.map((addr: string, idx: number) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.4, delay: idx * 0.1 }}
                  className="bg-white p-6 rounded-[1.5rem] border border-slate-100 shadow-sm hover:shadow-[0_15px_40px_-15px_rgba(0,74,173,0.15)] transition-all duration-300 group cursor-pointer hover:border-blue-100 relative overflow-hidden"
                >
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-slate-100 group-hover:bg-[var(--primary-blue)] transition-colors"></div>
                  <div className="flex gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-blue-50 text-[var(--primary-blue)] flex items-center justify-center shrink-0 group-hover:bg-[var(--primary-blue)] group-hover:text-white transition-colors">
                      <MapPin size={24} />
                    </div>
                    <div>
                      <h4 className="font-bold text-slate-800 text-lg mb-1 group-hover:text-[var(--primary-blue)] transition-colors">Аптека САХОВАТ</h4>
                      <p className="text-slate-500 text-sm leading-relaxed mb-3">{addr}</p>
                      
                      <div className="flex items-center gap-4 text-xs font-bold font-medium text-slate-600">
                        <div className="flex items-center gap-1.5 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-100">
                          <Clock size={14} className="text-[var(--primary-lime)]" /> {contact.workingHours}
                        </div>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Right: Interactive Map */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="lg:col-span-7 bg-white p-2 rounded-[2rem] border border-slate-100 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] h-[400px] lg:h-[500px] overflow-hidden"
            >
              {mapUrl ? (
                <iframe 
                  src={mapUrl}
                  width="100%" 
                  height="100%" 
                  frameBorder="0" 
                  allowFullScreen={true}
                  className="rounded-[1.5rem] w-full h-full grayscale-[20%] contrast-[110%] hue-rotate-[-10deg]"
                  style={{ position: 'relative' }}
                ></iframe>
              ) : (
                <div className="w-full h-full bg-slate-50 flex items-center justify-center rounded-[1.5rem] text-slate-400 font-medium">
                  Карта временно недоступна
                </div>
              )}
            </motion.div>
          </div>
        </div>
      </section>

      {/* PARTNER BRANDS (Marquee) */}
      <section className="py-12 bg-white border-y border-slate-100 overflow-hidden relative">
        <div className="absolute left-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-r from-white to-transparent z-10 pointer-events-none"></div>
        <div className="absolute right-0 top-0 bottom-0 w-16 md:w-32 bg-gradient-to-l from-white to-transparent z-10 pointer-events-none"></div>
        <div className="flex w-max animate-[marquee_40s_linear_infinite] hover:[animation-play-state:paused] pointer-events-auto items-center py-4">
          {[...brands, ...brands, ...brands].map((brand, idx) => (
            <div key={idx} className="mx-8 md:mx-16 shrink-0 flex items-center justify-center opacity-70 hover:opacity-100 hover:scale-[1.15] transition-all duration-300">
              <img src={brand.imageUrl} alt={brand.name} className="h-20 md:h-32 w-auto max-w-[200px] md:max-w-[350px] object-contain mix-blend-multiply" />
            </div>
          ))}
        </div>
      </section>

      {/* DELIVERY & ABOUT */}
      <section className="py-20 bg-[#F8FAFC] relative z-20">
        <div className="container mx-auto px-6 lg:px-12">
          <div className="max-w-4xl mx-auto">
            
            {/* Delivery Card */}
            <motion.div 
              initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ duration: 0.5 }}
              className="bg-white rounded-[2rem] p-8 md:p-12 shadow-[0_20px_40px_-15px_rgba(0,0,0,0.05)] border border-slate-100 relative overflow-hidden"
            >
              <div className="absolute -top-10 -right-10 w-40 h-40 bg-lime-50 rounded-full blur-3xl pointer-events-none"></div>
              <h2 className="text-3xl md:text-4xl font-black text-slate-800 tracking-tight mb-8 relative z-10">{delivery.title}</h2>
              
              <div className="flex gap-4 md:gap-6 mb-8 relative z-10">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-lime-50 rounded-2xl flex items-center justify-center text-[var(--primary-lime)] shrink-0 shadow-inner">
                  <Truck size={24} className="md:w-7 md:h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Курьерская доставка</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{delivery.deliveryText}</p>
                </div>
              </div>

              <div className="flex gap-4 md:gap-6 relative z-10">
                <div className="w-12 h-12 md:w-14 md:h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-[var(--primary-blue)] shrink-0 shadow-inner">
                  <CreditCard size={24} className="md:w-7 md:h-7" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-800 mb-2">Способы оплаты</h3>
                  <p className="text-slate-500 font-medium leading-relaxed">{delivery.paymentText}</p>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-white relative z-20 shadow-[0_-20px_40px_-20px_rgba(0,0,0,0.05)] rounded-t-[3rem] -mt-10">
        <div className="container mx-auto px-6 lg:px-12 max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-black text-slate-800 tracking-tight mb-4">{uiTexts.sectionTitleFaq1} <span className="text-transparent bg-clip-text bg-gradient-to-r from-[var(--primary-blue)] to-[var(--primary-lime)]">{uiTexts.sectionTitleFaq2}</span></h2>
            <p className="text-slate-500 font-medium text-lg">{uiTexts.sectionTitleFaqDesc}</p>
          </div>
          
          <div className="space-y-4">
            {faq.map((item: any, idx: number) => (
              <FAQItem key={idx} question={item.question} answer={item.answer} />
            ))}
          </div>

          <div className="mt-12 bg-blue-50 rounded-2xl p-6 md:p-8 flex flex-col md:flex-row items-center justify-between gap-6 border border-blue-100">
            <div className="flex items-center gap-5">
              <div className="w-14 h-14 bg-white rounded-full flex items-center justify-center text-[var(--primary-blue)] shadow-sm shrink-0">
                <HelpCircle size={28} />
              </div>
              <div>
                <h3 className="text-xl font-bold text-slate-800 mb-1">Не нашли ответ?</h3>
                <p className="text-slate-500 font-medium">Служба поддержки работает круглосуточно</p>
              </div>
            </div>
            <a href={`tel:${contact.phone}`} className="w-full md:w-auto text-center bg-white border-2 border-slate-200 text-slate-700 font-bold px-8 py-3.5 rounded-full hover:border-[var(--primary-blue)] hover:text-[var(--primary-blue)] shadow-sm transition-all whitespace-nowrap">
              Позвонить нам
            </a>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#0A0F1C] text-white pt-24 pb-12 relative overflow-hidden">
        {/* Foot dekor */}
        <div className="absolute top-0 left-0 w-full h-[1px] bg-gradient-to-r from-transparent via-blue-500/50 to-transparent"></div>
        <div className="absolute bottom-0 right-[-10%] w-[50vw] h-[50vw] bg-[var(--primary-blue)] rounded-full mix-blend-screen filter blur-[150px] opacity-10 pointer-events-none"></div>

        <div className="container mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center bg-white/5 border border-white/10 backdrop-blur-xl rounded-[3rem] p-10 md:p-16 mb-16 relative overflow-hidden group">
          <div className="absolute -top-24 -left-24 w-64 h-64 bg-lime-500/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-1000"></div>

          <div className="md:w-1/2 mb-8 md:mb-0 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-500/20 text-blue-300 font-bold text-xs uppercase tracking-widest mb-4">
              Будьте в курсе
            </div>
            <h2 className="text-4xl md:text-5xl font-black mb-4 text-white tracking-tight">Новости и скидки</h2>
            <p className="text-slate-400 font-medium text-lg max-w-md">Подпишитесь на наши соцсети, чтобы первыми узнавать о поступлениях и акциях до 50%.</p>
          </div>
          <div className="flex flex-col sm:flex-row gap-4 w-full md:w-auto relative z-10">
            {social.telegram && (
              <a href={social.telegram} target="_blank" rel="noreferrer" className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-[var(--primary-blue)] hover:bg-blue-600 px-8 py-5 rounded-2xl text-white font-bold shadow-[0_10px_30px_rgba(0,74,173,0.5)] hover:-translate-y-1 transition-all border border-blue-400/30">
                <Send size={24} /> Наш Telegram
              </a>
            )}
            {social.instagram && (
              <a href={social.instagram} target="_blank" rel="noreferrer" className="flex-1 md:flex-none flex items-center justify-center gap-3 bg-white/10 hover:bg-white/20 px-8 py-5 rounded-2xl text-white font-bold backdrop-blur-md border border-white/10 hover:border-white/30 hover:-translate-y-1 transition-all">
                <Instagram size={24} /> Наш Instagram
              </a>
            )}
          </div>
        </div>

        <div className="container mx-auto px-6 lg:px-12 flex flex-col md:flex-row justify-between items-center text-slate-500 font-medium text-sm gap-6 relative z-10">
          <div className="bg-white p-1.5 rounded-full overflow-hidden w-10 h-10 flex items-center justify-center">
            <img src="/logo.png" alt="САХОВАТ" className="w-full h-full object-cover scale-[1.3] mt-1" />
          </div>
          <p>&copy; {new Date().getFullYear()} Cеть аптек «Саховат». Технологии на страже здоровья.</p>
        </div>
      </footer>
    </main>
  );
}

// Subcomponent to handle Zustand hydration safely
function CartBadge() {
  const [mounted, setMounted] = useState(false);
  const getTotalItems = useCartStore((state) => state.getTotalItems);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return null;

  const total = getTotalItems();
  
  if (total === 0) return null;

  return (
    <div className="absolute top-0 right-0 w-4 h-4 bg-[var(--primary-red)] rounded-full flex items-center justify-center text-[10px] font-black text-white transform translate-x-1 -translate-y-1 shadow-md z-20">
      {total > 9 ? '9+' : total}
    </div>
  );
}

// Subcomponent for FAQ Accordion
function FAQItem({ question, answer }: { question: string, answer: string }) {
  const [isOpen, setIsOpen] = useState(false);
  
  return (
    <div className="border border-slate-200 rounded-2xl overflow-hidden bg-white mb-4 shadow-sm hover:shadow-md transition-shadow">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-5 md:p-6 text-left focus:outline-none group"
      >
        <span className="font-bold text-slate-800 text-lg group-hover:text-[var(--primary-blue)] transition-colors pr-4">{question}</span>
        <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 transition-all duration-300 ${isOpen ? 'bg-[var(--primary-blue)] text-white rotate-180' : 'bg-slate-50 text-slate-400 group-hover:bg-blue-50 group-hover:text-[var(--primary-blue)]'}`}>
          <ChevronDown size={18} />
        </div>
      </button>
      <div 
        className={`transition-all duration-300 ease-in-out overflow-hidden ${isOpen ? 'max-h-[500px] opacity-100' : 'max-h-0 opacity-0'}`}
      >
        <div className="p-5 md:p-6 pt-0 text-slate-500 leading-relaxed border-t border-slate-100 mt-2">
          {answer}
        </div>
      </div>
    </div>
  );
}
