import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { ShoppingBag, Users, ClipboardCheck, ArrowUpRight, TrendingUp, Flower2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import API from '../../services/api';
import { DashboardMetrics, Order } from '../../types';
import { SalesReportControl } from '../../components/admin/SalesReportControl';
import BackButton from '../../components/ui/BackButton';

const Dashboard: React.FC = () => {
  // Fetch dashboard metrics
  const { data: metrics, isLoading: loadingMetrics } = useQuery<DashboardMetrics>({
    queryKey: ['adminMetrics'],
    queryFn: async () => {
      const res: any = await API.get('/admin/metrics');
      return res.data;
    },
  });

  // Fetch all orders
  const { data: allOrders = [], isLoading: loadingOrders } = useQuery<Order[]>({
    queryKey: ['adminAllOrders'],
    queryFn: async () => {
      const res: any = await API.get('/orders');
      return res.data;
    },
  });

  const recentOrders = allOrders.slice(0, 5);

  if (loadingMetrics || loadingOrders) {
    return (
      <div className="text-center py-12">
        <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-text-light text-sm font-medium">Gathering store performance data...</p>
      </div>
    );
  }

  // Calculate SVG dimensions for the sales chart
  const chartData = metrics?.salesChart || [];
  const maxSales = Math.max(...chartData.map((d) => d.sales), 100);
  const chartWidth = 500;
  const chartHeight = 150;
  const padding = 20;

  // Generate SVG path for a line chart
  const points = chartData
    .map((d, i) => {
      const x = padding + (i * (chartWidth - padding * 2)) / (chartData.length - 1 || 1);
      const y = chartHeight - padding - (d.sales * (chartHeight - padding * 2)) / maxSales;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <motion.div 
      initial={{ opacity: 0, y: 6 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-6 sm:space-y-8"
    >
      <div className="-mb-2">
        <BackButton to="/" label="Back to Storefront" />
      </div>

      {/* Sales Report Download Control */}
      <SalesReportControl orders={allOrders} />
      {/* Overview Stat Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4 lg:gap-6">
        {/* Total Sales */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-3.5 sm:p-5 shadow-soft flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-naturalGreen/10 text-naturalGreen rounded-xl shrink-0">
            <span className="text-sm sm:text-base font-bold">₱</span>
          </div>
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold text-accent-dark tracking-wider block truncate">Total Revenue</span>
            <span className="text-xs sm:text-md font-bold text-primary-dark block truncate">₱{metrics?.totalSales.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>

        {/* Total Orders */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-3.5 sm:p-5 shadow-soft flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-primary/10 text-primary-dark rounded-xl shrink-0">
            <ShoppingBag className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold text-accent-dark tracking-wider block truncate">Total Orders</span>
            <span className="text-sm sm:text-lg font-bold text-primary-dark block">{metrics?.totalOrders}</span>
          </div>
        </div>

        {/* Pending Orders */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-3.5 sm:p-5 shadow-soft flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-accent/20 text-primary-dark rounded-xl shrink-0">
            <ClipboardCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold text-accent-dark tracking-wider block truncate">Pending</span>
            <span className="text-sm sm:text-lg font-bold text-primary-dark block">{metrics?.pendingOrders}</span>
          </div>
        </div>

        {/* Completed Orders */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-3.5 sm:p-5 shadow-soft flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-naturalGreen/10 text-naturalGreen rounded-xl shrink-0">
            <ClipboardCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold text-accent-dark tracking-wider block truncate">Completed</span>
            <span className="text-sm sm:text-lg font-bold text-primary-dark block">{metrics?.completedOrders}</span>
          </div>
        </div>

        {/* Total Customers */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-3.5 sm:p-5 shadow-soft flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-primary/10 text-primary-dark rounded-xl shrink-0">
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold text-accent-dark tracking-wider block truncate">Customers</span>
            <span className="text-sm sm:text-lg font-bold text-primary-dark block">{metrics?.totalCustomers}</span>
          </div>
        </div>

        {/* Total Products */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-3.5 sm:p-5 shadow-soft flex items-center space-x-3 sm:space-x-4">
          <div className="p-2.5 sm:p-3 bg-secondary-dark text-primary-dark rounded-xl shrink-0">
            <Flower2 className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[9px] sm:text-[10px] uppercase font-bold text-accent-dark tracking-wider block truncate">Total Flowers</span>
            <span className="text-sm sm:text-lg font-bold text-primary-dark block">{metrics?.totalProducts}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Sales Chart Section */}
        <div className="lg:col-span-2 bg-white border border-secondary-dark rounded-2xl p-4 sm:p-6 shadow-soft space-y-4 sm:space-y-6">
          <div className="flex justify-between items-center pb-3 sm:pb-4 border-b border-secondary-dark">
            <h2 className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-primary-dark">Weekly Revenue (₱)</h2>
            <span className="text-[11px] sm:text-xs text-text-light font-medium flex items-center">
              Last 7 Days <TrendingUp className="w-3.5 h-3.5 ml-1 text-naturalGreen" />
            </span>
          </div>

          {/* SVG Line Chart */}
          <div className="relative">
            <svg viewBox={`0 0 ${chartWidth} ${chartHeight}`} className="w-full h-auto overflow-visible">
              {/* Grid Lines */}
              <line x1={padding} y1={padding} x2={chartWidth - padding} y2={padding} stroke="#EBECE6" strokeWidth={0.5} />
              <line x1={padding} y1={chartHeight / 2} x2={chartWidth - padding} y2={chartHeight / 2} stroke="#EBECE6" strokeWidth={0.5} />
              <line x1={padding} y1={chartHeight - padding} x2={chartWidth - padding} y2={chartHeight - padding} stroke="#EBECE6" strokeWidth={0.5} />

              {/* Area under line */}
              {points && (
                <path
                  d={`M${padding},${chartHeight - padding} L${points} L${chartWidth - padding},${chartHeight - padding} Z`}
                  fill="url(#gradient)"
                  opacity={0.12}
                />
              )}

              {/* Line graph */}
              {points && (
                <polyline
                  fill="none"
                  stroke="#1e3e2f"
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={points}
                />
              )}

              {/* Graph nodes */}
              {chartData.map((d, i) => {
                const x = padding + (i * (chartWidth - padding * 2)) / (chartData.length - 1 || 1);
                const y = chartHeight - padding - (d.sales * (chartHeight - padding * 2)) / maxSales;
                return (
                  <g key={i} className="group cursor-pointer">
                    <circle cx={x} cy={y} r="4.5" className="fill-primary stroke-white stroke-2 group-hover:r-6 transition-all" />
                    <title>{`${d.date}: ₱${d.sales}`}</title>
                  </g>
                );
              })}

              {/* Definitions for Gradients */}
              <defs>
                <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#1e3e2f" />
                  <stop offset="100%" stopColor="#faf9f6" />
                </linearGradient>
              </defs>
            </svg>

            {/* Labels */}
            <div className="flex justify-between text-[9px] uppercase tracking-wider font-semibold text-accent-dark px-2.5 pt-3 sm:pt-4">
              {chartData.map((d, i) => (
                <span key={i}>
                  {new Date(d.date).toLocaleDateString(undefined, { weekday: 'short' })}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Recent Orders List */}
        <div className="bg-white border border-secondary-dark rounded-2xl p-4 sm:p-6 shadow-soft space-y-4 sm:space-y-6">
          <div className="flex justify-between items-center pb-3 sm:pb-4 border-b border-secondary-dark">
            <h2 className="text-xs sm:text-sm font-semibold tracking-wider uppercase text-primary-dark">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-semibold text-primary hover:text-primary-light flex items-center">
              View All <ArrowUpRight className="w-3.5 h-3.5 ml-0.5" />
            </Link>
          </div>

          {recentOrders.length === 0 ? (
            <p className="text-xs text-text-light text-center py-6 sm:py-8 font-light">
              No orders have been received yet.
            </p>
          ) : (
            <div className="space-y-3.5">
              {recentOrders.map((order) => (
                <div key={order.id} className="flex justify-between items-center text-xs">
                  <div>
                    <span className="font-mono font-bold text-primary block">{order.orderNumber}</span>
                    <span className="text-text-light font-light truncate max-w-[120px] sm:max-w-xs block">{order.customerName}</span>
                  </div>
                  <div className="text-right">
                    <span className="font-semibold text-primary-dark block">₱{order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
                    <span className="text-[10px] text-accent-dark uppercase font-semibold">
                      {order.status.toLowerCase()}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
};

export default Dashboard;
