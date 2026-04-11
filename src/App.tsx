import React, { useState, useRef, useEffect } from 'react';
import { PoseLandmarker, FilesetResolver } from '@mediapipe/tasks-vision';
import './App.css';

interface Garland {
  id: number;
  name: string;
  image: string;
  category: 'daily' | 'bridal' | 'temple';
}

const ALL_GARLANDS: Garland[] = [
  { id: 1, name: 'Marigold Delight', image: 'https://images.unsplash.com/photo-1596199050105-6d5d32222916?q=80&w=400&auto=format&fit=crop', category: 'daily' },
  { id: 2, name: 'Jasmine Fragrance', image: 'https://images.unsplash.com/photo-1621303837174-89787a7d4729?q=80&w=400&auto=format&fit=crop', category: 'daily' },
  { id: 3, name: 'Royal Rose Bridal', image: 'https://images.unsplash.com/photo-1562690862-30bb54a65b4f?q=80&w=400&auto=format&fit=crop', category: 'bridal' },
  { id: 4, name: 'Muhurtham Special', image: 'https://images.unsplash.com/photo-1583321500900-82807e458f3c?q=80&w=400&auto=format&fit=crop', category: 'bridal' },
  { id: 5, name: 'Temple Veni', image: 'https://images.unsplash.com/photo-1606041008023-472dfb5e530f?q=80&w=400&auto=format&fit=crop', category: 'temple' },
];

interface Garland {
  id: number;
  name: string;
  image: string;
  category: 'daily' | 'bridal' | 'temple';
  price?: number;
}

const CATALOG_DATA = {
  flower: [
    { name: 'Yellow Samanthi', emoji: '🌼', prices: [30, 80], suffix: 'per stem / bunch' },
    { name: 'White Samanthi', emoji: '🌼', prices: [30, 80], suffix: 'per stem / bunch' },
    { name: 'Mixed Samanthi', emoji: '🌈', prices: [45], suffix: '150gm' },
    { name: 'Red Rose', emoji: '🌹', prices: [35, 90] },
    { name: 'Yellow Rose', emoji: '🌹', prices: [35, 90] },
    { name: 'Panner Rose', emoji: '🌹', prices: [35, 90] },
    { name: 'Simla Rose', emoji: '🌹', prices: [35, 90] },
    { name: 'Mixed Rose', emoji: '🌹', prices: [50], suffix: '150gm' },
    { name: 'Country Panner Rose', emoji: '🌸', prices: 'Request' },
  ],
  special: [
    { name: 'Hybrid Sampangi', emoji: '🌿', prices: [30] },
    { name: 'Pink Arali', emoji: '🌺', prices: [50] },
    { name: 'Sevvarali', emoji: '💮', prices: [80] },
    { name: 'Yellow Marigold', emoji: '🌼', prices: [35] },
    { name: 'Orange Marigold', emoji: '🌼', prices: [35] },
    { name: 'Pink Lotus', emoji: '🪷', prices: [30] },
    { name: 'White Lotus', emoji: '🪷', prices: [30] },
    { name: 'Vadamalli', emoji: '💜', prices: [40] },
    { name: 'Virichi Flower', emoji: '🎋', prices: [50] },
    { name: 'Jasmine (Mallipu)', emoji: '💮', prices: [150], suffix: '150gm' },
    { name: 'Manoranjitham', emoji: '🍃', prices: 'Request' },
    { name: 'Senbagam', emoji: '🌼', prices: 'Request' },
    { name: 'Thalampoo', emoji: '🌵', prices: 'Request' },
  ],
  leaves: [
    { name: 'Tulasi', emoji: '🌿', prices: [20] },
    { name: 'Vilvam', emoji: '🍃', prices: [20] },
    { name: 'Arugampul', emoji: '🌱', prices: [20] },
    { name: 'Betel Leaves + Nuts', emoji: '🍃', prices: [10] },
    { name: 'Mango Leaves', emoji: '🥭', prices: [35] },
    { name: 'Threads', emoji: '🧵', prices: [10] },
    { name: 'Maruvam', emoji: '🌿', prices: [20] },
    { name: 'Thavanam', emoji: '🌿', prices: [20] },
  ],
  strings: [
    { name: 'Jasmine String', emoji: '💮', prices: [50] },
    { name: 'Jasmine + Rose', emoji: '💐', prices: [70] },
    { name: 'Jasmine Kadambam', emoji: '🌈', prices: [80] },
    { name: 'Samanthi String', emoji: '🌼', prices: [50] },
    { name: 'Tulasi + Arali + Samanthi', emoji: '🥗', prices: [60] },
    { name: 'Pink Arali String', emoji: '🌺', prices: [70] },
    { name: 'Sevvarali String', emoji: '💮', prices: [90] },
    { name: 'Tulasi String', emoji: '🌿', prices: [50] },
    { name: 'Vilvam String', emoji: '🍃', prices: [60] },
    { name: 'Yellow Marigold String', emoji: '🌼', prices: [50] },
    { name: 'Orange Marigold String', emoji: '🌼', prices: [50] },
  ]
};

