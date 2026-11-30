import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

export interface GovtBillData {
  agencyName: string;
  agencyAddress: string;
  agencyPhone: string;
  agencyEmail: string;
  agencyGst: string;
  agencyPan: string;
  bankName: string;
  bankAccountNo: string;
  bankIfsc: string;
  billNumber: string;
  billDate: string;
  woNumber: string;
  departmentName: string;
  subject: string;
  targetDate: string;
  letterheadStyle?: string;
  letterheadHeaderUrl?: string;
  letterheadFooterUrl?: string;
  letterheadWatermarkUrl?: string;
  logoUrl?: string;
  items: Array<{
    newspaperName: string;
    edition: string;
    language: string;
    sizeSqCm: number;
    effectiveRate: number;
    amount: number;
    roNumber: string;
  }>;
}

export function generateGovtBillPdf(data: GovtBillData): jsPDF {
  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4',
  });

  let contentStartY = 38;

  // 1. Full Stationery Watermark / Background
  if (data.letterheadWatermarkUrl && data.letterheadWatermarkUrl.startsWith('data:image/')) {
    try {
      doc.addImage(data.letterheadWatermarkUrl, 'PNG', 0, 0, 210, 297);
      contentStartY = 45;
    } catch (e) {
      console.warn('Could not render watermark image:', e);
    }
  }

  // 2. Custom Graphic Header Banner
  if (data.letterheadHeaderUrl && data.letterheadHeaderUrl.startsWith('data:image/')) {
    try {
      // 210mm width x 32mm height banner
      doc.addImage(data.letterheadHeaderUrl, 'PNG', 0, 0, 210, 32);
      contentStartY = 36;
    } catch (e) {
      console.warn('Could not render header banner:', e);
    }
  } else {
    // Standard Modern Digital Letterhead
    doc.setFillColor(30, 58, 138);
    doc.rect(0, 0, 210, 6, 'F');

    // Logo if present
    if (data.logoUrl && data.logoUrl.startsWith('data:image/')) {
      try {
        doc.addImage(data.logoUrl, 'PNG', 14, 10, 16, 16);
      } catch (e) {}
    }

    const textIndent = data.logoUrl ? 34 : 14;

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(15);
    doc.setTextColor(30, 58, 138);
    doc.text(data.agencyName, textIndent, 16);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8);
    doc.setTextColor(71, 85, 105);
    doc.text(data.agencyAddress, textIndent, 21);
    doc.text(`GSTIN: ${data.agencyGst} | PAN: ${data.agencyPan} | Email: ${data.agencyEmail} | Phone: ${data.agencyPhone}`, textIndent, 25);

    doc.setDrawColor(203, 213, 225);
    doc.line(14, 29, 196, 29);
    contentStartY = 33;
  }

  // Title Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, contentStartY, 182, 8, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10.5);
  doc.setTextColor(15, 23, 42);
  doc.text('OFFICIAL GOVERNMENT TAX INVOICE', 105, contentStartY + 5.5, { align: 'center' });

  // Bill & Dept Meta Table
  autoTable(doc, {
    startY: contentStartY + 10,
    margin: { left: 14, right: 14 },
    theme: 'plain',
    styles: { fontSize: 8.5, cellPadding: 1.5 },
    body: [
      [
        { content: `Bill No: ${data.billNumber}\nBill Date: ${data.billDate}`, styles: { fontStyle: 'bold' } },
        { content: `Govt. Work Order No: ${data.woNumber}\nRelease Date: ${data.targetDate}`, styles: { fontStyle: 'bold', halign: 'right' } }
      ],
      [
        { content: `Billed To:\n${data.departmentName}`, styles: { fontStyle: 'bold' } },
        { content: `Subject: ${data.subject}`, styles: { halign: 'right' } }
      ]
    ]
  });

  const tableStartY = (doc as any).lastAutoTable.finalY + 3;

  let subtotal = 0;
  const tableRows = data.items.map((it, idx) => {
    subtotal += it.amount;
    return [
      idx + 1,
      it.newspaperName,
      it.edition,
      it.language,
      it.roNumber,
      it.sizeSqCm,
      `Rs. ${it.effectiveRate.toFixed(2)}`,
      `Rs. ${it.amount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`,
    ];
  });

  const gstPct = 5.0; // 5% GST on print media
  const gstAmount = Math.round(subtotal * (gstPct / 100) * 100) / 100;
  const grandTotal = Math.round((subtotal + gstAmount) * 100) / 100;

  autoTable(doc, {
    startY: tableStartY,
    margin: { left: 14, right: 14 },
    head: [['#', 'Newspaper', 'Edition', 'Lang', 'RO #', 'Size (sq cm)', 'Rate', 'Amount (Rs.)']],
    body: tableRows,
    foot: [
      [{ content: 'Sub-Total (DAVP Gross):', colSpan: 7, styles: { halign: 'right', fontStyle: 'bold' } }, `Rs. ${subtotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
      [{ content: 'Add GST @ 5%:', colSpan: 7, styles: { halign: 'right', fontStyle: 'bold' } }, `Rs. ${gstAmount.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`],
      [{ content: 'Grand Total Payable:', colSpan: 7, styles: { halign: 'right', fontStyle: 'bold', fontSize: 10, textColor: [30, 58, 138] } }, { content: `Rs. ${grandTotal.toLocaleString('en-IN', { minimumFractionDigits: 2 })}`, styles: { fontStyle: 'bold', fontSize: 10, textColor: [30, 58, 138] } }],
    ],
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
    footStyles: { fillColor: [248, 250, 252], textColor: [15, 23, 42] },
  });

  const bankY = (doc as any).lastAutoTable.finalY + 6;

  // Bank transfer box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, bankY, 110, 24, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 58, 138);
  doc.text('ELECTRONIC PAYMENT DETAILS (RTGS/NEFT):', 18, bankY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);
  doc.text(`Bank Name: ${data.bankName}`, 18, bankY + 10);
  doc.text(`A/C Number: ${data.bankAccountNo}`, 18, bankY + 14);
  doc.text(`IFSC Code: ${data.bankIfsc}`, 18, bankY + 18);

  // Signatory
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(8);
  doc.setTextColor(30, 41, 59);
  doc.text('For ' + data.agencyName, 140, bankY + 12);
  doc.line(140, bankY + 18, 196, bankY + 18);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.text('Authorized Signatory / Finance Officer', 140, bankY + 22);

  // Custom Graphic Footer Banner if provided
  if (data.letterheadFooterUrl && data.letterheadFooterUrl.startsWith('data:image/')) {
    try {
      doc.addImage(data.letterheadFooterUrl, 'PNG', 0, 280, 210, 17);
    } catch (e) {}
  }

  return doc;
}
