export function printPDF(htmlContent: string, title: string): void {
  const win = window.open("", "_blank", "width=900,height=700");
  if (!win) {
    alert("Please allow popups to print/download PDF.");
    return;
  }
  win.document.write(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: Arial, Helvetica, sans-serif;
      font-size: 13px;
      color: #1a1a1a;
      background: #fff;
      padding: 32px;
    }
    .header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 28px;
      padding-bottom: 20px;
      border-bottom: 3px solid #2d6a4f;
    }
    .brand h1 {
      font-size: 26px;
      font-weight: 900;
      color: #2d6a4f;
      letter-spacing: 1px;
      text-transform: uppercase;
    }
    .brand p {
      font-size: 12px;
      color: #666;
      margin-top: 3px;
    }
    .doc-title {
      text-align: right;
    }
    .doc-title h2 {
      font-size: 20px;
      font-weight: 700;
      color: #333;
      text-transform: uppercase;
      letter-spacing: 1px;
    }
    .doc-title p {
      font-size: 12px;
      color: #666;
      margin-top: 4px;
    }
    .meta-section {
      display: flex;
      justify-content: space-between;
      margin-bottom: 24px;
    }
    .meta-block p { font-size: 13px; margin-bottom: 4px; }
    .meta-block strong { color: #2d6a4f; }
    table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 20px;
    }
    thead tr { background: #2d6a4f; color: #fff; }
    thead th {
      padding: 10px 12px;
      text-align: left;
      font-size: 12px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    thead th.right { text-align: right; }
    tbody tr:nth-child(even) { background: #f5faf7; }
    tbody tr:nth-child(odd) { background: #fff; }
    tbody td {
      padding: 9px 12px;
      border-bottom: 1px solid #e8f0eb;
      font-size: 13px;
    }
    tbody td.right { text-align: right; }
    .total-row {
      background: #eaf4ee !important;
      font-weight: 700;
    }
    .total-row td {
      border-top: 2px solid #2d6a4f;
      font-size: 14px;
      color: #2d6a4f;
    }
    .summary-table thead tr { background: #1b4332; }
    .status-badge {
      display: inline-block;
      padding: 2px 10px;
      border-radius: 12px;
      font-size: 11px;
      font-weight: 700;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    .status-paid { background: #d1fae5; color: #065f46; }
    .status-pending { background: #fef3c7; color: #92400e; }
    .status-partial { background: #fff7ed; color: #c2410c; }
    .footer {
      margin-top: 32px;
      padding-top: 16px;
      border-top: 1px solid #d1e8da;
      text-align: center;
      font-size: 12px;
      color: #888;
    }
    .debit { color: #b45309; font-weight: 600; }
    .credit { color: #065f46; font-weight: 600; }
    .balance-due { color: #b45309; font-weight: 700; }
    .balance-credit { color: #065f46; font-weight: 700; }
    @media print {
      body { -webkit-print-color-adjust: exact; print-color-adjust: exact; padding: 20px; }
      @page { margin: 15mm; size: A4; }
    }
  </style>
</head>
<body>
${htmlContent}
<script>window.onload = function() { setTimeout(function(){ window.print(); }, 300); };<\/script>
</body>
</html>`);
  win.document.close();
}
