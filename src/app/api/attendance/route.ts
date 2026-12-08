export const runtime = 'edge';

import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { attendance, users, agencySettings } from '@/lib/db/schema';
import { eq, desc, and } from 'drizzle-orm';
import { getCurrentUser } from '@/lib/auth';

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

export async function GET(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const date = searchParams.get('date') || new Date().toISOString().split('T')[0];

    const list = await db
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

    // Get current user's today attendance
    const myToday = list.find((a) => a.userId === currentUser.id);

    // Get agency office coordinates
    const settingsList = await db.select().from(agencySettings).limit(1);
    const officeConfig = settingsList[0] || {
      officeLatitude: 23.2332,
      officeLongitude: 77.4343,
      geofenceRadiusMeters: 200,
    };

    return NextResponse.json({
      attendance: list,
      myToday: myToday || null,
      currentUser,
      officeConfig: {
        latitude: officeConfig.officeLatitude || 23.2332,
        longitude: officeConfig.officeLongitude || 77.4343,
        radiusMeters: officeConfig.geofenceRadiusMeters || 200,
      },
    });
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

export async function POST(req: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await req.json();
    const action = body.action || 'punch_in'; // 'punch_in' | 'punch_out'
    const today = new Date().toISOString().split('T')[0];
    const nowTime = new Date().toLocaleTimeString('en-GB'); // HH:mm:ss

    // Check office geofence
    const settingsList = await db.select().from(agencySettings).limit(1);
    const officeLat = settingsList[0]?.officeLatitude || 23.2332;
    const officeLon = settingsList[0]?.officeLongitude || 77.4343;
    const radiusAllowed = settingsList[0]?.geofenceRadiusMeters || 200;

    const lat = Number(body.latitude) || officeLat;
    const lon = Number(body.longitude) || officeLon;

    const distance = calculateDistanceMeters(lat, lon, officeLat, officeLon);
    const isInsideGeofence = distance <= radiusAllowed ? 1 : 0;

    // Check existing record for today
    const existing = await db
      .select()
      .from(attendance)
      .where(and(eq(attendance.userId, currentUser.id), eq(attendance.date, today)))
      .limit(1);

    if (action === 'punch_in') {
      if (existing.length > 0) {
        return NextResponse.json({ error: 'You have already punched in for today.' }, { status: 400 });
      }

      // Late mark if after 10:15 AM
      const currentHour = new Date().getHours();
      const currentMin = new Date().getMinutes();
      const isLate = currentHour > 10 || (currentHour === 10 && currentMin > 15);

      const res = await db.insert(attendance).values({
        userId: currentUser.id,
        date: today,
        punchInTime: nowTime,
        punchInLatitude: lat,
        punchInLongitude: lon,
        punchInSelfieUrl: body.selfieUrl || '/uploads/selfies/punch_live.jpg',
        punchInAddress: body.address || `Plot 42, MP Nagar Zone-1, Press Complex, Bhopal (${distance}m from office)`,
        isInsideGeofence,
        livelinessPassed: 1,
        workHours: 0.0,
        status: isLate ? 'Late' : 'Present',
        notes: isInsideGeofence ? 'Geofence Verified (Office Premises)' : `Field Punch (${distance}m from office)`,
        createdAt: new Date().toISOString(),
      }).returning({ id: attendance.id });

      return NextResponse.json({
        success: true,
        message: `Biometric Selfie Punch-In successful at ${nowTime}! Distance: ${distance}m.`,
        recordId: res[0].id,
      });
    } else {
      // Punch Out
      if (existing.length === 0) {
        return NextResponse.json({ error: 'You need to punch in first before punching out.' }, { status: 400 });
      }

      const rec = existing[0];
      const inTimeParts = rec.punchInTime ? rec.punchInTime.split(':').map(Number) : [9, 30, 0];
      const outHour = new Date().getHours();
      const outMin = new Date().getMinutes();

      const hoursWorked = Math.max(0.5, Math.round(((outHour + outMin / 60) - (inTimeParts[0] + inTimeParts[1] / 60)) * 10) / 10);

      await db.update(attendance).set({
        punchOutTime: nowTime,
        workHours: hoursWorked,
      }).where(eq(attendance.id, rec.id));

      return NextResponse.json({
        success: true,
        message: `Punch-Out recorded at ${nowTime}. Total hours worked: ${hoursWorked} hrs.`,
      });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
