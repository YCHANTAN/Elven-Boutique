import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { Order } from '../types';

export const generateReceiptPDF = async (order: Order) => {
  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Create temporary container for receipt HTML rendering
  const container = document.createElement('div');
  container.style.position = 'absolute';
  container.style.left = '-9999px';
  container.style.top = '0';
  container.style.width = '794px'; // A4 width standard at 96 DPI
  container.style.backgroundColor = '#FAF8F5';
  container.style.fontFamily = "'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif";
  container.style.color = '#2B2B2B';
  container.style.padding = '0';
  container.style.boxSizing = 'border-box';

  container.innerHTML = `
    <div style="padding: 40px; background-color: #FAF8F5; width: 100%; box-sizing: border-box;">
      <!-- Header Banner -->
      <div style="background-color: #2C4A3E; color: #FAF8F5; padding: 28px 32px; border-radius: 16px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px; box-shadow: 0 4px 12px rgba(44,74,62,0.15);">
        <div>
          <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 1px; color: #FAF8F5;">ELVEN BOUTIQUE</h1>
          <p style="margin: 4px 0 0 0; font-size: 11px; opacity: 0.9; text-transform: uppercase; letter-spacing: 1.5px; color: #C8D7CD;">Premium Floral Studio & Boutique</p>
        </div>
        <div style="text-align: right;">
          <h2 style="margin: 0; font-size: 16px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #FAF8F5;">Official Receipt</h2>
          <p style="margin: 4px 0 0 0; font-size: 11px; opacity: 0.9; color: #C8D7CD;">Date: ${formattedDate}</p>
        </div>
      </div>

      <!-- Order Details Summary Bar -->
      <div style="background-color: #F0EDE6; border: 1px solid #E2DDD5; border-radius: 14px; padding: 18px 24px; display: flex; justify-content: space-between; align-items: center; margin-bottom: 28px;">
        <div>
          <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #666666;">Order Number</span>
          <p style="margin: 3px 0 0 0; font-family: monospace; font-size: 18px; font-weight: 700; color: #2C4A3E;">${order.orderNumber}</p>
        </div>
        <div>
          <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #666666;">Status</span>
          <p style="margin: 3px 0 0 0; font-size: 12px; font-weight: 700; color: #2C4A3E; text-transform: uppercase;">${order.status.replace(/_/g, ' ')}</p>
        </div>
        <div style="text-align: right;">
          <span style="font-size: 10px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #666666;">Payment Method</span>
          <p style="margin: 3px 0 0 0; font-size: 12px; font-weight: 700; color: #2C4A3E; text-transform: capitalize;">${order.paymentMethod.replace(/_/g, ' ')}</p>
        </div>
      </div>

      <!-- Customer & Delivery Details Grid -->
      <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 24px; margin-bottom: 28px;">
        <div style="background-color: #FFFFFF; border: 1px solid #E2DDD5; border-radius: 14px; padding: 20px;">
          <h3 style="margin: 0 0 12px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #2C4A3E; border-bottom: 1px solid #F0EDE6; padding-bottom: 8px;">Customer Details</h3>
          <p style="margin: 0 0 4px 0; font-size: 13px; font-weight: 600; color: #2C4A3E;">${order.customerName}</p>
          <p style="margin: 0 0 4px 0; font-size: 12px; color: #666666;">Email: ${order.customerEmail}</p>
          <p style="margin: 0; font-size: 12px; color: #666666;">Phone: ${order.customerPhone}</p>
        </div>

        <div style="background-color: #FFFFFF; border: 1px solid #E2DDD5; border-radius: 14px; padding: 20px;">
          <h3 style="margin: 0 0 12px 0; font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px; color: #2C4A3E; border-bottom: 1px solid #F0EDE6; padding-bottom: 8px;">Delivery Destination</h3>
          <p style="margin: 0; font-size: 12px; color: #434343; line-height: 1.5;">${order.deliveryAddress}</p>
        </div>
      </div>

      <!-- Itemized Arrangements Table -->
      <div style="background-color: #FFFFFF; border: 1px solid #E2DDD5; border-radius: 14px; overflow: hidden; margin-bottom: 28px;">
        <table style="width: 100%; border-collapse: collapse; text-align: left;">
          <thead>
            <tr style="background-color: #2C4A3E; color: #FAF8F5; font-size: 11px; text-transform: uppercase; letter-spacing: 1px;">
              <th style="padding: 14px 20px; color: #FAF8F5;">Flower Arrangement</th>
              <th style="padding: 14px 20px; text-align: center; color: #FAF8F5;">Qty</th>
              <th style="padding: 14px 20px; text-align: right; color: #FAF8F5;">Unit Price</th>
              <th style="padding: 14px 20px; text-align: right; color: #FAF8F5;">Total Amount</th>
            </tr>
          </thead>
          <tbody>
            ${(order.items || []).map((item, idx) => `
              <tr style="border-bottom: 1px solid #F0EDE6; background-color: ${idx % 2 === 1 ? '#FAF8F5' : '#FFFFFF'}; font-size: 13px;">
                <td style="padding: 14px 20px; font-weight: 600; color: #2C4A3E;">${item.product?.name || 'Bouquet Arrangement'}</td>
                <td style="padding: 14px 20px; text-align: center; color: #666666;">${item.quantity}</td>
                <td style="padding: 14px 20px; text-align: right; color: #434343;">₱${item.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
                <td style="padding: 14px 20px; text-align: right; font-weight: 700; color: #2C4A3E;">₱${(item.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>

      <!-- Summary & Totals -->
      <div style="display: flex; justify-content: flex-end; margin-bottom: 36px;">
        <div style="width: 280px; background-color: #FFFFFF; border: 1px solid #E2DDD5; border-radius: 14px; padding: 20px;">
          <div style="display: flex; justify-content: space-between; font-size: 12px; color: #666666; margin-bottom: 8px;">
            <span>Subtotal</span>
            <span style="font-weight: 600; color: #2C4A3E;">₱${order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
          </div>
          <div style="display: flex; justify-content: space-between; font-size: 12px; color: #666666; margin-bottom: 12px;">
            <span>Delivery Fee</span>
            <span style="font-weight: 600; color: #2E6F40;">FREE</span>
          </div>
          <div style="border-top: 1.5px border-dashed #E2DDD5; padding-top: 12px; display: flex; justify-content: space-between; font-size: 15px; font-weight: 700; color: #2C4A3E;">
            <span>Total Paid</span>
            <span>₱${order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}</span>
          </div>
        </div>
      </div>

      <!-- Footer -->
      <div style="border-top: 1px solid #E2DDD5; padding-top: 20px; text-align: center; font-size: 11px; color: #888888; font-style: italic;">
        <p style="margin: 0 0 4px 0;">Thank you for trusting Elven Boutique with your floral arrangements.</p>
        <p style="margin: 0;">Elven Boutique — Premium Floral Studio</p>
      </div>
    </div>
  `;

  document.body.appendChild(container);

  try {
    const canvas = await html2canvas(container, {
      scale: 2,
      useCORS: true,
      backgroundColor: '#FAF8F5',
    });

    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
    });

    const imgWidth = 210; // A4 width mm
    const imgHeight = (canvas.height * imgWidth) / canvas.width;

    pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
    pdf.save(`Receipt-${order.orderNumber}.pdf`);
  } catch (err) {
    console.error('Error generating PDF receipt:', err);
  } finally {
    document.body.removeChild(container);
  }
};
