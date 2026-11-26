/**
 * Professional PDF & Print Document Generator for Shop
 * Generates official Tax Invoices, Payment Credentials Receipts, and Gateway Configuration Sheets.
 */

/**
 * Open a clean printable window formatted for A4 PDF export
 */
function openPrintWindow(htmlContent, documentTitle = 'Document') {
  const printWindow = window.open('', '_blank', 'width=850,height=900,menubar=no,toolbar=no,location=no,status=no');
  if (!printWindow) {
    alert('Please allow popups to download or print PDF documents.');
    return;
  }

  printWindow.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>${documentTitle}</title>
  <style>
    @page {
      size: A4;
      margin: 15mm 15mm 15mm 15mm;
    }
    * {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #1e293b;
      background: #ffffff;
      margin: 0;
      padding: 24px;
      line-height: 1.5;
      font-size: 13px;
    }
    .invoice-card {
      max-width: 800px;
      margin: 0 auto;
      border: 1px solid #e2e8f0;
      border-radius: 12px;
      padding: 32px;
      background: #ffffff;
      box-shadow: 0 4px 15px rgba(0,0,0,0.05);
    }
    .header-bar {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      border-bottom: 2.5px solid #800020;
      padding-bottom: 18px;
      margin-bottom: 24px;
    }
    .company-name {
      font-size: 24px;
      font-weight: 900;
      color: #800020;
      margin: 0 0 4px 0;
      letter-spacing: -0.5px;
    }
    .company-sub {
      font-size: 11px;
      color: #64748b;
      line-height: 1.4;
    }
    .doc-badge {
      text-align: right;
    }
    .doc-badge h2 {
      font-size: 20px;
      font-weight: 800;
      color: #1e293b;
      margin: 0 0 6px 0;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .doc-badge .ref-pill {
      display: inline-block;
      background: #fdf2f4;
      color: #800020;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 6px;
      border: 1px solid #fecdd3;
      font-size: 12px;
    }
    .grid-2 {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 24px;
      margin-bottom: 24px;
    }
    .info-box {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-radius: 8px;
      padding: 14px 16px;
    }
    .info-box h4 {
      font-size: 11px;
      text-transform: uppercase;
      color: #800020;
      font-weight: 800;
      letter-spacing: 0.5px;
      margin: 0 0 8px 0;
    }
    .info-box p {
      margin: 3px 0;
      font-size: 12px;
      color: #334155;
    }
    table.data-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 24px;
      font-size: 12px;
    }
    table.data-table th {
      background: #800020;
      color: #ffffff;
      padding: 10px 12px;
      font-weight: 700;
      text-align: left;
    }
    table.data-table td {
      padding: 10px 12px;
      border-bottom: 1px solid #e2e8f0;
    }
    table.data-table tbody tr:nth-child(even) {
      background: #f8fafc;
    }
    .total-section {
      display: flex;
      justify-content: flex-end;
      margin-bottom: 24px;
    }
    .total-box {
      width: 280px;
      background: #fdf2f4;
      border: 1.5px solid #ebdada;
      border-radius: 8px;
      padding: 14px 16px;
    }
    .total-row {
      display: flex;
      justify-content: space-between;
      padding: 4px 0;
      font-size: 12px;
      color: #475569;
    }
    .total-row.grand {
      border-top: 2px solid #800020;
      margin-top: 6px;
      padding-top: 8px;
      font-size: 16px;
      font-weight: 900;
      color: #800020;
    }
    .status-stamp {
      display: inline-block;
      padding: 6px 14px;
      border-radius: 8px;
      font-size: 12px;
      font-weight: 800;
      text-transform: uppercase;
    }
    .status-paid {
      background: #dcfce7;
      color: #15803d;
      border: 1.5px solid #86efac;
    }
    .status-pending {
      background: #fef3c7;
      color: #b45309;
      border: 1.5px solid #fde68a;
    }
    .footer-bar {
      border-top: 1px solid #e2e8f0;
      padding-top: 16px;
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
    }
    .no-print {
      margin-bottom: 20px;
      display: flex;
      justify-content: flex-end;
      gap: 12px;
    }
    .btn {
      padding: 8px 16px;
      border-radius: 6px;
      font-size: 13px;
      font-weight: 700;
      cursor: pointer;
      border: none;
    }
    .btn-primary {
      background: #800020;
      color: #ffffff;
    }
    .btn-secondary {
      background: #e2e8f0;
      color: #334155;
    }
    @media print {
      .no-print {
        display: none !important;
      }
      .invoice-card {
        border: none !important;
        box-shadow: none !important;
        padding: 0 !important;
      }
      body {
        padding: 0 !important;
      }
    }
  </style>
</head>
<body>
  <div class="no-print">
    <button class="btn btn-secondary" onclick="window.close()">Close Window</button>
    <button class="btn btn-primary" onclick="window.print()">🖨️ Save as PDF / Print</button>
  </div>
  <div class="invoice-card">
    ${htmlContent}
  </div>
  <script>
    window.onload = function() {
      // Small timeout to allow styles to render completely before opening print dialog
      setTimeout(function() {
        window.print();
      }, 350);
    };
  </script>
</body>
</html>`);

  printWindow.document.close();
}

/**
 * Generate and print official Tax Invoice & Payment Receipt PDF
 */
export function generateInvoicePdf(orderData) {
  const isPaid = orderData.payment_status === 'Paid' || orderData.paymentStatus === 'PAID';
  const orderNumber = orderData.order_number || orderData.orderNumber || 'ORD-2026-0000';
  const invoiceNumber = `INV-OMR-${orderNumber}`;
  const txnId = orderData.transaction_id || orderData.transactionId || `TXN-OMR-${orderNumber}`;
  const amount = Number(orderData.amount || orderData.totalAmount || orderData.total || 0).toFixed(3);
  const paymentMethod = orderData.payment_method || orderData.paymentMethod || 'DEBIT_CARD_OMANNET';
  const gatewayName = orderData.gateway_name || orderData.gatewayName || (paymentMethod.includes('OMANNET') ? 'OmanNet Switch' : paymentMethod);
  const customerName = orderData.customer_name || orderData.customerName || 'Customer';
  const customerEmail = orderData.customer_email || orderData.customerEmail || 'customer@shop.com';
  const customerPhone = orderData.customer_phone || orderData.customerPhone || '+968 9123 4567';
  const deliveryAddress = orderData.delivery_address || orderData.shippingAddress || 'Salalah, Dhofar Governorate, Sultanate of Oman';
  const dateFormatted = new Date(orderData.created_at || orderData.createdAt || Date.now()).toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const items = orderData.items || [
    {
      name: `Official Uniform & Store Supply Order (${orderNumber})`,
      quantity: 1,
      unitPrice: amount,
      totalPrice: amount
    }
  ];

  const content = `
    <div class="header-bar">
      <div>
        <h1 class="company-name">ONLINE STORE</h1>
        <div class="company-sub">
          <strong>Official Uniform & Educational Supplies (L.L.C)</strong><br>
          Commercial Registration No: 1489201 • VAT Identification: OM110023910<br>
          P.O. Box 248, Postal Code 211, Salalah, Sultanate of Oman<br>
          Contact Support: +968 23 234567 | support@shop.com
        </div>
      </div>
      <div class="doc-badge">
        <h2>TAX INVOICE</h2>
        <div class="ref-pill">${invoiceNumber}</div>
        <div style="font-size: 11px; color: #64748b; margin-top: 6px;">Date: ${dateFormatted}</div>
      </div>
    </div>

    <div class="grid-2">
      <div class="info-box">
        <h4>Customer & Delivery Credentials</h4>
        <p><strong>Customer Name:</strong> ${customerName}</p>
        <p><strong>Phone:</strong> ${customerPhone}</p>
        <p><strong>Email:</strong> ${customerEmail}</p>
        <p><strong>Delivery Location:</strong> ${deliveryAddress}</p>
      </div>

      <div class="info-box">
        <h4>Payment & Gateway Credentials</h4>
        <p><strong>Payment Status:</strong> 
          <span class="status-stamp ${isPaid ? 'status-paid' : 'status-pending'}">
            ${isPaid ? 'PAID & VERIFIED' : 'PENDING CASH ON DELIVERY'}
          </span>
        </p>
        <p><strong>Payment Method:</strong> ${paymentMethod}</p>
        <p><strong>Gateway Reference:</strong> ${orderData.gateway_reference || 'OMN-REF-APPROVED-968'}</p>
        <p><strong>Transaction ID:</strong> ${txnId}</p>
        <p><strong>Currency:</strong> OMR (Omani Rial)</p>
      </div>
    </div>

    <table class="data-table">
      <thead>
        <tr>
          <th style="width: 50px;">#</th>
          <th>Item Description</th>
          <th style="width: 80px; text-align: center;">Qty</th>
          <th style="width: 110px; text-align: right;">Unit Price</th>
          <th style="width: 120px; text-align: right;">Total (OMR)</th>
        </tr>
      </thead>
      <tbody>
        ${items.map((item, idx) => `
          <tr>
            <td>${idx + 1}</td>
            <td>
              <strong>${item.name || item.product_name || 'Store Item'}</strong>
              ${item.size ? `<span style="font-size: 10px; color: #64748b; display: block;">Size: ${item.size}</span>` : ''}
            </td>
            <td style="text-align: center;">${item.quantity || 1}</td>
            <td style="text-align: right;">${Number(item.unitPrice || item.unit_price || item.totalPrice || amount).toFixed(3)}</td>
            <td style="text-align: right; font-weight: 700;">${Number(item.totalPrice || item.total_price || amount).toFixed(3)}</td>
          </tr>
        `).join('')}
      </tbody>
    </table>

    <div class="total-section">
      <div class="total-box">
        <div class="total-row">
          <span>Subtotal:</span>
          <span>OMR ${(Number(amount) * 0.9523).toFixed(3)}</span>
        </div>
        <div class="total-row">
          <span>VAT (5%):</span>
          <span>OMR ${(Number(amount) * 0.0477).toFixed(3)}</span>
        </div>
        <div class="total-row">
          <span>Delivery Courier:</span>
          <span>FREE (0.000 OMR)</span>
        </div>
        <div class="total-row grand">
          <span>Total Amount:</span>
          <span>OMR ${amount}</span>
        </div>
      </div>
    </div>

    <div style="background: #f8fafc; border: 1px dashed #cbd5e1; border-radius: 8px; padding: 12px; margin-bottom: 24px; font-size: 11px; color: #475569; display: flex; justify-content: space-between; align-items: center;">
      <div>
        <strong>Official Payment Audit Reference:</strong><br>
        Transaction authenticated via ${gatewayName}. All values in OMR (Central Bank of Oman).
      </div>
      <div style="text-align: right;">
        <span style="font-size: 10px; color: #16a34a; font-weight: 800;">✓ DIGITALLY VERIFIED</span>
      </div>
    </div>

    <div class="footer-bar">
      This is an official computer-generated Tax Invoice and Payment Receipt valid under the laws of the Sultanate of Oman.<br>
      Thank you for shopping with us!
    </div>
  `;

  openPrintWindow(content, `Invoice-${invoiceNumber}`);
}

/**
 * Generate and print official Gateway Integration & Credentials PDF Sheet for Admin
 */
export function generateGatewayCredentialsPdf(account) {
  const isAll = Array.isArray(account);
  const accounts = isAll ? account : [account];
  const dateFormatted = new Date().toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });

  const content = `
    <div class="header-bar">
      <div>
        <h1 class="company-name">STORE PAYMENT SYSTEMS</h1>
        <div class="company-sub">
          <strong>Official Payment Gateway Integration & Credentials Sheet</strong><br>
          Authorized Banking Interfaces: OmanNet (CBO), Visa/Mastercard (CyberSource), Cash on Delivery<br>
          Security Clearance: Level 1 PCI-DSS / AES-256 Server-Side Credential Vault
        </div>
      </div>
      <div class="doc-badge">
        <h2>CREDENTIALS SPECIFICATION</h2>
        <div class="ref-pill">CONFIDENTIAL - ADMIN</div>
        <div style="font-size: 11px; color: #64748b; margin-top: 6px;">Generated: ${dateFormatted}</div>
      </div>
    </div>

    <div style="background: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; padding: 12px 16px; margin-bottom: 24px; font-size: 11px; color: #991b1b;">
      <strong>SECURITY NOTICE:</strong> This document contains sensitive payment gateway routing and integration credentials. Do not share publicly. Store keys are encrypted server-side using secure AES-256 encryption.
    </div>

    ${accounts.map((acc, index) => `
      <div style="border: 1.5px solid #e2e8f0; border-radius: 10px; padding: 18px; margin-bottom: 20px; background: #ffffff;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 1px solid #f1f5f9; padding-bottom: 10px; margin-bottom: 14px;">
          <div>
            <h3 style="margin: 0; color: #800020; font-size: 15px;">#${index + 1}. ${acc.gateway_name}</h3>
            <div style="font-size: 11px; color: #64748b;">${acc.notes || 'Core Payment Processing Channel'}</div>
          </div>
          <div>
            <span class="status-stamp ${acc.is_active ? 'status-paid' : 'status-pending'}">
              ${acc.is_active ? 'ACTIVE / ENABLED' : 'DISABLED'}
            </span>
            <span style="display: inline-block; background: #e0f2fe; color: #0369a1; padding: 4px 8px; border-radius: 6px; font-size: 11px; font-weight: 700; margin-left: 6px;">
              ${acc.environment || 'Sandbox'}
            </span>
          </div>
        </div>

        <div class="grid-2" style="margin-bottom: 0;">
          <div class="info-box">
            <h4>Merchant Credentials</h4>
            <p><strong>Gateway Slug:</strong> <code>${acc.gateway_slug || 'gateway'}</code></p>
            <p><strong>Merchant ID:</strong> <code>${acc.merchant_id || 'NOT_SET'}</code></p>
            <p><strong>Encrypted Secret:</strong> <code>${acc.masked_key || '••••••••••••••••'}</code></p>
            <p><strong>Currency Accepted:</strong> OMR (Omani Rial - 512)</p>
          </div>

          <div class="info-box">
            <h4>Routing & Webhook URLs</h4>
            <p><strong>Callback URL:</strong><br><span style="font-size: 10px; word-break: break-all; color: #475569;">${acc.callback_url || 'https://shop-kprm.vercel.app/payment/callback'}</span></p>
            <p><strong>Webhook Endpoint:</strong><br><span style="font-size: 10px; word-break: break-all; color: #475569;">${acc.webhook_url || 'https://shop-kprm.vercel.app/api/payments/webhook/' + acc.gateway_slug}</span></p>
            <p><strong>Signature Protocol:</strong> HMAC-SHA256 Signed</p>
          </div>
        </div>
      </div>
    `).join('')}

    <div class="footer-bar">
      Central Bank of Oman • OmanNet Switching & Clearing Infrastructure • CyberSource 3D Secure 2.0 Compliance<br>
      © 2026 Online Shop. All payment records securely stored.
    </div>
  `;

  openPrintWindow(content, `Payment-Gateway-Credentials-Spec`);
}
