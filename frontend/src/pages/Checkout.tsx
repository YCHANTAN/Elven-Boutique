import React, { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { CheckCircle, ArrowRight, Clipboard, ShoppingBag, ArrowLeft, Download } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useCart } from '../context/CartContext';
import API from '../services/api';
import { Order } from '../types';
import { generateReceiptPDF } from '../utils/generateReceiptPDF';

const checkoutSchema = z.object({
  customerName: z.string().min(2, 'Name must be at least 2 characters'),
  customerEmail: z.string().email('Invalid email address'),
  customerPhone: z.string().min(7, 'Phone number must be at least 7 characters'),
  deliveryAddress: z.string().min(10, 'Delivery address must be at least 10 characters'),
  paymentMethod: z.enum(['CASH_ON_DELIVERY', 'E_WALLET', 'BANK_TRANSFER']),
  orderNotes: z.string().optional(),
});

type CheckoutFormValues = z.infer<typeof checkoutSchema>;

const Checkout: React.FC = () => {
  const { cartItems, subtotal, total, clearCart } = useCart();
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<CheckoutFormValues>({
    resolver: zodResolver(checkoutSchema),
    defaultValues: {
      paymentMethod: 'CASH_ON_DELIVERY',
    },
  });

  const onSubmit = async (values: CheckoutFormValues) => {
    setSubmitting(true);
    setError(null);
    try {
      const payload = {
        ...values,
        items: cartItems.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
        })),
      };

      const res: any = await API.post('/orders', payload);
      setConfirmedOrder(res.data);
      clearCart();
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Failed to place order. Please check stock levels.');
    } finally {
      setSubmitting(false);
    }
  };

  // 1. Confirmation Screen View
  if (confirmedOrder) {
    return (
      <motion.div 
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35 }}
        className="max-w-3xl mx-auto px-4 sm:px-6 py-10 sm:py-16 space-y-6 sm:space-y-8"
      >
        <div className="text-center space-y-3 sm:space-y-4">
          <div className="inline-flex items-center justify-center w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-naturalGreen/10 text-naturalGreen">
            <CheckCircle className="w-7 h-7 sm:w-8 sm:h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-serif text-primary-dark">Order Confirmed</h1>
          <p className="text-xs sm:text-sm text-text-light font-light max-w-sm mx-auto">
            Thank you for shopping at Elven Boutique. Your order has been placed successfully and is being prepared.
          </p>
        </div>

        {/* Order Details Receipt */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-5 sm:p-8 shadow-soft space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center pb-4 border-b border-secondary-dark text-sm gap-3">
            <div>
              <span className="text-text-light text-[10px] sm:text-xs font-semibold uppercase tracking-wider block">Order Number</span>
              <p className="font-mono font-bold text-primary text-sm sm:text-base mt-0.5">{confirmedOrder.orderNumber}</p>
            </div>
            <button
              onClick={() => generateReceiptPDF(confirmedOrder)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-primary/30 text-primary hover:bg-primary hover:text-secondary text-xs font-semibold transition-all shadow-sm"
            >
              <Download className="w-3.5 h-3.5 shrink-0" />
              <span>Download PDF</span>
            </button>
            <div className="sm:text-right">
              <span className="text-text-light text-[10px] sm:text-xs font-semibold uppercase tracking-wider block">Order Date</span>
              <p className="font-semibold text-primary-dark text-xs sm:text-sm mt-0.5">
                {new Date(confirmedOrder.createdAt).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric',
                })}
              </p>
            </div>
          </div>

          {/* Delivery & Billing Summary */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 text-xs sm:text-sm">
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-dark mb-2">Delivery Details</h3>
              <p className="font-semibold text-primary-dark">{confirmedOrder.customerName}</p>
              <p className="text-text-light font-light mt-1">{confirmedOrder.deliveryAddress}</p>
              <p className="text-text-light font-light mt-1">Tel: {confirmedOrder.customerPhone}</p>
            </div>
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-dark mb-2">Payment Details</h3>
              <p className="font-semibold text-primary-dark capitalize">
                {confirmedOrder.paymentMethod.replace(/_/g, ' ')}
              </p>
              <p className="text-text-light font-light mt-1">Status: Pending Verification</p>
            </div>
          </div>

          {/* Ordered Flowers Summary */}
          <div className="border-t border-secondary-dark pt-6 space-y-3">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-accent-dark">Ordered Arrangements</h3>
            <div className="divide-y divide-secondary-dark">
              {confirmedOrder.items?.map((item) => (
                <div key={item.id} className="py-2.5 flex justify-between text-xs sm:text-sm">
                  <div className="flex items-center space-x-2.5">
                    <span className="text-text-light font-medium">{item.quantity}x</span>
                    <span className="font-medium text-primary-dark">{item.product.name}</span>
                  </div>
                  <span className="font-semibold text-primary-dark">₱{(item.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Note */}
          {confirmedOrder.orderNotes && (
            <div className="bg-secondary-dark/40 rounded-xl p-3.5 text-xs font-light text-text-light leading-relaxed">
              <span className="font-semibold block mb-0.5">Customer Note:</span>
              {confirmedOrder.orderNotes}
            </div>
          )}

          {/* Totals */}
          <div className="border-t border-secondary-dark pt-4 flex justify-between text-sm sm:text-base font-semibold text-primary-dark">
            <span>Total Paid</span>
            <span>₱{confirmedOrder.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row justify-center gap-3 sm:gap-4">
          <button
            onClick={() => generateReceiptPDF(confirmedOrder)}
            className="btn-primary text-center flex flex-row items-center justify-center space-x-2 whitespace-nowrap py-3 text-xs sm:text-sm"
          >
            <Download className="w-4 h-4 shrink-0" />
            <span>Download PDF Receipt</span>
          </button>
          <Link to="/" className="btn-secondary text-center flex flex-row items-center justify-center space-x-2 whitespace-nowrap py-3 text-xs sm:text-sm">
            <span>Continue Shopping</span>
          </Link>
          <Link to={`/orders?number=${confirmedOrder.orderNumber}`} className="btn-secondary text-center flex flex-row items-center justify-center space-x-2 whitespace-nowrap py-3 text-xs sm:text-sm">
            <span>Track Order Status</span>
          </Link>
        </div>
      </motion.div>
    );
  }

  // 2. Checkout Empty Cart Check
  if (cartItems.length === 0) {
    return (
      <div className="max-w-md mx-auto px-4 py-16 sm:py-20 text-center space-y-4">
        <span className="text-3xl">🛒</span>
        <h2 className="text-lg font-serif text-primary-dark">Checkout empty</h2>
        <p className="text-xs sm:text-sm text-text-light font-light">
          You don’t have any flowers in your cart to buy.
        </p>
        <Link to="/" className="btn-primary inline-flex flex-row items-center justify-center space-x-2 whitespace-nowrap">
          <span>Return to Shop</span>
        </Link>
      </div>
    );
  }

  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
    >
      <h1 className="text-xl sm:text-2xl font-serif text-primary-dark mb-6 sm:mb-10">Checkout</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
        {/* Checkout Form */}
        <form onSubmit={handleSubmit(onSubmit)} className="lg:col-span-2 bg-white border border-secondary-dark rounded-2xl p-5 sm:p-8 shadow-soft space-y-6">
          <h2 className="text-sm sm:text-md font-medium text-primary-dark pb-3 border-b border-secondary-dark">
            Delivery & Contact Details
          </h2>

          {error && (
            <div className="bg-danger/10 border border-danger/20 text-danger text-xs px-4 py-3 rounded-xl font-medium">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6">
            {/* Full Name */}
            <div>
              <label htmlFor="customerName" className="form-label">Full Name</label>
              <input
                id="customerName"
                type="text"
                {...register('customerName')}
                className="form-input text-xs sm:text-sm"
                placeholder="Eleanor Vance"
              />
              {errors.customerName && (
                <p className="text-xs text-danger mt-1.5 font-medium">{errors.customerName.message}</p>
              )}
            </div>

            {/* Email Address */}
            <div>
              <label htmlFor="customerEmail" className="form-label">Email Address</label>
              <input
                id="customerEmail"
                type="email"
                {...register('customerEmail')}
                className="form-input text-xs sm:text-sm"
                placeholder="eleanor@example.com"
              />
              {errors.customerEmail && (
                <p className="text-xs text-danger mt-1.5 font-medium">{errors.customerEmail.message}</p>
              )}
            </div>

            {/* Phone Number */}
            <div>
              <label htmlFor="customerPhone" className="form-label">Phone Number</label>
              <input
                id="customerPhone"
                type="tel"
                {...register('customerPhone')}
                className="form-input text-xs sm:text-sm"
                placeholder="+63 917 123 4567"
              />
              {errors.customerPhone && (
                <p className="text-xs text-danger mt-1.5 font-medium">{errors.customerPhone.message}</p>
              )}
            </div>

            {/* Payment Method */}
            <div>
              <label className="form-label">Payment Method</label>
              <select {...register('paymentMethod')} className="form-input text-xs sm:text-sm">
                <option value="CASH_ON_DELIVERY">Cash on Delivery (COD)</option>
                <option value="E_WALLET">E-Wallet (GCash / Maya)</option>
                <option value="BANK_TRANSFER">Bank Transfer</option>
              </select>
              {errors.paymentMethod && (
                <p className="text-xs text-danger mt-1.5 font-medium">{errors.paymentMethod.message}</p>
              )}
            </div>
          </div>

          {/* Delivery Address */}
          <div>
            <label htmlFor="deliveryAddress" className="form-label">Delivery Address</label>
            <textarea
              id="deliveryAddress"
              rows={3}
              {...register('deliveryAddress')}
              className="form-input text-xs sm:text-sm resize-none"
              placeholder="123 Blossom Avenue, Suite 4B, Valoria"
            />
            {errors.deliveryAddress && (
              <p className="text-xs text-danger mt-1.5 font-medium">{errors.deliveryAddress.message}</p>
            )}
          </div>

          {/* Order Notes */}
          <div>
            <label htmlFor="orderNotes" className="form-label">Order Notes (Optional)</label>
            <textarea
              id="orderNotes"
              rows={2}
              {...register('orderNotes')}
              className="form-input text-xs sm:text-sm resize-none"
              placeholder="e.g. Leave by the front gate, ring bell twice, special delivery timing..."
            />
          </div>

          <div className="pt-4 border-t border-secondary-dark flex flex-col-reverse sm:flex-row justify-between items-center gap-4">
            <Link to="/cart" className="inline-flex items-center text-xs font-semibold text-text-light hover:text-primary transition-colors">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Return to Cart
            </Link>
            <button
              type="submit"
              disabled={submitting}
              className="btn-primary w-full sm:w-auto flex flex-row items-center justify-center space-x-2 px-8 py-3 whitespace-nowrap text-xs sm:text-sm"
            >
              <span>{submitting ? 'Placing Order...' : 'Confirm & Place Order'}</span>
              {!submitting && <ArrowRight className="w-4 h-4 shrink-0" />}
            </button>
          </div>
        </form>

        {/* Order Sticky Summary */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-5 sm:p-6 shadow-soft space-y-6 lg:sticky lg:top-24">
          <h2 className="text-sm sm:text-md font-medium text-primary-dark pb-3 border-b border-secondary-dark">
            Your Order
          </h2>

          <div className="divide-y divide-secondary-dark max-h-60 overflow-y-auto pr-1">
            {cartItems.map((item) => (
              <div key={item.product.id} className="py-2.5 flex justify-between text-xs font-light text-text-light">
                <div className="truncate pr-2">
                  <span className="font-semibold text-primary-dark">{item.quantity}x</span> {item.product.name}
                </div>
                <span className="font-semibold text-primary-dark shrink-0">₱{(item.product.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
              </div>
            ))}
          </div>

          <div className="border-t border-secondary-dark pt-4 space-y-2 text-xs sm:text-sm text-text-light">
            <div className="flex justify-between">
              <span>Subtotal</span>
              <span className="font-semibold text-primary-dark">₱{subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
            </div>
            <div className="flex justify-between">
              <span>Delivery</span>
              <span className="text-naturalGreen font-medium">Free</span>
            </div>
            <div className="border-t border-secondary-dark pt-3.5 flex justify-between text-sm sm:text-base font-semibold text-primary-dark">
              <span>Total</span>
              <span>₱{total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default Checkout;
