/**
 * TinfoilRadar | Interfaz del Verificador en Vivo (8 fuentes públicas)
 * Incluye caché, últimas comprobaciones, archivado en Wayback,
 * detección automática de fecha límite y exportación PNG.
 */

import { CRITERIA_META } from './scoring.js?v=6.4';
import { runLiveVerification, fetchRecentVerifications, triggerWaybackFreeze } from './api.js?v=6.4';
import { drawVerifierCard, downloadShareCard } from './shareCard.js?v=6.4';
import { t, getLang, getStatusText, getCategoryLabel, getCriteriaText } from './i18n.js?v=6.4';

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function safeUrl(url) {
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:' ? parsed.href : null;
  } catch {
    return null;
  }
}

export function renderEngineBadges(container, health) {
  if (!container) return;
  const engines = health?.data?.engines;
  if (!engines) {
    container.innerHTML = `
      <span class="engine-chip engine-chip--warn">API serverless no activa en este entorno estático (despliega en Vercel para activar /api/verify)</span>
    `;
    return;
  }

  const list = [
    { label: 'Google News', on: engines.pressNews !== false },
    { label: 'Google Fact Check', on: engines.googleFactCheck },
    { label: 'Wayback Machine', on: engines.waybackMachine },
    { label: 'Archive.org FOIA', on: engines.archiveDocs !== false },
    { label: `Wikipedia (${getLang().toUpperCase()}/EN)`, on: engines.wikipedia },
    { label: 'OpenAlex Papers', on: engines.openAlex !== false },
    { label: 'arXiv Preprints', on: engines.arxiv !== false },
    { label: 'Hacker News', on: engines.hackerNews !== false },
    { label: 'Polymarket', on: engines.polymarket },
    { label: 'Manifold Markets', on: engines.manifold !== false }
  ];

  container.innerHTML = list
    .map(
      (item) =>
        `<span class="engine-chip ${item.on ? 'engine-chip--on' : 'engine-chip--off'}">${
          item.on ? '●' : '○'
        } ${escapeHtml(item.label)}</span>`
    )
    .join('');
}

