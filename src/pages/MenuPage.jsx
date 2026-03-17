import { useState, useMemo, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { ShoppingCart, Plus, Minus, CreditCard, Banknote, MapPin, Star, Flame, ChevronLeft } from 'lucide-react';

const MOCK_MENU = [
    // Starters
    { id: 1, name: 'Punjabi Samosa', category: 'Starters', price: 60, image: '🥟', tag: 'Popular', description: 'Crispy pastry filled with spiced potatoes and peas' },
    { id: 2, name: 'Paneer Tikka', category: 'Starters', price: 250, image: '🍢', tag: 'Chef Special', description: 'Cottage cheese marinated in spices and grilled' },
    { id: 3, name: 'Chicken 65', category: 'Starters', price: 300, image: '🍗', tag: 'Spicy', description: 'Spicy, deep-fried chicken bites' },
    // Mains
    { id: 4, name: 'Butter Chicken', category: 'Mains', price: 380, image: '🥘', tag: 'Bestseller', description: 'Tender chicken in a rich, creamy tomato gravy' },
    { id: 5, name: 'Dal Makhani', category: 'Mains', price: 280, image: '🍲', description: 'Slow-cooked black lentils with cream and butter' },
    { id: 6, name: 'Hyderabadi Dum Biryani', category: 'Mains', price: 350, image: '🍚', description: 'Fragrant basmati rice cooked with marinated chicken and aromatic spices' },
    { id: 7, name: 'Garlic Butter Naan', category: 'Mains', price: 70, image: '🫓', description: 'Soft flatbread topped with garlic and butter' },
    // Drinks
    { id: 8, name: 'Mango Lassi', category: 'Drinks', price: 120, image: '🥭', description: 'Sweet and creamy yogurt-based mango drink' },
    { id: 9, name: 'Masala Chai', category: 'Drinks', price: 40, image: '☕', description: 'Traditional Indian spiced tea infused with cardamom' },
    { id: 10, name: 'Fresh Lime Soda', category: 'Drinks', price: 60, image: '🍋', description: 'Refreshing sweet & salty lime drink' },
    // Desserts
    { id: 11, name: 'Gulab Jamun', category: 'Desserts', price: 90, image: '🍩', description: 'Deep-fried milk dumplings soaked in sugar syrup' },
    { id: 12, name: 'Rasmalai', category: 'Desserts', price: 120, image: '🍮', description: 'Soft paneer balls in sweetened, thickened milk' }
];

export default function MenuPage() {
    const [searchParams] = useSearchParams();
    const tableNumber = searchParams.get('table') || '1';

    const [cart, setCart] = useState({});
    const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
    const [paymentMode, setPaymentMode] = useState('full-upi'); // full-upi | split
    const [cashAmountInput, setCashAmountInput] = useState('');
    const [orderState, setOrderState] = useState('browsing'); // browsing, checking_out, success
    const [activeCategory, setActiveCategory] = useState('Starters');

    const categories = useMemo(() => [...new Set(MOCK_MENU.map(i => i.category))], []);

    // Create refs for scroll targeting
    const categoryRefs = useRef({});

    const scrollToCategory = (category) => {
        setActiveCategory(category);
        // Smooth scroll to the category heading offset by our sticky menubar
        const element = categoryRefs.current[category];
        if (element) {
            const y = element.getBoundingClientRect().top + window.scrollY - 140;
            window.scrollTo({ top: y, behavior: 'smooth' });
        }
    };

    const total = useMemo(() => {
        return Object.entries(cart).reduce((sum, [id, qty]) => {
            const item = MOCK_MENU.find(i => i.id === Number(id));
            return sum + (item.price * qty);
        }, 0);
    }, [cart]);

    const cashAmount = parseFloat(cashAmountInput) || 0;
    const remainingUpi = Math.max(0, total - cashAmount);

    const updateCart = (id, delta) => {
        setCart(prev => {
            const newQty = (prev[id] || 0) + delta;
            const next = { ...prev };
            if (newQty <= 0) {
                delete next[id];
            } else {
                next[id] = newQty;
            }
            return next;
        });
    };

    const submitOrder = async () => {
        const items = Object.entries(cart).map(([id, quantity]) => {
            const item = MOCK_MENU.find(i => i.id === Number(id));
            return { id: item.id, name: item.name, price: item.price, quantity };
        });

        const payment_breakdown = paymentMode === 'full-upi'
            ? { type: 'upi', upi_amount: total }
            : { type: 'split', cash_amount: cashAmount, upi_amount: remainingUpi };

        await supabase.from('orders').insert([{
            table_number: parseInt(tableNumber),
            items,
            total_amount: total,
            payment_breakdown,
            status: 'pending'
        }]);

        setOrderState('success');
        setCart({});
    };

    if (orderState === 'success') {
        return (
            <div className="flex flex-col items-center justify-center min-h-[70vh] animate-fade-in text-center px-4">
                <div className="w-24 h-24 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-xl relative mt-10">
                    <div className="absolute inset-0 bg-green-400 rounded-full animate-ping opacity-20"></div>
                    <svg className="w-12 h-12 text-green-600 relative z-10" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" /></svg>
                </div>
                <h2 className="text-3xl font-bold text-bistro-900 mb-3 tracking-tight">Order Placed! ✨</h2>
                <p className="text-bistro-600 max-w-sm mb-10 text-lg">Your delicious meal is being prepared by our chefs.</p>
                <button onClick={() => setOrderState('browsing')} className="bg-bistro-900 text-white px-8 py-4 rounded-2xl font-bold shadow-lg shadow-bistro-900/30 hover:-translate-y-1 transition-transform w-full sm:w-auto">
                    Return to Menu
                </button>
            </div>
        );
    }

    return (
        <div className="pb-32 bg-gray-50 min-h-screen">
            {/* Dynamic Hero Section */}
            <div className="relative pt-6 pb-20 px-4 bg-gradient-to-br from-orange-100 via-rose-50 to-orange-50 -mx-4 -mt-4 mb-6 rounded-b-[3rem] shadow-sm overflow-hidden">
                {/* Subtle decorative background shapes */}
                <div className="absolute w-64 h-64 bg-orange-300/20 rounded-full blur-3xl -top-10 -right-10 pointer-events-none"></div>
                <div className="absolute w-48 h-48 bg-rose-300/20 rounded-full blur-3xl bottom-0 -left-10 pointer-events-none"></div>

                <div className="max-w-7xl mx-auto relative z-10 flex flex-col items-center text-center">
                    <span className="bg-white/80 backdrop-blur border border-orange-200 text-orange-700 px-4 py-1.5 rounded-full text-sm font-bold shadow-sm inline-flex items-center gap-2 mb-4 animate-slide-up" style={{ animationDelay: '0ms' }}>
                        <MapPin className="w-4 h-4" /> Table {tableNumber}
                    </span>
                    <h1 className="text-4xl sm:text-5xl font-extrabold text-bistro-950 mb-3 animate-slide-up tracking-tight" style={{ animationDelay: '100ms' }}>
                        Spice & Bites
                    </h1>
                    <p className="text-bistro-600 max-w-md animate-slide-up text-lg font-medium" style={{ animationDelay: '200ms' }}>
                        Authentic Indian Cuisine crafted with love.
                    </p>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4">
                {/* Sticky Categories Scroller */}
                <div className="sticky top-[60px] z-30 -mx-4 px-4 py-3 bg-gray-50/90 backdrop-blur-md mb-8 flex gap-3 overflow-x-auto hidden-scrollbar pb-4 shadow-[0_10px_20px_-10px_rgba(0,0,0,0.05)]">
                    {categories.map(cat => (
                        <button
                            key={cat}
                            onClick={() => scrollToCategory(cat)}
                            className={`whitespace-nowrap px-6 py-2.5 rounded-full font-bold text-sm transition-all duration-300 transform active:scale-95 ${activeCategory === cat ? 'bg-bistro-900 text-white shadow-md shadow-bistro-900/20 translate-y-0' : 'bg-white text-bistro-600 border border-bistro-200 hover:border-bistro-400 hover:text-bistro-900'}`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* Menu Items Mapping */}
                {categories.map((category) => (
                    <div key={category} ref={el => categoryRefs.current[category] = el} className="mb-14 scroll-mt-[160px]">
                        <h3 className="text-2xl font-bold mb-6 text-bistro-900 flex items-center gap-3">
                            {category}
                            <div className="flex-1 h-px bg-bistro-200 mt-1"></div>
                        </h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {MOCK_MENU.filter(item => item.category === category).map((item, idx) => (
                                <div key={item.id} className="bg-white p-4 rounded-3xl shadow-sm border border-bistro-100/50 flex gap-4 transition-all duration-300 hover:shadow-xl hover:border-bistro-200 group animate-slide-up relative overflow-hidden" style={{ animationDelay: `${idx * 50}ms` }}>

                                    {/* Image/Emoji Container */}
                                    <div className="w-[100px] h-[100px] sm:w-[120px] sm:h-[120px] shrink-0 bg-bistro-50 rounded-2xl flex items-center justify-center text-6xl sm:text-7xl shadow-inner group-hover:scale-105 transition-transform duration-500 relative">
                                        {item.image}
                                        {item.tag && (
                                            <div className="absolute -bottom-3 inset-x-0 flex justify-center">
                                                <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded shadow-sm flex items-center gap-1 ${item.tag === 'Spicy' ? 'bg-red-500 text-white' : item.tag === 'Bestseller' ? 'bg-orange-500 text-white' : 'bg-yellow-400 text-yellow-900'}`}>
                                                    {item.tag === 'Spicy' && <Flame className="w-3 h-3" />}
                                                    {item.tag === 'Bestseller' && <Star className="w-3 h-3" />}
                                                    {item.tag}
                                                </span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Details Container */}
                                    <div className="flex-1 flex flex-col pt-1">
                                        <h4 className="font-bold text-lg sm:text-xl text-bistro-900 leading-tight mb-1">{item.name}</h4>
                                        <p className="text-bistro-500 text-sm line-clamp-2 md:line-clamp-none leading-relaxed mb-auto pr-2">{item.description}</p>

                                        <div className="flex items-center justify-between mt-3 pt-3 border-t border-dashed border-bistro-100">
                                            <p className="text-xl font-extrabold text-bistro-900 tracking-tight">₹{item.price}</p>

                                            {/* Quantity Toggles */}
                                            {cart[item.id] ? (
                                                <div className="flex items-center gap-3 bg-orange-50 py-1.5 px-2 rounded-xl border border-orange-200 shadow-sm">
                                                    <button onClick={() => updateCart(item.id, -1)} className="p-1 hover:bg-white text-orange-700 rounded-lg transition-colors active:scale-90">
                                                        <Minus className="w-5 h-5" />
                                                    </button>
                                                    <span className="w-5 text-center font-bold text-orange-900">{cart[item.id]}</span>
                                                    <button onClick={() => updateCart(item.id, 1)} className="p-1 hover:bg-white text-orange-700 rounded-lg transition-colors active:scale-90">
                                                        <Plus className="w-5 h-5" />
                                                    </button>
                                                </div>
                                            ) : (
                                                <button
                                                    onClick={() => updateCart(item.id, 1)}
                                                    className="bg-bistro-900 text-white font-bold px-5 py-2 rounded-xl hover:bg-bistro-800 transition-colors active:scale-95 shadow-md shadow-bistro-900/20"
                                                >
                                                    Add
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Floating Checkout Footer */}
            {
                Object.keys(cart).length > 0 && (
                    <div className="fixed bottom-6 left-4 right-4 sm:left-auto xl:right-[calc((100vw-1280px)/2+1rem)] sm:w-96 z-40 animate-slide-up p-1 pointer-events-none">
                        <div className="bg-bistro-900 text-white rounded-3xl p-4 shadow-2xl flex items-center justify-between pointer-events-auto border-4 border-white/20 backdrop-blur-md">
                            <div className="pl-2">
                                <p className="text-xs font-semibold text-bistro-300 uppercase tracking-widest mb-0.5">{Object.values(cart).reduce((a, b) => a + b, 0)} Items in Cart</p>
                                <p className="text-2xl font-bold">₹{total}</p>
                            </div>
                            <button
                                onClick={() => { setIsCheckoutOpen(true); setOrderState('checking_out'); }}
                                className="bg-white text-bistro-900 font-extrabold flex items-center gap-2 px-6 py-3.5 rounded-2xl hover:bg-bistro-50 transition-colors shadow-inner active:scale-95"
                            >
                                Checkout <ShoppingCart className="w-5 h-5" />
                            </button>
                        </div>
                    </div>
                )
            }

            {/* Checkout Modal overlay */}
            {
                isCheckoutOpen && (
                    <div className="fixed inset-0 bg-bistro-950/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-4">

                        <div className="bg-white w-full max-w-lg rounded-[2.5rem] p-6 shadow-2xl animate-slide-up flex flex-col max-h-[90vh]">

                            <div className="flex items-center mb-6 relative">
                                <button onClick={() => { setIsCheckoutOpen(false); setOrderState('browsing'); }} className="absolute left-0 p-2 bg-bistro-50 text-bistro-500 hover:text-bistro-900 rounded-full transition-colors">
                                    <ChevronLeft className="w-6 h-6" />
                                </button>
                                <h3 className="text-2xl font-bold text-center text-bistro-900 w-full tracking-tight">Payment Detail</h3>
                            </div>

                            <div className="bg-gray-50 rounded-2xl p-4 mb-6 relative overflow-y-auto hidden-scrollbar border border-gray-100 shadow-inner max-h-48">
                                {Object.entries(cart).map(([id, qty]) => {
                                    const i = MOCK_MENU.find(m => m.id === Number(id));
                                    return (
                                        <div key={id} className="flex justify-between py-2.5 border-b border-gray-200 last:border-0 items-center">
                                            <span className="text-bistro-800 font-medium">
                                                <span className="text-xs bg-gray-200 text-gray-700 px-1.5 py-0.5 rounded font-bold mr-2">{qty}x</span>
                                                {i.name}
                                            </span>
                                            <span className="font-bold text-bistro-900">₹{(i.price * qty)}</span>
                                        </div>
                                    )
                                })}
                            </div>

                            <div className="flex bg-gray-100 p-1.5 rounded-2xl mb-6">
                                <button
                                    onClick={() => setPaymentMode('full-upi')}
                                    className={`flex-1 py-2.5 font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 ${paymentMode === 'full-upi' ? 'bg-white shadow-sm text-bistro-900' : 'text-bistro-500 hover:text-bistro-800'}`}
                                >
                                    <CreditCard className="w-5 h-5" /> Full UPI
                                </button>
                                <button
                                    onClick={() => setPaymentMode('split')}
                                    className={`flex-1 py-3 font-bold rounded-xl text-sm transition-all flex items-center justify-center gap-2 ${paymentMode === 'split' ? 'bg-white shadow-sm text-bistro-900' : 'text-bistro-500 hover:text-bistro-800'}`}
                                >
                                    <Banknote className="w-5 h-5" /> Split Payment
                                </button>
                            </div>

                            {paymentMode === 'split' && (
                                <div className="mb-6 bg-orange-50 text-orange-900 p-5 rounded-2xl border border-orange-200 animate-slide-up">
                                    <label className="block text-sm font-bold mb-3 text-orange-800">Cash Received From Customer</label>
                                    <div className="relative">
                                        <span className="absolute inset-y-0 left-0 flex items-center pl-4 text-orange-500 font-bold text-lg">₹</span>
                                        <input
                                            type="number"
                                            value={cashAmountInput}
                                            onChange={(e) => setCashAmountInput(e.target.value)}
                                            placeholder="0"
                                            className="w-full pl-9 pr-4 py-3 rounded-xl border-2 border-orange-200 focus:outline-none focus:border-orange-500 focus:ring-4 focus:ring-orange-500/10 bg-white font-bold text-xl transition-all"
                                        />
                                    </div>
                                    <div className="flex justify-between mt-4 text-sm bg-white p-3 rounded-xl border border-orange-100">
                                        <div className="flex flex-col">
                                            <span className="text-gray-500 font-semibold mb-0.5">Total Bill</span>
                                            <span className="text-gray-400 line-through font-bold">₹{total}</span>
                                        </div>
                                        <div className="flex flex-col text-right">
                                            <span className="text-orange-600 font-bold mb-0.5">Remaining UPI due</span>
                                            <span className="text-2xl font-extrabold text-orange-700">₹{remainingUpi}</span>
                                        </div>
                                    </div>
                                </div>
                            )}

                            <div className="flex-1 flex flex-col items-center justify-center py-6 bg-gray-50 rounded-2xl mb-6 border border-gray-200">
                                <div className="w-40 h-40 bg-white p-4 rounded-xl shadow-md border border-gray-200 flex items-center justify-center overflow-hidden relative group cursor-pointer mb-3">
                                    {/* Decorative QR code placeholder for local preview */}
                                    <img src="https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=upi://pay?pa=bistro@demo&pn=Bistro&mc=0000&mode=02&purpose=00" alt="UPI QR" className="opacity-80 mix-blend-multiply group-hover:scale-105 transition-transform" />
                                    <div className="absolute inset-0 bg-bistro-900/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                                        <span className="bg-white px-3 py-1 rounded-full text-xs font-bold text-bistro-900 shadow-lg">Scan Now</span>
                                    </div>
                                </div>
                                <p className="text-xl font-black text-bistro-900">₹{paymentMode === 'split' ? remainingUpi : total}</p>
                                <p className="text-xs text-bistro-400 font-semibold uppercase tracking-wider mt-1">Accepts any UPI App</p>
                            </div>

                            <div className="mt-auto">
                                <button
                                    onClick={submitOrder}
                                    disabled={paymentMode === 'split' && cashAmount > total}
                                    className="w-full bg-bistro-900 hover:bg-bistro-800 text-white font-bold flex-1 py-4 text-xl rounded-2xl shadow-xl shadow-bistro-900/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-[0.98] outline-none"
                                >
                                    Confirm Payment & Order
                                </button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
}
