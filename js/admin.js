/**
 * Archivo Veredicto — Lógica del Panel Editorial (/admin)
 */

import { DOSSIERS } from '../data/dossiers.js?v=5.8';

const TOKEN_KEY = 'av_admin_token_session';

const els = {
  loginBox: document.getElementById('admin-login-box'),
  loginForm: document.getElementById('admin-login-form'),
  tokenInput: document.getElementById('admin-token-input'),
  loginError: document.getElementById('admin-login-error'),
  dashboard: document.getElementById('admin-dashboard'),
  logoutBtn: document.getElementById('admin-logout-btn'),
  refreshBtn: document.getElementById('admin-refresh-btn'),
  runCronBtn: document.getElementById('admin-run-cron-btn'),
  kpis: document.getElementById('admin-kpis'),
  submissions: document.getElementById('admin-submissions'),
  alerts: document.getElementById('admin-alerts'),
  notes: document.getElementById('admin-notes'),
  overrideForm: document.getElementById('admin-override-form'),
  overrideSelect: document.getElementById('admin-override-select'),
  overrideNotifyCheck: document.getElementById('admin-override-notify'),
  verdictConfirmBtn: document.getElementById('admin-verdict-confirm-btn'),
  verdictDebunkBtn: document.getElementById('admin-verdict-debunk-btn'),
  overridesList: document.getElementById('admin-overrides-list'),
  mailerStatus: document.getElementById('admin-mailer-status'),
  testEmailInput: document.getElementById('admin-test-email'),
  testLangSelect: document.getElementById('admin-test-lang'),
  sendTestBtn: document.getElementById('admin-send-test-digest'),
  sendAllBtn: document.getElementById('admin-send-all-digest'),
  exportCsvBtn: document.getElementById('admin-export-csv'),
  notifyWatchersForm: document.getElementById('admin-notify-watchers-form'),
  watcherDossierSelect: document.getElementById('admin-watcher-dossier'),
  watcherNoteInput: document.getElementById('admin-watcher-note'),
  watcherAllCheck: document.getElementById('admin-watcher-all'),
  watcherSubmitBtn: document.getElementById('admin-watcher-submit'),
  subscribersList: document.getElementById('admin-subscribers'),
  logs: document.getElementById('admin-logs'),
  toast: document.getElementById('toast')
};

let lastSubscribers = [];

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function getToken() {
  return sessionStorage.getItem(TOKEN_KEY) || '';
}

