import PDFDocument from 'pdfkit';
import fs from 'fs';
import path from 'path';

const generateInvoice = (order, user) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ size: 'A4', margin: 50 });
      const buffers = [];
      doc.on('data', (chunk) => buffers.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(buffers)));

      const logoPath = path.join(process.cwd(), 'backend', 'uploads', 'logo.png');
      if (fs.existsSync(logoPath)) {
        doc.image(logoPath, 50, 45, { width: 100 });
      }

      doc.fontSize(20).text('Invoice', 50, 160);
      doc.moveDown();

      doc.fontSize(12).text(`Order ID: ${order._id}`);
      doc.text(`Date: ${new Date(order.date).toLocaleDateString()}`);

      const address = order.address;
      doc.moveDown();
      doc.text('Bill To:');
      doc.text(`${address.firstName} ${address.lastName}`);
      doc.text(address.street);
      doc.text(`${address.city}, ${address.state}`);
      doc.text(`${address.country} - ${address.zipcode}`);

      doc.moveDown();

      order.items.forEach((item) => {
        doc.text(`${item.name} (${item.size}) x${item.quantity} - ${item.price}`);
      });

      doc.moveDown();
      doc.text(`Subtotal: ${order.amount}`);
      const taxRate = parseFloat(process.env.TAX_RATE || '0');
      const tax = order.amount * taxRate;
      doc.text(`Tax (${taxRate * 100}%): ${tax.toFixed(2)}`);
      doc.text(`Total: ${(order.amount + tax).toFixed(2)}`);

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

export default generateInvoice;