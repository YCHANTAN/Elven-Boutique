import React from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ShoppingBag, User, Compass, ShoppingCart, LogOut } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import logo from '../assets/Elven-Boutique-Logo.png';

const CustomerLayout: React.FC = () => {
  const { cartCount, flyingParticles, removeParticle } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  return (
    <div className="min-h-screen flex flex-col bg-warmWhite">
      {/* Flying Cart Animation Overlay */}
      <AnimatePresence>
        {flyingParticles.map((particle) => (
          <motion.div
            key={particle.id}
            initial={{
              position: 'fixed',
              left: particle.startX,
              top: particle.startY,
              x: '-50%',
              y: '-50%',
              scale: 1,
              opacity: 1,
              zIndex: 9999,
            }}
            animate={{
              left: particle.targetX,
              top: particle.targetY,
              scale: 0.25,
              opacity: 0.6,
            }}
            exit={{ opacity: 0, scale: 0 }}
            transition={{
              duration: 0.65,
              ease: [0.16, 1, 0.3, 1],
            }}
            onAnimationComplete={() => removeParticle(particle.id)}
            className="pointer-events-none w-10 h-10 rounded-full border-2 border-primary bg-white shadow-premium overflow-hidden flex items-center justify-center"
          >
            {particle.image ? (
              <img src={particle.image} alt="" className="w-full h-full object-cover rounded-full" />
            ) : (
              <ShoppingBag className="w-5 h-5 text-primary" />
            )}
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Header / Navigation Bar */}
      <header className="sticky top-0 z-40 bg-white/80 backdrop-blur-md border-b border-secondary-dark/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <div className="flex-1 flex justify-start items-center">
              <Link to="/" className="flex items-center space-x-3 group">
                <img
                  src={logo}
                  alt="Elven Boutique Logo"
                  className="w-10 h-10 object-contain bg-white rounded-full p-1.5 shadow-sm border border-secondary-dark/60 transition-transform duration-300 group-hover:scale-105"
                />
                <span className="text-xl font-medium tracking-widest text-primary font-serif">
                  ELVEN BOUTIQUE
                </span>
              </Link>
            </div>

            {/* Navigation links */}
            <nav className="hidden md:flex space-x-10">
              <Link
                to="/"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive('/') ? 'text-primary border-b border-primary/40 pb-1' : 'text-text-light'
                }`}
              >
                Shop
              </Link>
              <Link
                to="/orders"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive('/orders') ? 'text-primary border-b border-primary/40 pb-1' : 'text-text-light'
                }`}
              >
                Track Order
              </Link>
              <Link
                to="/about"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive('/about') ? 'text-primary border-b border-primary/40 pb-1' : 'text-text-light'
                }`}
              >
                Our Story
              </Link>
            </nav>

            {/* Action Buttons */}
            <div className="flex-1 flex items-center justify-end space-x-6">
              {/* Shopping Cart */}
              <Link id="header-cart-icon" to="/cart" className="relative p-2 text-primary hover:text-primary-light transition-colors" aria-label="Shopping Cart">
                <ShoppingCart className="w-5 h-5 stroke-[1.8]" />
                {cartCount > 0 && (
                  <motion.span 
                    key={cartCount}
                    initial={{ scale: 1.6 }}
                    animate={{ scale: 1 }}
                    transition={{ type: 'spring', stiffness: 500, damping: 15 }}
                    className="absolute -top-1 -right-1 bg-primary text-secondary text-[10px] font-bold w-5 h-5 rounded-full flex items-center justify-center shadow-md border border-white"
                  >
                    {cartCount}
                  </motion.span>
                )}
              </Link>

              {/* Authentication */}
              {user ? (
                <div className="flex items-center space-x-4">
                  {isAdmin && (
                    <Link
                      to="/admin"
                      className="text-xs font-semibold text-primary hover:text-primary-light px-3 py-1.5 border border-primary/20 rounded-full transition-all"
                    >
                      Admin Panel
                    </Link>
                  )}
                  <div className="flex items-center space-x-1">
                    <span className="text-xs text-text-light font-medium hidden sm:inline">
                      {user.name.split(' ')[0]}
                    </span>
                    <button
                      onClick={logout}
                      className="p-2 text-text-light hover:text-danger transition-colors"
                      title="Logout"
                    >
                      <LogOut className="w-4 h-4 stroke-[1.8]" />
                    </button>
                  </div>
                </div>
              ) : (
                <Link
                  to="/login"
                  className="p-2 text-primary hover:text-primary-light transition-colors"
                  title="Login to Admin/Account"
                >
                  <User className="w-5 h-5 stroke-[1.8]" />
                </Link>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content Area */}
      <main className="flex-grow">
        <Outlet />
      </main>

      {/* Footer */}
      <Footer />
    </div>
  );
};

export default CustomerLayout;