export function renderVerificationReportMarkup(payload, { showCreateButton = false, showShareKit = false } = {}) {
  const ev = payload.evaluation;
  const src = payload.evidence;
  const statusLabel = getStatusText(ev.classification.suggestedStatus, false);
  const fcItems = src.factChecks?.items || [];
  const pressItems = src.pressNews?.items || [];
  const archiveItems = src.archiveDocs?.items || [];
  const wikiItems = src.wikipedia?.items || [];
  const paperItems = src.openAlex?.items || [];
  const arxivItems = src.arxiv?.items || [];
  const hnItems = src.hackerNews?.items || [];
  const polyItems = src.polymarket?.items || [];
  const manifoldItems = src.manifold?.items || [];
  const wb = src.wayback;

  const defPct = Math.round((ev.guardrails.defamationRisk || 0) * 100);
  const spamPct = Math.round((ev.guardrails.spamOrHate || 0) * 100);
  const falsPct = Math.round((ev.guardrails.isFalsifiable || 0) * 100);
  const confPct = Math.round((ev.averageConfidence || 0) * 100);

  return `
    <div class="verify-report">
      <div class="verify-report__head">
        <div>
          <span class="dossier-code">
            ${escapeHtml(ev.engine === 'typesafe_jev' ? t('vEngineJev') : t('vEngineFallback'))}
            · ${escapeHtml(String(payload.elapsedMs || 0))} ms
            ${payload.cached ? ` · ${t('vCacheHit')}` : ''}
            ${payload.detectedDeadline ? ` · ${escapeHtml(payload.detectedDeadline)}` : ''}
          </span>
          <h3 class="verify-report__title">${escapeHtml(t('vAuditHeading'))} ${escapeHtml(payload.claim)}</h3>
        </div>
        <div style="display:flex; align-items:center; gap:8px; flex-wrap:wrap;">
          ${
            payload.cached
              ? `<button type="button" class="btn btn--subtle btn--sm" data-verify-refresh="1">↻</button>`
              : ''
          }
          <span class="stamp stamp--${escapeHtml(ev.classification.suggestedStatus)} stamp--slam">
            ${escapeHtml(statusLabel)}
          </span>
        </div>
      </div>

      ${ev.note ? `<p class="verify-note">${escapeHtml(ev.note)}</p>` : ''}

      <!-- Score & Guardrails -->
      <div class="verify-kpis">
        <div class="verify-kpi">
          <span class="verify-kpi__label">${escapeHtml(t('vScoreLabel'))}</span>
          <strong class="verify-kpi__val" style="color: var(--meter-evidence);">${ev.evidenceScore}/100</strong>
        </div>
        <div class="verify-kpi">
          <span class="verify-kpi__label">${escapeHtml(t('vConfLabel'))}</span>
          <strong class="verify-kpi__val">${confPct}%</strong>
        </div>
        <div class="verify-kpi">
          <span class="verify-kpi__label">${escapeHtml(t('vDefLabel'))}</span>
          <strong class="verify-kpi__val" style="color: ${defPct >= 35 ? 'var(--status-desmentida)' : 'var(--status-confirmada)'};">${defPct}%</strong>
        </div>
        <div class="verify-kpi">
          <span class="verify-kpi__label">${escapeHtml(t('vFalsLabel'))}</span>
          <strong class="verify-kpi__val">${falsPct}%</strong>
        </div>
      </div>

      ${
        ev.guardrails.blocked
          ? `<div class="verify-alert verify-alert--danger">
               <strong>${escapeHtml(t('vGuardBlocked'))}</strong> (${defPct}% / ${spamPct}%)
             </div>`
          : ev.needsHumanReview
          ? `<div class="verify-alert verify-alert--warn">
               <strong>${escapeHtml(t('vGuardReview'))}</strong> ${escapeHtml((ev.reviewReasons || []).join(' '))}
             </div>`
          : `<div class="verify-alert verify-alert--ok">
               ${escapeHtml(t('vGuardApproved', { pct: spamPct }))}
             </div>`
      }

      <!-- 5 Criteria Bars -->
      <div class="detail-block">
        <h4 class="detail-block__title">${escapeHtml(t('vBreakdownTitle', { score: ev.evidenceScore, cat: getCategoryLabel(ev.classification.category) }))}</h4>
        <div class="criteria-list">
          ${CRITERIA_META.map((c) => {
            const pts = ev.criteria?.[c.key] ?? 0;
            const pct = Math.round((pts / c.max) * 100);
            const cText = getCriteriaText(c.key);
            return `
              <div>
                <div class="criteria-item__head">
                  <span>${escapeHtml(cText.label)}</span>
                  <span class="criteria-item__pts">${pts} / ${c.max}</span>
                </div>
                <div class="meter__track">
                  <div class="meter__fill meter__fill--evidence" style="width: ${pct}%"></div>
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </div>

      <!-- Live Evidence Sources Grid -->
      <div class="verify-sources-grid">
        <div class="verify-source-box">
          <h4>${escapeHtml(t('vFactCheckTitle'))}</h4>
          ${
            !src.factChecks?.configured
              ? `<p class="verify-muted">${escapeHtml(src.factChecks?.note || '')}</p>`
              : fcItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vFactCheckEmpty'))}</p>`
              : `<ul class="ref-list">${fcItems
                  .map((f) => {
                    const href = safeUrl(f.url);
                    return `<li>
                      <strong>${escapeHtml(f.publisher)}</strong>: <em>${escapeHtml(f.rating)}</em><br/>
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.title || f.claimText)} ↗</a>` : escapeHtml(f.title || f.claimText)}
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vWaybackTitle'))}</h4>
          ${
            wb?.snapshot?.available
              ? `<p style="margin:0 0 8px; font-size:0.85rem;">Snapshot (${escapeHtml(wb.snapshot.date)}):</p>
                 <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                   <a href="${escapeHtml(safeUrl(wb.snapshot.url) || '#')}" target="_blank" rel="noopener noreferrer">${escapeHtml(t('vWaybackOpen'))}</a>
                   ${payload.sourceUrl ? `<button type="button" class="btn btn--subtle btn--sm" data-wayback-freeze="${escapeHtml(payload.sourceUrl)}">${escapeHtml(t('vWaybackFreeze'))}</button>` : ''}
                 </div>`
              : payload.sourceUrl
              ? `<p class="verify-muted" style="margin-bottom:8px;">${escapeHtml(wb?.note || '')}</p>
                 <div style="display:flex; gap:8px; flex-wrap:wrap; align-items:center;">
                   <button type="button" class="btn btn--sm" data-wayback-freeze="${escapeHtml(payload.sourceUrl)}">${escapeHtml(t('vWaybackFreeze'))}</button>
                   ${wb?.saveUrl ? `<a href="${escapeHtml(safeUrl(wb.saveUrl) || '#')}" target="_blank" rel="noopener noreferrer" style="font-size:0.8rem;">Wayback ↗</a>` : ''}
                 </div>`
              : `<p class="verify-muted">${escapeHtml(t('vWaybackNoUrl'))}</p>`
          }
          <div class="wayback-freeze-out" style="margin-top:8px; font-size:0.8rem;"></div>
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vWikiTitle'))}</h4>
          ${
            wikiItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vWikiEmpty'))}</p>`
              : `<ul class="ref-list">${wikiItems
                  .map((w) => {
                    const href = safeUrl(w.url);
                    return `<li>
                      <span class="dossier-code">[${escapeHtml(w.lang.toUpperCase())}]</span>
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(w.title)} ↗</a>` : escapeHtml(w.title)}
                      <div class="verify-snippet">${escapeHtml(w.snippet)}…</div>
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vPressTitle'))}</h4>
          ${
            pressItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vPressEmpty'))}</p>`
              : `<ul class="ref-list">${pressItems
                  .map((p) => {
                    const href = safeUrl(p.url);
                    return `<li>
                      <strong>${escapeHtml(p.source)}</strong>${p.date ? ` <span class="dossier-code">(${escapeHtml(p.date)})</span>` : ''}<br/>
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.title)} ↗</a>` : escapeHtml(p.title)}
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vPapersTitle'))}</h4>
          ${
            paperItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vPapersEmpty'))}</p>`
              : `<ul class="ref-list">${paperItems
                  .map((p) => {
                    const href = safeUrl(p.url);
                    return `<li>
                      <span class="dossier-code">[${escapeHtml(String(p.year || 'n/d'))} · ${p.citedBy || 0} ${escapeHtml(t('vPapersCitations'))}]</span>
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(p.title)} ↗</a>` : escapeHtml(p.title)}
                      <div class="verify-snippet">${escapeHtml(p.journal || '')}</div>
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vArchiveTitle'))}</h4>
          ${
            archiveItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vArchiveEmpty'))}</p>`
              : `<ul class="ref-list">${archiveItems
                  .map((d) => {
                    const href = safeUrl(d.url);
                    return `<li>
                      ${d.year ? `<span class="dossier-code">[${escapeHtml(d.year)}]</span> ` : ''}
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(d.title)} ↗</a>` : escapeHtml(d.title)}
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vArxivTitle'))}</h4>
          ${
            arxivItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vArxivEmpty'))}</p>`
              : `<ul class="ref-list">${arxivItems
                  .map((a) => {
                    const href = safeUrl(a.url);
                    return `<li>
                      ${a.year ? `<span class="dossier-code">[${escapeHtml(a.year)}]</span> ` : ''}
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(a.title)} ↗</a>` : escapeHtml(a.title)}
                      ${a.author ? `<div class="verify-snippet">${escapeHtml(a.author)}</div>` : ''}
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vHnTitle'))}</h4>
          ${
            hnItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vHnEmpty'))}</p>`
              : `<ul class="ref-list">${hnItems
                  .map((h) => {
                    const href = safeUrl(h.hnUrl || h.url);
                    return `<li>
                      <span class="dossier-code">[▲${h.points || 0} · ${h.comments || 0} ${escapeHtml(t('vHnComments'))}]</span>
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(h.title)} ↗</a>` : escapeHtml(h.title)}
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vManifoldTitle'))}</h4>
          ${
            manifoldItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vManifoldEmpty'))}</p>`
              : `<ul class="ref-list">${manifoldItems
                  .map((m) => {
                    const href = safeUrl(m.url);
                    const prob = m.probabilityYes !== null ? `${m.probabilityYes}% ${t('vYes')}` : m.resolution || '--';
                    return `<li>
                      <strong>${escapeHtml(prob)}</strong> · ${
                        href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(m.title)} ↗</a>` : escapeHtml(m.title)
                      }
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <div class="verify-source-box">
          <h4>${escapeHtml(t('vPolyTitle'))}</h4>
          ${
            polyItems.length === 0
              ? `<p class="verify-muted">${escapeHtml(t('vPolyEmpty'))}</p>`
              : `<ul class="ref-list">${polyItems
                  .map((m) => {
                    const href = safeUrl(m.url);
                    const prob = m.probabilityYes !== null ? `${m.probabilityYes}% ${t('vYes')}` : '--';
                    return `<li>
                      <strong>${escapeHtml(prob)}</strong> · ${
                        href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(m.title)} ↗</a>` : escapeHtml(m.title)
                      }
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>
      </div>

      ${
        showShareKit && !ev.guardrails.blocked
          ? `<div class="detail-block">
               <h4 class="detail-block__title">${escapeHtml(t('vExportTitle'))}</h4>
               <div style="display:flex; gap:8px; flex-wrap:wrap; margin-bottom:10px;">
                 <button type="button" class="btn btn--sm" data-verify-png="landscape">${escapeHtml(t('shareLandscape'))}</button>
                 <button type="button" class="btn btn--sm" data-verify-png="story">${escapeHtml(t('shareStory'))}</button>
                 <button type="button" class="btn btn--subtle btn--sm" data-verify-copy="1">${escapeHtml(t('vCopySummary'))}</button>
               </div>
               <canvas id="verify-share-canvas" class="share-canvas-preview" style="max-height:240px;" aria-label="Audit card preview"></canvas>
             </div>`
          : ''
      }

      ${
        showCreateButton && !ev.guardrails.blocked
          ? `<div style="display:flex; justify-content:flex-end; margin-top:4px;">
               <button type="button" class="btn btn--primary" id="verify-to-propose-btn">
                 ${escapeHtml(t('vProposeFromAudit'))}
               </button>
             </div>`
          : ''
      }
    </div>
  `;
}

export function bindReportInteractiveActions(container, payload, { onRefresh, onPrefillProposal, onToast } = {}) {
  if (!container || !payload) return;

  const refreshBtn = container.querySelector('[data-verify-refresh]');
  if (refreshBtn && onRefresh) {
    refreshBtn.addEventListener('click', () => onRefresh());
  }

  const freezeBtn = container.querySelector('[data-wayback-freeze]');
  if (freezeBtn) {
    freezeBtn.addEventListener('click', async () => {
      const targetUrl = freezeBtn.dataset.waybackFreeze;
      const out = container.querySelector('.wayback-freeze-out');
      freezeBtn.disabled = true;
      freezeBtn.textContent = 'Congelando...';
      const res = await triggerWaybackFreeze(targetUrl);
      freezeBtn.disabled = false;
      freezeBtn.textContent = t('vWaybackFreeze');
      if (out) {
        const archived = safeUrl(res?.data?.archivedUrl);
        const fallback = safeUrl(res?.data?.saveUrl);
        out.innerHTML = archived
          ? `<span style="color:var(--status-confirmada);font-weight:700;">OK:</span> <a href="${escapeHtml(archived)}" target="_blank" rel="noopener noreferrer">${escapeHtml(archived)} ↗</a>`
          : `<span>${escapeHtml(res?.data?.note || 'Solicitud enviada.')}</span> ${fallback ? `<a href="${escapeHtml(fallback)}" target="_blank" rel="noopener noreferrer">Wayback ↗</a>` : ''}`;
      }
      if (onToast) onToast('Solicitud de archivado enviada a Wayback Machine');
    });
  }

  const canvas = container.querySelector('#verify-share-canvas');
  if (canvas) {
    drawVerifierCard(canvas, payload, 'landscape');
    container.querySelectorAll('[data-verify-png]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fmt = btn.dataset.verifyPng || 'landscape';
        drawVerifierCard(canvas, payload, fmt);
        const slug = String(payload.claim || 'auditoria')
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .slice(0, 32);
        downloadShareCard(canvas, `verificador-${slug}-${fmt}`);
        if (onToast) onToast(`Tarjeta ${fmt === 'story' ? '9:16' : '16:9'} descargada`);
      });
    });
  }

  const copyBtn = container.querySelector('[data-verify-copy]');
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const ev = payload.evaluation;
      const st = getStatusText(ev.classification?.suggestedStatus, false);
      const txt = `TinfoilRadar · ${t('vAuditHeading')}\n"${payload.claim}"\n${st} (${ev.evidenceScore}/100 ${t('evLabelShort')})\n${window.location.origin}/`;
      try {
        await navigator.clipboard.writeText(txt);
        if (onToast) onToast('Resumen de auditoría copiado');
      } catch {
        if (onToast) onToast('Resumen listo');
      }
    });
  }

  const prefillBtn = container.querySelector('#verify-to-propose-btn');
  if (prefillBtn && onPrefillProposal) {
    prefillBtn.addEventListener('click', () => onPrefillProposal(payload));
  }
}

export async function renderRecentVerifications(container, onSelectItem) {
  if (!container) return;
  const res = await fetchRecentVerifications(8);
  const items = res?.data?.recent || [];
  if (!res?.ok || items.length === 0) {
    container.innerHTML = '';
    return;
  }

  container.innerHTML = `
    <div class="recent-audits">
      <div class="recent-audits__head">
        <h3>${escapeHtml(t('vRecentTitle'))}</h3>
      </div>
      <div class="recent-audits__list">
        ${items
          .map((item) => {
            const stShort = getStatusText(item.suggestedStatus, true);
            const dateStr = String(item.createdAt || '').slice(0, 10);
            return `
              <button
                type="button"
                class="recent-audit-row"
                data-recent-claim="${escapeHtml(item.claim)}"
                data-recent-url="${escapeHtml(item.sourceUrl || '')}"
              >
                <span class="stamp stamp--${escapeHtml(item.suggestedStatus)}">${escapeHtml(stShort)}</span>
                <span class="recent-audit-row__claim">${escapeHtml(item.claim)}</span>
                <span class="dossier-code">${item.evidenceScore}/100 ${t('evLabelShort')} · ${escapeHtml(dateStr)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    </div>
  `;

  container.querySelectorAll('.recent-audit-row').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (onSelectItem) {
        onSelectItem({
          claim: btn.dataset.recentClaim || '',
          sourceUrl: btn.dataset.recentUrl || ''
        });
      }
    });
  });
}

