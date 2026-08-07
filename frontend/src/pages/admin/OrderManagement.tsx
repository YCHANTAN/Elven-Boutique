import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { ClipboardList, Eye, CheckCircle2, X } from 'lucide-react';
import API from '../../services/api';
import { Order, OrderStatus } from '../../types';
import { useToast } from '../../context/ToastContext';
import BackButton from '../../components/ui/BackButton';

const OrderManagement: React.FC = () => {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);

  // Fetch Orders
  const { data: orders = [], isLoading } = useQuery<Order[]>({
    queryKey: ['adminOrders'],
    queryFn: async () => {
      const res: any = await API.get('/orders');
      return res.data;
    },
  });

  // Update Status Mutation
  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: OrderStatus }) => {
      return API.patch(`/orders/${id}/status`, { status });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['adminOrders'] });
      queryClient.invalidateQueries({ queryKey: ['adminMetrics'] }); // Invalidate dashboard metrics as well!
      toast.success('Order Status Updated', `Order ${data.data.orderNumber} is now ${data.data.status}`);
      // Update selected order details view if it's currently open
      if (selectedOrder && selectedOrder.id === data.data.id) {
        setSelectedOrder((prev) => (prev ? { ...prev, status: data.data.status } : null));
      }
    },
    onError: (err: any) => {
      toast.error('Update Failed', err.message || 'Failed to update order status');
    }
  });

  const handleStatusChange = (id: number, status: OrderStatus) => {
    updateStatusMutation.mutate({ id, status });
  };

  const openDetailsModal = async (order: Order) => {
    try {
      const res: any = await API.get(`/orders/${order.id}`);
      setSelectedOrder(res.data);
    } catch (err: any) {
      console.error(err);
      setSelectedOrder(order); // Fallback to list item details
    }
  };

  const statuses: OrderStatus[] = ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'COMPLETED', 'CANCELLED'];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center pb-4 border-b border-secondary-dark">
        <div className="flex items-center space-x-3">
          <BackButton to="/admin" label="Back to Dashboard" />
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-text-light font-sans">Sales Log</span>
            <h1 className="text-xl font-serif text-primary-dark">Orders</h1>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      {isLoading ? (
        <div className="text-center py-12">
          <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
          <p className="text-xs text-text-light">Loading orders...</p>
        </div>
      ) : orders.length === 0 ? (
        <div className="text-center py-12 bg-white rounded-xl border border-secondary-dark font-light text-text-light">
          No orders placed yet.
        </div>
      ) : (
        <div className="bg-white border border-secondary-dark rounded-2xl shadow-soft overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary-dark/40 text-xs uppercase font-bold text-accent-dark border-b border-secondary-dark tracking-wider">
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Order Number</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Customer</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Order Date</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Total Amount</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Payment Method</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Status</th>
                <th className="px-4 sm:px-5 py-4 text-right whitespace-nowrap">Inspect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-dark/60 text-sm">
              {orders.map((order, idx) => (
                <tr key={order.id} className={`transition-colors hover:bg-secondary-dark/25 ${idx % 2 === 0 ? 'bg-white' : 'bg-secondary-dark/15'}`}>
                  <td className="px-4 sm:px-5 py-3.5 font-mono font-bold text-primary whitespace-nowrap">{order.orderNumber}</td>
                  <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap">
                    <div className="font-semibold text-primary-dark">{order.customerName}</div>
                    <span className="text-xs text-text-light font-light">{order.customerEmail}</span>
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 font-light text-text-light whitespace-nowrap">
                    {new Date(order.createdAt).toLocaleDateString(undefined, {
                      year: 'numeric',
                      month: 'short',
                      day: 'numeric',
                    })}
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 font-semibold text-primary-dark whitespace-nowrap">₱{order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 sm:px-5 py-3.5 text-xs font-semibold text-text-light uppercase tracking-wider whitespace-nowrap">
                    {order.paymentMethod.replace(/_/g, ' ')}
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 whitespace-nowrap">
                    <select
                      value={order.status}
                      onChange={(e) => handleStatusChange(order.id, e.target.value as OrderStatus)}
                      className={`text-xs py-1.5 pl-3 pr-7 rounded-full border bg-white font-semibold transition-all focus:outline-none shadow-sm cursor-pointer ${
                        order.status === 'COMPLETED'
                          ? 'border-naturalGreen/40 text-naturalGreen'
                          : order.status === 'CANCELLED'
                          ? 'border-danger/40 text-danger'
                          : 'border-accent text-primary'
                      }`}
                    >
                      {statuses.map((s) => (
                        <option key={s} value={s}>
                          {s.charAt(0) + s.slice(1).toLowerCase().replace(/_/g, ' ')}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 text-right whitespace-nowrap">
                    <button
                      onClick={() => openDetailsModal(order)}
                      className="text-primary hover:text-primary-light flex flex-row items-center justify-end space-x-1 px-3 py-1.5 rounded-xl bg-secondary-dark/40 hover:bg-secondary-dark/80 text-xs font-semibold transition-all shadow-sm ml-auto"
                      title="Inspect Order Details"
                    >
                      <Eye className="w-3.5 h-3.5 shrink-0" />
                      <span>Inspect</span>
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Order Details Drawer Overlay */}
      {selectedOrder && (
        <div className="fixed inset-0 bg-primary-dark/40 backdrop-blur-[2px] flex items-center justify-center p-4 z-50 animate-fade">
          <div className="bg-white border border-secondary-dark rounded-2xl shadow-premium max-w-lg w-full p-6 space-y-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center pb-3 border-b border-secondary-dark">
              <div>
                <span className="text-[10px] text-text-light uppercase font-bold tracking-wider">Order Audit</span>
                <h2 className="text-md font-mono font-bold text-primary mt-0.5">{selectedOrder.orderNumber}</h2>
              </div>
              <button onClick={() => setSelectedOrder(null)} className="text-text-light hover:text-primary">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content info */}
            <div className="space-y-6 text-xs leading-relaxed text-text-light font-light">
              {/* Customer and Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1 bg-warmWhite p-4.5 rounded-xl border border-secondary-dark/65">
                  <span className="font-semibold text-primary-dark block text-[10px] uppercase tracking-wider">Customer Info</span>
                  <p className="font-semibold text-primary-dark text-sm mt-0.5">{selectedOrder.customerName}</p>
                  <p>Email: {selectedOrder.customerEmail}</p>
                  <p>Phone: {selectedOrder.customerPhone}</p>
                </div>
                <div className="space-y-1 bg-warmWhite p-4.5 rounded-xl border border-secondary-dark/65">
                  <span className="font-semibold text-primary-dark block text-[10px] uppercase tracking-wider">Delivery Destination</span>
                  <p className="mt-1">{selectedOrder.deliveryAddress}</p>
                </div>
              </div>

              {/* Status and payment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs font-medium">
                <div>
                  <span className="font-semibold text-accent-dark block text-[10px] uppercase tracking-wider mb-1">Order Status</span>
                  <select
                    value={selectedOrder.status}
                    onChange={(e) => handleStatusChange(selectedOrder.id, e.target.value as OrderStatus)}
                    className="form-input text-xs"
                  >
                    {statuses.map((s) => (
                      <option key={s} value={s}>
                        {s.replace(/_/g, ' ')}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <span className="font-semibold text-accent-dark block text-[10px] uppercase tracking-wider mb-2">Payment Method</span>
                  <p className="font-semibold text-primary-dark capitalize text-sm">
                    {selectedOrder.paymentMethod.replace(/_/g, ' ')}
                  </p>
                </div>
              </div>

              {/* Order Notes */}
              {selectedOrder.orderNotes && (
                <div className="bg-secondary-dark/40 rounded-xl p-4 font-light text-xs text-text-light border">
                  <span className="font-semibold block text-primary-dark mb-1">Customer Delivery Note:</span>
                  {selectedOrder.orderNotes}
                </div>
              )}

              {/* Ordered Items */}
              <div className="border-t border-secondary-dark pt-4 space-y-3">
                <span className="font-semibold text-primary-dark block text-[10px] uppercase tracking-wider">Arrangements Itemized</span>
                <div className="divide-y divide-secondary-dark/60">
                  {selectedOrder.items?.map((item) => (
                    <div key={item.id} className="py-2.5 flex justify-between items-center text-xs">
                      <div className="flex items-center space-x-3">
                        <div className="w-8 h-10 bg-secondary-dark border rounded-lg overflow-hidden shrink-0">
                          <img src={item.product.image} alt={item.product.name} className="w-full h-full object-cover" />
                        </div>
                        <div>
                          <span className="font-semibold text-primary-dark">{item.product.name}</span>
                          <span className="text-[10px] text-text-light font-light block mt-0.5">₱{item.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })} each</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-text-light font-semibold block">{item.quantity}x</span>
                        <span className="font-bold text-primary-dark">₱{(item.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Invoice calculation */}
              <div className="border-t border-secondary-dark pt-4 space-y-2 text-xs">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span className="font-semibold text-primary-dark">₱{selectedOrder.subtotal.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery fee</span>
                  <span className="text-naturalGreen font-medium">Free</span>
                </div>
                <div className="border-t border-secondary-dark pt-3 flex justify-between text-sm font-bold text-primary-dark">
                  <span>Total Bill</span>
                  <span>₱{selectedOrder.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrderManagement;
