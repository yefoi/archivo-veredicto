/**
 * Archivo Veredicto — Interfaz del Verificador en Vivo (Fuentes + TypeSafe Jev)
 */

import { STATUS_META } from '../data/dossiers.js';
import { CRITERIA_META } from './scoring.js';
import { runLiveVerification } from './api.js';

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
    { label: 'Wayback Machine', on: engines.waybackMachine },
    { label: 'Wikipedia ES/EN', on: engines.wikipedia },
    { label: 'Polymarket', on: engines.polymarket },
    { label: engines.googleFactCheck ? 'Google Fact Check' : 'Google Fact Check (sin clave)', on: engines.googleFactCheck },
    { label: engines.jev ? `TypeSafe Jev (${engines.jevModel})` : 'Jev (respaldo heurístico)', on: engines.jev },
    { label: engines.supabase ? 'Supabase en vivo' : 'Votos locales (sin Supabase)', on: engines.supabase }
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

export function renderVerificationReportMarkup(payload, { showCreateButton = false } = {}) {
  const ev = payload.evaluation;
  const src = payload.evidence;
  const status = STATUS_META[ev.classification.suggestedStatus] || STATUS_META.abierto;
  const fcItems = src.factChecks?.items || [];
  const wikiItems = src.wikipedia?.items || [];
  const polyItems = src.polymarket?.items || [];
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
            MOTOR: ${escapeHtml(ev.engine === 'typesafe_jev' ? `TYPESAFE JEV (${ev.model})` : 'HEURÍSTICA LOCAL (SIN CLAVE JEV)')}
            · ${escapeHtml(String(payload.elapsedMs || 0))} ms
          </span>
          <h3 class="verify-report__title">Auditoría en vivo: ${escapeHtml(payload.claim)}</h3>
        </div>
        <span class="stamp stamp--${escapeHtml(ev.classification.suggestedStatus)} stamp--slam">
          ${escapeHtml(status.label)}
        </span>
      </div>

      ${ev.note ? `<p class="verify-note">${escapeHtml(ev.note)}</p>` : ''}

      <!-- Score & Guardrails -->
      <div class="verify-kpis">
        <div class="verify-kpi">
          <span class="verify-kpi__label">Evidencia sugerida</span>
          <strong class="verify-kpi__val" style="color: var(--meter-evidence);">${ev.evidenceScore}%</strong>
        </div>
        <div class="verify-kpi">
          <span class="verify-kpi__label">Confianza calibrada</span>
          <strong class="verify-kpi__val">${confPct}%</strong>
        </div>
        <div class="verify-kpi">
          <span class="verify-kpi__label">Riesgo difamación</span>
          <strong class="verify-kpi__val" style="color: ${defPct >= 35 ? 'var(--status-desmentida)' : 'var(--status-confirmada)'};">${defPct}%</strong>
        </div>
        <div class="verify-kpi">
          <span class="verify-kpi__label">Falsabilidad</span>
          <strong class="verify-kpi__val">${falsPct}%</strong>
        </div>
      </div>

      ${
        ev.guardrails.blocked
          ? `<div class="verify-alert verify-alert--danger">
               <strong>BLOQUEADO POR GUARDRAIL:</strong> Alta probabilidad de difamación (${defPct}%) o spam/odio (${spamPct}%). No apto para publicación automática.
             </div>`
          : ev.needsHumanReview
          ? `<div class="verify-alert verify-alert--warn">
               <strong>ESCALAR A REVISIÓN HUMANA:</strong> ${escapeHtml((ev.reviewReasons || []).join(' '))}
             </div>`
          : `<div class="verify-alert verify-alert--ok">
               <strong>APROBADO POR GUARDRAIL SISTEMA 1:</strong> Sin señales de difamación ni spam (${spamPct}%).
             </div>`
      }

      <!-- 5 Criteria Bars -->
      <div class="detail-block">
        <h4 class="detail-block__title">Desglose de 5 criterios (${ev.evidenceScore} / 100) · Categoría: ${escapeHtml(ev.classification.category)}</h4>
        <div class="criteria-list">
          ${CRITERIA_META.map((c) => {
            const pts = ev.criteria?.[c.key] ?? 0;
            const pct = Math.round((pts / c.max) * 100);
            return `
              <div>
                <div class="criteria-item__head">
                  <span>${escapeHtml(c.label)}</span>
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
        <!-- Google Fact Check -->
        <div class="verify-source-box">
          <h4>Google Fact Check (ClaimReview)</h4>
          ${
            !src.factChecks?.configured
              ? `<p class="verify-muted">${escapeHtml(src.factChecks?.note || 'Sin clave configurada.')}</p>`
              : fcItems.length === 0
              ? '<p class="verify-muted">Sin verificaciones exactas publicadas para esta consulta.</p>'
              : `<ul class="ref-list">${fcItems
                  .map((f) => {
                    const href = safeUrl(f.url);
                    return `<li>
                      <strong>${escapeHtml(f.publisher)}</strong> — <em>${escapeHtml(f.rating)}</em><br/>
                      ${href ? `<a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer">${escapeHtml(f.title || f.claimText)} ↗</a>` : escapeHtml(f.title || f.claimText)}
                    </li>`;
                  })
                  .join('')}</ul>`
          }
        </div>

        <!-- Wayback Machine -->
        <div class="verify-source-box">
          <h4>Wayback Machine (Archive.org)</h4>
          ${
            wb?.snapshot?.available
              ? `<p style="margin:0 0 8px; font-size:0.85rem;">Captura congelada encontrada (${escapeHtml(wb.snapshot.date)}):</p>
                 <a href="${escapeHtml(safeUrl(wb.snapshot.url) || '#')}" target="_blank" rel="noopener noreferrer">Abrir copia archivada ↗</a>`
              : wb?.saveUrl
              ? `<p class="verify-muted">${escapeHtml(wb.note || 'Sin captura previa.')}</p>
                 <a href="${escapeHtml(safeUrl(wb.saveUrl) || '#')}" target="_blank" rel="noopener noreferrer">Congelar esta URL en Wayback ahora ↗</a>`
              : `<p class="verify-muted">${escapeHtml(wb?.note || 'Añade una URL para verificar su archivo histórico.')}</p>`
          }
        </div>

        <!-- Wikipedia -->
        <div class="verify-source-box">
          <h4>Wikipedia (ES / EN)</h4>
          ${
            wikiItems.length === 0
              ? '<p class="verify-muted">No se encontraron entradas enciclopédicas directas para esta búsqueda.</p>'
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

        <!-- Polymarket -->
        <div class="verify-source-box">
          <h4>Polymarket (Probabilidad de mercado)</h4>
          ${
            polyItems.length === 0
              ? '<p class="verify-muted">No hay mercados activos o recientes relacionados con esta consulta.</p>'
              : `<ul class="ref-list">${polyItems
                  .map((m) => {
                    const href = safeUrl(m.url);
                    const prob = m.probabilityYes !== null ? `${m.probabilityYes}% SÍ` : 'Sin precio';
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
        showCreateButton && !ev.guardrails.blocked
          ? `<div style="display:flex; justify-content:flex-end; margin-top:4px;">
               <button type="button" class="btn btn--primary" id="verify-to-propose-btn">
                 Pre-rellenar nuevo expediente con esta auditoría →
               </button>
             </div>`
          : ''
      }
    </div>
  `;
}

export function initVerifierPanel({ formEl, resultEl, presetsEl, onPrefillProposal, onToast }) {
  if (!formEl || !resultEl) return;

  const claimInput = formEl.querySelector('[name="claim"]');
  const urlInput = formEl.querySelector('[name="sourceUrl"]');
  const submitBtn = formEl.querySelector('button[type="submit"]');

  if (presetsEl) {
    presetsEl.querySelectorAll('[data-preset-claim]').forEach((btn) => {
      btn.addEventListener('click', () => {
        claimInput.value = btn.dataset.presetClaim || '';
        urlInput.value = btn.dataset.presetUrl || '';
        formEl.requestSubmit();
      });
    });
  }

  formEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    const claim = claimInput.value.trim();
    const sourceUrl = urlInput.value.trim();
    if (claim.length < 4) {
      onToast('Escribe una afirmación o tema de al menos 4 caracteres.');
      return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = 'Auditando fuentes + Jev...';
    resultEl.innerHTML = `<div class="verify-loading">Consultando Google Fact Check, Wayback Machine, Wikipedia, Polymarket y TypeSafe Jev...</div>`;

    const res = await runLiveVerification({ claim, sourceUrl });

    submitBtn.disabled = false;
    submitBtn.textContent = 'Auditar en vivo →';

    if (res.unavailable) {
      resultEl.innerHTML = `
        <div class="verify-alert verify-alert--warn">
          <strong>Endpoint <code>/api/verify</code> no disponible en servidor estático simple.</strong>
          Despliega el repositorio en <strong>Vercel</strong> (o ejecuta <code>npx vercel dev</code>) para lanzar las consultas en vivo a Wayback Machine, Wikipedia, Polymarket, Google Fact Check y TypeSafe Jev.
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

    resultEl.innerHTML = renderVerificationReportMarkup(res.data, { showCreateButton: true });
    const prefillBtn = document.getElementById('verify-to-propose-btn');
    if (prefillBtn && onPrefillProposal) {
      prefillBtn.addEventListener('click', () => onPrefillProposal(res.data));
    }
  });
}
