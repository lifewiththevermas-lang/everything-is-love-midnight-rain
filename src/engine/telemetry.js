// Optional, privacy-safe anonymous play counter & telemetry (strictly non-PII)
// Never records raw query text, home names, wishes, emails, names, or IP addresses.

// Lightweight anonymous play counter endpoint (no backend or login wall required).
// Paste your GoatCounter, CounterAPI, or Cloudflare Worker counter URL below, e.g.:
//   CounterAPI:  'https://api.counterapi.dev/v1/sumsanlab/midnight-rain/up'
//   GoatCounter: 'https://your-site.goatcounter.com/counter/midnight-rain.json'
//   Worker:      'https://your-worker.workers.dev/hit'
// Leave empty ('') to use the local dev count fallback with zero network requests.
export const COUNTER_URL = '';

const SESSION_KEY = 'mr_play_session_id';
const COUNTER_PINGED_KEY = 'mr_counter_pinged_session_v1';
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

function extractNumericCount(payload) {
  if (typeof payload === 'number' && Number.isFinite(payload)) {
    return Math.max(0, Math.floor(payload));
  }
  if (!payload || typeof payload !== 'object') return null;
  const candidates = [
    payload.count,
    payload.count_unique,
    payload.value,
    payload.total,
    payload.hits,
    payload.visits,
    payload.plays,
  ];
  for (const val of candidates) {
    if (typeof val === 'number' && Number.isFinite(val)) {
      return Math.max(0, Math.floor(val));
    }
    if (typeof val === 'string') {
      const cleaned = val.replace(/[^0-9]/g, '');
      if (cleaned) {
        const parsed = parseInt(cleaned, 10);
        if (Number.isFinite(parsed)) return Math.max(0, parsed);
      }
    }
  }
  return null;
}

export class TelemetryEngine {
  constructor() {
    this.memoryBuffer = [];
    this.sessionId = this._loadOrCreateSessionId();
    this.counterPingedInMemory = false;
    this.lastCounterValue = null;

    const runtimeCfg =
      (typeof window !== 'undefined' && window.__MIDNIGHT_RAIN_TELEMETRY__) || {};

    this.counterUrl = (runtimeCfg.counterUrl || COUNTER_URL || '').trim();
    this.counterReadUrl = (runtimeCfg.counterReadUrl || '').trim();
    this.ingestUrl = (runtimeCfg.ingestUrl || readMetaContent('telemetry-endpoint') || '').trim();
    this.statsUrl = (runtimeCfg.statsUrl || readMetaContent('telemetry-stats-endpoint') || '').trim();
    // Optional server-side cookie check endpoint (leave empty for lightweight #admin counter mode)
    this.authCheckUrl = (
      runtimeCfg.authCheckUrl ||
      readMetaContent('telemetry-auth-endpoint') ||
      ''
    ).trim();
    this.disabled = Boolean(runtimeCfg.disabled);
  }

  _hasPingedCounterForSession() {
    if (this.counterPingedInMemory) return true;
    try {
      return window.sessionStorage.getItem(COUNTER_PINGED_KEY) === this.sessionId;
    } catch {
      return false;
    }
  }

  _markCounterPingedForSession() {
    this.counterPingedInMemory = true;
    try {
      window.sessionStorage.setItem(COUNTER_PINGED_KEY, this.sessionId);
    } catch {
      // Ignore private browsing / storage restrictions
    }
  }

  _getCounterReadUrl() {
    if (this.counterReadUrl) return this.counterReadUrl;
    if (!this.counterUrl) return '';
    // CounterAPI uses /up to increment and the parent URL without /up to read without incrementing
    if (/\/up\/?$/i.test(this.counterUrl)) {
      return this.counterUrl.replace(/\/up\/?$/i, '');
    }
    return this.counterUrl;
  }

  pingPlayCounter() {
    if (this.disabled || !this.counterUrl || this._hasPingedCounterForSession()) return;
    this._markCounterPingedForSession();

    try {
      if (typeof fetch !== 'function') return;
      fetch(this.counterUrl, {
        method: 'GET',
        cache: 'no-store',
        credentials: 'omit',
        keepalive: true,
      })
        .then((res) => (res && res.ok ? res.json().catch(() => null) : null))
        .then((data) => {
          const parsed = extractNumericCount(data);
          if (parsed !== null) {
            this.lastCounterValue = parsed;
          }
        })
        .catch(() => {
          // Fail silently offline or when blocked by ad-blockers
        });
    } catch {
      // Never break gameplay if network or fetch is unavailable
    }
  }

  async fetchPlayCounter() {
    const readUrl = this._getCounterReadUrl();
    if (readUrl && typeof fetch === 'function') {
      try {
        const res = await fetch(readUrl, {
          method: 'GET',
          cache: 'no-store',
          credentials: 'omit',
          headers: { Accept: 'application/json' },
        });
        if (res && res.ok) {
          const data = await res.json().catch(() => null);
          const parsed = extractNumericCount(data);
          if (parsed !== null) {
            this.lastCounterValue = parsed;
            return { count: parsed, source: 'live-counter' };
          }
        }
      } catch {
        // Fall through silently to cached / local dev count
      }
    }

    if (this.lastCounterValue !== null) {
      return { count: this.lastCounterValue, source: 'live-counter' };
    }

    const local = this.summarizeLocalBuffer();
    return { count: local.totalShiftsStarted, source: 'local-dev-fallback' };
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
    try {
      const raw = window.localStorage.getItem(RING_BUFFER_KEY);
      const parsed = raw ? JSON.parse(raw) : [];
      const existing = Array.isArray(parsed) ? parsed : [];
      existing.push(entry);
      const bounded = existing.slice(-MAX_RING_EVENTS);
      window.localStorage.setItem(RING_BUFFER_KEY, JSON.stringify(bounded));
      this.memoryBuffer = bounded.slice();
      return;
    } catch {
      // Private browsing / storage disabled — keep in-memory fallback accurate
    }
    this.memoryBuffer.push(entry);
    if (this.memoryBuffer.length > MAX_RING_EVENTS) {
      this.memoryBuffer = this.memoryBuffer.slice(-MAX_RING_EVENTS);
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

    if (eventName === 'shift_start') {
      this.pingPlayCounter();
    }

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
    // If a server-side admin auth endpoint is configured, strictly verify the session cookie first.
    if (this.authCheckUrl) {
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
          // Fall through to lightweight counter / local buffer if stats endpoint is unreachable
        }
      }
    }

    // Lightweight #admin-gated mode (no backend/login wall required):
    // Fetch live COUNTER_URL total count, or fall back cleanly to local dev count.
    const localSummary = this.summarizeLocalBuffer();
    const counter = await this.fetchPlayCounter();
    return {
      authorized: true,
      reason: 'ok',
      summary: {
        ...localSummary,
        totalShiftsStarted: counter.count,
        lastUpdated: new Date().toISOString(),
        source: counter.source,
      },
    };
  }
}