let toastTimer = null;
function showToast(msg) {
  els.toast.textContent = msg;
  els.toast.classList.add('is-visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => els.toast.classList.remove('is-visible'), 3000);
}

async function adminFetch(path, options = {}) {
  const res = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${getToken()}`,
      ...(options.headers || {})
    }
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

function populateDossierSelect() {
  const optsHtml = DOSSIERS.map(
    (d) => `<option value="${escapeHtml(d.id)}">${escapeHtml(d.id)} | ${escapeHtml(d.title.slice(0, 48))}</option>`
  ).join('');
  els.overrideSelect.innerHTML = optsHtml;
  if (els.watcherDossierSelect) {
    els.watcherDossierSelect.innerHTML = optsHtml;
  }

  els.overrideSelect.addEventListener('change', () => {
    const found = DOSSIERS.find((d) => d.id === els.overrideSelect.value);
    if (!found) return;
    els.overrideForm.querySelector('[name="status"]').value = found.status;
    for (const [k, v] of Object.entries(found.criteria || {})) {
      const inp = els.overrideForm.querySelector(`[name="${k}"]`);
      if (inp) inp.value = String(v);
    }
  });
  els.overrideSelect.dispatchEvent(new Event('change'));
}

async function loadDashboard() {
  const res = await adminFetch('/api/admin', { method: 'GET' });
  if (!res.ok) {
    if (res.status === 401) {
      sessionStorage.removeItem(TOKEN_KEY);
      els.loginBox.hidden = false;
      els.dashboard.hidden = true;
      els.logoutBtn.hidden = true;
    }
    els.loginError.textContent = res.data?.error || `Error HTTP ${res.status}`;
    return false;
  }

  els.loginBox.hidden = true;
  els.dashboard.hidden = false;
  els.logoutBtn.hidden = false;

  const {
    submissions = [],
    notes = [],
    logs = [],
    overrides = [],
    alerts = [],
    subscribers = [],
    subscriberCount = 0,
    emailDelivery = false,
    emailProvider = null,
    emailFrom = null
  } = res.data;
  lastSubscribers = subscribers;
  const pendingSubs = submissions.filter((s) => s.moderation_status === 'pending').length;
  const openAlerts = alerts.filter((a) => a.status === 'open').length;

  els.kpis.innerHTML = `
    <div class="verify-kpi"><span class="verify-kpi__label">Propuestas pendientes</span><strong class="verify-kpi__val">${pendingSubs}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Notas comunitarias</span><strong class="verify-kpi__val">${notes.length}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Alertas caducidad</span><strong class="verify-kpi__val">${openAlerts}</strong></div>
    <div class="verify-kpi"><span class="verify-kpi__label">Suscriptores boletín</span><strong class="verify-kpi__val">${subscriberCount}</strong></div>
  `;

  els.submissions.innerHTML =
    submissions.length === 0
      ? '<p class="verify-muted">Sin propuestas registradas todavía.</p>'
      : submissions
          .map(
            (s) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(s.code)} · ${escapeHtml(s.title)}</strong>
            <span class="dossier-code">${escapeHtml(s.moderation_status.toUpperCase())}</span>
          </div>
          <p class="verify-muted" style="margin:4px 0 8px;">${escapeHtml(s.summary)} · <a href="${escapeHtml(s.source_url)}" target="_blank" rel="noopener noreferrer">Fuente ↗</a></p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <span class="dossier-code">Difamación: ${Math.round((s.jev_defamation_risk || 0) * 100)}% · Spam: ${Math.round((s.jev_spam_risk || 0) * 100)}%</span>
            <button type="button" class="btn btn--sm" data-sub-id="${escapeHtml(s.id)}" data-sub-status="approved">Aprobar ✓</button>
            <button type="button" class="btn btn--subtle btn--sm" data-sub-id="${escapeHtml(s.id)}" data-sub-status="rejected">Rechazar ✕</button>
          </div>
        </div>
      `
          )
          .join('');

  els.alerts.innerHTML =
    alerts.length === 0
      ? '<p class="verify-muted">No hay alertas de caducidad abiertas.</p>'
      : alerts
          .map(
            (a) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(a.dossier_id)} · ${escapeHtml(a.deadline)}</strong>
            <span class="dossier-code">${escapeHtml(a.alert_type.toUpperCase())} · ${escapeHtml(a.status.toUpperCase())}</span>
          </div>
          <p class="verify-muted" style="margin:4px 0 8px;">${escapeHtml(a.summary)}</p>
          ${
            a.status === 'open'
              ? `<button type="button" class="btn btn--subtle btn--sm" data-alert-resolve="${escapeHtml(a.id)}">Marcar resuelta ✓</button>`
              : ''
          }
        </div>
      `
          )
          .join('');

  els.notes.innerHTML =
    notes.length === 0
      ? '<p class="verify-muted">Sin notas comunitarias todavía.</p>'
      : notes
          .map(
            (n) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(n.dossier_id)} · ${escapeHtml(n.author)}</strong>
            <span class="dossier-code">${escapeHtml(n.status.toUpperCase())} · 👍${n.helpful_yes || 0} / 👎${n.helpful_no || 0}</span>
          </div>
          <p style="margin:4px 0 6px; font-size:0.84rem;">${escapeHtml(n.text)}</p>
          <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
            <a href="${escapeHtml(n.source_url)}" target="_blank" rel="noopener noreferrer" style="font-size:0.78rem;">Fuente ↗</a>
            <button type="button" class="btn btn--sm" data-note-id="${escapeHtml(n.id)}" data-note-status="approved">Aprobar</button>
            <button type="button" class="btn btn--subtle btn--sm" data-note-id="${escapeHtml(n.id)}" data-note-status="rejected">Ocultar</button>
            <button type="button" class="btn btn--subtle btn--sm" data-note-delete="${escapeHtml(n.id)}">Eliminar</button>
          </div>
        </div>
      `
          )
          .join('');

  els.overridesList.innerHTML =
    overrides.length === 0
      ? '<p class="verify-muted">Sin sobrescrituras editoriales activas.</p>'
      : overrides
          .map(
            (o) => `<div class="admin-item"><strong>${escapeHtml(o.dossier_id)}</strong> → <code>${escapeHtml(o.status)}</code> ${o.editorial_note ? `· ${escapeHtml(o.editorial_note)}` : ''}</div>`
          )
          .join('');

  if (els.mailerStatus) {
    els.mailerStatus.innerHTML = emailDelivery
      ? `<span style="color:var(--status-confirmada); font-weight:700;">● Motor de correo activo:</span> <code>${escapeHtml(emailProvider)}</code> (${escapeHtml(emailFrom || 'default')}) · Cron automático cada domingo 09:00 UTC.`
      : `<span style="color:var(--status-en-curso); font-weight:700;">○ Envío de correos sin activar todavía.</span> Añade <code>BREVO_API_KEY</code> + <code>EMAIL_FROM</code> (o <code>RESEND_API_KEY</code>) en Vercel para activar confirmaciones y el Parte Semanal automático.`;
  }

  if (els.subscribersList) {
    els.subscribersList.innerHTML =
      subscribers.length === 0
        ? '<p class="verify-muted">Sin suscriptores todavía.</p>'
        : subscribers
            .map(
              (s) => `
          <div class="admin-item">
            <div class="admin-item__top">
              <strong>${escapeHtml(s.email)}</strong>
              <span class="dossier-code">${escapeHtml((s.status || 'active').toUpperCase())} · ${escapeHtml((s.lang || 'es').toUpperCase())} ${s.watched_dossier_id ? `· ${escapeHtml(s.watched_dossier_id)}` : ''}</span>
            </div>
            <span class="verify-muted">Origen: ${escapeHtml(s.source || 'web')} · Alta: ${escapeHtml(String(s.created_at || '').slice(0, 10))}${s.last_digest_sent_at ? ` · Último envío: ${escapeHtml(String(s.last_digest_sent_at).slice(0, 10))}` : ''}</span>
          </div>
        `
            )
            .join('');
  }

  els.logs.innerHTML =
    logs.length === 0
      ? '<p class="verify-muted">Sin auditorías registradas todavía.</p>'
      : logs
          .map(
            (l) => `
        <div class="admin-item">
          <div class="admin-item__top">
            <strong>${escapeHtml(l.claim)}</strong>
            <span class="dossier-code">${escapeHtml(l.engine)} · EV ${l.evidence_score}% · ${escapeHtml(l.suggested_status)} ${l.needs_human_review ? '· ⚠ REVISIÓN' : ''}</span>
          </div>
          <span class="verify-muted">${escapeHtml(String(l.created_at || '').slice(0, 19).replace('T', ' '))} · Difamación: ${Math.round((l.defamation_risk || 0) * 100)}%</span>
        </div>
      `
          )
          .join('');

  els.submissions.querySelectorAll('[data-sub-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'moderate_submission',
          id: btn.dataset.subId,
          moderationStatus: btn.dataset.subStatus
        })
      });
      if (r.ok) {
        showToast('Propuesta actualizada');
        loadDashboard();
      }
    });
  });

  els.alerts.querySelectorAll('[data-alert-resolve]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({ action: 'resolve_alert', id: btn.dataset.alertResolve })
      });
      if (r.ok) {
        showToast('Alerta marcada como resuelta');
        loadDashboard();
      }
    });
  });

  els.notes.querySelectorAll('[data-note-id]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({
          action: 'moderate_note',
          id: btn.dataset.noteId,
          status: btn.dataset.noteStatus
        })
      });
      if (r.ok) {
        showToast('Estado de la nota actualizado');
        loadDashboard();
      }
    });
  });

  els.notes.querySelectorAll('[data-note-delete]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const r = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({ action: 'delete_note', id: btn.dataset.noteDelete })
      });
      if (r.ok) {
        showToast('Nota eliminada');
        loadDashboard();
      }
    });
  });

  return true;
}

