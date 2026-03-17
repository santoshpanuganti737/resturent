import { createClient } from '@supabase/supabase-js'

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// If we have actual keys, use the real client
export const supabase = (supabaseUrl && supabaseAnonKey)
    ? createClient(supabaseUrl, supabaseAnonKey)
    : createMockSupabase();

function createMockSupabase() {
    console.warn('Using MOCK Supabase Client for local simulation!');
    const listeners = [];
    const bc = new BroadcastChannel('mock_supabase_realtime');

    // Local state to simulate db
    let orders = JSON.parse(localStorage.getItem('mock_orders') || '[]');

    bc.onmessage = (e) => {
        listeners.forEach(l => l(e.data));
    };

    const persist = () => localStorage.setItem('mock_orders', JSON.stringify(orders));

    return {
        from: (table) => ({
            select: () => ({
                order: () => Promise.resolve({ data: orders, error: null }),
                eq: (col, val) => Promise.resolve({ data: orders.filter(o => o[col] === val), error: null })
            }),
            insert: (data) => {
                const newOrder = {
                    id: Math.random().toString(36).substring(7),
                    created_at: new Date().toISOString(),
                    status: 'pending',
                    ...data[0]
                };
                orders.push(newOrder);
                persist();
                bc.postMessage({ eventType: 'INSERT', new: newOrder });
                return Promise.resolve({ data: [newOrder], error: null });
            },
            update: (data) => ({
                eq: (col, val) => {
                    orders = orders.map(o => o[col] === val ? { ...o, ...data } : o);
                    persist();
                    const updatedOrder = orders.find(o => o[col] === val);
                    if (updatedOrder) bc.postMessage({ eventType: 'UPDATE', new: updatedOrder });
                    return Promise.resolve({ data: null, error: null });
                }
            })
        }),
        channel: (name) => ({
            on: (event, filter, callback) => {
                listeners.push((payload) => {
                    if (payload.eventType === filter.event || filter.event === '*') {
                        callback(payload);
                    }
                });
                return { subscribe: () => { } };
            }
        }),
        removeChannel: () => { }
    }
}
