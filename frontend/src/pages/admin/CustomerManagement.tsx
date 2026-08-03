import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Users } from 'lucide-react';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { CustomerProfile } from '../../types';

const CustomerManagement: React.FC = () => {
  // Fetch customers list
  const { data: customers = [], isLoading } = useQuery<CustomerProfile[]>({
    queryKey: ['adminCustomers'],
    queryFn: async () => {
      const res: any = await API.get('/admin/customers');
      return res.data;
    },
  });

  return (
    <motion.div 
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-8 p-1 sm:p-2"
    >
      <div className="flex justify-between items-center pb-5 border-b border-secondary-dark">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-text-light font-sans">CRM Logs</span>
          <h1 className="text-2xl font-serif text-primary-dark mt-1">Customers</h1>
        </div>
      </div>

      {/* Customers Table */}
      {isLoading ? (
        <div className="text-center py-16">
          <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-3"></div>
          <p className="text-xs text-text-light font-medium">Loading profiles...</p>
        </div>
      ) : customers.length === 0 ? (
        <div className="text-center py-16 px-8 bg-white rounded-2xl border border-secondary-dark font-light text-text-light">
          No customer records found. Profiles are created automatically upon order placement.
        </div>
      ) : (
        <div className="bg-white border border-secondary-dark rounded-2xl shadow-soft overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-secondary-dark/40 text-xs uppercase font-bold text-accent-dark border-b border-secondary-dark tracking-wider">
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Customer Name</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Email</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Phone Number</th>
                <th className="px-4 sm:px-5 py-4 text-center whitespace-nowrap">Orders Placed</th>
                <th className="px-4 sm:px-5 py-4 whitespace-nowrap">Total Purchases</th>
                <th className="px-4 sm:px-5 py-4 text-right whitespace-nowrap">Account Type</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-secondary-dark/60 text-sm">
              {customers.map((c, idx) => (
                <tr key={c.email} className={`transition-colors hover:bg-secondary-dark/25 ${idx % 2 === 0 ? 'bg-white' : 'bg-secondary-dark/15'}`}>
                  <td className="px-4 sm:px-5 py-3.5 font-semibold text-primary-dark whitespace-nowrap">{c.name}</td>
                  <td className="px-4 sm:px-5 py-3.5 font-light text-text-light whitespace-nowrap">{c.email}</td>
                  <td className="px-4 sm:px-5 py-3.5 font-light text-text-light whitespace-nowrap">{c.phone}</td>
                  <td className="px-4 sm:px-5 py-3.5 text-center font-semibold text-text-light whitespace-nowrap">
                    <span className="inline-block px-2.5 py-0.5 bg-secondary-dark/60 rounded-full text-xs font-semibold">
                      {c.ordersCount} orders
                    </span>
                  </td>
                  <td className="px-4 sm:px-5 py-3.5 font-semibold text-primary-dark whitespace-nowrap">₱{c.totalPurchases.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                  <td className="px-4 sm:px-5 py-3.5 text-right whitespace-nowrap">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold tracking-wider ${
                      c.status.includes('Registered')
                        ? 'bg-naturalGreen/15 text-naturalGreen border border-naturalGreen/30'
                        : 'bg-text-light/10 text-text-light border border-text-light/20'
                    }`}>
                      {c.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </motion.div>
  );
};

export default CustomerManagement;
