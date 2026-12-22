import type { Href } from 'expo-router';

/**
 * Maps notification payloads (URLs or data types) to their matching patient mobile screens.
 */
export function toMobileNotificationHref(
  url?: string | null,
  data?: Record<string, any> | null,
): Href | null {
  // Chat deep links must win over generic type routing: mode-change requests
  // are `appointment` notifications whose confirmation UI lives in chat.
  const chatAidFromUrl = typeof url === 'string'
    ? url.match(/\/chat\/([^/?]+)/)?.[1]
    : null;
  if (chatAidFromUrl || data?.kind === 'chat' || data?.kind === 'mode_change_request') {
    const aid = chatAidFromUrl || data?.aid || data?.appointment_id;
    if (aid) return `/chat/${decodeURIComponent(String(aid))}` as Href;
    return '/(dashboard)/notifications' as Href;
  }

  if (data?.type === 'video_call' && data?.aid) {
    return `/video-call/${data.aid}` as Href;
  }

  if (data?.type === 'prescription') {
    return '/(dashboard)/prescriptions' as Href;
  }

  if (data?.type === 'medication' || data?.type === 'dose') {
    return '/(dashboard)/medications' as Href;
  }

  if (data?.type === 'appointment') {
    return '/(dashboard)/appointments' as Href;
  }

  if (!url) {
    return '/(dashboard)' as Href;
  }

  const trimmed = url.trim();
  if (!trimmed) return '/(dashboard)' as Href;

  if (trimmed === '/dashboard' || trimmed === '/dashboard/') {
    return '/(dashboard)' as Href;
  }

  const withoutDashboard = trimmed.startsWith('/dashboard')
    ? trimmed.slice('/dashboard'.length)
    : trimmed;

  const path = withoutDashboard.startsWith('/')
    ? withoutDashboard
    : `/${withoutDashboard}`;

  if (path === '/notifications' || path.startsWith('/notifications/')) {
    return '/(dashboard)' as Href;
  }

  return path as Href;
}
