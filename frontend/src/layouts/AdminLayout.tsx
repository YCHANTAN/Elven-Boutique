import React, { useState } from 'react';
import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Flower, Tag, ClipboardList, Users, LogOut, ArrowLeft, Menu, X, Shield } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/Elven-Boutique-Logo.png';

const AdminLayout: React.FC = () => {
  const { user, loading, logout, isAdmin } = useAuth();
  const location = useLocation();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-warmWhite">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-text-light font-medium">Verifying credentials...</p>
        </div>
      </div>
    );
  }

  // Auth block: if not logged in or not admin, redirect to login
  if (!user || !isAdmin) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  const isActive = (path: string) => {
    if (path === '/admin') {
      return location.pathname === '/admin';
    }
    return location.pathname.startsWith(path);
  };

  const closeMobileNav = () => setMobileNavOpen(false);

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: Flower },
    { label: 'Categories', path: '/admin/categories', icon: Tag },
    { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
    { label: 'Customers', path: '/admin/customers', icon: Users },
  ];

  const SidebarContent = () => (
    <div className="h-full flex flex-col justify-between">
      {/* Brand Header */}
      <div>
        <div className="h-16 sm:h-20 flex items-center justify-between px-6 border-b border-primary-light/40">
          <Link to="/" onClick={closeMobileNav} className="flex items-center space-x-3 group">
            <img
              src={logo}
              alt="Elven Boutique Logo"
              className="w-8 h-8 sm:w-9 sm:h-9 object-contain bg-white p-1.5 rounded-full shadow-xs border border-white/30 transition-transform duration-300 group-hover:scale-105"
            />
            <div className="flex flex-col">
              <span className="text-sm sm:text-base font-medium tracking-[0.18em] text-white font-serif leading-tight">
                ELVEN BOUTIQUE
              </span>
              <span className="text-[9px] tracking-[0.2em] font-light uppercase text-accent-light">
                Flower Shop Admin
              </span>
            </div>
          </Link>
          <button onClick={closeMobileNav} className="lg:hidden text-accent-light hover:text-white p-1">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Sidebar Nav */}
        <nav className="py-6 px-4 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileNav}
                className={`flex items-center px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                  active
                    ? 'bg-accent text-primary-dark shadow-sm font-semibold'
                    : 'text-accent-light hover:bg-primary-light/50 hover:text-white'
                }`}
              >
                <Icon className="w-4.5 h-4.5 mr-3 stroke-[1.8] shrink-0" />
                {item.label}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Sidebar Footer */}
      <div className="p-4 border-t border-primary-light/40 space-y-2">
        <Link
          to="/"
          onClick={closeMobileNav}
          className="flex items-center w-full px-4 py-2.5 rounded-xl text-xs font-medium text-accent-light hover:bg-primary-light/50 hover:text-white transition-all"
        >
          <ArrowLeft className="w-4 h-4 mr-2 shrink-0" />
          Back to Customer Site
        </Link>
        <button
          onClick={() => { logout(); closeMobileNav(); }}
          className="flex items-center w-full px-4 py-2.5 rounded-xl text-xs font-medium text-accent-light hover:bg-mutedRed/25 hover:text-white transition-all text-left"
        >
          <LogOut className="w-4 h-4 mr-2 shrink-0" />
          Logout Session
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-warmWhite flex flex-col lg:flex-row">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex w-64 bg-primary text-secondary flex-col border-r border-primary-dark shadow-soft fixed inset-y-0 z-30">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileNavOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobileNav}
              className="fixed inset-0 z-40 bg-primary-dark/40 backdrop-blur-xs lg:hidden"
            />
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-4/5 max-w-xs bg-primary text-secondary lg:hidden shadow-premium"
            >
              <SidebarContent />
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-64">
        {/* Top Header */}
        <header className="h-16 sm:h-20 bg-white border-b border-secondary-dark flex items-center justify-between px-4 sm:px-8 shrink-0 sticky top-0 z-20">
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setMobileNavOpen(true)}
              className="lg:hidden p-2 text-primary hover:text-primary-light rounded-xl transition-colors"
              aria-label="Open management menu"
            >
              <Menu className="w-5 h-5 stroke-[1.8]" />
            </button>
            <div>
              <span className="text-[10px] sm:text-xs font-semibold uppercase tracking-wider text-text-light block">
                Management Portal
              </span>
              <h1 className="text-xs sm:text-sm font-medium text-primary-dark truncate">
                Welcome, {user.name}
              </h1>
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-3">
            <span className="bg-accent/20 text-primary-dark text-[11px] sm:text-xs px-2.5 sm:px-3 py-1 rounded-full font-medium inline-flex items-center">
              <Shield className="w-3 h-3 mr-1 text-primary hidden sm:inline" />
              Administrator
            </span>
          </div>
        </header>

        {/* Content Workspace */}
        <main className="flex-grow p-4 sm:p-6 lg:p-8">
          <motion.div 
            key={location.pathname}
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.25 }}
            className="max-w-7xl mx-auto"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
