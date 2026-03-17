import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { Clock, CheckCircle2, ChevronRight, Check } from 'lucide-react';

export default function KitchenDashboard() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchOrders();

        const channel = supabase.channel('orders')
            .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, payload => {
                if (payload.eventType === 'INSERT') {
                    setOrders(prev => [...prev, payload.new]);
                } else if (payload.eventType === 'UPDATE') {
                    setOrders(prev => prev.map(o => o.id === payload.new.id ? payload.new : o));
                }
            })
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, []);

    const fetchOrders = async () => {
        // For MVP, we'll fetch all orders. In reality you'd filter by status.
        const { data } = await supabase.from('orders').select().order('created_at', { ascending: false });
        setOrders(data || []);
        setLoading(false);
    };

    const updateStatus = async (id, status) => {
        // Optimistic update
        setOrders(prev => prev.map(o => o.id === id ? { ...o, status } : o));
        await supabase.from('orders').update({ status }).eq('id', id);
    };

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-bistro-50 text-bistro-900 animate-pulse-subtle">
            <h2 className="text-2xl font-bold">Kitchen Init...</h2>
        </div>
    );

    const pendingOrders = orders.filter(o => o.status === 'pending');
    const preparingOrders = orders.filter(o => o.status === 'preparing');
    const completedOrders = orders.filter(o => ['ready', 'served', 'paid'].includes(o.status));

    const OrderCard = ({ order, actions }) => {
        const timeAgo = Math.floor((new Date() - new Date(order.created_at || new Date())) / 60000);
        const payment = order.payment_breakdown;

        return (
            <div className="glass-card p-6 mb-4 animate-slide-up flex flex-col border-l-4" style={{ borderLeftColor: order.status === 'pending' ? '#f43f5e' : order.status === 'preparing' ? '#eab308' : '#22c55e' }}>
                <div className="flex justify-between items-start mb-4">
                    <div>
                        <span className="bg-bistro-900 text-white text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider mb-2 inline-block">Table {order.table_number}</span>
                        <span className="text-xs text-bistro-500 font-medium ml-3 flex items-center gap-1 inline-flex">
                            <Clock className="w-3 h-3" /> {timeAgo < 1 ? 'Just now' : `${timeAgo}m ago`}
                        </span>
                        <div className="text-sm border border-bistro-200 mt-2 px-3 py-1 bg-white rounded flex gap-4 text-bistro-700 font-medium font-mono">
                            <span>Total: ₹{Number(order.total_amount).toFixed(2)}</span>
                            {payment?.type === 'split' ? (
                                <span className="text-accent-600 font-bold ml-auto bg-accent-50 px-2 rounded">
                                    Split (C: ₹{payment.cash_amount} / U: ₹{payment.upi_amount})
                                </span>
                            ) : (
                                <span className="text-green-600 font-bold ml-auto bg-green-50 px-2 rounded">UPI: ₹{Number(order.total_amount).toFixed(2)}</span>
                            )}
                        </div>
                    </div>
                    <p className="text-xs font-bold uppercase text-bistro-400">#{order.id.toString().substring(0, 6)}</p>
                </div>

                <div className="flex-1 bg-bistro-50 rounded-xl p-4 mb-4 font-medium text-bistro-800 tracking-tight">
                    {order.items?.map((item, idx) => (
                        <div key={idx} className="flex justify-between border-b border-bistro-100 last:border-0 py-2">
                            <span><span className="font-bold text-bistro-900 border border-bistro-200 bg-white rounded min-w-6 inline-block text-center mr-2">{item.quantity}</span> x {item.name}</span>
                        </div>
                    ))}
                </div>

                {actions}
            </div>
        );
    };

    return (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 p-4 h-[calc(100vh-80px)] overflow-hidden">

            {/* Pending Column */}
            <div className="bg-white/50 backdrop-blur-md rounded-3xl p-6 border border-bistro-200 shadow-xl overflow-hidden flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-xl flex items-center gap-2 text-accent-600">
                        <span className="w-3 h-3 rounded-full bg-accent-500 animate-pulse"></span>
                        Pending
                    </h3>
                    <span className="bg-accent-100 text-accent-700 font-bold w-8 h-8 rounded-full flex items-center justify-center shadow-inner">{pendingOrders.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto pr-2 pb-20">
                    {pendingOrders.length === 0 && <p className="text-center text-bistro-400 font-medium py-10">No pending orders</p>}
                    {pendingOrders.map(order => (
                        <OrderCard key={order.id} order={order} actions={
                            <button
                                onClick={() => updateStatus(order.id, 'preparing')}
                                className="w-full bg-accent-50 text-accent-600 hover:bg-accent-500 hover:text-white font-bold py-3 rounded-xl transition-all border border-accent-200 flex items-center justify-center gap-2 group shadow-sm hover:shadow"
                            >
                                Approve <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                            </button>
                        } />
                    ))}
                </div>
            </div>

            {/* Preparing Column */}
            <div className="bg-white/50 backdrop-blur-md rounded-3xl p-6 border border-bistro-200 shadow-xl overflow-hidden flex flex-col">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-xl flex items-center gap-2 text-yellow-600">
                        <Clock className="w-5 h-5 text-yellow-500" /> Preparing
                    </h3>
                    <span className="bg-yellow-100 text-yellow-700 font-bold w-8 h-8 rounded-full flex items-center justify-center shadow-inner">{preparingOrders.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto pr-2 pb-20">
                    {preparingOrders.length === 0 && <p className="text-center text-bistro-400 font-medium py-10">Nothing preparing</p>}
                    {preparingOrders.map(order => (
                        <OrderCard key={order.id} order={order} actions={
                            <button
                                onClick={() => updateStatus(order.id, 'ready')}
                                className="w-full bg-yellow-500 text-white hover:bg-yellow-600 font-bold py-3 rounded-xl transition-all border border-yellow-600 flex items-center justify-center gap-2 group shadow-md hover:shadow-lg"
                            >
                                <Check className="w-5 h-5" /> Mark Ready
                            </button>
                        } />
                    ))}
                </div>
            </div>

            {/* Ready / Completed Column */}
            <div className="bg-white/50 backdrop-blur-md rounded-3xl p-6 border border-bistro-200 shadow-xl overflow-hidden flex flex-col opacity-90">
                <div className="flex justify-between items-center mb-6">
                    <h3 className="font-bold text-xl flex items-center gap-2 text-green-600">
                        <CheckCircle2 className="w-5 h-5 text-green-500" /> Ready
                    </h3>
                    <span className="bg-green-100 text-green-700 font-bold w-8 h-8 rounded-full flex items-center justify-center shadow-inner">{completedOrders.length}</span>
                </div>
                <div className="flex-1 overflow-y-auto pr-2 pb-20">
                    {completedOrders.length === 0 && <p className="text-center text-bistro-400 font-medium py-10">No completed orders</p>}
                    {completedOrders.map(order => (
                        <OrderCard key={order.id} order={order} actions={
                            <div className="w-full bg-green-50 text-green-600 border border-green-200 font-bold py-2 rounded-xl text-center flex items-center justify-center gap-2 cursor-default shrink-0 mt-auto">
                                <CheckCircle2 className="w-4 h-4" /> Ready for Pickup
                            </div>
                        } />
                    ))}
                </div>
            </div>

        </div>
    );
}
