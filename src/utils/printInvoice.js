import { formatEGP } from '../data/product'
import { STATUS_META, formatDate } from '../components/admin/constants'

export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

export function exportOrdersCsv(orders) {
  const headers = [
    'رقم الطلب',
    'العميل',
    'الهاتف',
    'المحافظة',
    'طريقة الدفع',
    'الإجمالي',
    'الحالة',
    'ملاحظة الإدارة',
    'التاريخ',
  ]
  const rows = orders.map((o) => [
    o.id,
    o.customerName,
    o.phone,
    o.city,
    o.paymentMethod || 'كاش',
    o.total,
    (STATUS_META[o.status] || STATUS_META.pending).label,
    o.adminNote || '',
    o.createdAt,
  ])
  const csv =
    '\uFEFF' +
    [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(','))
      .join('\n')
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'matepad-orders.csv'
  a.click()
  URL.revokeObjectURL(url)
}

export function printShippingInvoice(order) {
  const win = window.open('', '_blank', 'width=820,height=920')
  if (!win) {
    window.alert('يرجى السماح بفتح النوافذ المنبثقة (Pop-ups) لطباعة الفاتورة.')
    return
  }

  const statusLabel = (STATUS_META[order.status] || STATUS_META.pending).label
  const itemsRows = (order.items || [])
    .map((item) => {
      const qty = Number(item.quantity) || 1
      const unitPrice = Number(item.unitPrice) || Math.round((Number(item.total) || 0) / qty)
      return `
        <tr>
          <td>
            <strong dir="ltr">HUAWEI MatePad Pro 13.2&quot;</strong><br />
            <span class="muted">${escapeHtml(item.colorName)} • ${escapeHtml(item.storageLabel)}${item.includePencil ? ' + قلم M-Pencil' : ''}</span>
          </td>
          <td class="center">${qty}</td>
          <td class="num">${escapeHtml(formatEGP(unitPrice))}</td>
          <td class="num"><strong>${escapeHtml(formatEGP(item.total))}</strong></td>
        </tr>
      `
    })
    .join('')

  const paymentMethod = escapeHtml(order.paymentMethod || 'كاش')
  const monthlyNote =
    order.paymentMethod === 'تقسيط 12 شهر'
      ? `القسط الشهري التقديري: ${formatEGP(Math.round(order.total / 12))} / شهر (12 شهراً)`
      : order.paymentMethod === 'تقسيط 24 شهر'
        ? `القسط الشهري التقديري: ${formatEGP(Math.round(order.total / 24))} / شهر (24 شهراً)`
        : 'الدفع كاش عند الاستلام أو عبر التحويل المتفق عليه'

  const html = `<!doctype html>
<html lang="ar" dir="rtl">
  <head>
    <meta charset="UTF-8" />
    <title>بوليصة شحن - ${escapeHtml(order.id)}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Arabic:wght@400;600;700&display=swap"
      rel="stylesheet"
    />
    <style>
      @page { size: A4; margin: 12mm; }
      * { box-sizing: border-box; margin: 0; padding: 0; }
      body { font-family: 'IBM Plex Sans Arabic', system-ui, sans-serif; color: #17243a; background: #fff; padding: 20px; line-height: 1.55; }
      .sheet { max-width: 720px; margin: 0 auto; border: 2px solid #17243a; border-radius: 10px; padding: 22px; }
      .header { display: flex; justify-content: space-between; align-items: flex-start; gap: 16px; padding-bottom: 14px; border-bottom: 2px solid #17243a; margin-bottom: 16px; }
      .brand h1 { font-size: 22px; font-weight: 700; }
      .brand p { font-size: 13px; color: #475467; }
      .meta { text-align: left; font-size: 13px; }
      .order-id { font-size: 18px; font-weight: 700; direction: ltr; display: inline-block; }
      .status { display: inline-block; margin-top: 4px; padding: 2px 10px; border: 1px solid #17243a; border-radius: 999px; font-size: 12px; font-weight: 600; }
      .grid { display: grid; grid-template-columns: 1.35fr 0.65fr; gap: 12px; margin-bottom: 16px; }
      .box { border: 1.5px solid #17243a; border-radius: 8px; padding: 12px 14px; }
      .box-title { font-size: 12px; font-weight: 700; color: #475467; margin-bottom: 6px; padding-bottom: 4px; border-bottom: 1px dashed #cbd5e1; }
      .customer-name { font-size: 17px; font-weight: 700; margin-bottom: 4px; }
      .phone { font-size: 18px; font-weight: 700; direction: ltr; display: inline-block; margin: 2px 0; }
      .row { font-size: 13.5px; margin-top: 4px; }
      table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 13px; }
      th, td { border: 1px solid #17243a; padding: 9px 10px; text-align: right; vertical-align: middle; }
      th { background: #f1f5f9; font-weight: 700; }
      .center { text-align: center; }
      .num { white-space: nowrap; }
      .muted { font-size: 12px; color: #475467; }
      .summary { display: flex; justify-content: space-between; align-items: center; gap: 16px; border: 2px solid #17243a; border-radius: 8px; padding: 12px 16px; background: #f8fafc; }
      .total-label { font-size: 13px; color: #475467; }
      .total-value { font-size: 22px; font-weight: 700; }
      .footer { margin-top: 14px; display: flex; justify-content: space-between; font-size: 11.5px; color: #667085; }
      .print-actions { max-width: 720px; margin: 0 auto 14px; display: flex; justify-content: flex-end; gap: 8px; }
      .print-btn { background: #2563eb; color: #fff; border: none; border-radius: 8px; padding: 9px 18px; font-family: inherit; font-size: 14px; font-weight: 600; cursor: pointer; }
      @media print { body { padding: 0; } .print-actions { display: none; } }
    </style>
  </head>
  <body>
    <div class="print-actions">
      <button type="button" class="print-btn" onclick="window.print()">طباعة البوليصة</button>
    </div>
    <div class="sheet">
      <div class="header">
        <div class="brand">
          <h1>MatePad Aura</h1>
          <p>بوليصة شحن وفاتورة عميل — جاهزة للصق على الطرد</p>
        </div>
        <div class="meta">
          <div class="order-id">${escapeHtml(order.id)}</div>
          <div>${escapeHtml(formatDate(order.createdAt))}</div>
          <span class="status">${escapeHtml(statusLabel)}</span>
        </div>
      </div>
      <div class="grid">
        <div class="box">
          <div class="box-title">بيانات المستلم (عنوان الشحن)</div>
          <div class="customer-name">${escapeHtml(order.customerName)}</div>
          <div><span class="phone">${escapeHtml(order.phone)}</span></div>
          <div class="row"><strong>المحافظة:</strong> ${escapeHtml(order.city)}</div>
          ${order.address ? `<div class="row"><strong>العنوان:</strong> ${escapeHtml(order.address)}</div>` : ''}
          ${order.notes ? `<div class="row"><strong>ملاحظات العميل:</strong> ${escapeHtml(order.notes)}</div>` : ''}
        </div>
        <div class="box">
          <div class="box-title">بيانات المرسل</div>
          <div class="row"><strong>MatePad Aura</strong></div>
          <div class="row">هاتف المتجر: <bdi dir="ltr">01062037805</bdi></div>
          <div class="row">طريقة الدفع: <strong>${paymentMethod}</strong></div>
          <div class="row muted" style="margin-top:8px;">ضمان رسمي لمدة سنتين • يُرجى فحص الطرد عند الاستلام</div>
        </div>
      </div>
      <table>
        <thead>
          <tr>
            <th>المنتج والمواصفات</th>
            <th class="center">الكمية</th>
            <th>سعر القطعة</th>
            <th>الإجمالي</th>
          </tr>
        </thead>
        <tbody>${itemsRows}</tbody>
      </table>
      <div class="summary">
        <div>
          <div class="total-label">طريقة الدفع: <strong>${paymentMethod}</strong></div>
          <div class="muted">${escapeHtml(monthlyNote)}</div>
        </div>
        <div style="text-align:left;">
          <div class="total-label">إجمالي الفاتورة</div>
          <div class="total-value">${escapeHtml(formatEGP(order.total))}</div>
        </div>
      </div>
      <div class="footer">
        <span>شكراً لاختيارك MatePad Aura</span>
        <span>توقيع المستلم: ___________________</span>
      </div>
    </div>
    <script>
      window.addEventListener('load', () => {
        setTimeout(() => window.print(), 250)
      })
    </script>
  </body>
</html>`

  win.document.open()
  win.document.write(html)
  win.document.close()
}
