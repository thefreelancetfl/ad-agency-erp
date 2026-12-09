export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { agencySettings } from '@/lib/db/schema';
import { getCurrentUser } from '@/lib/auth';
import { eq } from 'drizzle-orm';

const MASK = '••••••••';

function maskZohoHostJson(rawHost: string | null | undefined, emailProvider: string | null | undefined): string {
  if (!rawHost) return '';
  if (emailProvider === 'zoho' && rawHost.trim().startsWith('[')) {
    try {
      const parsed = JSON.parse(rawHost);
      if (Array.isArray(parsed)) {
        return JSON.stringify(
          parsed.map((acc) => ({
            ...acc,
            token: acc?.token ? MASK : '',
          }))
        );
      }
    } catch {
      return rawHost;
    }
  }
  return rawHost;
}

function mergeMaskedZohoHostJson(
  incomingHost: unknown,
  existingHost: string | null | undefined,
  emailProvider: unknown
): string | undefined {
  if (typeof incomingHost !== 'string') return undefined;
  if (emailProvider !== 'zoho' || !incomingHost.trim().startsWith('[')) {
    return incomingHost;
  }
  try {
    const incomingList = JSON.parse(incomingHost);
    const existingList = existingHost && existingHost.trim().startsWith('[') ? JSON.parse(existingHost) : [];
    if (!Array.isArray(incomingList)) return incomingHost;
    const merged = incomingList.map((item: any, idx: number) => {
      const prev =
        Array.isArray(existingList)
          ? existingList.find((e: any) => e?.email && e.email === item?.email) || existingList[idx]
          : null;
      return {
        ...item,
        token: item?.token === MASK ? prev?.token || '' : item?.token || '',
      };
    });
    return JSON.stringify(merged);
  } catch {
    return incomingHost;
  }
}

