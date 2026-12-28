import { Capacitor } from '@capacitor/core';
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import { Share } from '@capacitor/share';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { isNative } from './platform';
import type { Lang } from './types';
import type { CustomerComputed } from './risk';
import { computeRisk } from './risk';

function csvEscape(v: string): string {
  if (/[",\n\r]/.test(v)) return '"' + v.replace(/"/g, '""') + '"';
  return v;
}

function riskLabelEn(level: string): string {
  return level === 'red' ? 'High Risk' : level === 'yellow' ? 'Warning' : 'Safe';
}

function lastUpdated(c: CustomerComputed): string {
  if (!c.entries.length) return '';
  return c.entries[0].date;
}

export function buildCsv(rows: CustomerComputed[]): string {
  const header = ['Customer Name', 'Phone', 'Total Credit Amount', 'Risk Status', 'Last Updated Date'];
  const lines = rows.map((c) => {
    const risk = computeRisk(c.customer, c.entries);
    return [
      csvEscape(c.customer.name),
      csvEscape(c.customer.phone),
      String(Math.round(risk.balance)),
      csvEscape(riskLabelEn(risk.level)),
      lastUpdated(c),
    ].join(',');
  });
  // UTF-8 BOM so Excel renders correctly
  return '\uFEFF' + [header.join(','), ...lines].join('\r\n');
}

export async function downloadCsv(rows: CustomerComputed[]): Promise<void> {
  const csv = buildCsv(rows);
  const fname = `creditledger-${new Date().toISOString().slice(0, 10)}.csv`;

  if (isNative()) {
    const res = await Filesystem.writeFile({
      path: fname,
      data: csv,
      directory: Directory.Cache,
      encoding: Encoding.UTF8,
    });
    await Share.share({ title: 'CreditLedger CSV', url: res.uri });
    return;
  }

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = fname;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportPdf(rows: CustomerComputed[]): Promise<void> {
  const fname = `creditledger-statement-${new Date().toISOString().slice(0, 10)}.pdf`;

  if (isNative()) {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text('CreditLedger AI - Credit Statement', 14, 16);
    doc.setFontSize(9);
    doc.text(`Generated ${new Date().toLocaleDateString('en-GB')} - All amounts in PKR`, 14, 22);

    const debtors = rows.filter((r) => r.risk.balance > 0);
    const totalOutstanding = debtors.reduce((s, r) => s + r.risk.balance, 0);
    autoTable(doc, {
      startY: 28,
      head: [['Customer Name', 'Phone', 'Balance', 'Risk Status', 'Last Entry']],
      body: rows.map((r) => {
        const risk = computeRisk(r.customer, r.entries);
        return [r.customer.name, r.customer.phone, Math.round(risk.balance).toLocaleString('en-PK'), riskLabelEn(risk.level), lastUpdated(r)];
      }),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [20, 83, 45] },
    });
    const afterTable = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 40;
    doc.setFontSize(11);
    doc.text(`Total Outstanding: Rs ${Math.round(totalOutstanding).toLocaleString('en-PK')}`, 14, afterTable + 10);

    const b64 = doc.output('datauristring').split(',')[1];
    const res = await Filesystem.writeFile({
      path: fname,
      data: b64,
      directory: Directory.Cache,
    });
    await Share.share({ title: 'CreditLedger PDF', url: res.uri });
    return;
  }

  // Web: render clean statement in an iframe and print (user chooses Save as PDF)
  printStatement(rows, 'en');
}

export function printStatement(rows: CustomerComputed[], lang: Lang): void {
  if (isNative()) {
    alert(lang === 'ur'
      ? 'پرنٹ ایپ ویو میں دستیاب نہیں۔ براہ کرم PDF ایکسپورٹ استعمال کریں۔'
      : 'Printing is not available in the app view. Please use the PDF export instead.');
    return;
  }
  const html = buildStatementHtml(rows, lang);
  const iframe = document.createElement('iframe');
  iframe.style.position = 'fixed';
  iframe.style.right = '0';
  iframe.style.bottom = '0';
  iframe.style.width = '0';
  iframe.style.height = '0';
  iframe.style.border = '0';
  document.body.appendChild(iframe);
  iframe.srcdoc = html;
  iframe.onload = () => {
    try {
      iframe.contentWindow?.focus();
      iframe.contentWindow?.print();
    } finally {
      setTimeout(() => iframe.remove(), 1000);
    }
  };
}

export function buildStatementHtml(rows: CustomerComputed[], _lang: Lang): string {
  const debtors = rows.filter((r) => r.risk.balance > 0);
  const totalOutstanding = debtors.reduce((s, r) => s + r.risk.balance, 0);
  const totalCredit = rows.reduce((s, r) => {
    return s + r.entries.filter((e) => e.type === 'udhaar').reduce((a, e) => a + e.amount, 0);
  }, 0);
  const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');

  const bodyRows = rows.map((r) => {
    const risk = computeRisk(r.customer, r.entries);
    return `<tr>
      <td>${esc(r.customer.name)}</td>
      <td>${esc(r.customer.phone)}</td>
      <td style="text-align:right">${Math.round(risk.balance).toLocaleString('en-PK')}</td>
      <td>${riskLabelEn(risk.level)}</td>
      <td>${lastUpdated(r)}</td>
    </tr>`;
  }).join('');

  return `<!doctype html>
<html><head><meta charset="utf-8"><title>CreditLedger Statement</title>
<style>
  body { font-family: -apple-system, 'Segoe UI', Roboto, Arial, sans-serif; margin: 32px; color: #12211a; }
  h1 { margin: 0 0 4px; font-size: 20px; color: #14532d; }
  .sub { color: #5a6f63; font-size: 12px; margin-bottom: 20px; }
  .summary { display: flex; gap: 24px; margin-bottom: 24px; }
  .card { border: 1px solid #d5e2da; border-radius: 8px; padding: 12px 18px; }
  .card .v { font-size: 18px; font-weight: 700; }
  .card .k { font-size: 11px; color: #5a6f63; text-transform: uppercase; letter-spacing: .04em; }
  table { width: 100%; border-collapse: collapse; font-size: 13px; }
  th { text-align: left; background: #f0f6f2; color: #14532d; padding: 8px 10px; border: 1px solid #d5e2da; }
  td { padding: 8px 10px; border: 1px solid #e2ebe6; }
  @media print { body { margin: 12mm; } }
</style></head>
<body>
  <h1>CreditLedger AI — Credit Statement</h1>
  <div class="sub">Generated ${new Date().toLocaleDateString('en-GB')} · All amounts in PKR</div>
  <div class="summary">
    <div class="card"><div class="k">Total Outstanding</div><div class="v">Rs ${Math.round(totalOutstanding).toLocaleString('en-PK')}</div></div>
    <div class="card"><div class="k">Customers</div><div class="v">${rows.length}</div></div>
    <div class="card"><div class="k">Total Credit Given</div><div class="v">Rs ${Math.round(totalCredit).toLocaleString('en-PK')}</div></div>
  </div>
  <table>
    <thead><tr><th>Customer Name</th><th>Phone</th><th>Balance</th><th>Risk Status</th><th>Last Entry</th></tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body></html>`;
}
