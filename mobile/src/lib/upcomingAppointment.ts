import { Linking } from 'react-native';

export interface CountdownDisplay {
  state: 'upcoming' | 'due' | 'missing';
  formatted: string;
}

const EXCLUDED_STATUSES = new Set(['completed', 'cancelled', 'no_show']);
const ACTIVE_PRIORITY_STATUSES = new Set(['in_progress']);
const EXPIRY_GRACE_MS = 2 * 60 * 60 * 1000;

export function parseScheduledTimestamp(scheduledDate: any, scheduledTime: any): number | null {
  if (!scheduledDate) return null;
  const dateStr =
    typeof scheduledDate === 'string'
      ? scheduledDate.split('T')[0]
      : new Date(scheduledDate).toISOString().split('T')[0];
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dateStr)) return null;

  const timeRaw = String(scheduledTime || '00:00:00').trim();
  const timeMatch = timeRaw.match(/^(\d{1,2}):(\d{2})(?::(\d{2}))?/);
  if (!timeMatch) {
    const fallback = new Date(`${dateStr}T00:00:00`).getTime();
    return Number.isFinite(fallback) ? fallback : null;
  }

  const hh = String(Number(timeMatch[1])).padStart(2, '0');
  const mm = timeMatch[2];
  const ss = timeMatch[3] || '00';
  const parsed = new Date(`${dateStr}T${hh}:${mm}:${ss}`).getTime();
  return Number.isFinite(parsed) ? parsed : null;
}

export function getAppointmentTargetMs(apt: any): number | null {
  if (!apt) return null;
  if (apt.mode === 'offline') {
    const est = apt.estimatedStartAt ?? apt.estimated_start_at;
    if (est) {
      const estMs = new Date(est).getTime();
      if (Number.isFinite(estMs)) return estMs;
    }
  }
  return parseScheduledTimestamp(
    apt.scheduledDate ?? apt.scheduled_date,
    apt.scheduledTime ?? apt.scheduled_time,
  );
}

export function selectUpcomingAppointment(appointments: any[], nowMs = Date.now()): any | null {
  if (!Array.isArray(appointments) || appointments.length === 0) return null;

  const eligible = appointments.filter((apt) => {
    if (!apt) return false;
    const status = String(apt.status || '').toLowerCase();
    if (EXCLUDED_STATUSES.has(status)) return false;

    const queueStatus = String(apt.queueStatus ?? apt.queue_status ?? '').toLowerCase();
    if (ACTIVE_PRIORITY_STATUSES.has(status) || queueStatus === 'called') {
      return true;
    }

    const targetMs = getAppointmentTargetMs(apt);
    if (targetMs == null) return true;
    return targetMs >= nowMs - EXPIRY_GRACE_MS;
  });

  if (eligible.length === 0) return null;

  eligible.sort((a, b) => {
    const aStatus = String(a.status || '').toLowerCase();
    const bStatus = String(b.status || '').toLowerCase();
    const aQueue = String(a.queueStatus ?? a.queue_status ?? '').toLowerCase();
    const bQueue = String(b.queueStatus ?? b.queue_status ?? '').toLowerCase();

    const aActive = ACTIVE_PRIORITY_STATUSES.has(aStatus) || aQueue === 'called' ? 0 : 1;
    const bActive = ACTIVE_PRIORITY_STATUSES.has(bStatus) || bQueue === 'called' ? 0 : 1;
    if (aActive !== bActive) return aActive - bActive;

    const aMs = getAppointmentTargetMs(a) ?? Number.MAX_SAFE_INTEGER;
    const bMs = getAppointmentTargetMs(b) ?? Number.MAX_SAFE_INTEGER;
    return aMs - bMs;
  });

  return eligible[0];
}

export function formatCountdownHMS(targetMs: number | null, nowMs: number): CountdownDisplay {
  if (targetMs == null || !Number.isFinite(targetMs)) {
    return { state: 'missing', formatted: '--:--:--' };
  }
  const diffSec = Math.floor((targetMs - nowMs) / 1000);
  if (diffSec <= 0) {
    return { state: 'due', formatted: 'Your appointment is due now' };
  }
  const hrs = Math.floor(diffSec / 3600);
  const mins = Math.floor((diffSec % 3600) / 60);
  const secs = diffSec % 60;
  return {
    state: 'upcoming',
    formatted: `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`,
  };
}

export function formatAppointmentDateTime(apt: any): string {
  const scheduledDate = apt.scheduledDate ?? apt.scheduled_date;
  const scheduledTime = apt.scheduledTime ?? apt.scheduled_time;
  const targetMs = getAppointmentTargetMs(apt);

  let dateLabel = '';
  if (scheduledDate) {
    const dateStr =
      typeof scheduledDate === 'string'
        ? scheduledDate.split('T')[0]
        : new Date(scheduledDate).toISOString().split('T')[0];
    const now = new Date();
    const todayStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const tomorrow = new Date(now);
    tomorrow.setDate(now.getDate() + 1);
    const tomorrowStr = `${tomorrow.getFullYear()}-${String(tomorrow.getMonth() + 1).padStart(2, '0')}-${String(tomorrow.getDate()).padStart(2, '0')}`;

    if (dateStr === todayStr) dateLabel = 'Today';
    else if (dateStr === tomorrowStr) dateLabel = 'Tomorrow';
    else {
      const d = new Date(`${dateStr}T00:00:00`);
      if (!Number.isNaN(d.getTime())) {
        dateLabel = d.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' });
      }
    }
  }

  let timeLabel = '';
  if (apt.mode === 'offline' && targetMs != null && (apt.estimatedStartAt ?? apt.estimated_start_at)) {
    timeLabel = new Date(targetMs).toLocaleTimeString('en-IN', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    });
  } else if (scheduledTime) {
    const match = String(scheduledTime).trim().match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      let hours = parseInt(match[1], 10);
      const ampm = hours >= 12 ? 'PM' : 'AM';
      hours = hours % 12 || 12;
      timeLabel = `${hours}:${match[2]} ${ampm}`;
    }
  }

  return [dateLabel, timeLabel].filter(Boolean).join(', ');
}

export async function openClinicDirections(
  location: { latitude?: number; longitude?: number; label?: string; address?: string },
  onError?: () => void,
): Promise<void> {
  const { latitude, longitude, label, address } = location;
  const hasCoords = typeof latitude === 'number' && typeof longitude === 'number';
  const coords = hasCoords ? `${latitude},${longitude}` : '';
  const encodedQuery = encodeURIComponent(address || label || '');
  const geoUrl = hasCoords
    ? `geo:${coords}?q=${coords}${label ? `(${encodeURIComponent(label)})` : ''}`
    : `geo:0,0?q=${encodedQuery}`;
  const webUrl = hasCoords
    ? `https://www.google.com/maps/dir/?api=1&destination=${coords}`
    : `https://www.google.com/maps/dir/?api=1&destination=${encodedQuery}`;

  try {
    const canOpen = await Linking.canOpenURL(geoUrl);
    if (canOpen) {
      await Linking.openURL(geoUrl);
    } else {
      await Linking.openURL(webUrl);
    }
  } catch {
    try {
      await Linking.openURL(webUrl);
    } catch {
      onError?.();
    }
  }
}
