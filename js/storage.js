/**
 * Archivo Veredicto — Persistencia local (votos, notas comunitarias, expedientes propuestos, tema)
 */

const KEYS = {
  VOTES: 'av_votes_v1',
  NOTES: 'av_notes_v1',
  CUSTOM_DOSSIERS: 'av_custom_dossiers_v1',
  THEME: 'av_theme_v1',
  NEWSLETTER: 'av_newsletter_v1'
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

export function setVote(dossierId, stance) {
  const votes = getVotes();
  if (votes[dossierId] === stance) {
    delete votes[dossierId];
  } else {
    votes[dossierId] = stance;
  }
  safeWrite(KEYS.VOTES, votes);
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