els.loginForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  els.loginError.textContent = '';
  sessionStorage.setItem(TOKEN_KEY, els.tokenInput.value.trim());
  await loadDashboard();
});

els.logoutBtn.addEventListener('click', () => {
  sessionStorage.removeItem(TOKEN_KEY);
  els.tokenInput.value = '';
  els.loginBox.hidden = false;
  els.dashboard.hidden = true;
  els.logoutBtn.hidden = true;
});

els.refreshBtn.addEventListener('click', () => loadDashboard());

els.runCronBtn.addEventListener('click', async () => {
  els.runCronBtn.disabled = true;
  const r = await adminFetch('/api/cron', { method: 'POST' });
  els.runCronBtn.disabled = false;
  if (r.ok) {
    showToast(`Cron ejecutado: ${r.data.expiredCount || 0} vencidas, ${r.data.upcoming7dCount || 0} próximas`);
    loadDashboard();
  } else {
    showToast(r.data?.error || 'Error al ejecutar cron');
  }
});

function applyVerdictPreset(outcome) {
  const isConfirm = outcome === 'confirmada';
  const f = els.overrideForm;
  if (!f) return;
  f.querySelector('[name="status"]').value = outcome;
  const preset = isConfirm
    ? { primaryDocs: 18, independentCorroboration: 18, falsifiability: 18, empiricalConsistency: 18, sourceTrackRecord: 18 }
    : { primaryDocs: 0, independentCorroboration: 0, falsifiability: 1, empiricalConsistency: 0, sourceTrackRecord: 1 };
  for (const [k, v] of Object.entries(preset)) {
    const inp = f.querySelector(`[name="${k}"]`);
    if (inp) inp.value = String(v);
  }
  const noteInp = f.querySelector('[name="editorialNote"]');
  if (noteInp && !noteInp.value.trim()) {
    const today = new Date().toISOString().slice(0, 10);
    noteInp.value = isConfirm
      ? `Día del Veredicto (${today}): cumplido dentro del plazo con respaldo oficial verificable.`
      : `Día del Veredicto (${today}): plazo cerrado sin evidencia oficial que confirme la predicción.`;
  }
}