export async function GET() {
  try {
    const [currentUser, settingsList] = await Promise.all([
      getCurrentUser(),
      db.select().from(agencySettings).limit(1),
    ]);
    const s = settingsList[0] || null;
    if (!s) {
      return NextResponse.json({ settings: null });
    }

    // Non-MD / Unauthenticated requests receive ONLY safe branding, geofence & module toggles (ZERO secrets)
    if (!currentUser || currentUser.role !== 'super_admin') {
      return NextResponse.json({
        settings: {
          id: s.id,
          agencyName: s.agencyName,
          tagline: s.tagline,
          address: s.address,
          phone: s.phone,
          email: s.email,
          gstNumber: s.gstNumber,
          panNumber: s.panNumber,
          brandName: s.brandName,
          faviconUrl: s.faviconUrl,
          colorPalette: s.colorPalette,
          logoUrl: s.logoUrl,
          letterheadTemplate: s.letterheadTemplate,
          letterheadHeaderUrl: s.letterheadHeaderUrl,
          letterheadFooterUrl: s.letterheadFooterUrl,
          letterheadWatermarkUrl: s.letterheadWatermarkUrl,
          letterheadStyle: s.letterheadStyle,
          defaultCommissionPct: s.defaultCommissionPct,
          enableWorkOrders: s.enableWorkOrders,
          enableRoGeneration: s.enableRoGeneration,
          enableMakerChecker: s.enableMakerChecker,
          enableStaffTracker: s.enableStaffTracker,
          enableBillingModule: s.enableBillingModule,
          enableConfidentialExpenses: s.enableConfidentialExpenses,
          enableMediaMaster: s.enableMediaMaster,
          enableEmailDispatch: s.enableEmailDispatch,
          enableUserManagement: s.enableUserManagement,
          enableHrPayroll: s.enableHrPayroll,
          enableLeaves: s.enableLeaves,
          enableAttendance: s.enableAttendance,
          officeLatitude: currentUser ? s.officeLatitude : undefined,
          officeLongitude: currentUser ? s.officeLongitude : undefined,
          geofenceRadiusMeters: currentUser ? s.geofenceRadiusMeters : undefined,
        },
      });
    }

    // MD (super_admin) gets full config with secret tokens safely masked
    return NextResponse.json({
      settings: {
        ...s,
        smtpHost: maskZohoHostJson(s.smtpHost, s.emailProvider),
        smtpPass: s.smtpPass ? MASK : '',
        resendApiKey: s.resendApiKey ? MASK : '',
        r2SecretAccessKey: s.r2SecretAccessKey ? MASK : '',
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load settings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PUT(req: Request) {
  try {
    const user = await getCurrentUser();
    if (!user || user.role !== 'super_admin') {
      return NextResponse.json({ error: 'Unauthorized: Only MD can modify agency settings.' }, { status: 403 });
    }

    const body = await req.json();
    const existing = await db.select().from(agencySettings).limit(1);
    const current = existing[0] || null;

    // Explicit allowlist of editable columns (prevents mass assignment)
    const updateData: Record<string, unknown> = {
      updatedAt: new Date().toISOString(),
    };

    const stringFields = [
      'agencyName',
      'tagline',
      'address',
      'phone',
      'email',
      'gstNumber',
      'panNumber',
      'bankName',
      'bankAccountNo',
      'bankIfsc',
      'brandName',
      'faviconUrl',
      'colorPalette',
      'logoUrl',
      'letterheadTemplate',
      'letterheadHeaderUrl',
      'letterheadFooterUrl',
      'letterheadWatermarkUrl',
      'letterheadStyle',
      'emailProvider',
      'smtpUser',
      'smtpFromEmail',
      'r2AccountId',
      'r2AccessKeyId',
      'r2BucketName',
      'r2PublicDomain',
    ] as const;

    for (const key of stringFields) {
      if (typeof body[key] === 'string') {
        updateData[key] = body[key];
      }
    }

    const numberFields = [
      'defaultCommissionPct',
      'officeLatitude',
      'officeLongitude',
      'geofenceRadiusMeters',
      'smtpPort',
    ] as const;

    for (const key of numberFields) {
      if (body[key] !== undefined && Number.isFinite(Number(body[key]))) {
        updateData[key] = Number(body[key]);
      }
    }

    const toggleFields = [
      'enableWorkOrders',
      'enableRoGeneration',
      'enableMakerChecker',
      'enableStaffTracker',
      'enableBillingModule',
      'enableConfidentialExpenses',
      'enableMediaMaster',
      'enableEmailDispatch',
      'enableUserManagement',
      'enableHrPayroll',
      'enableLeaves',
      'enableAttendance',
    ] as const;

    for (const key of toggleFields) {
      if (body[key] !== undefined) {
        updateData[key] = body[key] ? 1 : 0;
      }
    }

    // Handle smtpHost (preserving masked Zoho tokens when unchanged)
    const mergedHost = mergeMaskedZohoHostJson(body.smtpHost, current?.smtpHost, body.emailProvider || current?.emailProvider);
    if (mergedHost !== undefined) {
      updateData.smtpHost = mergedHost;
    }

    // Secret fields: update only when a new non-masked secret is supplied
    if (typeof body.smtpPass === 'string' && body.smtpPass !== MASK) {
      updateData.smtpPass = body.smtpPass;
    }
    if (typeof body.resendApiKey === 'string' && body.resendApiKey !== MASK) {
      updateData.resendApiKey = body.resendApiKey;
    }
    if (typeof body.r2SecretAccessKey === 'string' && body.r2SecretAccessKey !== MASK) {
      updateData.r2SecretAccessKey = body.r2SecretAccessKey;
    }

    if (!current) {
      await db.insert(agencySettings).values(updateData as any);
    } else {
      await db.update(agencySettings).set(updateData).where(eq(agencySettings.id, current.id));
    }

    return NextResponse.json({ success: true, message: 'Settings updated successfully.' });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update settings';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
