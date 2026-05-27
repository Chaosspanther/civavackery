import React, { useState, useEffect } from 'react';
import { AuthProvider } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import WhatsAppButton from './components/WhatsAppButton';
import Sidebar from './components/Sidebar';
import ProductGrid from './components/ProductGrid';
import CartSidebar from './components/CartSidebar';
import SyncSubscriber from './components/SyncSubscriber';
import AuthSection from './components/AuthSection';
import SubscribePromo from './components/SubscribePromo';
import FeedbackSection from './components/FeedbackSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import AdminPanel from './components/AdminPanel';
import { products, categories, materials, saleProducts } from './data/products';
import './App.css';

function App() {
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [activeMaterial, setActiveMaterial] = useState('Todos');
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isAdminView, setIsAdminView] = useState(false);

  useEffect(() => {
    const syncView = () => {
      setIsAdminView(window.location.hash.startsWith('#admin'));
    };
    syncView();
    window.addEventListener('hashchange', syncView);
    return () => window.removeEventListener('hashchange', syncView);
  }, []);

  return (
    <AuthProvider>
      <CartProvider>
        <SyncSubscriber />
        {isAdminView ? (
          <div className="app-container admin-view">
            <AdminPanel />
          </div>
        ) : (
        <div className="app-container">
          <Navbar />
          <CartSidebar />

          <main className="main-content">
            <Hero />

            <section id="catalogo" className="catalog-section">
              <div className="mobile-filter-toggle">
                <button
                  type="button"
                  className="btn-filter glass"
                  onClick={() => setIsMobileSidebarOpen(true)}
                >
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                  </svg>
                  Filtrar Productos
                </button>
              </div>

              <div className="catalog-layout">
                <Sidebar
                  categories={categories}
                  materials={materials}
                  saleProducts={saleProducts}
                  activeCategory={activeCategory}
                  setActiveCategory={setActiveCategory}
                  activeMaterial={activeMaterial}
                  setActiveMaterial={setActiveMaterial}
                  isMobileOpen={isMobileSidebarOpen}
                  closeMobileSidebar={() => setIsMobileSidebarOpen(false)}
                />

                <ProductGrid
                  products={products}
                  activeCategory={activeCategory}
                  activeMaterial={activeMaterial}
                />
              </div>
            </section>

            <AuthSection />
            <SubscribePromo />
            <FeedbackSection />
            <ContactSection />
          </main>

          <Footer />
          <WhatsAppButton />
        </div>
        )}
      </CartProvider>
    </AuthProvider>
  );
}

export default App;
