import { NextResponse } from 'next/server';
import { sqlite } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function GET() {
  try {
    const sql = `
      SELECT 
        p.id,
        p.ro_id as roId,
        p.work_order_id as workOrderId,
        p.is_published as isPublished,
        p.published_date as publishedDate,
        p.is_full_newspaper_received as isFullNewspaperReceived,
        p.voucher_copies_count as voucherCopiesCount,
        p.voucher_archive_ref as voucherArchiveRef,
        p.tear_sheet_url as tearSheetUrl,
        p.newspaper_bill_number as newspaperBillNumber,
        p.newspaper_bill_date as newspaperBillDate,
        p.newspaper_bill_amount as newspaperBillAmount,
        p.govt_bill_number as govtBillNumber,
        p.govt_bill_date as govtBillDate,
        p.govt_inward_diary_number as govtInwardDiaryNumber,
        p.govt_inward_diary_date as govtInwardDiaryDate,
        p.payment_status as paymentStatus,
        p.objection_status as objectionStatus,
        p.objection_remarks as objectionRemarks,
        p.updated_at as updatedAt,
        r.ro_number as roNumber,
        r.position,
        r.print_type as printType,
        r.gross_amount as grossAmount,
        r.discount_amount as discountAmount,
        r.net_payable as netPayable,
        r.call_confirmation_status as callConfirmationStatus,
        m.newspaper_name as newspaperName,
        m.edition,
        m.language,
        m.contact_number as contactNumber,
        m.contact_person as contactPerson,
        w.wo_number as woNumber,
        w.state_code as stateCode,
        w.dept_code as deptCode,
        w.department_name as departmentName,
        w.subject,
        COALESCE(w.target_date, w.targetDate) as targetDate,
        COALESCE(w.total_size_sq_cm, w.totalSizeSqCm) as totalSizeSqCm
      FROM proof_and_billing p
      LEFT JOIN run_orders r ON p.ro_id = r.id
      LEFT JOIN media_master m ON r.newspaper_id = m.id
      LEFT JOIN work_orders w ON p.work_order_id = w.id
      ORDER BY p.id DESC
    `;

    const list = sqlite.prepare(sql).all();
    return NextResponse.json({ billingRecords: list });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const {
      id,
      roId,
      isPublished,
      publishedDate,
      isFullNewspaperReceived,
      voucherCopiesCount,
      voucherArchiveRef,
      newspaperBillNumber,
      newspaperBillDate,
      newspaperBillAmount,
      govtBillNumber,
      govtInwardDiaryNumber,
      govtInwardDiaryDate,
      paymentStatus,
      objectionStatus,
      objectionRemarks
    } = body;

    let targetId = id;
    if (!targetId && roId) {
      const row = sqlite.prepare('SELECT id FROM proof_and_billing WHERE ro_id = ? LIMIT 1').get(roId) as { id: number } | undefined;
      if (row) targetId = row.id;
    }

    if (targetId) {
      const updates: string[] = ['updated_at = ?'];
      const params: any[] = [new Date().toISOString()];

      if (isPublished !== undefined) {
        updates.push('is_published = ?');
        params.push(isPublished ? 1 : 0);
      }
      if (publishedDate !== undefined) {
        updates.push('published_date = ?');
        params.push(publishedDate);
      }
      if (isFullNewspaperReceived !== undefined) {
        updates.push('is_full_newspaper_received = ?');
        params.push(isFullNewspaperReceived ? 1 : 0);
      }
      if (voucherCopiesCount !== undefined) {
        updates.push('voucher_copies_count = ?');
        params.push(Number(voucherCopiesCount));
      }
      if (voucherArchiveRef !== undefined) {
        updates.push('voucher_archive_ref = ?');
        params.push(voucherArchiveRef);
      }
      if (newspaperBillNumber !== undefined) {
        updates.push('newspaper_bill_number = ?');
        params.push(newspaperBillNumber);
      }
      if (newspaperBillDate !== undefined) {
        updates.push('newspaper_bill_date = ?');
        params.push(newspaperBillDate);
      }
      if (newspaperBillAmount !== undefined) {
        updates.push('newspaper_bill_amount = ?');
        params.push(Number(newspaperBillAmount));
      }
      if (govtBillNumber !== undefined) {
        updates.push('govt_bill_number = ?');
        params.push(govtBillNumber);
      }
      if (govtInwardDiaryNumber !== undefined) {
        updates.push('govt_inward_diary_number = ?');
        params.push(govtInwardDiaryNumber);
      }
      if (govtInwardDiaryDate !== undefined) {
        updates.push('govt_inward_diary_date = ?');
        params.push(govtInwardDiaryDate);
      }
      if (paymentStatus !== undefined) {
        updates.push('payment_status = ?');
        params.push(paymentStatus);
      }
      if (objectionStatus !== undefined) {
        updates.push('objection_status = ?');
        params.push(objectionStatus);
      }
      if (objectionRemarks !== undefined) {
        updates.push('objection_remarks = ?');
        params.push(objectionRemarks);
      }

      params.push(targetId);
      const updateSql = `UPDATE proof_and_billing SET ${updates.join(', ')} WHERE id = ?`;
      sqlite.prepare(updateSql).run(...params);
    }

    return NextResponse.json({ success: true, message: 'Record updated successfully' });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
