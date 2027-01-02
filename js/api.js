/**
 * Cliente frontend para las Vercel Serverless Functions (/api/*)
 * Degrada con elegancia cuando la app corre en modo estático sin servidor API.
 */

const VOTER_KEY = 'av_voter_hash_v1';

export function getOrCreateVoterHash() {
  try {
    let id = localStorage.getItem(VOTER_KEY);
    if (!id) {
      const rand =
        typeof crypto !== 'undefined' && crypto.randomUUID
          ? crypto.randomUUID()
          : `v-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
      id = rand;
      localStorage.setItem(VOTER_KEY, id);
    }
    return id;
  } catch {
    return `anon-${Date.now()}`;
  }
}

async function apiFetch(path, options = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 16000);
  try {
    const res = await fetch(path, {
      ...options,
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      signal: controller.signal
    });
    const contentType = res.headers.get('content-type') || '';
    if (!contentType.includes('application/json')) {
      return { ok: false, unavailable: true, status: res.status, data: null };
    }
    const data = await res.json();
    return { ok: res.ok, unavailable: false, status: res.status, data };
  } catch (err) {
    return { ok: false, unavailable: true, status: 0, error: err.message, data: null };
  } finally {
    clearTimeout(timer);
  }
}

export async function fetchBackendHealth() {
  return apiFetch('/api/health', { method: 'GET' });
}

export async function fetchLiveSignals() {
  return apiFetch('/api/health?signals=1', { method: 'GET' });
}

export async function sendVisitorHeartbeat(lang = 'es') {
  return apiFetch('/api/health', {
    method: 'POST',
    body: JSON.stringify({
      visitorId: getOrCreateVoterHash(),
      lang
    })
  });
}

export async function fetchRemoteVoteCounts() {
  return apiFetch('/api/votes', { method: 'GET' });
}

export async function pushVoteToBackend(dossierId, stance) {
  return apiFetch('/api/votes', {
    method: 'POST',
    body: JSON.stringify({
      dossierId,
      stance: stance || 'clear',
      voterHash: getOrCreateVoterHash()
    })
  });
}

export async function fetchRemoteNotes(dossierId) {
  const qs = dossierId ? `?dossierId=${encodeURIComponent(dossierId)}` : '';
  return apiFetch(`/api/notes${qs}`, { method: 'GET' });
}

export async function submitNoteToBackend({ dossierId, author, stance, text, sourceUrl }) {
  return apiFetch('/api/notes', {
    method: 'POST',
    body: JSON.stringify({ dossierId, author, stance, text, sourceUrl })
  });
}

export async function voteCommunityNote({ noteId, helpful }) {
  return apiFetch('/api/notes', {
    method: 'POST',
    body: JSON.stringify({
      action: 'vote',
      noteId,
      helpful: Boolean(helpful),
      voterHash: getOrCreateVoterHash()
    })
  });
}

export async function runLiveVerification({ claim, sourceUrl, dossierId = null, forceRefresh = false, lang = 'es' }) {
  return apiFetch('/api/verify', {
    method: 'POST',
    body: JSON.stringify({ claim, sourceUrl, dossierId, forceRefresh, lang })
  });
}

export async function fetchRecentVerifications(limit = 8) {
  return apiFetch(`/api/verify?limit=${encodeURIComponent(String(limit))}`, { method: 'GET' });
}

export async function triggerWaybackFreeze(sourceUrl) {
  return apiFetch('/api/verify', {
    method: 'POST',
    body: JSON.stringify({ action: 'archive', sourceUrl })
  });
}

export async function fetchPublicSubmissions() {
  return apiFetch('/api/submissions', { method: 'GET' });
}

export async function submitNewDossier(payload) {
  return apiFetch('/api/submissions', {
    method: 'POST',
    body: JSON.stringify(payload)
  });
}

export async function subscribeNewsletter(
  email,
  source = 'web_footer',
  { lang = 'es', watchedDossierId = null, silentUpdate = false } = {}
) {
  return apiFetch('/api/newsletter', {
    method: 'POST',
    body: JSON.stringify({ email, source, lang, watchedDossierId, silentUpdate })
  });
}

export async function fetchDailyQuizStats(dateIso) {
  return apiFetch(`/api/quiz?date=${encodeURIComponent(dateIso)}`, { method: 'GET' });
}

export async function submitDailyQuizAttempt({ challengeDate, score, total, results }) {
  return apiFetch('/api/quiz', {
    method: 'POST',
    body: JSON.stringify({
      challengeDate,
      playerHash: getOrCreateVoterHash(),
      score,
      total,
      results
    })
  });
}
