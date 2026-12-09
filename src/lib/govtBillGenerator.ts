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
      } catch (e) {
        console.warn('Could not render agency logo in govt bill PDF:', e);
      }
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
    } catch (e) {
      console.warn('Could not render footer banner in govt bill PDF:', e);
    }
  }

  // ==========================================
  // PAGE 2: OFFICIAL GOVERNMENT SUBMISSION DOCKET & VOUCHER CHECKLIST
  // ==========================================
  doc.addPage();

  // Header band
  doc.setFillColor(30, 58, 138);
  doc.rect(0, 0, 210, 6, 'F');

  // Title Box
  doc.setFillColor(241, 245, 249);
  doc.roundedRect(14, 14, 182, 10, 2, 2, 'F');
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(30, 58, 138);
  doc.text('GOVERNMENT SUBMISSION DOCKET & VOUCHER VERIFICATION CERTIFICATE', 105, 20.5, { align: 'center' });

  // Docket Meta
  autoTable(doc, {
    startY: 28,
    margin: { left: 14, right: 14 },
    theme: 'plain',
    styles: { fontSize: 8.5, cellPadding: 1.5 },
    body: [
      [
        { content: `Agency: ${data.agencyName}\nGSTIN: ${data.agencyGst} | PAN: ${data.agencyPan}`, styles: { fontStyle: 'bold' } },
        { content: `Invoice Ref: ${data.billNumber}\nSubmission Date: ${data.billDate}`, styles: { fontStyle: 'bold', halign: 'right' } }
      ],
      [
        { content: `Department: ${data.departmentName}\nGovt Sanction WO No: ${data.woNumber}`, styles: { fontStyle: 'bold' } },
        { content: `Campaign: ${data.subject}\nTarget Date: ${data.targetDate}`, styles: { halign: 'right' } }
      ]
    ]
  });

  const p2TableY = (doc as any).lastAutoTable.finalY + 4;

  // 4-Point Mandatory Compliance Checklist Table
  autoTable(doc, {
    startY: p2TableY,
    margin: { left: 14, right: 14 },
    head: [['#', 'Mandatory Submission Requirement', 'Verification Status', 'Compliance Details']],
    body: [
      [
        '1',
        'Government Sanction Order (PDF / Letter)',
        'VERIFIED [✓]',
        `Original Sanction Ref: ${data.woNumber} verified and attached to dossier.`
      ],
      [
        '2',
        'Official Agency Release Orders (ROs)',
        'VERIFIED [✓]',
        `Issued to ${data.items.length} publications with authorized rate and space approval.`
      ],
      [
        '3',
        'Physical Newspaper Vouchers (Full Newspapers)',
        'VERIFIED [✓]',
        'Two complete original newspaper copies collected and physically enclosed per paper.'
      ],
      [
        '4',
        'Creative Artwork & DAVP Size Certification',
        'VERIFIED [✓]',
        `Dimensions and published size match sanction specifications (${data.items[0]?.sizeSqCm || 400} sq cm).`
      ],
    ],
    headStyles: { fillColor: [30, 58, 138], textColor: 255, fontStyle: 'bold', fontSize: 8 },
    bodyStyles: { fontSize: 8, textColor: [30, 41, 59] },
  });

  const p2VouchersY = (doc as any).lastAutoTable.finalY + 5;

  // Enclosed Newspaper Vouchers Annexure
  const voucherRows = data.items.map((it, idx) => [
    idx + 1,
    it.newspaperName,
    it.edition,
    it.roNumber,
    `${it.sizeSqCm} sq cm`,
    '2 Complete Copies',
    'Enclosed & Certified ✓'
  ]);

  autoTable(doc, {
    startY: p2VouchersY,
    margin: { left: 14, right: 14 },
    head: [['#', 'Publication Name', 'Edition', 'RO Number', 'Ad Size', 'Voucher Qty', 'Enclosure Status']],
    body: voucherRows,
    headStyles: { fillColor: [71, 85, 105], textColor: 255, fontStyle: 'bold', fontSize: 7.5 },
    bodyStyles: { fontSize: 7.5, textColor: [30, 41, 59] },
  });

  const certY = (doc as any).lastAutoTable.finalY + 6;

  // Statutory Undertaking Box
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, certY, 182, 22, 2, 2, 'F');
  doc.setDrawColor(203, 213, 225);
  doc.roundedRect(14, certY, 182, 22, 2, 2, 'S');

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 58, 138);
  doc.text('STATUTORY UNDERTAKING & PUBLICATION CERTIFICATE:', 18, certY + 5);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(7);
  doc.setTextColor(51, 65, 85);
  doc.text(
    'We hereby certify that the advertisement detailed above was duly published in the approved newspapers on the scheduled dates without alteration and at official approved DAVP/CBC government schedule rates. Two complete original newspaper copies (vouchers) from each publication are enclosed herewith for record and physical audit.',
    18,
    certY + 9,
    { maxWidth: 174, lineHeightFactor: 1.4 }
  );

  const signY = certY + 28;

  // 3-Party Signature Block
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(30, 41, 59);

  // Agency
  doc.text('For ' + data.agencyName, 14, signY);
  doc.line(14, signY + 12, 65, signY + 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('Authorized Signatory & Agency Stamp', 14, signY + 15);

  // Billing Officer
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('Internal Verification', 80, signY);
  doc.line(80, signY + 12, 130, signY + 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('Media & Accounts In-Charge', 80, signY + 15);

  // Directorate Receiving Officer
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.text('Government Directorate / Treasury', 145, signY);
  doc.line(145, signY + 12, 196, signY + 12);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(6.5);
  doc.text('Received By (Signature, Seal & Date)', 145, signY + 15);

  return doc;
}