if (els.verdictConfirmBtn) {
  els.verdictConfirmBtn.addEventListener('click', () => applyVerdictPreset('confirmada'));
}
if (els.verdictDebunkBtn) {
  els.verdictDebunkBtn.addEventListener('click', () => applyVerdictPreset('desmentida'));
}

els.overrideForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const fd = new FormData(els.overrideForm);
  const dossierId = fd.get('dossierId');
  const editorialNote = String(fd.get('editorialNote') || '').trim();
  const notifyWatchers = Boolean(els.overrideNotifyCheck?.checked);
  const r = await adminFetch('/api/admin', {
    method: 'POST',
    body: JSON.stringify({
      action: 'upsert_override',
      dossierId,
      status: fd.get('status'),
      editorialNote,
      criteria: {
        primaryDocs: Number(fd.get('primaryDocs')),
        independentCorroboration: Number(fd.get('independentCorroboration')),
        falsifiability: Number(fd.get('falsifiability')),
        empiricalConsistency: Number(fd.get('empiricalConsistency')),
        sourceTrackRecord: Number(fd.get('sourceTrackRecord'))
      }
    })
  });
  if (r.ok) {
    if (notifyWatchers) {
      const nRes = await adminFetch('/api/admin', {
        method: 'POST',
        body: JSON.stringify({ action: 'notify_watchers', dossierId, customNote: editorialNote, includeAll: false })
      });
      if (nRes.ok) {
        showToast(`Veredicto guardado · Avisos enviados: ${nRes.data.sent}/${nRes.data.attempted}`);
      } else {
        showToast('Veredicto guardado (no se pudo enviar aviso por correo)');
      }
    } else {
      showToast('Veredicto publicado en Supabase');
    }
    loadDashboard();
  } else {
    showToast(r.data?.error || 'Error al guardar override');
  }
});

