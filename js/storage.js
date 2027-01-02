/**
 * TinfoilRadar | Persistencia local (votos, notas, propuestas, tema, watchlist, leídos, preferencias CRT y reto diario)
 */

const KEYS = {
  VOTES: 'av_votes_v2',
  VOTE_META: 'av_vote_meta_v1',
  FORECASTS: 'av_forecasts_v1',
  BLIND_MODE: 'av_blind_mode_v1',
  NOTES: 'av_notes_v1',
  NOTE_VOTES: 'av_note_votes_v1',
  CUSTOM_DOSSIERS: 'av_custom_dossiers_v1',
  THEME: 'av_theme_v2',
  NEWSLETTER: 'av_newsletter_v1',
  DAILY_QUIZ: 'av_daily_quiz_v1',
  QUIZ_STREAK: 'av_quiz_streak_v1',
  WATCHLIST: 'av_watchlist_v1',
  VISITED: 'av_visited_v1',
  VISIT_COUNT: 'av_visit_count_v1',
  TERM_PREFS: 'av_term_prefs_v1'
};

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or private-mode errors gracefully
  }
}

export function getVotes() {
  return safeRead(KEYS.VOTES, {});
}

export function getVoteMeta() {
  return safeRead(KEYS.VOTE_META, {});
}

export function getForecasts() {
  return safeRead(KEYS.FORECASTS, {});
}

export function saveForecast(dossierId, prob, blindMode = true) {
  const map = getForecasts();
  const clamped = Math.max(0, Math.min(100, Math.round(Number(prob) || 0)));
  map[dossierId] = {
    prob: clamped,
    madeAt: new Date().toISOString(),
    blindMode: Boolean(blindMode)
  };
  safeWrite(KEYS.FORECASTS, map);
  return map;
}

export function removeForecast(dossierId) {
  const map = getForecasts();
  delete map[dossierId];
  safeWrite(KEYS.FORECASTS, map);
  return map;
}

export function getBlindModePref() {
  try {
    const raw = localStorage.getItem(KEYS.BLIND_MODE);
    return raw === null ? true : raw === '1';
  } catch {
    return true;
  }
}

export function setBlindModePref(enabled) {
  try {
    localStorage.setItem(KEYS.BLIND_MODE, enabled ? '1' : '0');
  } catch {
    // noop
  }
}

export function setVote(dossierId, stance) {
  const votes = getVotes();
  const meta = getVoteMeta();
  if (votes[dossierId] === stance) {
    delete votes[dossierId];
    delete meta[dossierId];
  } else {
    votes[dossierId] = stance;
    meta[dossierId] = { stance, votedAt: new Date().toISOString() };
  }
  safeWrite(KEYS.VOTES, votes);
  safeWrite(KEYS.VOTE_META, meta);
  return votes;
}

export function getCustomNotes() {
  return safeRead(KEYS.NOTES, {});
}

export function addCommunityNote(dossierId, note) {
  const notes = getCustomNotes();
  if (!notes[dossierId]) notes[dossierId] = [];
  notes[dossierId].unshift(note);
  safeWrite(KEYS.NOTES, notes);
  return notes;
}

export function getNoteVotes() {
  return safeRead(KEYS.NOTE_VOTES, {});
}

export function setNoteVote(noteId, helpful) {
  const map = getNoteVotes();
  map[noteId] = Boolean(helpful);
  safeWrite(KEYS.NOTE_VOTES, map);
  return map;
}

export function getCustomDossiers() {
  return safeRead(KEYS.CUSTOM_DOSSIERS, []);
}

export function saveCustomDossier(dossier) {
  const list = getCustomDossiers();
  list.unshift(dossier);
  safeWrite(KEYS.CUSTOM_DOSSIERS, list);
  return list;
}

export function getSavedTheme() {
  try {
    return localStorage.getItem(KEYS.THEME) || null;
  } catch {
    return null;
  }
}

export function saveTheme(theme) {
  try {
    localStorage.setItem(KEYS.THEME, theme);
  } catch {
    // noop
  }
}

export function getSubscribedEmail() {
  try {
    return localStorage.getItem(KEYS.NEWSLETTER) || '';
  } catch {
    return '';
  }
}

export function saveSubscribedEmail(email) {
  try {
    localStorage.setItem(KEYS.NEWSLETTER, email);
  } catch {
    // noop
  }
}

export function getDailyQuizRecord(dateIso) {
  const all = safeRead(KEYS.DAILY_QUIZ, {});
  return all[dateIso] || null;
}

export function saveDailyQuizRecord(dateIso, record) {
  const all = safeRead(KEYS.DAILY_QUIZ, {});
  all[dateIso] = record;
  const keys = Object.keys(all).sort();
  while (keys.length > 30) {
    delete all[keys.shift()];
  }
  safeWrite(KEYS.DAILY_QUIZ, all);
  return record;
}

export function getQuizStreak() {
  return safeRead(KEYS.QUIZ_STREAK, { count: 0, lastDate: null });
}

export function recordQuizStreak(dateIso) {
  const cur = getQuizStreak();
  if (cur.lastDate === dateIso) return cur;

  const prevDate = new Date(`${dateIso}T00:00:00Z`);
  prevDate.setUTCDate(prevDate.getUTCDate() - 1);
  const yesterdayIso = prevDate.toISOString().slice(0, 10);

  const next = {
    count: cur.lastDate === yesterdayIso ? (cur.count || 0) + 1 : 1,
    lastDate: dateIso
  };
  safeWrite(KEYS.QUIZ_STREAK, next);
  return next;
}

export function getWatchlist() {
  return safeRead(KEYS.WATCHLIST, []);
}

export function toggleWatchlistItem(dossierId) {
  const list = getWatchlist();
  const idx = list.indexOf(dossierId);
  if (idx >= 0) list.splice(idx, 1);
  else list.unshift(dossierId);
  safeWrite(KEYS.WATCHLIST, list);
  return list;
}

export function getVisitedDossiers() {
  return safeRead(KEYS.VISITED, []);
}

export function markDossierVisited(dossierId) {
  const list = getVisitedDossiers();
  if (!list.includes(dossierId)) {
    list.push(dossierId);
    safeWrite(KEYS.VISITED, list);
  }
  return list;
}

export function recordSiteVisit() {
  try {
    const prev = Number(localStorage.getItem(KEYS.VISIT_COUNT) || '0') || 0;
    const next = prev + 1;
    localStorage.setItem(KEYS.VISIT_COUNT, String(next));
    return next;
  } catch {
    return 1;
  }
}

export function getTerminalPrefs() {
  return {
    crt: true,
    compact: false,
    radarMode: 'hype',
    highHypeOnly: false,
    watchlistOnly: false,
    hideEntryGaps: null,
    ...safeRead(KEYS.TERM_PREFS, {})
  };
}

export function saveTerminalPrefs(patch) {
  const next = { ...getTerminalPrefs(), ...patch };
  safeWrite(KEYS.TERM_PREFS, next);
  return next;
}
