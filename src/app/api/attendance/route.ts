export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attendance, attendanceSelfies, users, agencySettings } from '@/lib/db/schema';
import { eq, desc, and, lt } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';
import { computeWorkHoursIST, getISTDateAndTime } from '@/lib/timezone';
import { requireModuleEnabled } from '@/lib/module-guard';

function calculateDistanceMeters(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371e3; // Earth radius in meters
  const φ1 = (lat1 * Math.PI) / 180;
  const φ2 = (lat2 * Math.PI) / 180;
  const Δφ = ((lat2 - lat1) * Math.PI) / 180;
  const Δλ = ((lon2 - lon1) * Math.PI) / 180;

  const a =
    Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
    Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return Math.round(R * c);
}

function getKvBinding(): { put: (k: string, v: string, opts?: { expirationTtl?: number }) => Promise<void> } | null {
  try {
    const ctx = (globalThis as Record<symbol, unknown>)[Symbol.for('__cloudflare-request-context__')] as
      | { env?: { SELFIE_KV?: { put: (k: string, v: string, opts?: { expirationTtl?: number }) => Promise<void> } } }
      | undefined;
    return ctx?.env?.SELFIE_KV || null;
  } catch {
    return null;
  }
}

export async function GET(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableAttendance', 'Biometric Attendance');
    if (disabled) return disabled;

    const { searchParams } = new URL(req.url);
    const istNow = getISTDateAndTime();
    const date = searchParams.get('date') || istNow.date;

    const allRows = await db
      .select({
        id: attendance.id,
        userId: attendance.userId,
        userName: users.name,
        userEmail: users.email,
        designation: users.designation,
        branch: users.branch,
        date: attendance.date,
        punchInTime: attendance.punchInTime,
        punchOutTime: attendance.punchOutTime,
        punchInLatitude: attendance.punchInLatitude,
        punchInLongitude: attendance.punchInLongitude,
        punchInSelfieUrl: attendance.punchInSelfieUrl,
        punchInAddress: attendance.punchInAddress,
        isInsideGeofence: attendance.isInsideGeofence,
        livelinessPassed: attendance.livelinessPassed,
        workHours: attendance.workHours,
        status: attendance.status,
        notes: attendance.notes,
        createdAt: attendance.createdAt,
      })
      .from(attendance)
      .leftJoin(users, eq(attendance.userId, users.id))
      .where(eq(attendance.date, date))
      .orderBy(desc(attendance.id));

    // RBAC: Media Manager (staff) sees strictly their own attendance & selfie records
    const list =
      currentUser.role === 'staff'
        ? allRows.filter((row) => row.userId === currentUser.id)
        : allRows;

    const myToday = list.find((a) => a.userId === currentUser.id) || null;

    const settingsList = await db.select().from(agencySettings).limit(1);
    const officeConfig = settingsList[0] || {
      officeLatitude: 23.2332,
      officeLongitude: 77.4343,
      geofenceRadiusMeters: 200,
    };

    return NextResponse.json({
      attendance: list,
      myToday,
      currentUser,
      istDate: istNow.date,
      officeConfig: {
        latitude: officeConfig.officeLatitude || 23.2332,
        longitude: officeConfig.officeLongitude || 77.4343,
        radiusMeters: officeConfig.geofenceRadiusMeters || 200,
      },
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to load attendance';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }
    const disabled = await requireModuleEnabled('enableAttendance', 'Biometric Attendance');
    if (disabled) return disabled;

    const body = await req.json();
    const action = body.action || 'punch_in';
    const ist = getISTDateAndTime();
    const today = ist.date;
    const nowTime = ist.time;

    const settingsList = await db.select().from(agencySettings).limit(1);
    const officeLat = settingsList[0]?.officeLatitude || 23.2332;
    const officeLon = settingsList[0]?.officeLongitude || 77.4343;
    const radiusAllowed = settingsList[0]?.geofenceRadiusMeters || 200;

    const existing = await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.userId, currentUser.id), eq(attendance.date, today)))
      .limit(1);

    if (action === 'punch_in') {
      if (existing.length > 0) {
        return NextResponse.json({ error: 'You have already punched in for today.' }, { status: 400 });
      }

      // 1. Strict GPS check (no silent fallback to office coordinates)
      const lat = typeof body.latitude === 'number' ? body.latitude : Number(body.latitude);
      const lon = typeof body.longitude === 'number' ? body.longitude : Number(body.longitude);
      if (
        !Number.isFinite(lat) ||
        !Number.isFinite(lon) ||
        (lat === 0 && lon === 0) ||
        Math.abs(lat) > 90 ||
        Math.abs(lon) > 180
      ) {
        return NextResponse.json(
          { error: 'Valid live GPS coordinates are required. Enable device location and retry.' },
          { status: 400 }
        );
      }

      // 2. Strict live selfie image check (no sample image fallback)
      const rawSelfie = typeof body.selfieUrl === 'string' ? body.selfieUrl.trim() : '';
      if (!rawSelfie.startsWith('data:image/') || rawSelfie.length < 1500) {
        return NextResponse.json(
          { error: 'Live biometric camera selfie capture is mandatory for punch-in.' },
          { status: 400 }
        );
      }

      // 3. Strict liveness verification check
      if (body.livelinessVerified !== true) {
        return NextResponse.json(
          { error: 'Biometric blink & frame clarity liveness verification did not pass.' },
          { status: 400 }
        );
      }

      const distance = calculateDistanceMeters(lat, lon, officeLat, officeLon);
      const isInsideGeofence = distance <= radiusAllowed ? 1 : 0;
      const fieldDutyNote = typeof body.fieldDutyNote === 'string' ? body.fieldDutyNote.trim() : '';

      // 4. Enforce office geofence (or explicit documented field duty)
      if (isInsideGeofence === 0 && fieldDutyNote.length < 8) {
        return NextResponse.json(
          {
            error: `Outside office geofence (${distance}m away, max ${radiusAllowed}m allowed). Enter a Field Duty reason (min 8 chars) for manager review.`,
          },
          { status: 403 }
        );
      }

      const selfieId = `${today}_${currentUser.id}_${crypto.randomUUID().slice(0, 8)}`;
      const selfieEndpointUrl = `/api/attendance/selfie/${selfieId}`;
      const status =
        isInsideGeofence === 0
          ? 'Field_Pending'
          : ist.isLate
            ? 'Late'
            : 'Present';

      const res = await db
        .insert(attendance)
        .values({
          userId: currentUser.id,
          date: today,
          punchInTime: nowTime,
          punchInLatitude: lat,
          punchInLongitude: lon,
          punchInSelfieUrl: selfieEndpointUrl,
          punchInAddress:
            typeof body.address === 'string' && body.address.trim()
              ? body.address.trim()
              : isInsideGeofence
                ? `Office Geofence (${distance}m from office)`
                : `Field Duty (${distance}m): ${fieldDutyNote}`,
          isInsideGeofence,
          livelinessPassed: 1,
          workHours: 0.0,
          status,
          notes: isInsideGeofence
            ? 'Geofence Verified (Office Premises)'
            : `Field Duty Punch (${distance}m): ${fieldDutyNote}`,
          createdAt: new Date().toISOString(),
        })
        .returning({ id: attendance.id });

      // Store selfie outside attendance table with 60-day TTL (KV primary if bound, isolated table fallback)
      const kv = getKvBinding();
      if (kv) {
        await kv.put(`selfie:${selfieId}`, rawSelfie, { expirationTtl: 60 * 86400 });
      } else {
        const expiresAt = new Date(Date.now() + 60 * 86400 * 1000).toISOString();
        await db.delete(attendanceSelfies).where(lt(attendanceSelfies.expiresAt, new Date().toISOString()));
        await db.insert(attendanceSelfies).values({
          id: selfieId,
          attendanceId: res[0].id,
          imageData: rawSelfie,
          expiresAt,
          createdAt: new Date().toISOString(),
        });
      }

      return NextResponse.json({
        success: true,
        message: `Biometric Selfie Punch-In successful at ${nowTime} IST! Distance: ${distance}m.`,
        recordId: res[0].id,
        status,
      });
    } else if (action === 'punch_out') {
      if (existing.length === 0) {
        return NextResponse.json({ error: 'You need to punch in first before punching out.' }, { status: 400 });
      }

      const rec = existing[0];
      if (rec.punchOutTime) {
        return NextResponse.json({ error: 'You have already punched out for today.' }, { status: 400 });
      }

      const hoursWorked = computeWorkHoursIST(rec.punchInTime, ist.hour, ist.minute);

      await db
        .update(attendance)
        .set({
          punchOutTime: nowTime,
          workHours: hoursWorked,
        })
        .where(eq(attendance.id, rec.id));

      return NextResponse.json({
        success: true,
        message: `Punch-Out recorded at ${nowTime} IST. Total hours worked: ${hoursWorked} hrs.`,
      });
    }

    return NextResponse.json({ error: 'Invalid attendance action.' }, { status: 400 });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Attendance request failed';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function PATCH(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser || (currentUser.role !== 'super_admin' && currentUser.role !== 'operations_manager')) {
      return NextResponse.json({ error: 'Unauthorized: Only MD or Branch Manager can review attendance.' }, { status: 403 });
    }

    const body = await req.json();
    const recordId = Number(body.id);
    const decision = body.decision; // 'reject' | 'approve'
    const reason = typeof body.reason === 'string' ? body.reason.trim() : '';

    if (!Number.isFinite(recordId) || recordId <= 0 || (decision !== 'reject' && decision !== 'approve')) {
      return NextResponse.json({ error: 'Valid attendance ID and decision (reject/approve) are required.' }, { status: 400 });
    }

    const newStatus = decision === 'reject' ? 'Rejected' : 'Present';
    const noteText =
      decision === 'reject'
        ? `Rejected by ${currentUser.name}: ${reason || 'Invalid or unclear selfie'}`
        : `Verified & Approved by ${currentUser.name}`;

    await db
      .update(attendance)
      .set({
        status: newStatus,
        notes: noteText,
      })
      .where(eq(attendance.id, recordId));

    return NextResponse.json({
      success: true,
      message: `Attendance record #${recordId} marked as ${newStatus}.`,
    });
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : 'Failed to update attendance status';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
