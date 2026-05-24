importScripts('./ngsw-worker.js');

function getBadgingTarget() {
  if ('setAppBadge' in self.navigator) return self.navigator;
  if (self.registration && 'setAppBadge' in self.registration) return self.registration;
  return null;
}

async function applyBadge(count) {
  const target = getBadgingTarget();
  if (!target) return;

  try {
    if (count > 0) {
      await target.setAppBadge(count);
    } else {
      await target.setAppBadge(0);
    }
  } catch {}
}

function parsePushPayload(event) {
  if (!event?.data) return null;
  try {
    return event.data.json();
  } catch {
    try {
      return JSON.parse(event.data.text());
    } catch {
      return null;
    }
  }
}

function getUnreadCount(payload) {
  if (!payload || typeof payload !== 'object') return null;

  const raw = payload.unread ?? payload.data?.unread ?? payload.notification?.data?.unread;
  const count = Number(raw);

  return Number.isFinite(count) && count >= 0 ? count : null;
}

self.addEventListener('push', event => {
  const payload = parsePushPayload(event);
  const unread = getUnreadCount(payload);

  if (unread === null) return;

  event.waitUntil(applyBadge(unread));
});
