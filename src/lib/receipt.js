import { formatDate, formatINR, getBatchLabel, getPaymentDateValue } from './formatters'

export function openPrintableReceipt({ gym, extras, member, payment, receiptNo, newExpiry }) {
  const paidDate = formatDate(getPaymentDateValue(payment))
  const expDate = formatDate(newExpiry || member?.expiry_date)
  const amount = formatINR(payment?.amount)
  const batch = getBatchLabel(member?.batch)
  const months = payment?.months_added || member?.plan_months || 1
  const safe = (v) =>
    String(v ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<title>Receipt #${safe(receiptNo)} — ${safe(gym?.gym_name)}</title>
<style>
  * { box-sizing: border-box; }
  body {
    margin: 0;
    padding: 32px 16px;
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    background: #f1f5f9;
    color: #0f172a;
  }
  .sheet {
    max-width: 560px;
    margin: 0 auto;
    background: #ffffff;
    border-radius: 20px;
    overflow: hidden;
    box-shadow: 0 20px 50px rgba(15, 23, 42, 0.12);
    border: 1px solid #e2e8f0;
  }
  .header {
    background: linear-gradient(135deg, #090b10 0%, #151b2a 100%);
    color: #fff;
    padding: 28px 28px 24px;
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: flex-start;
  }
  .brand { font-size: 22px; font-weight: 800; letter-spacing: -0.02em; }
  .sub { font-size: 12px; color: #94a3b8; margin-top: 4px; line-height: 1.5; }
  .badge {
    background: rgba(16, 185, 129, 0.2);
    color: #34d399;
    border: 1px solid rgba(52, 211, 153, 0.4);
    font-size: 11px;
    font-weight: 700;
    padding: 5px 12px;
    border-radius: 999px;
    letter-spacing: 0.08em;
    white-space: nowrap;
  }
  .body { padding: 28px; }
  .meta-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 14px;
    padding-bottom: 20px;
    border-bottom: 1px dashed #cbd5e1;
  }
  .label { font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #64748b; font-weight: 600; }
  .value { font-size: 14px; font-weight: 700; color: #0f172a; margin-top: 3px; }
  table { width: 100%; border-collapse: collapse; margin: 22px 0; }
  th {
    text-align: left;
    font-size: 11px;
    text-transform: uppercase;
    letter-spacing: 0.08em;
    color: #64748b;
    padding: 10px 0;
    border-bottom: 1px solid #e2e8f0;
  }
  th:last-child, td:last-child { text-align: right; }
  td { padding: 14px 0; font-size: 14px; border-bottom: 1px solid #f1f5f9; }
  .total-box {
    background: #fff7ed;
    border: 1px solid #fed7aa;
    border-radius: 14px;
    padding: 16px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .total-amt { font-size: 26px; font-weight: 800; color: #ea580c; }
  .validity {
    margin-top: 16px;
    background: #ecfdf5;
    border: 1px solid #a7f3d0;
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 13px;
    color: #065f46;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  .footer {
    padding: 18px 28px 24px;
    background: #f8fafc;
    border-top: 1px solid #e2e8f0;
    font-size: 11px;
    color: #64748b;
    text-align: center;
    line-height: 1.6;
  }
  .print-btn {
    display: block;
    margin: 20px auto 0;
    background: #f97316;
    color: #090b10;
    font-weight: 700;
    border: none;
    border-radius: 12px;
    padding: 12px 26px;
    font-size: 14px;
    cursor: pointer;
  }
  @media print {
    body { background: #fff; padding: 0; }
    .sheet { box-shadow: none; border: none; max-width: 100%; border-radius: 0; }
    .print-btn { display: none; }
  }
</style>
</head>
<body>
  <div class="sheet">
    <div class="header">
      <div>
        <div class="brand">${safe(gym?.gym_name || 'FitPro Gym')}</div>
        <div class="sub">
          ${extras?.address ? safe(extras.address) + '<br/>' : ''}
          ${extras?.phone ? 'Ph: ' + safe(extras.phone) + ' • ' : ''}${gym?.upi_id ? 'UPI: ' + safe(gym.upi_id) : 'Digital Membership Receipt'}
          ${extras?.gstin ? '<br/>GSTIN: ' + safe(extras.gstin) : ''}
        </div>
      </div>
      <div class="badge">PAID ✓</div>
    </div>
    <div class="body">
      <div class="meta-grid">
        <div>
          <div class="label">Receipt Number</div>
          <div class="value">#${safe(receiptNo)}</div>
        </div>
        <div style="text-align:right">
          <div class="label">Payment Date</div>
          <div class="value">${safe(paidDate)}</div>
        </div>
        <div>
          <div class="label">Member Name</div>
          <div class="value">${safe(member?.full_name || 'Member')}</div>
        </div>
        <div style="text-align:right">
          <div class="label">Phone / Batch</div>
          <div class="value">${safe(member?.phone || '—')} • ${safe(batch)}</div>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Description</th>
            <th>Duration</th>
            <th>Amount</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td><strong>Gym Membership Renewal</strong><br/><span style="font-size:12px;color:#64748b">${safe(batch)} Batch Access + QR Gate</span></td>
            <td>${safe(months)} Month${Number(months) > 1 ? 's' : ''}</td>
            <td><strong>${safe(amount)}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="total-box">
        <span style="font-size:13px;font-weight:700;color:#9a3412">TOTAL AMOUNT RECEIVED</span>
        <span class="total-amt">${safe(amount)}</span>
      </div>

      <div class="validity">
        <span><strong>New Membership Expiry Date</strong></span>
        <span><strong>${safe(expDate)}</strong></span>
      </div>
    </div>
    <div class="footer">
      ${safe(extras?.receiptNote || 'Fees once paid are non-refundable. Thank you for training with us!')}
      <br/>Generated by <strong>FitPro v2 Autonomous Gym OS</strong>
    </div>
  </div>
  <button class="print-btn" onclick="window.print()">Print / Save as PDF</button>
</body>
</html>`

  const win = window.open('', '_blank', 'width=720,height=860')
  if (!win) {
    // Fallback download as HTML file if popups blocked
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `FitPro-Receipt-${receiptNo}.html`
    a.click()
    URL.revokeObjectURL(url)
    return 'downloaded'
  }
  win.document.open()
  win.document.write(html)
  win.document.close()
  return 'opened'
}
