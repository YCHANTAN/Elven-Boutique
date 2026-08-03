import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, ClipboardList, Package, Clock, CheckCircle, Truck, XCircle, Download } from 'lucide-react';
import { motion } from 'framer-motion';
import API from '../services/api';
import { Order, OrderStatus } from '../types';
import { useAuth } from '../context/AuthContext';
import { generateReceiptPDF } from '../utils/generateReceiptPDF';

const OrderTracking: React.FC = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  
  const queryNumber = searchParams.get('number') || '';
  const [orderNumberInput, setOrderNumberInput] = useState(queryNumber);

  // If queryNumber is in URL, fetch details
  const { data: searchResults = [], refetch, isFetching, error: searchError } = useQuery<Order[]>({
    queryKey: ['orderSearch', queryNumber],
    queryFn: async () => {
      if (!queryNumber) return [];
      const res: any = await API.get('/orders', { params: { orderNumber: queryNumber } });
      return res.data;
    },
    enabled: !!queryNumber,
  });

  // Fetch logged-in user's order history
  const { data: orderHistory = [] } = useQuery<Order[]>({
    queryKey: ['orderHistory', user?.id],
    queryFn: async () => {
      const res: any = await API.get('/orders');
      return res.data;
    },
    enabled: !!user,
  });

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (orderNumberInput.trim()) {
      setSearchParams({ number: orderNumberInput.trim() });
    }
  };

  const selectHistoryOrder = (num: string) => {
    setOrderNumberInput(num);
    setSearchParams({ number: num });
  };

  const trackedOrder = searchResults[0];

  // Helper to draw status step
  const renderStatusStep = (
    stepStatus: OrderStatus,
    label: string,
    currentStatus: OrderStatus,
    isFirst = false,
    isLast = false
  ) => {
    const statuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'COMPLETED'];
    const currentIdx = statuses.indexOf(currentStatus);
    const stepIdx = statuses.indexOf(stepStatus);

    const isDone = stepIdx <= currentIdx && currentStatus !== 'CANCELLED';
    const isCurrent = stepIdx === currentIdx && currentStatus !== 'CANCELLED';

    let icon = <Clock className="w-5 h-5" />;
    if (stepStatus === 'CONFIRMED') icon = <CheckCircle className="w-5 h-5" />;
    if (stepStatus === 'PREPARING') icon = <Package className="w-5 h-5" />;
    if (stepStatus === 'SHIPPED') icon = <Truck className="w-5 h-5" />;
    if (stepStatus === 'COMPLETED') icon = <CheckCircle className="w-5 h-5" />;

    return (
      <div className="flex-1 flex flex-col items-center relative">
        {/* Line connection */}
        {!isFirst && (
          <div
            className={`absolute top-5 left-0 right-1/2 h-0.5 -translate-y-1/2 z-0 ${
              isDone ? 'bg-primary' : 'bg-secondary-dark'
            }`}
          ></div>
        )}
        {!isLast && (
          <div
            className={`absolute top-5 left-1/2 right-0 h-0.5 -translate-y-1/2 z-0 ${
              stepIdx < currentIdx && currentStatus !== 'CANCELLED' ? 'bg-primary' : 'bg-secondary-dark'
            }`}
          ></div>
        )}

        {/* Node Circle */}
        <div
          className={`w-10 h-10 rounded-full flex items-center justify-center relative z-10 transition-all duration-350 border ${
            isCurrent
              ? 'bg-accent text-primary-dark border-primary scale-105 shadow-sm'
              : isDone
              ? 'bg-primary text-secondary border-primary'
              : 'bg-white text-accent-dark border-accent-light'
          }`}
        >
          {icon}
        </div>
        <span
          className={`text-[10px] mt-2.5 font-semibold uppercase tracking-wider text-center ${
            isCurrent ? 'text-primary' : 'text-text-light'
          }`}
        >
          {label}
        </span>
      </div>
    );
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12"
    >
      <h1 className="text-xl sm:text-2xl font-serif text-primary-dark mb-6 sm:mb-10 text-center">Track Your Order</h1>

      {/* Tracker Lookup Bar */}
      <div className="max-w-xl mx-auto mb-10 sm:mb-16">
        <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-2.5">
          <div className="relative flex-grow">
            <input
              type="text"
              placeholder="Enter Order Number (e.g. EB-293849-102)"
              value={orderNumberInput}
              onChange={(e) => setOrderNumberInput(e.target.value)}
              className="w-full pl-4 pr-10 py-3 rounded-full border border-accent/40 bg-white focus:outline-none focus:ring-1 focus:ring-primary focus:border-primary text-xs sm:text-sm shadow-xs"
            />
            <ClipboardList className="absolute right-4 top-3.5 w-4 h-4 text-accent-dark" />
          </div>
          <button 
            type="submit" 
            disabled={isFetching} 
            className="btn-primary rounded-full px-6 py-3 flex flex-row items-center justify-center space-x-2 whitespace-nowrap text-xs sm:text-sm"
          >
            <Search className="w-4 h-4 shrink-0" />
            <span>Track Order</span>
          </button>
        </form>
        {searchError && (
          <p className="text-xs text-danger text-center mt-3 font-semibold">Error finding order. Please check credentials.</p>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12 items-start">
        {/* Tracking Details View */}
        <div className="lg:col-span-2 space-y-6 sm:space-y-8">
          {isFetching ? (
            <div className="bg-white border border-secondary-dark rounded-2xl p-8 sm:p-12 text-center shadow-soft">
              <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
              <p className="text-text-light text-sm font-medium">Looking up order details...</p>
            </div>
          ) : queryNumber && !trackedOrder ? (
            <div className="bg-white border border-secondary-dark rounded-2xl p-8 sm:p-12 text-center shadow-soft space-y-3">
              <XCircle className="w-10 h-10 text-danger mx-auto" />
              <h3 className="text-md font-medium text-primary-dark">Order Not Found</h3>
              <p className="text-xs text-text-light max-w-xs mx-auto leading-relaxed">
                We couldn't find an order with the number <span className="font-mono font-bold text-primary">{queryNumber}</span>. Please verify the code and try again.
              </p>
            </div>
          ) : trackedOrder ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.99 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.25 }}
              className="space-y-6 sm:space-y-8"
            >
              {/* Status Timeline */}
              <div className="bg-white border border-secondary-dark rounded-2xl p-5 sm:p-8 shadow-soft">
                <div className="flex justify-between items-center pb-4 border-b border-secondary-dark mb-6 sm:mb-8">
                  <div>
                    <span className="text-[10px] text-text-light font-bold uppercase tracking-wider block">Tracking Order</span>
                    <h3 className="font-mono text-primary font-bold text-sm sm:text-base leading-none mt-1">{trackedOrder.orderNumber}</h3>
                  </div>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    trackedOrder.status === 'CANCELLED'
                      ? 'bg-danger/10 text-danger'
                      : 'bg-primary/10 text-primary-dark'
                  }`}>
                    {trackedOrder.status.replace(/_/g, ' ')}
                  </span>
                </div>

                {/* Timeline Nodes */}
                {trackedOrder.status === 'CANCELLED' ? (
                  <div className="flex items-center justify-center py-6 space-x-3 text-danger bg-danger/5 border border-danger/10 rounded-xl">
                    <XCircle className="w-6 h-6" />
                    <span className="font-medium text-xs sm:text-sm">This order has been cancelled and stocks were returned.</span>
                  </div>
                ) : (
                  <div className="overflow-x-auto pb-4 no-scrollbar">
                    <div className="flex justify-between items-start pt-2 min-w-[420px]">
                      {renderStatusStep('PENDING', 'Placed', trackedOrder.status, true, false)}
                      {renderStatusStep('CONFIRMED', 'Confirmed', trackedOrder.status, false, false)}
                      {renderStatusStep('PREPARING', 'Preparing', trackedOrder.status, false, false)}
                      {renderStatusStep('SHIPPED', 'Dispatched', trackedOrder.status, false, false)}
                      {renderStatusStep('COMPLETED', 'Delivered', trackedOrder.status, false, true)}
                    </div>
                  </div>
                )}
              </div>

              {/* Order Specifications Receipt */}
              <div className="bg-white border border-secondary-dark rounded-2xl p-5 sm:p-8 shadow-soft space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center border-b border-secondary-dark pb-3 gap-3">
                  <h3 className="text-xs sm:text-sm font-semibold uppercase tracking-wider text-accent-dark">Receipt Summary</h3>
                  <button
                    onClick={() => generateReceiptPDF(trackedOrder)}
                    className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border border-primary/30 text-primary hover:bg-primary hover:text-secondary text-xs font-semibold transition-all shadow-sm"
                  >
                    <Download className="w-3.5 h-3.5 shrink-0" />
                    <span>Download PDF Receipt</span>
                  </button>
                </div>

                {/* Delivery Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 text-xs sm:text-sm">
                  <div>
                    <h4 className="text-xs font-semibold text-text-light mb-1">Shipment Destination</h4>
                    <p className="font-semibold text-primary-dark">{trackedOrder.customerName}</p>
                    <p className="text-text-light font-light mt-1">{trackedOrder.deliveryAddress}</p>
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-text-light mb-1">Billing Details</h4>
                    <p className="font-semibold text-primary-dark capitalize">
                      {trackedOrder.paymentMethod.replace(/_/g, ' ')}
                    </p>
                    <p className="text-text-light font-light mt-1">Total: ₱{trackedOrder.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</p>
                  </div>
                </div>

                {/* Items */}
                <div className="border-t border-secondary-dark pt-4 sm:pt-6 space-y-3">
                  <h4 className="text-xs font-semibold text-text-light mb-2">Items Ordered</h4>
                  {trackedOrder.items?.map((item) => (
                    <div key={item.id} className="flex justify-between text-xs sm:text-sm items-center py-1">
                      <div className="flex items-center space-x-3">
                        <span className="text-text-light font-semibold text-xs">{item.quantity}x</span>
                        <span className="font-medium text-primary-dark">{item.product.name}</span>
                      </div>
                      <span className="font-semibold text-primary-dark">₱{(item.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                    </div>
                  ))}
                </div>

                {/* Download PDF Action Footer */}
                <div className="border-t border-secondary-dark pt-4 sm:pt-6 flex justify-end">
                  <button
                    onClick={() => generateReceiptPDF(trackedOrder)}
                    className="btn-primary flex items-center space-x-2 text-xs py-2.5 px-6 rounded-full w-full sm:w-auto justify-center"
                  >
                    <Download className="w-4 h-4 shrink-0" />
                    <span>Download PDF Receipt</span>
                  </button>
                </div>
              </div>
            </motion.div>
          ) : (
            <div className="bg-white border border-secondary-dark rounded-2xl p-8 sm:p-12 text-center shadow-soft text-text-light">
              <Package className="w-10 h-10 mx-auto mb-4 text-accent-dark stroke-[1.2]" />
              <h3 className="text-md font-medium text-primary-dark mb-1">No Tracked Order</h3>
              <p className="text-xs max-w-xs mx-auto font-light leading-relaxed">
                Enter an order number in the search bar above to monitor its preparation and delivery status in real-time.
              </p>
            </div>
          )}
        </div>

        {/* Customer Order History Sidebar */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-5 sm:p-6 shadow-soft space-y-6 lg:sticky lg:top-24">
          <h2 className="text-sm sm:text-md font-medium text-primary-dark pb-3 border-b border-secondary-dark">
            Order History
          </h2>

          {!user ? (
            <div className="text-center py-4 sm:py-6 space-y-3">
              <p className="text-xs text-text-light font-light leading-relaxed">
                Logged-in customers can view their complete order history.
              </p>
              <Link to="/login" className="btn-secondary rounded-full py-2 px-6 text-xs w-full block">
                Sign In
              </Link>
            </div>
          ) : orderHistory.length === 0 ? (
            <p className="text-xs text-text-light text-center py-6 font-light">
              No orders found for this account.
            </p>
          ) : (
            <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
              {orderHistory.map((historyOrder) => (
                <button
                  key={historyOrder.id}
                  onClick={() => selectHistoryOrder(historyOrder.orderNumber)}
                  className={`w-full text-left p-3.5 rounded-xl border transition-all flex flex-col space-y-1.5 ${
                    queryNumber === historyOrder.orderNumber
                      ? 'border-primary bg-primary/5'
                      : 'border-secondary-dark hover:border-accent'
                  }`}
                >
                  <div className="flex justify-between items-center">
                    <span className="font-mono font-bold text-xs text-primary">{historyOrder.orderNumber}</span>
                    <span className="text-[10px] text-text-light font-medium">
                      {new Date(historyOrder.createdAt).toLocaleDateString(undefined, {
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-text-light font-light">₱{historyOrder.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                    <span className="font-semibold text-primary capitalize text-[10px]">
                      {historyOrder.status.toLowerCase()}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default OrderTracking;
