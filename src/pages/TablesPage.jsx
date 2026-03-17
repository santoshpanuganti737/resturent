import React from 'react';
import { QrCode, Printer } from 'lucide-react';

export default function TablesPage() {
    const floors = [
        { title: 'Floor 1', tables: Array.from({ length: 8 }, (_, i) => i + 1) },
        { title: 'Floor 2', tables: Array.from({ length: 8 }, (_, i) => i + 9) },
        { title: 'Floor 3', tables: Array.from({ length: 8 }, (_, i) => i + 17) }
    ];

    // Gets the base URL where the app is being hosted, falling back to localhost for development
    const baseUrl = window.location.origin;

    return (
        <div className="p-4 max-w-7xl mx-auto space-y-8 animate-fade-in relative pb-12">
            <div className="flex items-center justify-between mb-8">
                <div>
                    <h2 className="text-3xl font-bold text-bistro-900">Table QR Codes</h2>
                    <p className="text-bistro-500 font-medium mt-1">Print these and place them on your tables</p>
                </div>
                <button
                    onClick={() => window.print()}
                    className="bg-bistro-900 text-white px-4 py-2 rounded-xl text-sm font-bold flex items-center gap-2 hover:bg-bistro-800 transition-colors shadow-sm cursor-pointer"
                >
                    <Printer className="w-4 h-4" /> Print QRs
                </button>
            </div>

            {floors.map(floor => (
                <div key={floor.title} className="mb-12">
                    <h3 className="text-2xl font-bold text-bistro-800 border-b-2 border-bistro-200 pb-2 mb-6">{floor.title}</h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {floor.tables.map(table => {
                            const menuUrl = `${baseUrl}/menu?table=${table}`;
                            // Using a free, reliable QR code generation API for the MVP
                            const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(menuUrl)}&margin=10`;

                            return (
                                <div key={table} className="bg-white rounded-3xl p-6 border border-bistro-200 shadow-md flex flex-col items-center text-center transform hover:-translate-y-1 transition-transform duration-300">
                                    <div className="w-12 h-12 bg-accent-100 rounded-full flex items-center justify-center text-accent-600 mb-4">
                                        <QrCode className="w-6 h-6" />
                                    </div>

                                    <h3 className="text-xl font-bold text-bistro-900 mb-1">Table {table}</h3>
                                    <p className="text-xs text-bistro-500 mb-6 h-8 overflow-hidden">Scan to browse the menu and order automatically.</p>

                                    <div className="border-2 border-dashed border-bistro-200 p-2 rounded-2xl bg-bistro-50 mb-4 relative group flex justify-center">
                                        <img src={qrUrl} alt={`QR Code for Table ${table}`} className="w-[120px] h-[120px] object-cover mix-blend-multiply transition-opacity duration-300 group-hover:opacity-90" />
                                        <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                                            <div className="bg-bistro-900 text-white text-[10px] font-bold py-1 px-2 rounded-full">Scan to Test</div>
                                        </div>
                                    </div>

                                    <div className="bg-bistro-50 px-3 py-1.5 rounded-lg border border-bistro-100 w-full overflow-hidden text-ellipsis whitespace-nowrap">
                                        <a href={menuUrl} target="_blank" rel="noopener noreferrer" className="text-[10px] font-mono text-bistro-600 hover:text-accent-600 transition-colors">
                                            {menuUrl}
                                        </a>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                </div>
            ))}

            {/* Print-only styles injected in the component to hide non-QR elements when printing */}
            <style dangerouslySetInnerHTML={{
                __html: `
        @media print {
          body { background: white; }
          header, button { display: none !important; }
          main { padding: 0; }
          .shadow-xl { box-shadow: none !important; }
          .transform { transform: none !important; }
          /* Add page breaks so each QR could ideally print cleanly */
          .grid > div { page-break-inside: avoid; margin-bottom: 2rem; }
        }
      `}} />
        </div>
    );
}
