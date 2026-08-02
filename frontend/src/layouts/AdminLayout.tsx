import React from 'react';
import { Link, Outlet, useLocation, Navigate } from 'react-router-dom';
import { LayoutDashboard, Flower, Tag, ClipboardList, Users, LogOut, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';
import logo from '../assets/Elven-Boutique-Logo.png';

const AdminLayout: React.FC = () => {
  const { user, loading, logout, isAdmin } = useAuth();
  const location = useLocation();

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

  const navItems = [
    { label: 'Dashboard', path: '/admin', icon: LayoutDashboard },
    { label: 'Products', path: '/admin/products', icon: Flower },
    { label: 'Categories', path: '/admin/categories', icon: Tag },
    { label: 'Orders', path: '/admin/orders', icon: ClipboardList },
    { label: 'Customers', path: '/admin/customers', icon: Users },
  ];

  return (
    <div className="min-h-screen flex bg-warmWhite">
      {/* Sidebar */}
      <aside className="w-64 bg-primary text-secondary flex flex-col border-r border-primary-dark shadow-soft">
        {/* Brand Header */}
        <div className="h-20 flex items-center px-6 border-b border-primary-light/40">
          <Link to="/" className="flex items-center space-x-3 group">
            <img
              src={logo}
              alt="Elven Boutique Logo"
              className="w-9 h-9 object-contain bg-white p-1.5 rounded-full shadow-sm border border-white/30 transition-transform duration-300 group-hover:scale-105"
            />
            <span className="text-md font-medium tracking-widest text-white font-serif">
              ELVEN ADMIN
            </span>
          </Link>
        </div>

        {/* Sidebar Nav */}
        <nav className="flex-grow py-6 px-4 space-y-2">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <Link
                key={item.path}
                to={item.path}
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

        {/* Sidebar Footer */}
        <div className="p-4 border-t border-primary-light/40 space-y-2">
          <Link
            to="/"
            className="flex items-center w-full px-4 py-2.5 rounded-xl text-xs font-medium text-accent-light hover:bg-primary-light/50 hover:text-white transition-all"
          >
            <ArrowLeft className="w-4 h-4 mr-2 shrink-0" />
            Back to Customer Site
          </Link>
          <button
            onClick={logout}
            className="flex items-center w-full px-4 py-2.5 rounded-xl text-xs font-medium text-accent-light hover:bg-mutedRed/25 hover:text-white transition-all text-left"
          >
            <LogOut className="w-4 h-4 mr-2 shrink-0" />
            Logout Session
          </button>
        </div>
      </aside>

      {/* Main Workspace */}
      <div className="flex-1 flex flex-col min-w-0 overflow-y-auto">
        {/* Top Header */}
        <header className="h-20 bg-white border-b border-secondary-dark flex items-center justify-between px-8 shrink-0">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-light">
              Management Portal
            </span>
            <h1 className="text-sm font-medium text-primary-dark">
              Welcome, {user.name}
            </h1>
          </div>
          <div className="flex items-center space-x-3">
            <span className="bg-accent/20 text-primary-dark text-xs px-3 py-1 rounded-full font-medium">
              Administrator
            </span>
          </div>
        </header>

        {/* Content Workspace */}
        <main className="flex-grow p-8">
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
