import { formatDate, formatINR, getBatchLabel, getPaymentDateValue, getPaymentModeLabel } from './formatters'

function escapeHtml(value) {
  const str = String(value ?? '')
  let clean = ''
  for (let i = 0; i < str.length; i++) {
    const c = str.charCodeAt(i)
    if (c === 9 || c === 10 || c === 13 || (c >= 32 && c !== 127)) clean += str[i]
  }
  return clean
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function openPrintableReceipt({ gym, extras, member, payment, receiptNo, newExpiry, paymentMode, balanceDue }) {
  const paidDate = formatDate(getPaymentDateValue(payment))
  const expDate = formatDate(newExpiry || member?.expiry_date)
  const amount = formatINR(payment?.amount)
  const due = Number(balanceDue ?? payment?.balance_due ?? 0)
  const mode = getPaymentModeLabel(paymentMode || payment?.payment_mode)
  const batch = getBatchLabel(member?.batch)
  const months = Number(payment?.months_added ?? member?.plan_months ?? 1)
  const safe = escapeHtml

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width,initial-scale=1" />
<meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline';" />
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
    background: #0A0A0C;
    color: #fff;
    padding: 28px 28px 24px;
    border-bottom: 4px solid #FF5500;
    display: flex;
    justify-content: space-between;
    gap: 16px;
    align-items: flex-start;
  }
  .brand { font-size: 22px; font-weight: 900; letter-spacing: 0.02em; text-transform: uppercase; }
  .sub { font-size: 12px; color: #A1A1AA; margin-top: 4px; line-height: 1.5; }
  .badge {
    background: rgba(163, 230, 53, 0.18);
    color: #A3E635;
    border: 1px solid rgba(163, 230, 53, 0.45);
    font-size: 11px;
    font-weight: 800;
    padding: 5px 12px;
    border-radius: 6px;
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
  .total-amt { font-size: 26px; font-weight: 900; color: #FF5500; }
  .balance {
    margin-top: 10px;
    background: #fef2f2;
    border: 1px solid #fecaca;
    border-radius: 10px;
    padding: 10px 14px;
    font-size: 12px;
    color: #991b1b;
    display: flex;
    justify-content: space-between;
    font-weight: 700;
  }
  .validity {
    margin-top: 14px;
    background: #f4fce3;
    border: 1px solid #bef264;
    border-radius: 12px;
    padding: 12px 16px;
    font-size: 13px;
    color: #365314;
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
    background: #FF5500;
    color: #0A0A0C;
    font-weight: 800;
    border: none;
    border-radius: 12px;
    padding: 12px 26px;
    font-size: 14px;
    cursor: pointer;
    text-transform: uppercase;
    letter-spacing: 0.05em;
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
        <div class="brand">${safe(gym?.gym_name || 'FITPRO GYM')}</div>
        <div class="sub">
          ${extras?.address ? safe(extras.address) + '<br/>' : ''}
          ${extras?.phone ? 'Ph: ' + safe(extras.phone) + ' • ' : ''}${gym?.upi_id ? 'UPI: ' + safe(gym.upi_id) : 'Official Membership Receipt'}
          ${extras?.gstin ? '<br/>GSTIN: ' + safe(extras.gstin) : ''}
        </div>
      </div>
      <div class="badge">${due > 0 ? 'PARTIAL' : 'PAID ✓'}</div>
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
          <div class="label">Mode / Batch</div>
          <div class="value">${safe(mode)} • ${safe(batch)}</div>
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
            <td><strong>${months > 0 ? 'Gym Membership Renewal' : 'Balance Fee Settlement'}</strong><br/><span style="font-size:12px;color:#64748b">${safe(batch)} Batch Access + QR Gate</span></td>
            <td>${months > 0 ? `${safe(months)} Month${months > 1 ? 's' : ''}` : 'Settlement'}</td>
            <td><strong>${safe(amount)}</strong></td>
          </tr>
        </tbody>
      </table>

      <div class="total-box">
        <span style="font-size:13px;font-weight:700;color:#9a3412">TOTAL AMOUNT RECEIVED</span>
        <span class="total-amt">${safe(amount)}</span>
      </div>

      ${due > 0 ? `<div class="balance"><span>Balance Pending</span><span>${safe(formatINR(due))}</span></div>` : ''}

      <div class="validity">
        <span><strong>Valid Till</strong></span>
        <span><strong>${safe(expDate)}</strong></span>
      </div>
    </div>
    <div class="footer">
      ${safe(extras?.receiptNote || 'Fees once paid are non-refundable. Thank you for training with us!')}
      <br/>Generated by <strong>FITPRO</strong>
    </div>
  </div>
  <button id="fp-print" class="print-btn">Print / Save as PDF</button>
</body>
</html>`

  const win = window.open('', '_blank', 'width=720,height=860')
  if (!win) {
    const blob = new Blob([html], { type: 'text/html;charset=utf-8' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `FITPRO-Receipt-${safe(receiptNo).replace(/[^a-zA-Z0-9_-]/g, '')}.html`
    a.click()
    URL.revokeObjectURL(url)
    return 'downloaded'
  }
  win.opener = null
  win.document.open()
  win.document.write(html)
  win.document.close()
  const btn = win.document.getElementById('fp-print')
  if (btn) btn.addEventListener('click', () => win.print())
  return 'opened'
}
