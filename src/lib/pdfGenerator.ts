import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface RoPdfData {
  agencyName: string;
  agencyAddress: string;
  agencyPhone: string;
  agencyEmail: string;
  agencyGst: string;
  logoUrl?: string;
  letterheadHeaderUrl?: string;
  letterheadFooterUrl?: string;
  letterheadWatermarkUrl?: string;
  roNumber: string;
  date: string;
  newspaperName: string;
  edition: string;
  language: string;
  departmentName: string;
  subject: string;
  targetDate: string;
  widthCm: number;
  heightCm: number;
  totalSizeSqCm: number;
  position: string;
  printType: string;
  baseRate: number | null;
  effectiveRate: number | null;
  grossAmount: number | null;
  agencyDiscountPct: number | null;
  discountAmount: number | null;
  netPayable: number | null;
  hideFinancials?: boolean;
}

export function generateRoPdf(data: RoPdfData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  if (data.letterheadWatermarkUrl && data.letterheadWatermarkUrl.startsWith('data:image/')) {
    try {
      doc.addImage(data.letterheadWatermarkUrl, 'PNG', 0, 0, 210, 297);
    } catch {
      // ignore invalid watermark
    }
  }

  let headerBottomY = 37;
  if (data.letterheadHeaderUrl && data.letterheadHeaderUrl.startsWith('data:image/')) {
    try {
      doc.addImage(data.letterheadHeaderUrl, 'PNG', 0, 0, 210, 32);
      headerBottomY = 35;
    } catch {
      // fallback below
    }
  }

  if (headerBottomY === 37) {
    // Header / Letterhead
    doc.setFillColor(30, 58, 138); // Deep Blue
    doc.rect(0, 0, 210, 10, 'F');

    let indentX = 14;
    if (data.logoUrl && data.logoUrl.startsWith('data:image/')) {
      try {
        doc.addImage(data.logoUrl, 'PNG', 14, 13, 15, 15);
        indentX = 33;
      } catch {
        // ignore invalid logo
      }
    }

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(18);
    doc.setTextColor(30, 58, 138);
    doc.text(data.agencyName, indentX, 22);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(9);
    doc.setTextColor(71, 85, 105);
    doc.text(data.agencyAddress, indentX, 28);
    doc.text(`Phone: ${data.agencyPhone} | Email: ${data.agencyEmail} | GSTIN: ${data.agencyGst}`, indentX, 33);
  }

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(14, headerBottomY, 196, headerBottomY);

  // Title Badge
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 41, 182, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('OFFICIAL RELEASE ORDER (RO)', 105, 47.5, { align: 'center' });

  // Key RO Meta Box
  autoTable(doc, {
    startY: 55,
    margin: { left: 14, right: 14 },
    theme: 'plain',
    styles: { fontSize: 9, cellPadding: 2 },
    body: [
      [
        { content: `RO Number: ${data.roNumber}`, styles: { fontStyle: 'bold', textColor: [37, 99, 235] } },
        { content: `RO Date: ${data.date}`, styles: { halign: 'right' } }
      ],
      [
        { content: `To: The Advertisement Manager\n${data.newspaperName} (${data.edition})\nLanguage: ${data.language}`, styles: { fontStyle: 'bold' } },
        { content: `Publication Date: ${data.targetDate}\n(Mandatory / Unalterable)`, styles: { fontStyle: 'bold', textColor: [220, 38, 38], halign: 'right' } }
      ]
    ]
  });

  const currentY = (doc as any).lastAutoTable.finalY + 4;

  const showRates = !data.hideFinancials && data.baseRate != null && data.netPayable != null;
  const specRows: string[][] = [
    ['Government Department', data.departmentName],
    ['Advertisement Subject', data.subject],
    ['Ad Size (Width x Height)', `${data.widthCm} cm (W) x ${data.heightCm} cm (H)`],
    ['Total Area', `${data.totalSizeSqCm} Sq. cm`],
    ['Position & Print Type', `${data.position} | ${data.printType}`],
    ...(showRates
      ? [
          ['Approved DAVP Base Rate', `Rs. ${Number(data.baseRate ?? 0).toFixed(2)} / sq cm`],
          ['Effective Rate (with Premiums)', `Rs. ${Number(data.effectiveRate ?? 0).toFixed(2)} / sq cm`],
          ['Gross Amount', `Rs. ${Number(data.grossAmount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
          [
            `Agency Commission (${Number(data.agencyDiscountPct ?? 15)}%)`,
            `(-) Rs. ${Number(data.discountAmount ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
          ],
          ['Net Payable to Newspaper', `Rs. ${Number(data.netPayable ?? 0).toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
        ]
      : [['Rate & Commercial Terms', 'Confidential (Authorized by Finance & Management)']]),
  ];

  // Specifications Table
  autoTable(doc, {
    startY: currentY,
    margin: { left: 14, right: 14 },
    head: [['Parameter / Description', 'Specifications & Details']],
    body: specRows,
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8.5, textColor: [30, 41, 59] },
    alternateRowStyles: { fillColor: [248, 250, 252] },
    columnStyles: {
      0: { fontStyle: 'bold', cellWidth: 80 },
      1: { cellWidth: 102 },
    }
  });

  const termsY = (doc as any).lastAutoTable.finalY + 6;

  // Terms and Conditions
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(15, 23, 42);
  doc.text('TERMS & INSTRUCTIONS:', 14, termsY);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(71, 85, 105);
  const terms = [
    '1. The advertisement must be published strictly on the specified publication date and edition.',
    '2. Any delay, incorrect edition, or print quality defect will lead to rejection of bill as per DAVP rules.',
    '3. Please submit 2 copies of voucher newspapers (Tear Sheets) with your bill within 7 days of publication.',
    '4. Payment will be released after verification of tear sheet and clearance from the respective department.'
  ];
  let ty = termsY + 4;
  for (const t of terms) {
    doc.text(t, 14, ty);
    ty += 3.5;
  }

  // Signatures
  ty += 12;
  doc.setDrawColor(148, 163, 184);
  doc.line(14, ty, 65, ty);
  doc.line(140, ty, 196, ty);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text('Media Operations Officer', 14, ty + 4);
  doc.text('For ' + data.agencyName, 140, ty + 4);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('(Authorized Signatory)', 140, ty + 8);

  if (data.letterheadFooterUrl && data.letterheadFooterUrl.startsWith('data:image/')) {
    try {
      doc.addImage(data.letterheadFooterUrl, 'PNG', 0, 275, 210, 22);
    } catch {
      // ignore invalid footer image
    }
  }

  return doc;
}

export interface PayslipPdfData {
  agencyName: string;
  agencyAddress: string;
  agencyPhone: string;
  agencyGst: string;
  employeeName: string;
  employeeEmail: string;
  designation: string;
  branch: string;
  department: string;
  month: string;
  basicSalary: number;
  hra: number;
  conveyance: number;
  specialAllowance: number;
  totalGross: number;
  pfDeduction: number;
  esiDeduction: number;
  tdsDeduction: number;
  leavesDeduction: number;
  netPayable: number;
  paymentMode: string;
  transactionRef?: string;
  paidDate?: string;
}

export function generatePayslipPdf(data: PayslipPdfData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Top Accent Banner
  doc.setFillColor(30, 58, 138); // Deep Blue
  doc.rect(0, 0, 210, 10, 'F');

  // Letterhead Header
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(15);
  doc.setTextColor(30, 58, 138);
  doc.text(data.agencyName, 14, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8);
  doc.setTextColor(100, 116, 139);
  doc.text(data.agencyAddress + ' | Tel: ' + data.agencyPhone, 14, 27);
  doc.text('GSTIN: ' + data.agencyGst + ' | CONFIDENTIAL SALARY SLIP', 14, 31);

  // Title Ribbon
  doc.setFillColor(241, 245, 249);
  doc.rect(14, 35, 182, 8, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(15, 23, 42);
  doc.text(`SALARY SLIP FOR THE MONTH OF ${data.month.toUpperCase()}`, 105, 40.5, { align: 'center' });

  // Employee Info Block
  autoTable(doc, {
    startY: 46,
    theme: 'plain',
    styles: { fontSize: 8.5, cellPadding: 1.5, textColor: [30, 41, 59] },
    body: [
      [
        { content: 'Employee Name:', styles: { fontStyle: 'bold' } },
        data.employeeName,
        { content: 'Branch Office:', styles: { fontStyle: 'bold' } },
        data.branch,
      ],
      [
        { content: 'Designation:', styles: { fontStyle: 'bold' } },
        data.designation,
        { content: 'Department:', styles: { fontStyle: 'bold' } },
        data.department,
      ],
      [
        { content: 'Official Email:', styles: { fontStyle: 'bold' } },
        data.employeeEmail,
        { content: 'Payment Mode:', styles: { fontStyle: 'bold' } },
        data.paymentMode + (data.transactionRef ? ` (${data.transactionRef})` : ''),
      ],
    ],
  });

  // Earnings vs Deductions Table (use ASCII "Rs." because Helvetica standard font lacks U+20B9 Rupee glyph)
  const lastY = (doc as any).lastAutoTable.finalY + 4;
  autoTable(doc, {
    startY: lastY,
    theme: 'grid',
    head: [['EARNINGS', 'AMOUNT (Rs.)', 'DEDUCTIONS', 'AMOUNT (Rs.)']],
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 9 },
    bodyStyles: { fontSize: 8.5, cellPadding: 2.5 },
    body: [
      ['Basic Salary (50%)', `Rs. ${data.basicSalary.toLocaleString('en-IN')}`, 'Provident Fund (PF 12%)', `Rs. ${data.pfDeduction.toLocaleString('en-IN')}`],
      ['House Rent Allowance (HRA)', `Rs. ${data.hra.toLocaleString('en-IN')}`, 'TDS / Income Tax', `Rs. ${data.tdsDeduction.toLocaleString('en-IN')}`],
      ['Conveyance Allowance', `Rs. ${data.conveyance.toLocaleString('en-IN')}`, 'ESI / Insurance', `Rs. ${data.esiDeduction.toLocaleString('en-IN')}`],
      ['Special Allowance', `Rs. ${data.specialAllowance.toLocaleString('en-IN')}`, 'Unpaid Leave Deductions', `Rs. ${data.leavesDeduction.toLocaleString('en-IN')}`],
      [
        { content: 'TOTAL GROSS SALARY', styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        { content: `Rs. ${data.totalGross.toLocaleString('en-IN')}`, styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        { content: 'TOTAL DEDUCTIONS', styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
        { content: `Rs. ${(data.pfDeduction + data.tdsDeduction + data.esiDeduction + data.leavesDeduction).toLocaleString('en-IN')}`, styles: { fontStyle: 'bold', fillColor: [248, 250, 252] } },
      ],
    ],
  });

  // Net In Hand Callout
  const netY = (doc as any).lastAutoTable.finalY + 6;
  doc.setFillColor(236, 253, 245); // Emerald-50
  doc.setDrawColor(52, 211, 153);
  doc.roundedRect(14, netY, 182, 14, 2, 2, 'FD');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(6, 95, 70);
  doc.text('NET SALARY PAYABLE (IN-HAND):', 18, netY + 9);

  doc.setFontSize(12);
  doc.setTextColor(4, 120, 87);
  doc.text(`Rs. ${data.netPayable.toLocaleString('en-IN')}`, 192, netY + 9.5, { align: 'right' });

  // Signatures
  const sigY = netY + 35;
  doc.setDrawColor(148, 163, 184);
  doc.line(14, sigY, 70, sigY);
  doc.line(135, sigY, 196, sigY);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8.5);
  doc.setTextColor(30, 41, 59);
  doc.text('Employee Signature', 14, sigY + 5);
  doc.text('For ' + data.agencyName, 135, sigY + 5);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.text('(Authorized Signatory / Finance Officer)', 135, sigY + 9);

  return doc;
}
