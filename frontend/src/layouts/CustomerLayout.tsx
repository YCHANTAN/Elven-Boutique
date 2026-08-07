import React, { useState } from 'react';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { ShoppingBag, User, ShoppingCart, LogOut, Menu, X, Flower, PackageCheck, Info, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import Footer from '../components/Footer';
import logo from '../assets/Elven-Boutique-Logo.png';

const CustomerLayout: React.FC = () => {
  const { cartCount, flyingParticles, removeParticle } = useCart();
  const { user, logout, isAdmin } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  const closeMobileMenu = () => setMobileMenuOpen(false);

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
      <header className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-secondary-dark/60">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16 sm:h-20">
            {/* Left Section: Mobile Menu Trigger + Brand Logo */}
            <div className="flex-1 flex items-center space-x-3">
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="p-2 text-primary hover:text-primary-light rounded-xl md:hidden transition-colors"
                aria-label="Toggle navigation menu"
              >
                {mobileMenuOpen ? <X className="w-6 h-6 stroke-[1.8]" /> : <Menu className="w-6 h-6 stroke-[1.8]" />}
              </button>

              <Link to="/" onClick={closeMobileMenu} className="flex items-center space-x-2.5 sm:space-x-3 group">
                <img
                  src={logo}
                  alt="Elven Boutique Logo"
                  className="w-9 h-9 sm:w-10 sm:h-10 object-contain bg-white rounded-full p-1 sm:p-1.5 shadow-xs border border-secondary-dark/60 transition-transform duration-300 group-hover:scale-105"
                />
                <div className="flex flex-col">
                  <span className="text-base sm:text-lg font-medium tracking-[0.18em] text-primary font-serif leading-tight">
                    ELVEN BOUTIQUE
                  </span>
                  <span className="text-[9px] sm:text-[10px] tracking-[0.2em] uppercase font-light text-text-light">
                    Boutique Flower Shop
                  </span>
                </div>
              </Link>
            </div>

            {/* Desktop Navigation links (Dead-centered) */}
            <nav className="hidden md:flex items-center justify-center space-x-8 lg:space-x-10 shrink-0">
              <Link
                to="/"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive('/') ? 'text-primary border-b-2 border-primary pb-1' : 'text-text-light'
                }`}
              >
                Shop
              </Link>
              <Link
                to="/orders"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive('/orders') ? 'text-primary border-b-2 border-primary pb-1' : 'text-text-light'
                }`}
              >
                Track Order
              </Link>
              <Link
                to="/about"
                className={`text-sm font-medium transition-colors hover:text-primary ${
                  isActive('/about') ? 'text-primary border-b-2 border-primary pb-1' : 'text-text-light'
                }`}
              >
                Our Story
              </Link>
            </nav>

            {/* Right Action Buttons */}
            <div className="flex-1 flex items-center justify-end space-x-2 sm:space-x-4">
              {/* Shopping Cart */}
              <Link id="header-cart-icon" to="/cart" onClick={closeMobileMenu} className="relative p-2 text-primary hover:text-primary-light transition-colors" aria-label="Shopping Cart">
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
                <div className="flex items-center space-x-2 sm:space-x-3">
                  {isAdmin && (
                    <Link
                      to="/admin"
                      onClick={closeMobileMenu}
                      className="inline-flex items-center space-x-1.5 text-xs font-semibold text-white bg-primary hover:bg-primary-light px-3 py-1.5 rounded-full shadow-xs transition-all"
                      title="Return to Admin Dashboard"
                    >
                      <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                      <span>Admin Dashboard</span>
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
                  onClick={closeMobileMenu}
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

      {/* Mobile Drawer Overlay */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <>
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={closeMobileMenu}
              className="fixed inset-0 z-40 bg-primary-dark/40 backdrop-blur-xs md:hidden"
            />

            {/* Mobile Side Menu */}
            <motion.div
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="fixed top-0 left-0 bottom-0 z-50 w-4/5 max-w-xs bg-white border-r border-secondary-dark shadow-premium flex flex-col justify-between p-6 md:hidden"
            >
              <div className="space-y-6">
                {/* Header inside drawer */}
                <div className="flex items-center justify-between pb-4 border-b border-secondary-dark">
                  <div className="flex items-center space-x-3">
                    <img src={logo} alt="Elven Logo" className="w-8 h-8 object-contain bg-white rounded-full p-1 border border-secondary-dark/60" />
                    <div>
                      <span className="font-serif font-medium text-primary text-sm tracking-[0.15em] block leading-tight">ELVEN BOUTIQUE</span>
                      <span className="text-[9px] tracking-[0.2em] font-light uppercase text-text-light block">Boutique Flower Shop</span>
                    </div>
                  </div>
                  <button onClick={closeMobileMenu} className="p-1.5 text-text-light hover:text-primary rounded-lg">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Mobile Links */}
                <nav className="space-y-2">
                  <Link
                    to="/"
                    onClick={closeMobileMenu}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive('/') ? 'bg-primary/10 text-primary font-semibold' : 'text-text-light hover:bg-warmWhite'
                    }`}
                  >
                    <Flower className="w-4 h-4 text-primary" />
                    <span>Shop Flowers</span>
                  </Link>

                  <Link
                    to="/orders"
                    onClick={closeMobileMenu}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive('/orders') ? 'bg-primary/10 text-primary font-semibold' : 'text-text-light hover:bg-warmWhite'
                    }`}
                  >
                    <PackageCheck className="w-4 h-4 text-primary" />
                    <span>Track Order</span>
                  </Link>

                  <Link
                    to="/about"
                    onClick={closeMobileMenu}
                    className={`flex items-center space-x-3 px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive('/about') ? 'bg-primary/10 text-primary font-semibold' : 'text-text-light hover:bg-warmWhite'
                    }`}
                  >
                    <Info className="w-4 h-4 text-primary" />
                    <span>Our Story</span>
                  </Link>

                  <Link
                    to="/cart"
                    onClick={closeMobileMenu}
                    className={`flex items-center justify-between px-4 py-3 rounded-xl text-sm font-medium transition-all ${
                      isActive('/cart') ? 'bg-primary/10 text-primary font-semibold' : 'text-text-light hover:bg-warmWhite'
                    }`}
                  >
                    <div className="flex items-center space-x-3">
                      <ShoppingCart className="w-4 h-4 text-primary" />
                      <span>Shopping Cart</span>
                    </div>
                    {cartCount > 0 && (
                      <span className="bg-primary text-secondary text-xs px-2 py-0.5 rounded-full font-bold">
                        {cartCount}
                      </span>
                    )}
                  </Link>
                </nav>
              </div>

              {/* Drawer Footer */}
              <div className="pt-6 border-t border-secondary-dark space-y-3">
                {user && isAdmin && (
                  <Link
                    to="/admin"
                    onClick={closeMobileMenu}
                    className="flex items-center space-x-2 text-xs font-semibold text-primary bg-accent/20 px-4 py-2.5 rounded-xl hover:bg-accent/30 transition-all"
                  >
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>Access Admin Portal</span>
                  </Link>
                )}

                {user ? (
                  <div className="flex items-center justify-between text-xs text-text-light pt-1">
                    <span>Signed in as <strong className="text-primary">{user.name.split(' ')[0]}</strong></span>
                    <button onClick={() => { logout(); closeMobileMenu(); }} className="text-danger hover:underline">
                      Log out
                    </button>
                  </div>
                ) : (
                  <Link
                    to="/login"
                    onClick={closeMobileMenu}
                    className="btn-secondary w-full py-2.5 text-xs text-center flex items-center justify-center space-x-2"
                  >
                    <User className="w-4 h-4" />
                    <span>Sign In to Account</span>
                  </Link>
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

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
