import jsPDF from 'jspdf';
import { Order } from '../types';

export const generateReceiptPDF = (order: Order) => {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Header Background Banner (Forest Green)
  doc.setFillColor(44, 74, 62); // #2C4A3E
  doc.rect(0, 0, 210, 42, 'F');

  // Store Brand Name
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.setTextColor(250, 248, 245); // Warm white
  doc.text('ELVEN BOUTIQUE', 15, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(200, 215, 205);
  doc.text('PREMIUM FLORAL STUDIO & BOUTIQUE', 15, 27);

  // Title on Right Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(14);
  doc.setTextColor(255, 255, 255);
  doc.text('OFFICIAL RECEIPT', 195, 20, { align: 'right' });

  const formattedDate = new Date(order.createdAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.text(`DATE: ${formattedDate}`, 195, 27, { align: 'right' });

  let y = 52;

  // Order Details Summary Bar
  doc.setFillColor(245, 243, 238);
  doc.roundedRect(15, y, 180, 22, 3, 3, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(44, 74, 62);
  doc.text(`Order Number: ${order.orderNumber}`, 22, y + 9);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(102, 102, 102);
  doc.text(`Status: ${order.status.replace(/_/g, ' ')}`, 22, y + 16);

  doc.setFont('helvetica', 'bold');
  doc.setTextColor(44, 74, 62);
  doc.text(`Payment Method: ${order.paymentMethod.replace(/_/g, ' ')}`, 188, y + 12, { align: 'right' });

  y += 32;

  // Customer & Delivery Grid
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(44, 74, 62);
  doc.text('CUSTOMER DETAILS', 15, y);
  doc.text('DELIVERY DESTINATION', 110, y);

  doc.setLineWidth(0.4);
  doc.setDrawColor(200, 200, 200);
  doc.line(15, y + 3, 95, y + 3);
  doc.line(110, y + 3, 195, y + 3);

  y += 10;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(43, 43, 43);
  doc.text(`Name: ${order.customerName}`, 15, y);
  doc.text(`Email: ${order.customerEmail}`, 15, y + 6);
  doc.text(`Phone: ${order.customerPhone}`, 15, y + 12);

  // Address wrapping
  const splitAddress = doc.splitTextToSize(order.deliveryAddress, 85);
  doc.text(splitAddress, 110, y);

  y += Math.max(20, splitAddress.length * 6 + 4);

  // Items Table Header
  doc.setFillColor(44, 74, 62);
  doc.rect(15, y, 180, 9, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(255, 255, 255);
  doc.text('FLOWER ARRANGEMENT', 20, y + 6);
  doc.text('QTY', 125, y + 6, { align: 'center' });
  doc.text('UNIT PRICE', 155, y + 6, { align: 'right' });
  doc.text('AMOUNT', 190, y + 6, { align: 'right' });

  y += 9;

  // Table Body Rows
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(43, 43, 43);

  order.items?.forEach((item, idx) => {
    if (idx % 2 === 1) {
      doc.setFillColor(248, 247, 244);
      doc.rect(15, y, 180, 9.5, 'F');
    }

    doc.text(item.product?.name || 'Bouquet Arrangement', 20, y + 6.5);
    doc.text(`${item.quantity}`, 125, y + 6.5, { align: 'center' });
    doc.text(`PHP ${item.price.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, 155, y + 6.5, { align: 'right' });
    doc.text(`PHP ${(item.price * item.quantity).toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, 190, y + 6.5, { align: 'right' });

    y += 9.5;
  });

  doc.setDrawColor(220, 220, 220);
  doc.line(15, y, 195, y);

  y += 10;

  // Totals Summary Box
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(102, 102, 102);

  doc.text('Subtotal:', 140, y);
  doc.text(`PHP ${order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, 190, y, { align: 'right' });

  y += 6;
  doc.text('Delivery Fee:', 140, y);
  doc.text('FREE', 190, y, { align: 'right' });

  y += 8;
  doc.setFillColor(245, 243, 238);
  doc.roundedRect(135, y - 4, 60, 11, 2, 2, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(44, 74, 62);
  doc.text('Total Paid:', 140, y + 3);
  doc.text(`PHP ${order.total.toLocaleString('en-PH', { minimumFractionDigits: 2 })}`, 190, y + 3, { align: 'right' });

  // Footer Note
  y = 265;
  doc.setDrawColor(220, 220, 220);
  doc.line(15, y, 195, y);

  doc.setFont('helvetica', 'italic');
  doc.setFontSize(8);
  doc.setTextColor(120, 120, 120);
  doc.text('Thank you for trusting Elven Boutique. For any inquiries regarding your order, please contact support.', 105, y + 6, { align: 'center' });
  doc.text('Elven Boutique - Premium Floral Studio', 105, y + 10, { align: 'center' });

  // Download PDF
  doc.save(`Receipt-${order.orderNumber}.pdf`);
};
