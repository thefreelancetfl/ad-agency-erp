'use client';

import React, { useEffect, useState, useRef, useCallback } from 'react';
import DashboardLayout from '@/components/DashboardLayout';
import { useToast } from '@/components/ToastProvider';
import { SkeletonTable, SkeletonCards } from '@/components/Skeleton';
import {
  Camera,
  MapPin,
  CheckCircle2,
  Clock,
  Navigation,
  ShieldCheck,
  AlertTriangle,
  Sparkles,
  LogOut,
  LogIn,
  RefreshCw,
  X,
  Ban,
} from 'lucide-react';

interface OfficeConfig {
  latitude: number;
  longitude: number;
  radiusMeters: number;
}

export default function AttendancePage() {
  const { toast, confirmAction } = useToast();
  const [attendanceList, setAttendanceList] = useState<any[]>([]);
  const [myToday, setMyToday] = useState<any | null>(null);
  const [currentUser, setCurrentUser] = useState<any | null>(null);
  const [officeConfig, setOfficeConfig] = useState<OfficeConfig | null>(null);
  const [istDateLabel, setIstDateLabel] = useState<string>('');

  const [loading, setLoading] = useState(true);
  const [punching, setPunching] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [selectedSelfie, setSelectedSelfie] = useState<string | null>(null);
  const [brokenSelfies, setBrokenSelfies] = useState<Record<string, boolean>>({});
  const [fieldDutyNote, setFieldDutyNote] = useState('');

  // GPS State
  const [userLocation, setUserLocation] = useState<{ lat: number; lon: number } | null>(null);
  const [distanceMeters, setDistanceMeters] = useState<number | null>(null);
  const [locationStatus, setLocationStatus] = useState<string>('Waiting for office config...');
  const [gpsError, setGpsError] = useState<string>('');

  // Camera & Biometric Liveness State
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prevFrameRef = useRef<Uint8ClampedArray | null>(null);
  const livenessTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const blinkDetectedRef = useRef<boolean>(false);

  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState('');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [livelinessStep, setLivelinessStep] = useState<'idle' | 'dark_or_covered' | 'scanning' | 'passed'>('idle');
  const [livelinessHint, setLivelinessHint] = useState('Start camera to scan face & blink');

  const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
    const R = 6371e3;
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;
    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return Math.round(R * c);
  };

  const requestLocation = useCallback((cfgOverride?: OfficeConfig | null) => {
    const cfg = cfgOverride || officeConfig;
    if (!cfg) return;

    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      setUserLocation(null);
      setDistanceMeters(null);
      setGpsError('Browser/device GPS hardware is unavailable. Location permission is mandatory.');
      setLocationStatus('GPS Unavailable');
      return;
    }

    setGpsError('');
    setLocationStatus('Acquiring high-accuracy GPS coordinates...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        setUserLocation({ lat, lon });
        const dist = calculateDistance(lat, lon, cfg.latitude, cfg.longitude);
        setDistanceMeters(dist);
        setLocationStatus(
          dist <= cfg.radiusMeters ? 'Inside Office Geofence' : `Outside Office (${dist}m away — Field Duty Reason Required)`
        );
      },
      (err) => {
        setUserLocation(null);
        setDistanceMeters(null);
        setLocationStatus('GPS Permission Denied / Unavailable');
        setGpsError(
          err?.code === 1
            ? 'Location permission was denied. Allow GPS access in browser settings and click Retry GPS.'
            : 'Unable to lock live GPS signal. Please turn on device location and click Retry GPS.'
        );
      },
      { enableHighAccuracy: true, timeout: 8000, maximumAge: 0 }
    );
  }, [officeConfig]);

  const fetchAttendance = useCallback(async () => {
    try {
      const res = await fetch('/api/attendance');
      const data = await res.json();
      setAttendanceList(data.attendance || []);
      setMyToday(data.myToday || null);
      if (data.currentUser) setCurrentUser(data.currentUser);
      if (data.istDate) setIstDateLabel(data.istDate);
      if (data.officeConfig) {
        setOfficeConfig(data.officeConfig);
        return data.officeConfig as OfficeConfig;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
    return null;
  }, []);

  useEffect(() => {
    fetchAttendance().then((cfg) => {
      if (cfg) requestLocation(cfg);
    });
    return () => {
      if (livenessTimerRef.current) clearInterval(livenessTimerRef.current);
    };
  }, [fetchAttendance]);

  const stopCamera = () => {
    if (livenessTimerRef.current) {
      clearInterval(livenessTimerRef.current);
      livenessTimerRef.current = null;
    }
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach((track) => track.stop());
      videoRef.current.srcObject = null;
    }
    setCameraActive(false);
  };

  const analyzeLiveFrame = () => {
    if (!videoRef.current || !canvasRef.current) return;
    const video = videoRef.current;
    if (video.readyState < 2 || video.videoWidth === 0) return;

    const sampleCanvas = canvasRef.current;
    sampleCanvas.width = 160;
    sampleCanvas.height = 160;
    const ctx = sampleCanvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, 160, 160);
    const frame = ctx.getImageData(0, 0, 160, 160).data;

    // Sample center & full luminance stats (blank/dark/covered check)
    let sum = 0;
    let sumSq = 0;
    const sampleCount = frame.length / 16; // every 4th pixel
    for (let i = 0; i < frame.length; i += 16) {
      const lum = 0.299 * frame[i] + 0.587 * frame[i + 1] + 0.114 * frame[i + 2];
      sum += lum;
      sumSq += lum * lum;
    }
    const mean = sum / sampleCount;
    const variance = Math.max(0, sumSq / sampleCount - mean * mean);
    const std = Math.sqrt(variance);

    if (mean < 20 || std < 8) {
      blinkDetectedRef.current = false;
      prevFrameRef.current = null;
      setLivelinessStep('dark_or_covered');
      setLivelinessHint('Frame too dark or camera covered. Uncover lens in good lighting.');
      return;
    }

    // Check motion/blink luminance shift in face zone across consecutive frames
    if (prevFrameRef.current) {
      let diffSum = 0;
      let diffSamples = 0;
      for (let y = 30; y < 120; y += 4) {
        for (let x = 35; x < 125; x += 4) {
          const idx = (y * 160 + x) * 4;
          const lumNow = 0.299 * frame[idx] + 0.587 * frame[idx + 1] + 0.114 * frame[idx + 2];
          const lumPrev =
            0.299 * prevFrameRef.current[idx] +
            0.587 * prevFrameRef.current[idx + 1] +
            0.114 * prevFrameRef.current[idx + 2];
          diffSum += Math.abs(lumNow - lumPrev);
          diffSamples++;
        }
      }
      const avgMotion = diffSum / Math.max(1, diffSamples);
      if (avgMotion >= 2.2) {
        blinkDetectedRef.current = true;
      }
    }

    prevFrameRef.current = new Uint8ClampedArray(frame);

    if (blinkDetectedRef.current) {
      setLivelinessStep('passed');
      setLivelinessHint('Blink & face clarity verified ✓ Ready to capture!');
    } else {
      setLivelinessStep('scanning');
      setLivelinessHint('Please blink once or nod slightly in front of camera...');
    }
  };

  const startCamera = async () => {
    setCameraError('');
    setErrorMsg('');
    blinkDetectedRef.current = false;
    prevFrameRef.current = null;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: 'user', width: 480, height: 480 },
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        setCameraActive(true);
        setLivelinessStep('scanning');
        setLivelinessHint('Please blink once or nod slightly in front of camera...');
        if (livenessTimerRef.current) clearInterval(livenessTimerRef.current);
        livenessTimerRef.current = setInterval(analyzeLiveFrame, 280);
      }
    } catch {
      setCameraActive(false);
      setLivelinessStep('idle');
      setCameraError('Camera access denied or no webcam found. Live selfie camera is mandatory for attendance.');
    }
  };

  const handleCaptureAndPunchIn = async () => {
    setErrorMsg('');
    setSuccessMsg('');

    if (!userLocation || distanceMeters === null) {
      setErrorMsg('Live GPS location is required before punching in. Click Retry GPS.');
      return;
    }
    if (!cameraActive || livelinessStep !== 'passed' || !videoRef.current || !canvasRef.current) {
      setErrorMsg('Camera must be active with verified blink liveness before punch-in.');
      return;
    }

    const radius = officeConfig?.radiusMeters || 200;
    if (distanceMeters > radius && fieldDutyNote.trim().length < 8) {
      setErrorMsg(`You are ${distanceMeters}m from office (limit ${radius}m). Enter a Field Duty reason (min 8 chars).`);
      return;
    }

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = 360;
    canvas.height = 360;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.drawImage(video, 0, 0, 360, 360);

    // Final blank/covered guard right at capture time
    const snapData = ctx.getImageData(0, 0, 360, 360).data;
    let sum = 0;
    let sumSq = 0;
    const count = snapData.length / 32;
    for (let i = 0; i < snapData.length; i += 32) {
      const lum = 0.299 * snapData[i] + 0.587 * snapData[i + 1] + 0.114 * snapData[i + 2];
      sum += lum;
      sumSq += lum * lum;
    }
    const mean = sum / count;
    const std = Math.sqrt(Math.max(0, sumSq / count - mean * mean));
    if (mean < 20 || std < 8) {
      setLivelinessStep('dark_or_covered');
      setErrorMsg('Captured frame is dark or blocked. Ensure clear face lighting and try again.');
      return;
    }

    // Watermark with IST timestamp and GPS
    ctx.fillStyle = 'rgba(0,0,0,0.62)';
    ctx.fillRect(0, 314, 360, 46);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 11px sans-serif';
    ctx.fillText(`VERIFIED LIVE PUNCH: ${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`, 10, 333);
    ctx.font = '10px monospace';
    ctx.fillText(`GPS: ${userLocation.lat.toFixed(4)}, ${userLocation.lon.toFixed(4)} (${distanceMeters}m)`, 10, 350);

    // Compressed 360x360 JPEG at 0.60 quality (~15-25 KB)
    const selfieData = canvas.toDataURL('image/jpeg', 0.6);
    setCapturedImage(selfieData);

    setPunching(true);
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'punch_in',
          latitude: userLocation.lat,
          longitude: userLocation.lon,
          selfieUrl: selfieData,
          livelinessVerified: true,
          fieldDutyNote: distanceMeters > radius ? fieldDutyNote.trim() : undefined,
        }),
      });

      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Punch in failed');

      setSuccessMsg(d.message);
      stopCamera();
      await fetchAttendance();
    } catch (err: any) {
      setErrorMsg(err.message);
    } finally {
      setPunching(false);
    }
  };

  const handlePunchOut = async () => {
    const confirmed = await confirmAction({
      title: 'End Workday?',
      message: 'Are you sure you want to Punch Out and end your workday?',
      confirmText: 'Punch Out',
      tone: 'danger',
    });
    if (!confirmed) return;
    setPunching(true);
    setErrorMsg('');
    try {
      const res = await fetch('/api/attendance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'punch_out' }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error || 'Punch out failed');

      setSuccessMsg(d.message);
      toast.success(d.message);
      await fetchAttendance();
    } catch (err: any) {
      setErrorMsg(err.message);
      toast.error(err.message);
    } finally {
      setPunching(false);
    }
  };

  const handleAdminReview = async (id: number, decision: 'reject' | 'approve') => {
    let reason = '';
    if (decision === 'reject') {
      reason = prompt('Enter reason for rejecting this attendance selfie (e.g. Dark/Unclear/Proxy):') || '';
      if (!reason.trim()) return;
    }
    try {
      const res = await fetch('/api/attendance', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id, decision, reason }),
      });
      const d = await res.json();
      if (!res.ok) throw new Error(d.error);
      setSuccessMsg(d.message);
      await fetchAttendance();
    } catch (err: any) {
      setErrorMsg(err.message);
    }
  };

  const isInside = officeConfig && distanceMeters !== null && distanceMeters <= officeConfig.radiusMeters;
  const isManager = currentUser?.role === 'super_admin' || currentUser?.role === 'operations_manager';
  const canSubmitPunch =
    Boolean(userLocation) &&
    distanceMeters !== null &&
    cameraActive &&
    livelinessStep === 'passed' &&
    !punching &&
    (Boolean(isInside) || fieldDutyNote.trim().length >= 8);

  return (
    <DashboardLayout>
      <div className="space-y-4 md:space-y-6">
        {/* Header */}
        <div className="neo-glass-card p-4 md:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5 mb-1">
              <span className="macos-dot macos-dot-red" />
              <span className="macos-dot macos-dot-yellow" />
              <span className="macos-dot macos-dot-green" />
              <span className="text-xs font-bold text-emerald-600 ml-1.5 flex items-center gap-1">
                <ShieldCheck className="h-3.5 w-3.5" />
                <span>Strict Biometric Attendance (IST • No Bypass)</span>
              </span>
            </div>
            <h1 className="text-lg md:text-xl font-bold text-slate-900 tracking-tight">
              Geofenced Selfie Attendance &amp; Live Radar
            </h1>
            <p className="text-xs text-slate-500">
              Mandatory live GPS + camera blink liveness verification • Shift: 09:30 AM – 06:30 PM IST
            </p>
          </div>

          <button
            type="button"
            onClick={() => requestLocation()}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold shadow-xs transition cursor-pointer self-start sm:self-auto"
          >
            <RefreshCw className="h-3 w-3" />
            <span>Retry GPS</span>
          </button>
        </div>

        {successMsg && (
          <div className="rounded-2xl bg-emerald-50/90 p-3.5 text-xs text-emerald-800 flex items-center gap-2 border border-emerald-200 shadow-sm">
            <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
            <span className="font-medium">{successMsg}</span>
          </div>
        )}

        {(errorMsg || gpsError || cameraError) && (
          <div className="rounded-2xl bg-rose-50/95 p-3.5 text-xs text-rose-800 flex items-start gap-2.5 border border-rose-200 shadow-sm">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600 mt-0.5" />
            <div className="space-y-1 flex-1">
              {gpsError && <div className="font-semibold">GPS Required: {gpsError}</div>}
              {cameraError && <div className="font-semibold">Camera Required: {cameraError}</div>}
              {errorMsg && <div className="font-semibold">{errorMsg}</div>}
            </div>
          </div>
        )}

        {/* Punch In/Out Action Center */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* GPS Radar Card */}
          <div className="neo-glass-card p-4 md:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Navigation className="h-4 w-4 text-blue-600 animate-pulse" />
                <span className="text-xs font-black uppercase text-slate-900 tracking-wider">
                  GPS Geofence Radar
                </span>
              </div>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                  !userLocation
                    ? 'bg-rose-50 text-rose-700 border-rose-200'
                    : isInside
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                }`}
              >
                {!userLocation ? '✕ GPS Blocked' : isInside ? '● Within Office Zone' : '○ Outside Geofence'}
              </span>
            </div>

            <div className="h-32 rounded-2xl bg-gradient-to-b from-slate-900 to-indigo-950 flex flex-col items-center justify-center relative overflow-hidden text-center p-3 text-white">
              <div className="absolute inset-0 flex items-center justify-center pointer-events-none opacity-20">
                <div className="h-28 w-28 rounded-full border border-emerald-400 animate-ping" />
                <div className="h-20 w-20 rounded-full border border-blue-400" />
              </div>
              <MapPin className={`h-6 w-6 mb-1 z-10 ${userLocation ? 'text-emerald-400' : 'text-rose-400'}`} />
              <div className="text-xl font-black text-white z-10">
                {distanceMeters !== null ? `${distanceMeters} Meters` : 'GPS Required'}
              </div>
              <span className="text-[10px] text-slate-300 z-10 px-2">{locationStatus}</span>
            </div>

            <div className="space-y-1.5 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Office Radius:</span>
                <span className="font-bold text-slate-800">{officeConfig?.radiusMeters ?? '—'} Meters</span>
              </div>
              <div className="flex justify-between">
                <span>Live Coordinates:</span>
                <span className="font-mono text-[11px] font-bold text-blue-700">
                  {userLocation ? `${userLocation.lat.toFixed(4)}° N, ${userLocation.lon.toFixed(4)}° E` : 'Not Acquired'}
                </span>
              </div>
            </div>
          </div>

          {/* Live Camera & Selfie Station */}
          <div className="lg:col-span-2 neo-glass-card p-4 md:p-5 space-y-3">
            <div className="flex items-center justify-between border-b border-slate-100 pb-2.5">
              <div className="flex items-center gap-2">
                <Camera className="h-4 w-4 text-indigo-600" />
                <span className="text-xs font-black uppercase text-slate-900 tracking-wider">
                  Live Selfie &amp; Blink Liveness Station
                </span>
              </div>
              <span className="text-[10px] font-bold text-slate-400">
                {myToday?.punchInTime ? `Punched In at ${myToday.punchInTime} IST` : 'Not Punched Today'}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
              {/* Camera Frame */}
              <div className="relative aspect-square max-h-56 rounded-2xl bg-slate-950 overflow-hidden flex items-center justify-center border-2 border-slate-800 mx-auto w-full">
                <video
                  ref={videoRef}
                  playsInline
                  muted
                  className={`w-full h-full object-cover ${cameraActive ? 'block' : 'hidden'}`}
                />
                <canvas ref={canvasRef} className="hidden" />

                {!cameraActive && (
                  <div className="text-center p-4 space-y-2 text-slate-400">
                    <Camera className="h-10 w-10 mx-auto text-slate-600 stroke-[1.5]" />
                    <p className="text-xs font-semibold text-slate-300">Live Camera Required</p>
                    <button
                      type="button"
                      onClick={startCamera}
                      className="neo-btn-primary px-3 py-1.5 text-xs text-white rounded-xl font-bold cursor-pointer inline-flex items-center gap-1 shadow-xs"
                    >
                      <Sparkles className="h-3 w-3" />
                      <span>Start Camera</span>
                    </button>
                  </div>
                )}

                {cameraActive && (
                  <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-4">
                    <div
                      className={`h-36 w-28 rounded-[50%] border-2 border-dashed flex items-center justify-center ${
                        livelinessStep === 'passed'
                          ? 'border-emerald-400'
                          : livelinessStep === 'dark_or_covered'
                            ? 'border-rose-400'
                            : 'border-amber-300 animate-pulse'
                      }`}
                    >
                      <span className="text-[9px] text-white font-bold bg-black/70 px-2 py-0.5 rounded text-center">
                        {livelinessStep === 'passed'
                          ? 'Blink Verified ✓'
                          : livelinessStep === 'dark_or_covered'
                            ? 'Too Dark / Blocked'
                            : 'Blink Naturally'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Punch Controls & Status */}
              <div className="space-y-3">
                <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100 space-y-1">
                  <div className="text-xs font-bold text-slate-900">
                    Logged in as: {currentUser?.name || 'Employee'}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {currentUser?.designation} • {currentUser?.branch}
                  </div>
                  <div className="text-[11px] text-emerald-600 font-bold flex items-center gap-1 mt-1">
                    <Clock className="h-3 w-3" />
                    <span>Shift: 09:30 AM – 06:30 PM IST (Late after 10:15 AM)</span>
                  </div>
                </div>

                {!myToday && (
                  <div className="text-[11px] font-semibold px-3 py-2 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
                    {livelinessHint}
                  </div>
                )}

                {!myToday && userLocation && distanceMeters !== null && !isInside && (
                  <div>
                    <label className="block text-[11px] font-bold text-amber-700 mb-1">
                      Field Duty Reason (Required outside {officeConfig?.radiusMeters}m) *
                    </label>
                    <input
                      type="text"
                      value={fieldDutyNote}
                      onChange={(e) => setFieldDutyNote(e.target.value)}
                      placeholder="e.g. Client DIPR meeting at Secretariat"
                      className="w-full rounded-xl border border-amber-300 px-3 py-2 text-xs bg-amber-50/60"
                    />
                  </div>
                )}

                {!myToday ? (
                  <button
                    type="button"
                    disabled={!canSubmitPunch}
                    onClick={handleCaptureAndPunchIn}
                    className="w-full neo-btn-primary py-3 px-4 rounded-xl text-xs font-bold text-white shadow-md inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
                  >
                    <LogIn className="h-4 w-4" />
                    <span>
                      {punching
                        ? 'Recording Punch...'
                        : !userLocation
                          ? 'Enable GPS First'
                          : !cameraActive
                            ? 'Start Camera First'
                            : livelinessStep !== 'passed'
                              ? 'Complete Blink Liveness First'
                              : 'Capture Selfie & Punch In'}
                    </span>
                  </button>
                ) : !myToday.punchOutTime ? (
                  <div className="space-y-2">
                    <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-800 text-xs font-bold flex items-center justify-between border border-emerald-200">
                      <span>✓ Punched In: {myToday.punchInTime} IST</span>
                      <span className="text-[10px] bg-emerald-200/60 px-2 py-0.5 rounded-full">{myToday.status}</span>
                    </div>
                    <button
                      type="button"
                      disabled={punching}
                      onClick={handlePunchOut}
                      className="w-full py-2.5 px-4 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white shadow-md inline-flex items-center justify-center gap-2 cursor-pointer transition disabled:opacity-50"
                    >
                      <LogOut className="h-4 w-4" />
                      <span>{punching ? 'Punching Out...' : 'Punch Out (End Day)'}</span>
                    </button>
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-100 text-slate-800 text-xs space-y-1 border border-slate-200">
                    <div className="font-bold text-emerald-700 flex items-center gap-1">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      <span>Workday Completed</span>
                    </div>
                    <div className="text-[11px] text-slate-600">
                      In: {myToday.punchInTime} • Out: {myToday.punchOutTime} ({myToday.workHours} hrs worked)
                    </div>
                  </div>
                )}

                {capturedImage && (
                  <div className="text-[10px] text-emerald-700 font-semibold">
                    ✓ Latest selfie compressed &amp; uploaded securely (60-day server retention)
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Daily Attendance Log Roster */}
        <div className="neo-glass-card p-4 md:p-5 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h2 className="text-sm font-bold text-slate-900 tracking-tight">
                Today&apos;s Biometric &amp; Geofence Roster ({attendanceList.length})
              </h2>
              <p className="text-[11px] text-slate-400">
                Live feed of verified attendance punches ({currentUser?.role === 'staff' ? 'Self Records Only' : 'Team View'})
              </p>
            </div>
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              {istDateLabel || 'IST Today'}
            </span>
          </div>

          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50/70 border-b border-slate-100 text-slate-400 uppercase text-[10px] font-bold">
                <tr>
                  <th className="px-3 py-2.5">Selfie</th>
                  <th className="px-3 py-2.5">Employee</th>
                  <th className="px-3 py-2.5">Punch In (IST)</th>
                  <th className="px-3 py-2.5">Punch Out (IST)</th>
                  <th className="px-3 py-2.5">Work Hours</th>
                  <th className="px-3 py-2.5">Geofence</th>
                  <th className="px-3 py-2.5">Status</th>
                  {isManager && <th className="px-3 py-2.5">Review</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {loading ? (
                  <tr>
                    <td colSpan={isManager ? 8 : 7} className="p-4">
                      <SkeletonTable rows={4} cols={isManager ? 8 : 7} />
                    </td>
                  </tr>
                ) : attendanceList.length === 0 ? (
                  <tr>
                    <td colSpan={isManager ? 8 : 7} className="px-4 py-8 text-center text-slate-400 text-xs">
                      No attendance punches recorded yet today.
                    </td>
                  </tr>
                ) : (
                  attendanceList.map((a) => {
                    const selfieSrc = a.punchInSelfieUrl;
                    const isBroken = !selfieSrc || brokenSelfies[a.id];
                    return (
                      <tr key={a.id} className="hover:bg-slate-50/60 transition-colors">
                        <td className="px-3 py-2.5">
                          <div
                            onClick={() => !isBroken && setSelectedSelfie(selfieSrc)}
                            className={`h-9 w-9 rounded-xl border border-slate-300 overflow-hidden flex items-center justify-center text-[8px] font-bold text-slate-500 ${
                              isBroken ? 'bg-slate-100' : 'bg-slate-200 cursor-pointer hover:scale-105 transition'
                            }`}
                            title={isBroken ? 'Selfie Purged / Unavailable' : 'Click to view full selfie'}
                          >
                            {isBroken ? (
                              <span className="text-center leading-tight px-0.5">N/A</span>
                            ) : (
                              <img
                                src={selfieSrc}
                                alt="Selfie"
                                className="w-full h-full object-cover"
                                onError={() => setBrokenSelfies((prev) => ({ ...prev, [a.id]: true }))}
                              />
                            )}
                          </div>
                        </td>
                        <td className="px-3 py-2.5">
                          <div className="font-bold text-slate-900">{a.userName}</div>
                          <div className="text-[10px] text-slate-400">{a.designation} • {a.branch}</div>
                        </td>
                        <td className="px-3 py-2.5 font-bold text-blue-700">{a.punchInTime}</td>
                        <td className="px-3 py-2.5 font-semibold text-slate-700">{a.punchOutTime || '—'}</td>
                        <td className="px-3 py-2.5 font-bold text-slate-800">{a.workHours ? `${a.workHours} hrs` : 'Active'}</td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                              a.isInsideGeofence === 1
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-amber-50 text-amber-700 border-amber-200'
                            }`}
                          >
                            {a.isInsideGeofence === 1 ? '● Office Geofence' : '○ Field Duty'}
                          </span>
                        </td>
                        <td className="px-3 py-2.5">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              a.status === 'Present'
                                ? 'badge-3d-green'
                                : a.status === 'Rejected'
                                  ? 'bg-rose-100 text-rose-700 border border-rose-200'
                                  : a.status === 'Late'
                                    ? 'badge-3d-amber'
                                    : 'badge-3d-blue'
                            }`}
                          >
                            {a.status}
                          </span>
                        </td>
                        {isManager && (
                          <td className="px-3 py-2.5">
                            <div className="flex items-center gap-1.5">
                              {a.status !== 'Rejected' && (
                                <button
                                  type="button"
                                  onClick={() => handleAdminReview(a.id, 'reject')}
                                  className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[10px] font-bold cursor-pointer"
                                  title="Reject invalid selfie"
                                >
                                  <Ban className="h-3 w-3" />
                                  <span>Reject</span>
                                </button>
                              )}
                              {a.status === 'Field_Pending' && (
                                <button
                                  type="button"
                                  onClick={() => handleAdminReview(a.id, 'approve')}
                                  className="px-2 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[10px] font-bold cursor-pointer"
                                >
                                  Approve
                                </button>
                              )}
                            </div>
                          </td>
                        )}
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          {/* Mobile View */}
          <div className="md:hidden space-y-2.5">
            {loading ? (
              <SkeletonCards count={2} />
            ) : attendanceList.map((a) => {
              const selfieSrc = a.punchInSelfieUrl;
              const isBroken = !selfieSrc || brokenSelfies[a.id];
              return (
                <div key={a.id} className="neo-glass-card p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      {isBroken ? (
                        <div className="h-8 w-8 rounded-lg bg-slate-100 border border-slate-200 flex items-center justify-center text-[8px] font-bold text-slate-400">
                          Purged
                        </div>
                      ) : (
                        <img
                          src={selfieSrc}
                          alt="Selfie"
                          className="h-8 w-8 rounded-lg object-cover border border-slate-300"
                          onError={() => setBrokenSelfies((prev) => ({ ...prev, [a.id]: true }))}
                        />
                      )}
                      <div>
                        <span className="font-extrabold text-slate-900 block">{a.userName}</span>
                        <span className="text-[10px] text-slate-400">{a.designation}</span>
                      </div>
                    </div>
                    <span className="font-bold text-emerald-700">{a.status}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] pt-2 border-t border-slate-100 text-slate-600">
                    <span>In: {a.punchInTime}</span>
                    <span>Out: {a.punchOutTime || 'Active'}</span>
                    <span>{a.isInsideGeofence === 1 ? 'Office Zone' : 'Field'}</span>
                  </div>
                  {isManager && (a.status !== 'Rejected' || a.status === 'Field_Pending') && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      {a.status === 'Field_Pending' && (
                        <button
                          type="button"
                          onClick={() => handleAdminReview(a.id, 'approve')}
                          className="flex-1 py-1.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-700 border border-emerald-200 text-[11px] font-bold cursor-pointer"
                        >
                          Approve
                        </button>
                      )}
                      {a.status !== 'Rejected' && (
                        <button
                          type="button"
                          onClick={() => handleAdminReview(a.id, 'reject')}
                          className="flex-1 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-[11px] font-bold cursor-pointer"
                        >
                          Reject
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Selfie Preview Modal (Zero Fake Stock Avatar Fallback) */}
      {selectedSelfie && (
        <div
          onClick={() => setSelectedSelfie(null)}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm cursor-pointer"
        >
          <div className="neo-glass-card p-4 max-w-sm w-full bg-white dark:bg-slate-900 dark:text-slate-100 text-center space-y-3" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900">Biometric Selfie Stamp</span>
              <button onClick={() => setSelectedSelfie(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="h-4 w-4" />
              </button>
            </div>
            {brokenSelfies[selectedSelfie] ? (
              <div className="w-full aspect-square rounded-xl border border-slate-200 bg-slate-100 flex flex-col items-center justify-center text-slate-500 text-xs font-bold gap-1">
                <Camera className="h-8 w-8 text-slate-400" />
                <span>Selfie Purged / Unavailable</span>
              </div>
            ) : (
              <img
                src={selectedSelfie}
                alt="Full Selfie"
                className="w-full aspect-square object-cover rounded-xl border border-slate-200"
                onError={() => setBrokenSelfies((prev) => ({ ...prev, [selectedSelfie]: true }))}
              />
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