const RAZORPAY_KEY = 'RAZORPAY_KEY_ID_HERE';
const WHATSAPP_NUM = '+91XXXXXXXXXX';

interface CartItem {
  name: string;
  price: number;
  quantity: number;
  emoji: string;
}

function App() {
  const [userPhoto, setUserPhoto] = useState<string | null>(null);
  const [selectedGarland, setSelectedGarland] = useState<Garland | null>(null);
  const [garlandPos, setGarlandPos] = useState({ x: 50, y: 50, scale: 1 });
  const [activeSection, setActiveSection] = useState<'home' | 'gallery' | 'bridal' | 'matcher' | 'about' | 'contact'>('home');
  const [isDetecting, setIsDetecting] = useState(false);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [isCartOpen, setIsCartOpen] = useState(false);
  
  const photoRef = useRef<HTMLImageElement>(null);
  const poseLandmarkerRef = useRef<PoseLandmarker | null>(null);

  const catalogRef = useRef<HTMLElement>(null);

  // Cart Functions
  const addToCart = (item: any) => {
    const price = Array.isArray(item.prices) ? item.prices[0] : 0;
    if (price === 0) return alert("Please contact us for pricing on this item.");

    setCart(prev => {
      const existing = prev.find(i => i.name === item.name);
      if (existing) {
        return prev.map(i => i.name === item.name ? { ...i, quantity: i.quantity + 1 } : i);
      }
      return [...prev, { name: item.name, price, quantity: 1, emoji: item.emoji }];
    });
    setIsCartOpen(true);
  };

  const removeFromCart = (name: string) => {
    setCart(prev => prev.filter(i => i.name !== name));
  };

  const updateQuantity = (name: string, delta: number) => {
    setCart(prev => prev.map(i => {
      if (i.name === name) {
        const newQty = Math.max(1, i.quantity + delta);
        return { ...i, quantity: newQty };
      }
      return i;
    }));
  };

  const cartTotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);

  const orderWhatsApp = (items?: CartItem[]) => {
    let msg = "";
    if (items) {
      msg = "Hello, I would like to order:\n" + 
            items.map(i => `- ${i.quantity}x ${i.name} (₹${i.price * i.quantity})`).join('\n') + 
            `\n\nTotal: ₹${cartTotal}`;
    } else {
      msg = "Hello, I have a query about your flowers.";
    }
    window.open(`https://wa.me/${WHATSAPP_NUM.replace('+', '')}?text=${encodeURIComponent(msg)}`, '_blank');
  };

  const buyNow = (amount: number, description: string) => {
    // @ts-ignore
    const options = {
      key: RAZORPAY_KEY,
      amount: amount * 100, // paise
      currency: "INR",
      name: "Flower hub Shop",
      description: description,
      handler: function (response: any) {
        alert(`Payment successful. Thank you for your order. \nPayment ID: ${response.razorpay_payment_id}`);
        setCart([]);
        setIsCartOpen(false);
      },
      prefill: {
        name: "Customer",
        email: "customer@example.com",
        contact: "9999999999"
      },
      theme: { color: "#800000" }
    };
    // @ts-ignore
    const rzp = new window.Razorpay(options);
    rzp.open();
  };

  const scrollToCatalog = () => {
    setActiveSection('home');
    setTimeout(() => {
      catalogRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, 100);
  };

  const getPanchangam = () => {
    const today = new Date();
    const day = today.getDay(); // 0 (Sun) to 6 (Sat)
    
    // Traditional Rahu Kalam (Standard for 6AM Sunrise)
    const rahuKalam = ["4:30 PM - 6:00 PM", "7:30 AM - 9:00 AM", "3:00 PM - 4:30 PM", "12:00 PM - 1:30 PM", "1:30 PM - 3:00 PM", "10:30 AM - 12:00 PM", "9:00 AM - 10:30 AM"];
    const yamaGandam = ["12:00 PM - 1:30 PM", "10:30 AM - 12:00 PM", "9:00 AM - 10:30 AM", "7:30 AM - 9:00 AM", "6:00 AM - 7:30 AM", "3:00 PM - 4:30 PM", "1:30 PM - 3:00 PM"];
    const kuligai = ["3:00 PM - 4:30 PM", "1:30 PM - 3:00 PM", "12:00 PM - 1:30 PM", "10:30 AM - 12:00 PM", "9:00 AM - 10:30 AM", "7:30 AM - 9:00 AM", "6:00 AM - 7:30 AM"];

    const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
    const tamilDays = ["Nhayiru", "Thingal", "Chevvai", "Budhan", "Vyalan", "Velli", "Sani"];

    return {
      date: today.toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }),
      day: days[day],
      tamilDay: tamilDays[day],
      rahu: rahuKalam[day],
      yama: yamaGandam[day],
      kuli: kuligai[day],
      nallaNeram: "10:30 AM - 11:30 AM, 3:30 PM - 4:30 PM",
      tithi: "Shukla Paksha Dwadashi",
      nakshatram: "Rohini",
      special: today.getDate() % 15 === 0 ? "🌕 Full Moon (Pournami)" : today.getDate() % 15 === 1 ? "🌑 New Moon (Amavasai)" : "Pradosham"
    };
  };

  const panchangam = getPanchangam();

  const ProductCard = ({ item }: { item: any }) => {
    const priceText = typeof item.prices === 'string' ? item.prices : `₹${item.prices.join(' / ₹')}`;
    const firstPrice = Array.isArray(item.prices) ? item.prices[0] : 0;
    
    return (
      <div className="bg-white rounded-2xl overflow-hidden shadow-lg border border-gray-100 hover:shadow-2xl transition group p-6 flex flex-col items-center text-center">
        <div className="text-5xl mb-4 group-hover:scale-110 transition duration-300">{item.emoji}</div>
        <h5 className="text-xl font-bold mb-2">{item.name}</h5>
        <p className="text-green-700 font-bold text-lg mb-4">{priceText} {item.suffix || ''}</p>
        <div className="mt-auto flex flex-col gap-2 w-full">
          {firstPrice > 0 ? (
            <button onClick={() => addToCart(item)} className="bg-[#FFB300] hover:bg-yellow-600 text-[#3E2723] py-2 rounded-lg font-bold text-sm transition">Add to Cart</button>
          ) : (
            <button onClick={() => orderWhatsApp()} className="bg-gray-100 text-gray-600 py-2 rounded-lg font-bold text-sm transition">Price on Request</button>
          )}
        </div>
      </div>
    );
  };

  // Initialize MediaPipe Pose Landmarker
  useEffect(() => {
    const initPose = async () => {
      const vision = await FilesetResolver.forVisionTasks(
        "https://cdn.jsdelivr.net/npm/@mediapipe/tasks-vision@latest/wasm"
      );
      poseLandmarkerRef.current = await PoseLandmarker.createFromOptions(vision, {
        baseOptions: {
          modelAssetPath: `https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_lite/float16/1/pose_landmarker_lite.task`,
          delegate: "GPU"
        },
        runningMode: "IMAGE",
        numPoses: 1
      });
    };
    initPose();
  }, []);

  const detectShoulders = async () => {
    if (!poseLandmarkerRef.current || !photoRef.current) return;
    
    setIsDetecting(true);
    const result = await poseLandmarkerRef.current.detect(photoRef.current);
    
    if (result.landmarks && result.landmarks[0]) {
      const leftShoulder = result.landmarks[0][11];
      const rightShoulder = result.landmarks[0][12];
      
      // Calculate center point between shoulders
      const centerX = (leftShoulder.x + rightShoulder.x) / 2 * 100;
      const centerY = (leftShoulder.y + rightShoulder.y) / 2 * 100;
      
      // Calculate width based on shoulder distance
      const shoulderDist = Math.abs(leftShoulder.x - rightShoulder.x);
      const newScale = shoulderDist * 2.5; // Multiplier for garland size
      
      setGarlandPos({ x: centerX, y: centerY + 10, scale: newScale });
    }
    setIsDetecting(false);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setUserPhoto(event.target?.result as string);
        setActiveSection('matcher');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="app-container">
      {/* Navigation */}
      <nav className="navbar">
        <div className="nav-logo" onClick={() => setActiveSection('home')}>Flower hub</div>
        <div className="nav-links">
          <button onClick={() => setActiveSection('gallery')}>Daily Wear</button>
          <button onClick={() => setActiveSection('bridal')}>Bridal & Events</button>
          <button onClick={scrollToCatalog} className="font-bold text-[#800000]">Flowers</button>
          <button onClick={() => setActiveSection('matcher')}>Garland Matcher</button>
          <button onClick={() => setActiveSection('about')}>Our Story</button>
          <button onClick={() => setActiveSection('contact')}>Contact</button>
          
          {/* Cart Icon */}
          <button onClick={() => setIsCartOpen(true)} className="relative p-2 bg-gray-50 rounded-full hover:bg-gray-100 transition">
            <svg className="w-6 h-6 text-[#3E2723]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
            {cart.length > 0 && (
              <span className="absolute -top-1 -right-1 bg-[#D32F2F] text-white text-[10px] font-bold w-5 h-5 flex items-center justify-center rounded-full animate-bounce">
                {cart.reduce((s, i) => s + i.quantity, 0)}
              </span>
            )}
          </button>
        </div>
      </nav>

      {/* Cart Overlay */}
      {isCartOpen && (
        <div className="fixed inset-0 z-[2000] flex justify-end">
          <div className="absolute inset-0 bg-black/50" onClick={() => setIsCartOpen(false)}></div>
          <div className="relative w-full max-w-md bg-white h-full shadow-2xl flex flex-col animate-slide-in">
            <div className="p-6 border-b flex justify-between items-center">
              <h2 className="text-2xl font-bold text-[#800000]">Your Shopping Cart</h2>
              <button onClick={() => setIsCartOpen(false)} className="text-gray-400 hover:text-gray-600">
                <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-6">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center">
                  <div className="text-6xl mb-4">🛒</div>
                  <p className="text-gray-500">Your cart is empty.</p>
                  <button onClick={() => {setIsCartOpen(false); scrollToCatalog();}} className="mt-4 text-[#800000] font-bold underline">Start Shopping</button>
                </div>
              ) : (
                <div className="space-y-6">
                  {cart.map(item => (
                    <div key={item.name} className="flex gap-4 items-center bg-gray-50 p-4 rounded-xl">
                      <div className="text-3xl">{item.emoji}</div>
                      <div className="flex-1">
                        <h4 className="font-bold">{item.name}</h4>
                        <p className="text-sm text-gray-500">₹{item.price} each</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button onClick={() => updateQuantity(item.name, -1)} className="w-8 h-8 flex items-center justify-center bg-white border rounded-full font-bold shadow-sm">-</button>
                        <span className="font-bold w-4 text-center">{item.quantity}</span>
                        <button onClick={() => updateQuantity(item.name, 1)} className="w-8 h-8 flex items-center justify-center bg-white border rounded-full font-bold shadow-sm">+</button>
                      </div>
                      <button onClick={() => removeFromCart(item.name)} className="text-red-400 hover:text-red-600">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {cart.length > 0 && (
              <div className="p-6 border-t bg-gray-50">
                <div className="flex justify-between items-center mb-6">
                  <span className="text-lg font-bold">Total Amount:</span>
                  <span className="text-2xl font-bold text-[#D32F2F]">₹{cartTotal}</span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <button 
                    onClick={() => orderWhatsApp(cart)} 
                    className="flex items-center justify-center gap-2 bg-[#25D366] text-white py-3 rounded-xl font-bold shadow-lg hover:bg-green-600 transition"
                  >
                    WhatsApp Order
                  </button>
                  <button 
                    onClick={() => buyNow(cartTotal, `Cart Order (${cart.length} items)`)} 
                    className="bg-[#800000] text-white py-3 rounded-xl font-bold shadow-lg hover:bg-[#5F0000] transition"
                  >
                    Buy with Razorpay
                  </button>
                </div>
                <p className="text-[10px] text-center text-gray-400 mt-4 italic">Fresh flowers delivered with care across Chennai.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Hero Section */}
      {activeSection === 'home' && (
        <>
          <header className="hero">
            <div className="hero-particles">
              {[...Array(12)].map((_, i) => (
                <div key={i} className="floating-petal"></div>
              ))}
            </div>
            <div className="hero-content">
              <h1>Authentic Chennai Floral Artistry</h1>
              <p>Bringing the fragrance of tradition to your doorstep since 1995.</p>
              <div className="hero-buttons">
                <button className="primary-btn" onClick={() => setActiveSection('bridal')}>Explore Bridal Sets</button>
                <label className="secondary-btn">
                  Virtual Try-On
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} hidden />
                </label>
              </div>
            </div>
          </header>
          <section className="highlights">
            <div className="highlight-card">
              <h3>Fresh Daily</h3>
              <p>Flowers sourced every morning from Koyambedu market.</p>
            </div>
            <div className="highlight-card">
              <h3>Custom Designs</h3>
              <p>We craft garlands specifically for your height and outfit.</p>
            </div>
            <div className="highlight-card">
              <h3>Fast Delivery</h3>
              <p>Same-day delivery across all areas in Chennai.</p>
            </div>
          </section>

          {/* Tamil Panchangam Section */}
          <section className="py-16 px-6 md:px-[10%] bg-[#FFF9F9]">
            <div className="max-w-6xl mx-auto bg-white rounded-3xl shadow-2xl overflow-hidden border-2 border-[#FFB300]">
              <div className="bg-[#800000] p-6 text-white text-center">
                <h2 className="text-3xl font-bold mb-1">Daily Tamil Panchangam</h2>
                <p className="opacity-80 italic">{panchangam.date} | {panchangam.day} ({panchangam.tamilDay})</p>
              </div>
              
              <div className="grid md:grid-cols-3 gap-0 border-b border-gray-100">
                <div className="p-8 border-r border-gray-100 text-center flex flex-col items-center">
                  <div className="text-4xl mb-4">🕉️</div>
                  <h4 className="text-lg font-bold text-[#800000] mb-2">Tithi / Paksha</h4>
                  <p className="text-gray-600 font-bold">{panchangam.tithi}</p>
                  <p className="text-sm text-gray-500 mt-1">Nakshatram: {panchangam.nakshatram}</p>
                </div>
                <div className="p-8 border-r border-gray-100 text-center flex flex-col items-center bg-green-50/30">
                  <div className="text-4xl mb-4">⭐</div>
                  <h4 className="text-lg font-bold text-green-800 mb-2">Auspicious Times</h4>
                  <p className="text-gray-600 font-bold">Nalla Neram: {panchangam.nallaNeram}</p>
                  <p className="text-sm text-green-600 font-bold mt-2">🌟 {panchangam.special}</p>
                </div>
                <div className="p-8 text-center flex flex-col items-center bg-red-50/30">
                  <div className="text-4xl mb-4">⌛</div>
                  <h4 className="text-lg font-bold text-red-800 mb-2">Inauspicious Times</h4>
                  <div className="space-y-1 text-sm">
                    <p><span className="font-bold">Rahu Kalam:</span> {panchangam.rahu}</p>
                    <p><span className="font-bold">Yamagandam:</span> {panchangam.yama}</p>
                    <p><span className="font-bold">Kuligai:</span> {panchangam.kuli}</p>
                  </div>
                </div>
              </div>
              <div className="bg-[#FFB300]/10 p-4 text-center">
                <p className="text-sm text-[#3E2723] font-medium">Order your Fresh Flowers for today's auspicious Muhurtham!</p>
              </div>
            </div>
          </section>

          {/* Flower Shop Catalog Section */}
          <section ref={catalogRef} className="py-20 px-6 md:px-[10%]">
            <h2 className="text-4xl md:text-5xl font-bold text-center text-[#800000] mb-4">Flower Shop Catalog</h2>
            <p className="text-center text-gray-600 mb-16 italic font-serif">Traditional variety for all your auspicious occasions</p>

            {/* Category 1: Flower Collection */}
            <div className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                <div className="h-1 flex-1 bg-[#FFB300]"></div>
                <h3 className="text-3xl font-bold text-[#800000]">1. Flower Collection</h3>
                <div className="h-1 flex-1 bg-[#FFB300]"></div>
              </div>
              
              <h4 className="text-2xl font-bold text-green-700 mb-6 border-l-4 border-green-700 pl-4">Samanthi & Roses</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {CATALOG_DATA.flower.map((item, i) => <ProductCard key={i} item={item} />)}
              </div>

              <h4 className="text-2xl font-bold text-green-700 mt-12 mb-6 border-l-4 border-green-700 pl-4">Special Flowers</h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {CATALOG_DATA.special.map((item, i) => <ProductCard key={i} item={item} />)}
              </div>
            </div>

            {/* Category 2: Puja Leaves Collection */}
            <div className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                <div className="h-1 flex-1 bg-[#FFB300]"></div>
                <h3 className="text-3xl font-bold text-[#800000]">2. Puja Leaves Collection</h3>
                <div className="h-1 flex-1 bg-[#FFB300]"></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {CATALOG_DATA.leaves.map((item, i) => <ProductCard key={i} item={item} />)}
              </div>
            </div>

            {/* Category 3: String Collection (45cm) */}
            <div className="mb-20">
              <div className="flex items-center gap-4 mb-8">
                <div className="h-1 flex-1 bg-[#FFB300]"></div>
                <h3 className="text-3xl font-bold text-[#800000]">3. String Collection (45cm)</h3>
                <div className="h-1 flex-1 bg-[#FFB300]"></div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {CATALOG_DATA.strings.map((item, i) => <ProductCard key={i} item={item} />)}
              </div>
            </div>
          </section>
        </>
      )}

      {/* Gallery Section */}
      {activeSection === 'gallery' && (
        <section className="page-section">
          <h2>Daily Fragrance</h2>
          <div className="gallery-grid">
            {ALL_GARLANDS.filter(g => g.category !== 'bridal').map(garland => (
              <div key={garland.id} className="gallery-item">
                <img src={garland.image} alt={garland.name} />
                <div className="item-info">
                  <h3>{garland.name}</h3>
                  <button className="try-on-btn" onClick={() => {
                    setSelectedGarland(garland);
                    setActiveSection('matcher');
                  }}>Try This On</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Bridal Section */}
      {activeSection === 'bridal' && (
        <section className="page-section bridal-theme">
          <div className="section-header">
            <h2>Bridal & Event Collections</h2>
            <p>Elegant Muhurtham sets and venue decor for your big day.</p>
          </div>
          <div className="gallery-grid">
            {ALL_GARLANDS.filter(g => g.category === 'bridal').map(garland => (
              <div key={garland.id} className="gallery-item bridal-item">
                <img src={garland.image} alt={garland.name} />
                <div className="item-info">
                  <h3>{garland.name}</h3>
                  <p>Hand-woven with premium roses and orchid petals.</p>
                  <button className="try-on-btn" onClick={() => {
                    setSelectedGarland(garland);
                    setActiveSection('matcher');
                  }}>Virtual Try-On</button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Garland Matcher Section */}
      {activeSection === 'matcher' && (
        <section className="matcher-section">
          <h2>AI Garland Matcher</h2>
          <div className="matcher-alerts">
            <p className="privacy-note">🔒 Your photos are processed locally and NOT stored on any server.</p>
            <p className="tip-note">💡 <strong>AI Tip:</strong> Click <strong>"Auto-Align"</strong> to automatically place the garland on your shoulders!</p>
          </div>
          <div className="matcher-container">
            <div className="upload-controls">
              {!userPhoto ? (
                <div className="upload-placeholder">
                  <p>Upload your photo to see how a garland looks on you!</p>
                  <input type="file" accept="image/*" onChange={handlePhotoUpload} />
                </div>
              ) : (
                <div className="canvas-wrapper">
                  <div className="photo-display">
                    <img 
                      ref={photoRef}
                      src={userPhoto} 
                      alt="User uploaded" 
                      className="base-photo"
                      onLoad={detectShoulders}
                    />
                    {selectedGarland && (
                      <img 
                        src={selectedGarland.image} 
                        alt="Selected Garland" 
                        className="overlay-garland"
                        style={{ 
                          left: `${garlandPos.x}%`, 
                          top: `${garlandPos.y}%`,
                          width: `${garlandPos.scale * 600}px`,
                          transform: `translate(-50%, -50%)`
                        }}
                      />
                    )}
                    {isDetecting && <div className="ai-scanning">AI Scanning Shoulders...</div>}
                  </div>
                  <div className="adjust-controls">
                    <button className="auto-btn" onClick={detectShoulders} disabled={isDetecting}>
                      {isDetecting ? 'Detecting...' : '✨ Auto-Align Now'}
                    </button>
                    <label>Manual X: <input type="range" min="0" max="100" value={garlandPos.x} onChange={e => setGarlandPos({...garlandPos, x: Number(e.target.value)})} /></label>
                    <label>Manual Y: <input type="range" min="0" max="100" value={garlandPos.y} onChange={e => setGarlandPos({...garlandPos, y: Number(e.target.value)})} /></label>
                    <label>Scale: <input type="range" min="0.1" max="2" step="0.1" value={garlandPos.scale} onChange={e => setGarlandPos({...garlandPos, scale: Number(e.target.value)})} /></label>
                  </div>
                </div>
              )}
            </div>
            <div className="garland-selector">
              <h3>Select a Garland</h3>
              <div className="selector-grid">
                {ALL_GARLANDS.map(garland => (
                  <div 
                    key={garland.id} 
                    className={`selector-item ${selectedGarland?.id === garland.id ? 'active' : ''}`}
                    onClick={() => setSelectedGarland(garland)}
                  >
                    <img src={garland.image} alt={garland.name} />
                    <span>{garland.name}</span>
                  </div>
                ))}
              </div>
              {userPhoto && <button className="reset-btn" onClick={() => setUserPhoto(null)}>Change Photo</button>}
            </div>
          </div>
        </section>
      )}

      {/* About Section */}
      {activeSection === 'about' && (
        <section className="page-section about-section">
          <div className="about-content">
            <h2>Our Story</h2>
            <p>For over 25 years, <strong>Flower hub</strong> has been a cornerstone of floral tradition in the heart of Chennai. What started as a small stall near the Mylapore temple has grown into a premier destination for bridal and ceremonial garlands.</p>
            <p>Our artisans are master weavers who understand the nuances of flower longevity and aesthetic balance. We believe every garland tells a story of tradition, love, and celebration.</p>
            <div className="care-tips">
              <h3>Floral Care Tips</h3>
              <ul>
                <li>Keep garlands in a cool, shaded place.</li>
                <li>Mist lightly with cool water every 4 hours.</li>
                <li>Wrap in a banana leaf or damp cotton cloth for overnight storage.</li>
                <li>Avoid direct contact with perfumes or strong sprays.</li>
              </ul>
            </div>
          </div>
        </section>
      )}

      {/* Contact Section */}
      {activeSection === 'contact' && (
        <section className="page-section contact-section">
          <h2>Visit Our Shop</h2>
          <div className="contact-grid">
            <div className="contact-info">
              <h3>Get In Touch</h3>
              <p>📍 No. 45, Flower Bazaar St, Chennai - 600001</p>
              <p>📞 +91 98765 43210</p>
              <p>⏰ Open Daily: 6:00 AM - 9:00 PM</p>
              <a href="https://wa.me/919876543210" target="_blank" rel="noopener noreferrer" className="whatsapp-btn">Chat on WhatsApp</a>
            </div>
            <div className="contact-map">
              <div className="map-animation-container">
                <div className="flower-loader">
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="petal"></div>
                  <div className="center"></div>
                </div>
                <p className="animation-text">Located in the Heart of Chennai</p>
                <div className="location-pulse"></div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Footer */}
      <footer className="footer">
        <div className="footer-content max-w-6xl mx-auto px-6">
          <div className="grid md:grid-cols-3 gap-12 mb-12 text-left">
            <div>
              <div className="footer-brand text-[#FFB300]">Flower hub</div>
              <p className="opacity-80">Bringing the fragrance of tradition to your doorstep since 1995. Handcrafted with love in Chennai.</p>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-6 text-[#FFB300] underline decoration-[#D32F2F] decoration-4">Our Services</h4>
              <ul className="space-y-3 opacity-90">
                <li>🌸 Fresh flowers available daily</li>
                <li>🚚 Same-day pickup available</li>
                <li>🏛️ Bulk temple & function orders</li>
                <li>💍 Bridal & Event Decorations</li>
              </ul>
            </div>
            <div>
              <h4 className="text-xl font-bold mb-6 text-[#FFB300] underline decoration-[#D32F2F] decoration-4">Quick Contact</h4>
              <p className="opacity-90">WhatsApp: +91 98765 43210</p>
              <p className="opacity-90 mt-2">No. 45, Flower Bazaar St, Chennai</p>
            </div>
          </div>
          <p className="pt-8 border-t border-white/10 text-sm opacity-60">© 2026 Flower hub Flower Shop. Handcrafted with love in Chennai.</p>
        </div>
      </footer>

      {/* Floating WhatsApp Button */}
      <a 
        href={`https://wa.me/${WHATSAPP_NUM.replace('+', '')}`} 
        target="_blank" 
        rel="noopener noreferrer"
        className="fixed bottom-8 right-8 z-[100] bg-[#25D366] text-white p-4 rounded-full shadow-2xl transition transform hover:scale-110 flex items-center justify-center w-16 h-16 group"
      >
        <svg className="w-8 h-8" fill="currentColor" viewBox="0 0 24 24">
          <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L0 24l6.335-1.662c1.72.937 3.659 1.432 5.631 1.432h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z"/>
        </svg>
        <span className="absolute right-full mr-4 bg-white text-green-600 px-3 py-1 rounded shadow-lg text-sm font-bold opacity-0 group-hover:opacity-100 transition whitespace-nowrap">Order via WhatsApp</span>
      </a>
    </div>
  );
}

export default App;
