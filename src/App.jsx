import { Outlet } from 'react-router-dom';

function App() {
  return (
    <div className="min-h-screen">
      <header className="bg-white/80 backdrop-blur-md sticky top-0 z-50 border-b border-bistro-200">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="text-xl font-bold text-bistro-900 flex items-center gap-2">
            <span className="bg-bistro-900 text-white px-2 py-1 rounded-lg text-sm">B</span>
            Bistro
          </h1>
        </div>
      </header>
      <main className="max-w-7xl mx-auto p-4 pb-24">
        <Outlet />
      </main>
    </div>
  );
}

export default App;
