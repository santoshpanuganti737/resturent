import { useState, useEffect, useMemo } from 'react';
import { supabase } from '../lib/supabase';
import { LayoutGrid, Banknote, Clock, TrendingUp, DollarSign, Users, Search, Target, Layers } from 'lucide-react';
import floorplanImg from '../assets/floorplan8.png';

export default function AdminDashboard() {
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [selectedFloor, setSelectedFloor] = useState(1);

    useEffect(() => {
        fetchOrders();

        const channel = supabase.channel('admin_orders')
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
        // Fetch today's orders
        const { data } = await supabase.from('orders').select().order('created_at', { ascending: false });
        setOrders(data || []);
        setLoading(false);
    };

    // --- Analytics Derivations ---

    // 1. Total Revenue
    const totalRevenue = useMemo(() => {
        return orders.reduce((sum, order) => sum + Number(order.total_amount), 0);
    }, [orders]);

    // Gross profit (assuming ~30% margin for demo)
    const grossProfit = totalRevenue * 0.3;

    // 2. Kitchen Activity (Pending + Preparing)
    const activeOrders = orders.filter(o => ['pending', 'preparing'].includes(o.status)).length;

    // 3. Live Tables (Group by table, calculate time spent)
    const tables = useMemo(() => {
        const TABLES_PER_FLOOR = 8;
        const floorBase = (selectedFloor - 1) * 8;

        const tableMap = new Map();
        for (let i = 1; i <= TABLES_PER_FLOOR; i++) {
            const tableId = floorBase + i;
            tableMap.set(tableId, { id: tableId, orders: [], status: 'available', totalSpent: 0, firstOrderTime: null });
        }

        orders.forEach(order => {
            const tableId = order.table_number;
            // Only process orders that belong to the selected floor
            if (tableId > floorBase && tableId <= floorBase + TABLES_PER_FLOOR) {
                const t = tableMap.get(tableId);
                t.orders.push(order);
                t.totalSpent += Number(order.total_amount);

                const orderDate = new Date(order.created_at);
                if (!t.firstOrderTime || orderDate < t.firstOrderTime) t.firstOrderTime = orderDate;

                if (['pending', 'preparing', 'ready'].includes(order.status)) {
                    t.status = 'busy';
                }
            }
        });

        return Array.from(tableMap.values()).sort((a, b) => a.id - b.id);
    }, [orders, selectedFloor]);

    // 4. Most popular items
    const popularItems = useMemo(() => {
        const counts = {};
        orders.forEach(o => {
            o.items?.forEach(i => {
                counts[i.name] = (counts[i.name] || 0) + i.quantity;
            });
        });
        return Object.entries(counts).sort((a, b) => b[1] - a[1]).slice(0, 5);
    }, [orders]);

    // Floorplan coordinates for 8 tables based on generated generic image
    const tablePositions = {
        1: { top: '30%', left: '26%' },
        2: { top: '30%', left: '46%' },
        3: { top: '30%', left: '60%' },
        4: { top: '48%', left: '26%' },
        5: { top: '48%', left: '46%' },
        6: { top: '48%', left: '60%' },
        7: { top: '65%', left: '26%' },
        8: { top: '65%', left: '46%' }
    };

    // Filter tables based on search
    const filteredTables = useMemo(() => {
        if (!searchQuery) return tables;
        return tables.filter(t => t.id.toString().includes(searchQuery));
    }, [tables, searchQuery]);

    if (loading) return (
        <div className="flex h-screen items-center justify-center bg-bistro-50 text-bistro-900 animate-pulse-subtle">
            <h2 className="text-2xl font-bold">Loading Analytics...</h2>
        </div>
    );

    return (
        <div className="p-4 max-w-7xl mx-auto space-y-6 animate-fade-in">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-bistro-900">Admin Dashboard</h2>
                    <p className="text-bistro-500 font-medium mt-1">Real-time revenue & operations overview</p>
                </div>
                <div className="bg-white/80 border border-bistro-200 px-4 py-2 rounded-xl text-sm font-bold text-bistro-700 shadow-sm flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span> Live
                </div>
            </div>

            {/* Top Stats Row */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

                <div className="glass-card p-6 flex items-center gap-4 border-t-4 border-t-accent-500">
                    <div className="bg-accent-100 p-3 rounded-xl text-accent-600">
                        <DollarSign className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-bistro-500">Total Revenue</p>
                        <p className="text-2xl font-bold text-bistro-900">₹{totalRevenue.toFixed(2)}</p>
                    </div>
                </div>

                <div className="glass-card p-6 flex items-center gap-4 border-t-4 border-t-green-500">
                    <div className="bg-green-100 p-3 rounded-xl text-green-600">
                        <TrendingUp className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-bistro-500">Gross Profit (Est)</p>
                        <p className="text-2xl font-bold text-bistro-900">₹{grossProfit.toFixed(2)}</p>
                    </div>
                </div>

                <div className="glass-card p-6 flex items-center gap-4 border-t-4 border-t-yellow-500">
                    <div className="bg-yellow-100 p-3 rounded-xl text-yellow-600">
                        <Users className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-bistro-500">Total Orders</p>
                        <p className="text-2xl font-bold text-bistro-900">{orders.length}</p>
                    </div>
                </div>

                <div className="glass-card p-6 flex items-center gap-4 border-t-4 border-t-blue-500">
                    <div className="bg-blue-100 p-3 rounded-xl text-blue-600">
                        <LayoutGrid className="w-8 h-8" />
                    </div>
                    <div>
                        <p className="text-sm font-medium text-bistro-500">Active Kitchen Orders</p>
                        <p className="text-2xl font-bold text-bistro-900">{activeOrders}</p>
                    </div>
                </div>

            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">

                {/* Live Tables Column */}
                <div className="lg:col-span-2 glass-card p-6 flex flex-col">
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="text-xl font-bold text-bistro-900 flex items-center gap-2">
                            <Layers className="w-5 h-5 text-bistro-500" /> Live Tables
                        </h3>

                        <div className="flex bg-bistro-100 p-1 rounded-xl mx-4">
                            {[1, 2, 3].map(floor => (
                                <button
                                    key={floor}
                                    onClick={() => setSelectedFloor(floor)}
                                    className={`px-4 py-1.5 rounded-lg text-sm font-bold transition-all ${selectedFloor === floor ? 'bg-white text-bistro-900 shadow-sm transform scale-[1.02]' : 'text-bistro-500 hover:text-bistro-700'}`}
                                >
                                    Floor {floor}
                                </button>
                            ))}
                        </div>

                        <div className="relative">
                            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-bistro-400" />
                            <input
                                type="text"
                                value={searchQuery}
                                onChange={e => setSearchQuery(e.target.value)}
                                placeholder="Search Table..."
                                className="pl-9 pr-4 py-2 bg-bistro-50 border border-bistro-200 rounded-lg text-sm focus:outline-none focus:border-accent-500 focus:ring-1 focus:ring-accent-500 transition-all w-48"
                            />
                        </div>
                    </div>

                    {/* Visual Floorplan View */}
                    <div className="w-full bg-white rounded-2xl border border-bistro-100 p-2 mb-6 relative overflow-hidden shadow-sm aspect-square max-h-[400px] mx-auto hidden md:block group">
                        <div className="absolute inset-0 bg-bistro-900/5 z-0"></div>
                        <img src={floorplanImg} alt="Restaurant Floorplan" className="w-full h-full object-contain relative z-10 mix-blend-multiply opacity-80 pointer-events-none" />

                        {/* Overlay Table Status dots */}
                        {tables.map(table => {
                            const relativeIndex = table.id - ((selectedFloor - 1) * 8);
                            const pos = tablePositions[relativeIndex];
                            if (!pos) return null;

                            const isSearched = searchQuery && table.id.toString() === searchQuery;
                            const pulseClass = table.status === 'busy' ? 'animate-pulse' : '';
                            const bgclass = table.status === 'busy' ? 'bg-accent-500 shadow-[0_0_15px_rgba(244,63,94,0.6)]' : 'bg-green-500 opacity-60';
                            const ringClass = isSearched ? 'ring-4 ring-blue-500 ring-offset-2' : 'ring-2 ring-white/50';

                            return (
                                <div
                                    key={`fp-${table.id}`}
                                    style={{ top: pos.top, left: pos.left }}
                                    className={`absolute z-20 w-12 h-12 -ml-6 -mt-6 rounded-full flex items-center justify-center text-white font-bold text-lg transition-all duration-500 ${bgclass} ${pulseClass} ${ringClass}`}
                                >
                                    {table.id}
                                </div>
                            );
                        })}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 flex-1 pr-2 pb-6 overflow-y-auto max-h-[600px] hidden-scrollbar">
                        {filteredTables.map(table => {
                            const durationMs = table.firstOrderTime ? (new Date() - table.firstOrderTime) : 0;
                            const minutesSpent = Math.floor(durationMs / 60000);

                            const closeTable = async () => {
                                for (let order of table.orders) {
                                    await supabase.from('orders').update({ status: 'paid' }).eq('id', order.id);
                                }
                            };

                            return (
                                <div key={table.id} className={`p-4 rounded-2xl border transition-all ${table.status === 'busy' ? 'bg-white border-accent-200 shadow-md transform hover:-translate-y-1' : 'bg-bistro-50 border-bistro-200 shadow-sm'}`}>
                                    <div className="flex justify-between items-center mb-3">
                                        <span className={`text-sm font-bold px-2 py-1 rounded-md ${table.status === 'busy' ? 'bg-accent-100 text-accent-700' : 'bg-bistro-200 text-bistro-700'}`}>
                                            Table {table.id}
                                        </span>
                                        <span className={`text-xs font-bold uppercase ${table.status === 'busy' ? 'text-accent-500' : 'text-bistro-400'}`}>
                                            {table.status}
                                        </span>
                                    </div>

                                    <div className="space-y-2 mt-4">
                                        <div className="flex justify-between text-sm font-medium">
                                            <span className="text-bistro-500 flex items-center gap-1"><Clock className="w-4 h-4" /> Time</span>
                                            <span className={`font-bold ${table.status === 'busy' ? 'text-bistro-900' : 'text-bistro-400'}`}>{table.status === 'busy' ? `${minutesSpent}m` : '-'}</span>
                                        </div>
                                        <div className="flex justify-between text-sm font-medium">
                                            <span className="text-bistro-500 flex items-center gap-1"><Banknote className="w-4 h-4" /> Bill</span>
                                            <span className={`font-bold ${table.status === 'busy' ? 'text-bistro-900' : 'text-bistro-400'}`}>₹{table.totalSpent.toFixed(2)}</span>
                                        </div>
                                    </div>

                                    {table.status === 'busy' && (
                                        <button
                                            onClick={closeTable}
                                            className="mt-4 w-full bg-bistro-100 hover:bg-bistro-900 hover:text-white text-bistro-700 transition-colors font-bold py-2 rounded-xl text-sm"
                                        >
                                            Close Table
                                        </button>
                                    )}
                                </div>
                            );
                        })}
                        {filteredTables.length === 0 && <p className="text-bistro-500 text-sm italic col-span-full">No active table sessions today.</p>}
                    </div>
                </div>
                {/* Analytics Column */}
                <div className="glass-card p-6 flex flex-col">
                    <h3 className="text-xl font-bold text-bistro-900 mb-6 flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-bistro-500" /> Daily Top Items
                    </h3>
                    <div className="flex-1 space-y-4">
                        {popularItems.map(([name, qty], idx) => (
                            <div key={name} className="flex items-center justify-between p-3 bg-white border border-bistro-100 rounded-xl">
                                <div className="flex items-center gap-3">
                                    <div className="w-8 h-8 rounded-full bg-bistro-100 flex items-center justify-center font-bold text-bistro-700 text-xs">#{idx + 1}</div>
                                    <span className="font-semibold text-bistro-800">{name}</span>
                                </div>
                                <span className="text-sm font-bold bg-accent-50 text-accent-600 px-2 py-1 rounded-md">{qty} x</span>
                            </div>
                        ))}
                        {popularItems.length === 0 && <p className="text-bistro-500 text-sm italic">Nothing sold yet.</p>}
                    </div>
                </div>

            </div>
        </div>
    );
}