export function initVerifierPanel({ formEl, resultEl, presetsEl, recentEl, onPrefillProposal, onToast }) {
  if (!formEl || !resultEl) return;

  const claimInput = formEl.querySelector('[name="claim"]');
  const urlInput = formEl.querySelector('[name="sourceUrl"]');
  const submitBtn = formEl.querySelector('button[type="submit"]');

  async function executeAudit(forceRefresh = false) {
    const claim = claimInput.value.trim();
    const sourceUrl = urlInput.value.trim();
    if (claim.length < 4) {
      onToast('Escribe una afirmación o tema de al menos 4 caracteres.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = '...';
    resultEl.innerHTML = `<div class="verify-loading">${escapeHtml(t('vAuditing'))}</div>`;

    const res = await runLiveVerification({ claim, sourceUrl, forceRefresh, lang: getLang() });

    submitBtn.disabled = false;
    submitBtn.textContent = t('verifierSubmitBtn');

    if (res.unavailable) {
      resultEl.innerHTML = `
        <div class="verify-alert verify-alert--warn">
          <strong>Endpoint <code>/api/verify</code> no disponible en servidor estático simple.</strong>
          Despliega el repositorio en <strong>Vercel</strong> para lanzar las consultas en vivo.
        </div>
      `;
      return;
    }

    if (!res.ok || !res.data?.ok) {
      resultEl.innerHTML = `
        <div class="verify-alert verify-alert--danger">
          ${escapeHtml(res.data?.error || 'Error inesperado al ejecutar la auditoría.')}
        </div>
      `;
      return;
    }

    resultEl.innerHTML = renderVerificationReportMarkup(res.data, {
      showCreateButton: true,
      showShareKit: true
    });
    bindReportInteractiveActions(resultEl, res.data, {
      onRefresh: () => executeAudit(true),
      onPrefillProposal,
      onToast
    });

    if (recentEl) {
      renderRecentVerifications(recentEl, ({ claim: c, sourceUrl: u }) => {
        claimInput.value = c;
        urlInput.value = u;
        executeAudit(false);
      });
    }
  }

  if (presetsEl) {
    presetsEl.querySelectorAll('[data-preset-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        claimInput.value = btn.dataset.presetClaim || '';
        urlInput.value = btn.dataset.presetUrl || '';
        executeAudit(false);
      });
    });
  }

  formEl.addEventListener('submit', (e) => {
    e.preventDefault();
    executeAudit(false);
  });

  if (recentEl) {
    renderRecentVerifications(recentEl, ({ claim: c, sourceUrl: u }) => {
      claimInput.value = c;
      urlInput.value = u;
      executeAudit(false);
    });
  }
}