if (els.sendTestBtn) {
  els.sendTestBtn.addEventListener('click', async () => {
    const email = String(els.testEmailInput?.value || '').trim();
    const lang = els.testLangSelect?.value || 'es';
    if (!email || !email.includes('@')) {
      showToast('Introduce un correo para la prueba');
      return;
    }
    els.sendTestBtn.disabled = true;
    const r = await adminFetch('/api/cron', {
      method: 'POST',
      body: JSON.stringify({ action: 'test_digest', testEmail: email, lang })
    });
    els.sendTestBtn.disabled = false;
    showToast(r.ok ? `Correo de prueba enviado a ${email} (${r.data.provider})` : r.data?.error || 'Error enviando prueba');
  });
}

if (els.sendAllBtn) {
  els.sendAllBtn.addEventListener('click', async () => {
    if (!confirm('¿Enviar ahora el Parte Semanal a todos los suscriptores activos?')) return;
    els.sendAllBtn.disabled = true;
    const r = await adminFetch('/api/cron?sendDigest=1', {
      method: 'POST',
      body: JSON.stringify({ sendDigest: true })
    });
    els.sendAllBtn.disabled = false;
    if (r.ok && r.data?.weeklyDigest) {
      const d = r.data.weeklyDigest;
      showToast(`Parte enviado: ${d.sent}/${d.attempted} entregados (${d.failed} fallos)`);
      loadDashboard();
    } else {
      showToast(r.data?.error || 'Error al enviar boletín');
    }
  });
}

if (els.exportCsvBtn) {
  els.exportCsvBtn.addEventListener('click', () => {
    const header = 'email,status,lang,watched_dossier_id,source,created_at,last_digest_sent_at';
    const rows = lastSubscribers.map((s) =>
      [s.email, s.status, s.lang || 'es', s.watched_dossier_id || '', s.source || '', s.created_at || '', s.last_digest_sent_at || '']
        .map((v) => `"${String(v).replaceAll('"', '""')}"`)
        .join(',')
    );
    const blob = new Blob([[header, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = `tinfoilradar-subscribers-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    showToast(`CSV exportado (${lastSubscribers.length} filas)`);
  });
}

if (els.notifyWatchersForm) {
  els.notifyWatchersForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const dossierId = els.watcherDossierSelect?.value || '';
    const customNote = String(els.watcherNoteInput?.value || '').trim();
    const includeAll = Boolean(els.watcherAllCheck?.checked);
    if (!dossierId) return;
    const scopeLabel = includeAll ? 'TODOS los suscriptores activos' : `los seguidores de ${dossierId}`;
    if (!confirm(`¿Enviar alerta por correo sobre ${dossierId} a ${scopeLabel}?`)) return;
    if (els.watcherSubmitBtn) els.watcherSubmitBtn.disabled = true;
    const r = await adminFetch('/api/admin', {
      method: 'POST',
      body: JSON.stringify({ action: 'notify_watchers', dossierId, customNote, includeAll })
    });
    if (els.watcherSubmitBtn) els.watcherSubmitBtn.disabled = false;
    if (r.ok) {
      if (r.data.attempted === 0) {
        showToast(`No hay suscriptores siguiendo ${dossierId} todavía`);
      } else {
        showToast(`Alerta ${dossierId}: ${r.data.sent}/${r.data.attempted} entregados (${r.data.failed} fallos)`);
      }
      if (els.watcherNoteInput) els.watcherNoteInput.value = '';
    } else {
      showToast(r.data?.error || 'Error enviando alerta');
    }
  });
}

populateDossierSelect();
if (getToken()) {
  loadDashboard();
}
