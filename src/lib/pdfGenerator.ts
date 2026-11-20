import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface RoPdfData {
  agencyName: string;
  agencyAddress: string;
  agencyPhone: string;
  agencyEmail: string;
  agencyGst: string;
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
  baseRate: number;
  effectiveRate: number;
  grossAmount: number;
  agencyDiscountPct: number;
  discountAmount: number;
  netPayable: number;
}

export function generateRoPdf(data: RoPdfData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  // Header / Letterhead
  doc.setFillColor(30, 58, 138); // Deep Blue
  doc.rect(0, 0, 210, 10, 'F');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(30, 58, 138);
  doc.text(data.agencyName, 14, 22);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(71, 85, 105);
  doc.text(data.agencyAddress, 14, 28);
  doc.text(`Phone: ${data.agencyPhone} | Email: ${data.agencyEmail} | GSTIN: ${data.agencyGst}`, 14, 33);

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(14, 37, 196, 37);

  // Title Badge
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 41, 182, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.setTextColor(15, 23, 42);
  doc.text('OFFICIAL RELEASE ORDER (RO) / विज्ञापन आदेश', 105, 47.5, { align: 'center' });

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

  // Specifications Table
  autoTable(doc, {
    startY: currentY,
    margin: { left: 14, right: 14 },
    head: [['Parameter / Description', 'Specifications & Details']],
    body: [
      ['Government Department', data.departmentName],
      ['Advertisement Subject', data.subject],
      ['Ad Size (Width x Height)', `${data.widthCm} cm (W) x ${data.heightCm} cm (H)`],
      ['Total Area', `${data.totalSizeSqCm} Sq. cm`],
      ['Position & Print Type', `${data.position} | ${data.printType}`],
      ['Approved DAVP Base Rate', `Rs. ${data.baseRate.toFixed(2)} / sq cm`],
      ['Effective Rate (with Premiums)', `Rs. ${data.effectiveRate.toFixed(2)} / sq cm`],
      ['Gross Amount', `Rs. ${data.grossAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
      [`Agency Commission (${data.agencyDiscountPct}%)`, `(-) Rs. ${data.discountAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
      ['Net Payable to Newspaper', `Rs. ${data.netPayable.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
    ],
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

  return doc;
}
