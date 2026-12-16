import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { agencySettings } from '@/lib/db/schema';

export type ModuleToggleKey =
  | 'enableWorkOrders'
  | 'enableRoGeneration'
  | 'enableMakerChecker'
  | 'enableStaffTracker'
  | 'enableBillingModule'
  | 'enableConfidentialExpenses'
  | 'enableMediaMaster'
  | 'enableEmailDispatch'
  | 'enableUserManagement'
  | 'enableHrPayroll'
  | 'enableLeaves'
  | 'enableAttendance';

export async function isModuleEnabled(key: ModuleToggleKey): Promise<boolean> {
  try {
    const rows = await db.select().from(agencySettings).limit(1);
    if (!rows[0]) return true;
    return rows[0][key] !== 0;
  } catch {
    return true;
  }
}

export async function requireModuleEnabled(
  key: ModuleToggleKey,
  label?: string
): Promise<NextResponse | null> {
  const enabled = await isModuleEnabled(key);
  if (!enabled) {
    return NextResponse.json(
      {
        error: `${label || 'This module'} is currently disabled in Agency Settings.`,
        moduleDisabled: true,
      },
      { status: 403 }
    );
  }
  return null;
}
