export interface ISTNow {
  date: string; // YYYY-MM-DD in Asia/Kolkata
  time: string; // HH:mm:ss (24-hour) in Asia/Kolkata
  hour: number;
  minute: number;
  isLate: boolean;
}

/**
 * Returns the current date and 24-hour time strictly in Indian Standard Time (Asia/Kolkata).
 * Prevents Cloudflare Edge UTC timestamps from shifting attendance dates or late marks by 5.5 hours.
 */
export function getISTDateAndTime(now: Date = new Date()): ISTNow {
  const dateFmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Kolkata',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  });
  const timeFmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Kolkata',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  });

  const date = dateFmt.format(now);
  const rawTime = timeFmt.format(now);
  // Normalize midnight '24:xx:xx' edge cases from Intl hour12:false
  const parts = rawTime.split(':').map((n) => parseInt(n, 10) || 0);
  const hour = parts[0] === 24 ? 0 : parts[0];
  const minute = parts[1];
  const second = parts[2];
  const time = `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}:${String(second).padStart(2, '0')}`;

  // Official shift 09:30 AM IST with 45-min grace -> Late after 10:15 AM IST
  const isLate = hour > 10 || (hour === 10 && minute > 15);

  return { date, time, hour, minute, isLate };
}

export function getISTFutureDate(daysOffset: number): string {
  const future = new Date(Date.now() + daysOffset * 86400 * 1000);
  return getISTDateAndTime(future).date;
}

export function computeWorkHoursIST(punchInTime: string | null | undefined, outHour: number, outMinute: number): number {
  const parts = punchInTime ? punchInTime.split(':').map((n) => parseInt(n, 10) || 0) : [9, 30, 0];
  const inMinutes = parts[0] * 60 + parts[1];
  const outMinutes = outHour * 60 + outMinute;
  const diffHours = (outMinutes - inMinutes) / 60;
  return Math.max(0.5, Math.round(diffHours * 10) / 10);
}

const MONTH_INDEX: Record<string, number> = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

export function parseMonthRange(monthLabel: string): { prefix: string; daysInMonth: number } {
  const parts = monthLabel.trim().toLowerCase().split(/\s+/);
  const monthNum = MONTH_INDEX[parts[0]] || Number(getISTDateAndTime().date.split('-')[1]);
  const yearNum = parseInt(parts[1], 10) || Number(getISTDateAndTime().date.split('-')[0]);
  const daysInMonth = new Date(yearNum, monthNum, 0).getDate();
  const prefix = `${yearNum}-${String(monthNum).padStart(2, '0')}`;
  return { prefix, daysInMonth };
}
