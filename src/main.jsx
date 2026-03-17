import React from 'react'
import ReactDOM from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import App from './App.jsx'
import MenuPage from './pages/MenuPage.jsx'
import KitchenDashboard from './pages/KitchenDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import TablesPage from './pages/TablesPage.jsx'
import './index.css'

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />}>
          <Route index element={<Navigate to="/menu?table=1" replace />} />
          <Route path="menu" element={<MenuPage />} />
          <Route path="kitchen" element={<KitchenDashboard />} />
          <Route path="admin" element={<AdminDashboard />} />
          <Route path="tables" element={<TablesPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </React.StrictMode>,
)
