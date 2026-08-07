import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2, ShoppingBag, ArrowRight } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import BackButton from '../components/ui/BackButton';

const Cart: React.FC = () => {
  const { cartItems, updateQuantity, removeFromCart, subtotal, total } = useCart();

  if (cartItems.length === 0) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3 }}
        className="max-w-3xl mx-auto px-4 py-16 sm:py-20 text-center space-y-6"
      >
        <div className="flex justify-start">
          <BackButton to="/" label="Back to Shop" />
        </div>
        <div className="text-4xl pt-4">👜</div>
        <h2 className="text-xl font-serif text-primary-dark">Your cart is empty</h2>
        <p className="text-sm text-text-light font-light max-w-sm mx-auto">
          It looks like you haven’t added any flowers to your bag yet. Explore our fresh bouquets to find the perfect arrangement.
        </p>
        <div className="pt-2">
          <Link to="/" className="btn-primary flex-inline flex-row items-center justify-center space-x-2 whitespace-nowrap">
            <span>Explore Collection</span>
          </Link>
        </div>
      </motion.div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
    >
      <div className="mb-6">
        <BackButton to="/" label="Continue Shopping" />
      </div>

      <h1 className="text-xl sm:text-2xl font-serif text-primary-dark mb-6 sm:mb-10">Shopping Cart</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
        {/* Cart Items List */}
        <div className="lg:col-span-2 space-y-4 sm:space-y-6">
          {cartItems.map((item) => (
            <motion.div
              key={item.product.id}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 sm:p-5 bg-white border border-secondary-dark rounded-2xl shadow-soft gap-4"
            >
              {/* Product Info */}
              <div className="flex items-center space-x-3 sm:space-x-4 w-full sm:w-auto">
                <div className="w-16 h-20 rounded-xl overflow-hidden bg-secondary-dark border shrink-0">
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="text-xs sm:text-sm font-semibold text-primary-dark truncate">{item.product.name}</h3>
                  <span className="text-[10px] tracking-wider uppercase font-semibold text-accent-dark block mt-0.5">
                    {item.product.category?.name}
                  </span>
                  <p className="text-xs text-primary font-medium mt-1">
                    ₱{item.product.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })} each
                  </p>
                </div>
              </div>

              {/* Action Controls */}
              <div className="flex items-center justify-between sm:justify-end w-full sm:w-auto gap-4 sm:gap-6 pt-3 sm:pt-0 border-t sm:border-t-0 border-secondary-dark/60">
                {/* Quantity Editor */}
                <div className="flex items-center border border-accent/30 rounded-full bg-white px-1">
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity - 1)}
                    className="w-8 h-8 flex items-center justify-center text-text-light hover:text-primary font-bold"
                    aria-label="Decrease quantity"
                  >
                    -
                  </button>
                  <span className="w-6 text-center text-xs font-semibold text-primary-dark">
                    {item.quantity}
                  </span>
                  <button
                    onClick={() => updateQuantity(item.product.id, item.quantity + 1)}
                    className="w-8 h-8 flex items-center justify-center text-text-light hover:text-primary font-bold"
                    aria-label="Increase quantity"
                  >
                    +
                  </button>
                </div>

                {/* Subtotal & Delete */}
                <div className="flex items-center space-x-4 sm:space-x-6">
                  <p className="text-xs sm:text-sm font-semibold text-primary-dark min-w-[4.5rem] sm:min-w-[5rem] text-right">
                    ₱{(item.product.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}
                  </p>
                  <button
                    onClick={() => removeFromCart(item.product.id)}
                    className="text-text-light hover:text-danger p-2 transition-colors rounded-lg"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4 sm:w-4.5 sm:h-4.5 stroke-[1.8]" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Cart Summary */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-5 sm:p-6 shadow-soft space-y-6 lg:sticky lg:top-24">
          <h2 className="text-sm sm:text-md font-medium text-primary-dark pb-3 border-b border-secondary-dark">
            Order Summary
          </h2>

          <div className="space-y-3.5 text-xs sm:text-sm text-text-light font-light">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-primary-dark">₱{subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className="text-naturalGreen font-medium">Complimentary</span>
            </div>
            <div className="border-t border-secondary-dark pt-3.5 flex justify-between text-sm sm:text-base font-semibold text-primary-dark">
              <span>Total</span>
              <span>₱{total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>

          {/* Single-line button for Proceed to Checkout */}
          <Link to="/checkout" className="btn-primary w-full flex flex-row items-center justify-center space-x-2 whitespace-nowrap py-3 text-xs sm:text-sm">
            <span>Proceed to Checkout</span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>

          <p className="text-[10px] text-accent-dark text-center leading-relaxed">
            By proceeding, you agree to our terms of delivery. We hand-deliver all arrangements to preserve freshness.
          </p>
        </div>
      </div>
    </motion.div>
  );
};

export default Cart;
