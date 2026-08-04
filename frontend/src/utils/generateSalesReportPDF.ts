import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Order } from '../types';

export type ReportPeriodType = 'daily' | 'monthly' | 'yearly';

export interface GenerateSalesReportParams {
  reportType: ReportPeriodType;
  dateLabel: string;
  orders: Order[];
}

export const generateSalesReportPDF = async ({
  reportType,
  dateLabel,
  orders,
}: GenerateSalesReportParams) => {
  const totalRevenue = orders.reduce((sum, o) => sum + (o.total || 0), 0);
  const completedOrders = orders.filter((o) => o.status === 'COMPLETED').length;
  const pendingOrders = orders.filter((o) => o.status === 'PENDING' || o.status === 'PREPARING').length;
  const cancelledOrdersList = orders.filter((o) => o.status === 'CANCELLED');
  const cancelledOrdersCount = cancelledOrdersList.length;
  const cancelledAmount = cancelledOrdersList.reduce((sum, o) => sum + (o.total || 0), 0);
  const netRevenue = totalRevenue - cancelledAmount;
  const avgOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;
  
  const generatedAt = new Date().toLocaleString('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  const periodTitle =
    reportType === 'daily'
      ? `DAILY SALES REPORT (${dateLabel.toUpperCase()})`
      : reportType === 'monthly'
      ? `MONTHLY SALES REPORT (${dateLabel.toUpperCase()})`
      : `ANNUAL SALES REPORT (${dateLabel.toUpperCase()})`;

  // Create temporary container for report HTML rendering
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '842px'; // A4 Landscape width standard at 96 DPI
  container.style.backgroundColor = '#FFFFFF';
  container.style.fontFamily = "'Courier New', Courier, monospace, Arial, sans-serif";
  container.style.color = '#000000';
  container.style.padding = '0';
  container.style.boxSizing = 'border-box';

  container.innerHTML = `
    <div style="padding: 40px; background-color: #FFFFFF; width: 100%; box-sizing: border-box; color: #000000;">
      <!-- Plain Text Report Header -->
      <div style="margin-bottom: 16px;">
        <h1 style="margin: 0; font-size: 22px; font-weight: bold; color: #000000; text-transform: uppercase;">ELVEN BOUTIQUE</h1>
        <h2 style="margin: 4px 0 0 0; font-size: 14px; font-weight: bold; color: #000000; text-transform: uppercase;">${periodTitle}</h2>
      </div>

      <div style="border-top: 1px solid #000000; border-bottom: 1px solid #000000; padding: 8px 0; margin-bottom: 20px; font-size: 11px; font-family: 'Courier New', Courier, monospace;">
        <div><strong>REPORT TYPE:</strong> ${reportType.toUpperCase()}</div>
        <div><strong>PERIOD COVERED:</strong> ${dateLabel}</div>
        <div><strong>PREPARED BY:</strong> Christian A. Osorno (Store Administrator)</div>
        <div><strong>GENERATED AT:</strong> ${generatedAt}</div>
        <div><strong>TOTAL RECORDS:</strong> ${orders.length}</div>
      </div>

      <!-- Plain Text Financial Summary (Highlighted with Bold text only, no boxes or colors) -->
      <div style="margin-bottom: 24px; font-size: 12px; font-family: 'Courier New', Courier, monospace;">
        <div style="font-weight: bold; text-decoration: underline; margin-bottom: 8px; font-size: 13px;">EXECUTIVE SUMMARY</div>
        <table style="width: 100%; border-collapse: collapse; max-width: 500px; font-size: 11px;">
          <tr>
            <td style="padding: 3px 0;"><strong>GROSS SALES REVENUE:</strong></td>
            <td style="padding: 3px 0; text-align: right;"><strong>PHP ${totalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong></td>
          </tr>
          <tr>
            <td style="padding: 3px 0;">DEDUCTIONS (CANCELLED ORDERS):</td>
            <td style="padding: 3px 0; text-align: right;">PHP ${cancelledAmount.toLocaleString('en-PH', { minimumFractionDigits: 2 })} (${cancelledOrdersCount} orders)</td>
          </tr>
          <tr style="border-top: 1px solid #000000; border-bottom: 1px solid #000000;">
            <td style="padding: 4px 0;"><strong>NET SALES REVENUE:</strong></td>
            <td style="padding: 4px 0; text-align: right;"><strong>PHP ${netRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</strong></td>
          </tr>
          <tr>
            <td style="padding: 3px 0;">TOTAL ORDERS PLACED:</td>
            <td style="padding: 3px 0; text-align: right;">${orders.length}</td>
          </tr>
          <tr>
            <td style="padding: 3px 0;">COMPLETED / FULFILLED ORDERS:</td>
            <td style="padding: 3px 0; text-align: right;">${completedOrders}</td>
          </tr>
          <tr>
            <td style="padding: 3px 0;">PENDING / PREPARING ORDERS:</td>
            <td style="padding: 3px 0; text-align: right;">${pendingOrders}</td>
          </tr>
          <tr>
            <td style="padding: 3px 0;">AVERAGE ORDER VALUE:</td>
            <td style="padding: 3px 0; text-align: right;">PHP ${avgOrderValue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
          </tr>
        </table>
      </div>

      <!-- Plain Black and White Sales Table -->
      <div style="margin-bottom: 24px;">
        <div style="font-weight: bold; text-decoration: underline; margin-bottom: 8px; font-size: 13px; font-family: 'Courier New', Courier, monospace;">TRANSACTION DETAILS TABLE</div>
        <table style="width: 100%; border-collapse: collapse; text-align: left; font-size: 10px; font-family: 'Courier New', Courier, monospace; border-top: 1px solid #000000; border-bottom: 1px solid #000000;">
          <thead>
            <tr style="border-bottom: 1px solid #000000; background-color: #FFFFFF; font-weight: bold;">
              <th style="padding: 6px 8px; border-bottom: 1px solid #000000; color: #000000;">#</th>
              <th style="padding: 6px 8px; border-bottom: 1px solid #000000; color: #000000;">ORDER NO.</th>
              <th style="padding: 6px 8px; border-bottom: 1px solid #000000; color: #000000;">DATE & TIME</th>
              <th style="padding: 6px 8px; border-bottom: 1px solid #000000; color: #000000;">CUSTOMER NAME</th>
              <th style="padding: 6px 8px; border-bottom: 1px solid #000000; color: #000000;">PAYMENT METHOD</th>
              <th style="padding: 6px 8px; border-bottom: 1px solid #000000; color: #000000; text-align: center;">STATUS</th>
              <th style="padding: 6px 8px; border-bottom: 1px solid #000000; color: #000000; text-align: right;">AMOUNT (PHP)</th>
            </tr>
          </thead>
          <tbody>
            ${
              orders.length === 0
                ? `<tr><td colspan="7" style="padding: 16px; text-align: center;">No transactions recorded for this period.</td></tr>`
                : orders
                    .map(
                      (order, idx) => `
              <tr style="border-bottom: 1px solid #E0E0E0;">
                <td style="padding: 6px 8px; text-align: center;">${idx + 1}</td>
                <td style="padding: 6px 8px; font-weight: bold;">${order.orderNumber}</td>
                <td style="padding: 6px 8px;">${new Date(order.createdAt).toLocaleString('en-US', { dateStyle: 'short', timeStyle: 'short' })}</td>
                <td style="padding: 6px 8px;">${order.customerName}</td>
                <td style="padding: 6px 8px; text-transform: uppercase;">${order.paymentMethod.replace(/_/g, ' ')}</td>
                <td style="padding: 6px 8px; text-align: center; text-transform: uppercase; font-weight: bold;">${order.status}</td>
                <td style="padding: 6px 8px; text-align: right; font-weight: bold;">${order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
              </tr>
            `
                    )
                    .join('')
            }
          </tbody>
          <tfoot>
            <tr style="border-top: 1.5px solid #000000; font-weight: bold; font-size: 11px;">
              <td colspan="6" style="padding: 8px; text-align: right;">TOTAL GROSS SALES REVENUE:</td>
              <td style="padding: 8px; text-align: right;">PHP ${totalRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
            </tr>
            <tr style="font-weight: bold; font-size: 11px;">
              <td colspan="6" style="padding: 4px 8px; text-align: right;">TOTAL NET SALES REVENUE:</td>
              <td style="padding: 4px 8px; text-align: right;">PHP ${netRevenue.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
            </tr>
          </tfoot>
        </table>
      </div>

      <!-- Plain Text Footer -->
      <div style="border-top: 1px solid #000000; pt-8; font-size: 10px; font-family: 'Courier New', Courier, monospace; margin-top: 30px; display: flex; justify-content: space-between;">
        <div>
          <div><strong>PREPARED BY:</strong> Christian A. Osorno (Store Administrator)</div>
          <div style="margin-top: 4px;"><strong>DATE:</strong> ${generatedAt}</div>
        </div>
        <div style="text-align: right;">
          <div>ELVEN BOUTIQUE STORE MANAGEMENT SYSTEM</div>
          <div style="margin-top: 4px;">END OF REPORT</div>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FFFFFF',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'landscape',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 297; // A4 Landscape width mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    const cleanLabel = dateLabel.replace(/[^a-zA-Z0-9]/g, '-');
    pdf.save(`SalesReport-${reportType.toUpperCase()}-${cleanLabel}.pdf`);
  } catch (err) {
    console.error('Error generating sales report PDF:', err);
  } finally {
    document.body.removeChild(container);
  }
};
