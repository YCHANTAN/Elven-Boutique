import React from 'react';
import { Link } from 'react-router-dom';
import logo from '../assets/Elven-Boutique-Logo.png';

const Footer: React.FC = () => {
  return (
    <footer className="bg-primary text-secondary border-t border-primary-dark">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
          {/* Brand Info */}
          <div className="space-y-3 sm:space-y-4 col-span-1 sm:col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center space-x-3 group">
              <img
                src={logo}
                alt="Elven Boutique Logo"
                className="w-9 h-9 sm:w-10 sm:h-10 object-contain bg-white p-1.5 rounded-full shadow-xs border border-white/30"
              />
              <div className="flex flex-col">
                <span className="text-lg sm:text-xl font-medium tracking-[0.15em] text-white font-serif leading-tight">
                  ELVEN BOUTIQUE
                </span>
                <span className="text-[10px] tracking-[0.2em] font-light uppercase text-accent-light">
                  Boutique Flower Shop
                </span>
              </div>
            </Link>
            <p className="text-xs sm:text-sm text-accent-light font-light leading-relaxed max-w-xs">
              Handcrafted bouquets, fresh seasonal blooms, and bespoke floral arrangements.
            </p>
          </div>

          {/* Categories */}
          <div>
            <h3 className="text-xs sm:text-sm font-semibold tracking-wider text-white uppercase mb-3 sm:mb-4">Collections</h3>
            <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-accent-light font-light">
              <li><Link to="/?category=Roses" className="hover:text-white transition-colors">Fresh Roses</Link></li>
              <li><Link to="/?category=Tulips" className="hover:text-white transition-colors">Spring Tulips</Link></li>
              <li><Link to="/?category=Lilies" className="hover:text-white transition-colors">Elegant Lilies</Link></li>
              <li><Link to="/?category=Mixed+Bouquets" className="hover:text-white transition-colors">Mixed Bouquets</Link></li>
            </ul>
          </div>

          {/* Customer Care */}
          <div>
            <h3 className="text-xs sm:text-sm font-semibold tracking-wider text-white uppercase mb-3 sm:mb-4">Customer Care</h3>
            <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-accent-light font-light">
              <li><Link to="/about" className="hover:text-white transition-colors">Our Story</Link></li>
              <li><Link to="/orders" className="hover:text-white transition-colors">Track Order</Link></li>
              <li><Link to="/cart" className="hover:text-white transition-colors">Shopping Cart</Link></li>
              <li><Link to="/login" className="hover:text-white transition-colors">Admin Dashboard</Link></li>
            </ul>
          </div>

          {/* Contact Details */}
          <div>
            <h3 className="text-xs sm:text-sm font-semibold tracking-wider text-white uppercase mb-3 sm:mb-4">Flower Shop</h3>
            <ul className="space-y-2 sm:space-y-2.5 text-xs sm:text-sm text-accent-light font-light">
              <li>104 Botanical Avenue, Cebu City</li>
              <li>+63 (02) 8732-3583</li>
              <li>hello@elvenboutique.com</li>
              <li>Mon - Sat: 8:00 AM - 7:00 PM</li>
            </ul>
          </div>
        </div>

        <div className="border-t border-primary-light/40 mt-8 sm:mt-12 pt-6 flex flex-col sm:flex-row items-center justify-between text-xs text-accent-light space-y-4 sm:space-y-0">
          <p>&copy; {new Date().getFullYear()} Elven Boutique. All rights reserved.</p>
          <div className="flex space-x-6">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Instagram</a>
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Facebook</a>
            <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Pinterest</a>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
