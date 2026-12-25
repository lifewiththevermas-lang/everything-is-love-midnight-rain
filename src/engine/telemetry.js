// Optional, privacy-safe anonymous play telemetry (strictly non-PII)
// Never records raw query text, home names, wishes, emails, names, or IP addresses.

const SESSION_KEY = 'mr_play_session_id';
const RING_BUFFER_KEY = 'mr_telemetry_ring_v1';
const MAX_RING_EVENTS = 200;

const ALLOWED_EVENTS = new Set([
  'shift_start',
  'order_pickup',
  'order_delivered',
  'finale_reached',
  'lang_mode',
]);

function createRandomSessionId() {
  try {
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
      return crypto.randomUUID();
    }
    if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
      const bytes = new Uint8Array(16);
      crypto.getRandomValues(bytes);
      return Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    }
  } catch {
    // Fallback below
  }
  return `s_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
}

function readMetaContent(name) {
  try {
    const el = document.querySelector(`meta[name="${name}"]`);
    return el ? (el.getAttribute('content') || '').trim() : '';
  } catch {
    return '';
  }
}

export class TelemetryEngine {
  constructor() {
    this.memoryBuffer = [];
    this.sessionId = this._loadOrCreateSessionId();

    const runtimeCfg =
      (typeof window !== 'undefined' && window.__MIDNIGHT_RAIN_TELEMETRY__) || {};

    this.ingestUrl = (runtimeCfg.ingestUrl || readMetaContent('telemetry-endpoint') || '').trim();
    this.statsUrl = (runtimeCfg.statsUrl || readMetaContent('telemetry-stats-endpoint') || '').trim();
    // Empty by default on static builds so #admin stays safely locked without firing 404 console errors
    this.authCheckUrl = (
      runtimeCfg.authCheckUrl ||
      readMetaContent('telemetry-auth-endpoint') ||
      ''
    ).trim();
    this.disabled = Boolean(runtimeCfg.disabled);
  }

  _loadOrCreateSessionId() {
    try {
      const existing = window.sessionStorage.getItem(SESSION_KEY);
      if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
        return existing;
      }
      const fresh = createRandomSessionId();
      window.sessionStorage.setItem(SESSION_KEY, fresh);
      return fresh;
    } catch {
      return createRandomSessionId();
    }
  }

  _readRingBuffer() {
    try {
      const raw = window.localStorage.getItem(RING_BUFFER_KEY);
      if (!raw) return this.memoryBuffer.slice();
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : this.memoryBuffer.slice();
    } catch {
      return this.memoryBuffer.slice();
    }
  }

  _appendRingBuffer(entry) {
    this.memoryBuffer.push(entry);
    if (this.memoryBuffer.length > MAX_RING_EVENTS) {
      this.memoryBuffer = this.memoryBuffer.slice(-MAX_RING_EVENTS);
    }
    try {
      const existing = this._readRingBuffer();
      existing.push(entry);
      const bounded = existing.slice(-MAX_RING_EVENTS);
      window.localStorage.setItem(RING_BUFFER_KEY, JSON.stringify(bounded));
    } catch {
      // Private browsing / storage disabled — memoryBuffer still holds local dev buffer
    }
  }

  clearLocalBuffer() {
    this.memoryBuffer = [];
    try {
      window.localStorage.removeItem(RING_BUFFER_KEY);
    } catch {
      // Ignore storage restrictions
    }
  }

  track(eventName, { langMode = 'en', customHomeUsed = false } = {}) {
    if (this.disabled || !ALLOWED_EVENTS.has(eventName)) return;

    const cleanLang = langMode === 'es' ? 'es' : 'en';
    const entry = {
      sessionId: this.sessionId,
      event: eventName,
      lang_mode: cleanLang,
      custom_home_used: Boolean(customHomeUsed),
      ts: new Date().toISOString(),
    };

    // If no telemetry endpoint is configured, store strictly in the local-only dev ring buffer
    if (!this.ingestUrl) {
      this._appendRingBuffer(entry);
      return;
    }

    // Also mirror locally in ring buffer while posting non-PII event safely
    this._appendRingBuffer(entry);
    try {
      const body = JSON.stringify(entry);
      if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
        const blob = new Blob([body], { type: 'application/json' });
        const sent = navigator.sendBeacon(this.ingestUrl, blob);
        if (sent) return;
      }
      if (typeof fetch === 'function') {
        fetch(this.ingestUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body,
          keepalive: true,
          credentials: 'omit',
        }).catch(() => {
          // Silently ignore ad-blocker / offline / CORS errors
        });
      }
    } catch {
      // Never break gameplay if network or browser APIs are restricted
    }
  }

  summarizeLocalBuffer() {
    const events = this._readRingBuffer();
    let totalShiftsStarted = 0;
    let completedDeliveries = 0;
    let finaleReached = 0;
    let enCount = 0;
    let esCount = 0;
    let customHomeShifts = 0;
    let lastUpdated = null;

    for (const ev of events) {
      if (!ev || typeof ev !== 'object') continue;
      if (typeof ev.ts === 'string' && (!lastUpdated || ev.ts > lastUpdated)) {
        lastUpdated = ev.ts;
      }
      if (ev.event === 'shift_start') {
        totalShiftsStarted += 1;
        if (ev.custom_home_used === true) customHomeShifts += 1;
        if (ev.lang_mode === 'es') esCount += 1;
        else enCount += 1;
      } else if (ev.event === 'order_delivered') {
        completedDeliveries += 1;
      } else if (ev.event === 'finale_reached') {
        finaleReached += 1;
      } else if (ev.event === 'lang_mode') {
        if (ev.lang_mode === 'es') esCount += 1;
        else enCount += 1;
      }
    }

    const finaleRate =
      totalShiftsStarted > 0
        ? Math.min(100, Math.round((finaleReached / totalShiftsStarted) * 100))
        : 0;
    const langTotal = enCount + esCount;
    const enPct = langTotal > 0 ? Math.round((enCount / langTotal) * 100) : 0;
    const esPct = langTotal > 0 ? 100 - enPct : 0;
    const customHomePct =
      totalShiftsStarted > 0
        ? Math.round((customHomeShifts / totalShiftsStarted) * 100)
        : 0;

    return {
      totalShiftsStarted,
      completedDeliveries,
      finaleReached,
      finaleRate,
      langSplit: { en: enCount, es: esCount, enPct, esPct },
      customHomeShifts,
      customHomePct,
      bufferedEvents: events.length,
      lastUpdated: lastUpdated || new Date().toISOString(),
      source: 'local-ring-buffer',
    };
  }

  async checkAdminSession() {
    if (!this.authCheckUrl) {
      return { authorized: false, reason: 'no_auth_endpoint' };
    }
    try {
      const res = await fetch(this.authCheckUrl, {
        method: 'GET',
        credentials: 'include',
        headers: { Accept: 'application/json' },
        cache: 'no-store',
      });
      if (!res.ok) {
        return { authorized: false, reason: `http_${res.status}` };
      }
      const data = await res.json();
      if (data && data.authorized === true) {
        return { authorized: true, reason: 'ok' };
      }
      return { authorized: false, reason: 'unauthorized' };
    } catch {
      return { authorized: false, reason: 'network_unavailable' };
    }
  }

  async fetchAdminSummary() {
    // Strictly require server-side admin auth/cookie verification before returning any counts
    const auth = await this.checkAdminSession();
    if (!auth.authorized) {
      return { authorized: false, reason: auth.reason, summary: null };
    }

    if (this.statsUrl) {
      try {
        const res = await fetch(this.statsUrl, {
          method: 'GET',
          credentials: 'include',
          headers: { Accept: 'application/json' },
          cache: 'no-store',
        });
        if (res.ok) {
          const data = await res.json();
          const shifts = Math.max(0, Number(data.totalShiftsStarted) || 0);
          const deliveries = Math.max(0, Number(data.completedDeliveries) || 0);
          const finales = Math.max(0, Number(data.finaleReached) || 0);
          const en = Math.max(0, Number(data.langSplit && data.langSplit.en) || 0);
          const es = Math.max(0, Number(data.langSplit && data.langSplit.es) || 0);
          const langTotal = en + es;
          const enPct = langTotal > 0 ? Math.round((en / langTotal) * 100) : 0;
          const esPct = langTotal > 0 ? 100 - enPct : 0;
          const finaleRate =
            typeof data.finaleRate === 'number'
              ? Math.max(0, Math.min(100, Math.round(data.finaleRate)))
              : shifts > 0
                ? Math.min(100, Math.round((finales / shifts) * 100))
                : 0;
          const customHomePct = Math.max(0, Math.min(100, Number(data.customHomePct) || 0));

          return {
            authorized: true,
            reason: 'ok',
            summary: {
              totalShiftsStarted: shifts,
              completedDeliveries: deliveries,
              finaleReached: finales,
              finaleRate,
              langSplit: { en, es, enPct, esPct },
              customHomePct,
              lastUpdated: typeof data.lastUpdated === 'string' ? data.lastUpdated : new Date().toISOString(),
              source: 'server',
            },
          };
        }
      } catch {
        // Fall through to local ring buffer if stats endpoint unreachable after auth
      }
    }

    return {
      authorized: true,
      reason: 'ok',
      summary: this.summarizeLocalBuffer(),
    };
  }
}
