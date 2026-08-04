import React, { useState, useMemo } from 'react';
import { Download, Calendar, FileText, Filter, CheckCircle2 } from 'lucide-react';
import { Order } from '../../types';
import { generateSalesReportPDF, ReportPeriodType } from '../../utils/generateSalesReportPDF';
import { useToast } from '../../context/ToastContext';

interface SalesReportControlProps {
  orders: Order[];
}

export const SalesReportControl: React.FC<SalesReportControlProps> = ({ orders }) => {
  const { success, error } = useToast();
  const [reportType, setReportType] = useState<ReportPeriodType>('daily');
  const [isGenerating, setIsGenerating] = useState(false);

  const todayStr = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
  const currentMonthStr = todayStr.substring(0, 7); // YYYY-MM
  const currentYearStr = todayStr.substring(0, 4); // YYYY

  const [selectedDate, setSelectedDate] = useState<string>(todayStr);
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [selectedYear, setSelectedYear] = useState<string>(currentYearStr);

  // Filter orders based on reportType and chosen date/month/year
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const orderDateStr = new Date(order.createdAt).toISOString().split('T')[0];
      if (reportType === 'daily') {
        return orderDateStr === selectedDate;
      } else if (reportType === 'monthly') {
        return orderDateStr.startsWith(selectedMonth);
      } else if (reportType === 'yearly') {
        return orderDateStr.startsWith(selectedYear);
      }
      return true;
    });
  }, [orders, reportType, selectedDate, selectedMonth, selectedYear]);

  // Compute metrics for preview badge
  const periodTotalRevenue = filteredOrders.reduce((sum, o) => sum + (o.total || 0), 0);

  // Human-readable date label for report header
  const dateLabel = useMemo(() => {
    if (reportType === 'daily') {
      const [y, m, d] = selectedDate.split('-');
      const dateObj = new Date(parseInt(y), parseInt(m) - 1, parseInt(d));
      return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    } else if (reportType === 'monthly') {
      const [y, m] = selectedMonth.split('-');
      const dateObj = new Date(parseInt(y), parseInt(m) - 1, 1);
      return dateObj.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
      });
    } else {
      return `Year ${selectedYear}`;
    }
  }, [reportType, selectedDate, selectedMonth, selectedYear]);

  const handleDownloadPDF = async () => {
    setIsGenerating(true);
    try {
      await generateSalesReportPDF({
        reportType,
        dateLabel,
        orders: filteredOrders,
      });
      success('Sales Report Downloaded', `${reportType.toUpperCase()} report generated for ${dateLabel}`);
    } catch (err: any) {
      console.error(err);
      error('Report Generation Failed', 'Could not compile sales PDF report.');
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="bg-white border border-secondary-dark rounded-2xl p-5 shadow-soft space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-secondary-dark/60 pb-3 gap-2">
        <div className="flex items-center space-x-2">
          <div className="p-2 rounded-xl bg-primary/10 text-primary">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-primary-dark font-serif">
              Download Sales Reports
            </h3>
            <p className="text-[11px] text-text-light font-light">
              Export executive sales analytics in PDF format for specific days, months, or years.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-1 bg-secondary-dark/60 p-1 rounded-xl shrink-0">
          <button
            onClick={() => setReportType('daily')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              reportType === 'daily'
                ? 'bg-primary text-secondary shadow-sm'
                : 'text-text-light hover:text-primary-dark'
            }`}
          >
            Daily
          </button>
          <button
            onClick={() => setReportType('monthly')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              reportType === 'monthly'
                ? 'bg-primary text-secondary shadow-sm'
                : 'text-text-light hover:text-primary-dark'
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setReportType('yearly')}
            className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
              reportType === 'yearly'
                ? 'bg-primary text-secondary shadow-sm'
                : 'text-text-light hover:text-primary-dark'
            }`}
          >
            Yearly
          </button>
        </div>
      </div>

      {/* Control Bar & Filter Options */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-1">
        {/* Date Selection Inputs */}
        <div className="flex items-center space-x-3">
          <label className="text-xs font-semibold text-text-light flex items-center space-x-1.5 shrink-0">
            <Calendar className="w-3.5 h-3.5 text-accent-dark" />
            <span>Select Period:</span>
          </label>

          {reportType === 'daily' && (
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="px-3 py-1.5 border border-accent/40 rounded-xl text-xs font-semibold text-primary-dark bg-white focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
            />
          )}

          {reportType === 'monthly' && (
            <input
              type="month"
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(e.target.value)}
              className="px-3 py-1.5 border border-accent/40 rounded-xl text-xs font-semibold text-primary-dark bg-white focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
            />
          )}

          {reportType === 'yearly' && (
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(e.target.value)}
              className="px-3 py-1.5 border border-accent/40 rounded-xl text-xs font-semibold text-primary-dark bg-white focus:outline-none focus:ring-1 focus:ring-primary shadow-sm"
            >
              {[2024, 2025, 2026, 2027, 2028].map((y) => (
                <option key={y} value={y.toString()}>
                  Year {y}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Live Filter Stats Badge & Download Button */}
        <div className="flex items-center justify-between sm:justify-end gap-4">
          <div className="text-right">
            <span className="text-[10px] text-accent-dark uppercase font-bold tracking-wider block">
              {filteredOrders.length} {filteredOrders.length === 1 ? 'Order' : 'Orders'} Found
            </span>
            <span className="text-xs font-bold text-primary block">
              ₱{periodTotalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}
            </span>
          </div>

          <button
            onClick={handleDownloadPDF}
            disabled={isGenerating}
            className="btn-primary flex items-center justify-center space-x-2 text-xs py-2.5 px-4 whitespace-nowrap shadow-sm"
          >
            {isGenerating ? (
              <div className="w-3.5 h-3.5 border-2 border-secondary border-t-transparent rounded-full animate-spin" />
            ) : (
              <Download className="w-3.5 h-3.5 shrink-0" />
            )}
            <span>{isGenerating ? 'Compiling PDF...' : 'Download Sales PDF'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
