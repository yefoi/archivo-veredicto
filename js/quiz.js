/**
 * Archivo Veredicto — Reto Diario Determinista «¿Real o Humo?» (tipo Wordle + estadísticas globales)
 * Todos los jugadores reciben exactamente las mismas 6 rondas cada día UTC, con modo práctica extra.
 */

import { DOSSIERS, STATUS_META } from '../data/dossiers.js?v=3.1';
import { computeEvidenceScore } from './scoring.js?v=3.1';
import { drawQuizDiploma, downloadShareCard } from './shareCard.js?v=3.1';
import {
  getDailyQuizRecord,
  saveDailyQuizRecord,
  getQuizStreak,
  recordQuizStreak
} from './storage.js?v=3.1';
import { fetchDailyQuizStats, submitDailyQuizAttempt } from './api.js?v=3.1';

const QUIZ_POOL_IDS = [
  'EXP-001', // MKUltra — real
  'EXP-002', // PRISM/NSA — real
  'EXP-003', // Northwoods — real
  'EXP-004', // Paperclip — real
  'EXP-005', // Tuskegee — real
  'EXP-006', // AATIP — base real
  'EXP-007', // Stargate — base real
  'EXP-008', // Phoebus Cartel — base real
  'EXP-009', // ECHELON — base real
  'EXP-019', // COINTELPRO — real
  'EXP-020', // Operación Gladio — real
  'EXP-021', // Operación Mockingbird — real
  'EXP-022', // Lobby azucarero 1967 — base real
  'EXP-023', // Área 51 — base real
  'EXP-024', // Teoría del Internet Muerto — base real parcial
  'EXP-031', // Golfo de Tonkín — real
  'EXP-032', // Watergate — real
  'EXP-033', // Operación Sea-Spray — real
  'EXP-034', // Operación Ajax — real
  'EXP-035', // Proyecto Sunshine — real
  'EXP-036', // Operación Highjump — base real parcial
  'EXP-037', // Móvil escucha / AdTech — base real parcial
  'EXP-038', // Proyecto Libro Azul — base real parcial
  'EXP-039', // Operación Popeye / siembra de nubes — base real parcial
  'EXP-013', // 4chan Trantaloids — humo
  'EXP-016', // Alien 4chan 2017 — humo
  'EXP-017', // Blue Beam — humo
  'EXP-018', // Fin del mundo 2012 — humo
  'EXP-028', // Objeto interestelar nave nodriza — humo
  'EXP-029', // John Titor — humo/LARP
  'EXP-030', // HAARP arma climática — humo
  'EXP-047', // Alunizaje en plató — humo
  'EXP-048', // Experimento Filadelfia — humo
  'EXP-049', // Tierra Plana — humo
  'EXP-050'  // CERN / Efecto Mandela — humo
];

const EPOCH_MS = Date.UTC(2026, 11, 1); // 1 dic 2026 -> Edición #001

function getTodayIsoUtc() {
  return new Date().toISOString().slice(0, 10);
}

function getEditionNumber(dateIso) {
  const curMs = Date.parse(`${dateIso}T00:00:00Z`);
  return Math.max(1, Math.floor((curMs - EPOCH_MS) / (1000 * 60 * 60 * 24)) + 1);
}

function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function hashSeed(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seededShuffle(arr, rng) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function isRealBase(dossier) {
  return dossier.status === 'confirmada' || dossier.status === 'parcial';
}

function getRank(score, total) {
  const ratio = score / total;
  if (ratio === 1) {
    return {
      title: 'Director de Archivo Nivel MJ-12',
      desc: 'Pleno absoluto. Ningún hilo de 4chan te la cuela y conoces las desclasificaciones reales al dedillo.'
    };
  }
  if (ratio >= 0.8) {
    return {
      title: 'Analista Desclasificado',
      desc: 'Ojo clínico excelente para separar documentos FOIA reales del humo viral de internet.'
    };
  }
  if (ratio >= 0.5) {
    return {
      title: 'Escéptico de Guardia',
      desc: 'Aciertas más que fallas, pero algún expediente histórico real (o algún LARP bien montado) te sorprendió.'
    };
  }
  return {
    title: 'Turista de la Federación Galáctica',
    desc: 'Cuidado con los hilos anónimos de madrugada: date una vuelta por el directorio para afinar el radar.'
  };
}

function pickSixDossiers(mode = 'daily', dateIso = getTodayIsoUtc()) {
  const pool = QUIZ_POOL_IDS.map((id) => DOSSIERS.find((d) => d.id === id)).filter(Boolean);
  const rng = mode === 'daily' ? mulberry32(hashSeed(`av-daily:${dateIso}`)) : Math.random;

  const reals = seededShuffle(pool.filter(isRealBase), rng);
  const humos = seededShuffle(pool.filter((d) => !isRealBase(d)), rng);

  // 3 base real + 3 humo/LARP siempre equilibrados y deterministas en el reto diario
  return seededShuffle([...reals.slice(0, 3), ...humos.slice(0, 3)], rng);
}

export function createQuizController(container, { onOpenDossier, onToast }) {
  const todayIso = getTodayIsoUtc();
  const editionNum = getEditionNumber(todayIso);
  let mode = 'daily'; // 'daily' | 'practice'
  let rounds = pickSixDossiers('daily', todayIso);
  let index = 0;
  let answers = [];
  let revealed = false;
  let globalStats = null;

  // Restaurar partida del reto diario si ya se completó hoy
  const savedToday = getDailyQuizRecord(todayIso);
  if (savedToday && Array.isArray(savedToday.answers) && savedToday.answers.length === rounds.length) {
    answers = savedToday.answers;
    index = rounds.length;
  }

  async function hydrateStats() {
    const res = await fetchDailyQuizStats(todayIso);
    if (res?.ok && res.data?.stats) {
      globalStats = res.data.stats;
      if (index >= rounds.length && mode === 'daily') {
        renderSummary();
      }
    }
  }

  function computeStreak() {
    let s = 0;
    for (let i = answers.length - 1; i >= 0; i--) {
      if (answers[i].correct) s++;
      else break;
    }
    return s;
  }

  function render() {
    if (!container) return;

    if (index >= rounds.length) {
      renderSummary();
      return;
    }

    const current = rounds[index];
    const ev = computeEvidenceScore(current.criteria);
    const actualReal = isRealBase(current);
    const status = STATUS_META[current.status];
    const lastAnswer = revealed ? answers[answers.length - 1] : null;
    const streak = computeStreak();
    const dailyStreak = getQuizStreak();
    const modeLabel =
      mode === 'daily'
        ? `RETO DIARIO #${String(editionNum).padStart(3, '0')} (${todayIso})`
        : 'MODO PRÁCTICA ALEATORIA';

    container.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-header">
          <span>
            ${modeLabel} · RONDA ${index + 1} DE ${rounds.length}
            ${streak >= 2 ? ` · RACHA ×${streak}` : ''}
            ${dailyStreak.count > 0 ? ` · 🔥 ${dailyStreak.count}d` : ''}
          </span>
          <div class="quiz-progress" aria-label="Progreso del reto">
            ${rounds
              .map((_, i) => {
                const a = answers[i];
                const cls = a
                  ? a.correct
                    ? 'quiz-pip quiz-pip--ok'
                    : 'quiz-pip quiz-pip--bad'
                  : i === index
                  ? 'quiz-pip quiz-pip--now'
                  : 'quiz-pip';
                return `<span class="${cls}"></span>`;
              })
              .join('')}
          </div>
        </div>

        <article class="quiz-card">
          <div class="quiz-card__kicker">
            EXPEDIENTE ${current.id} · ${current.category.toUpperCase()} · ORIGEN ${current.originYear}
          </div>

          <h3 class="quiz-card__prompt">${current.title}</h3>
          <p class="quiz-card__clue">${current.subtitle}</p>

          ${
            !revealed
              ? `
            <div class="quiz-choices">
              <button type="button" class="quiz-choice quiz-choice--real" data-guess="real">
                ✓ Tuvo base real
              </button>
              <button type="button" class="quiz-choice quiz-choice--humo" data-guess="humo">
                ✕ Puro humo / LARP
              </button>
            </div>
          `
              : `
            <div class="quiz-reveal">
              <div class="quiz-reveal__top">
                <strong style="font-family: var(--font-mono); font-size: 0.96rem; color: ${
                  lastAnswer.correct ? 'var(--status-confirmada)' : 'var(--status-desmentida)'
                };">
                  ${lastAnswer.correct ? '¡ACERTASTE!' : 'TE LA COLARON'} · Evidencia documental: ${ev}%
                </strong>
                <span class="stamp stamp--${current.status} stamp--slam">${status.label}</span>
              </div>

              <p style="margin: 0; font-size: 0.92rem; color: var(--ink-secondary);">
                ${current.summary}
              </p>

              <p style="margin: 0; font-family: var(--font-mono); font-size: 0.78rem; color: var(--ink-muted);">
                Veredicto del reto: ${
                  actualReal
                    ? 'Existió documentación o programa real detrás del mito.'
                    : 'Sin respaldo documental verificable (bulo, LARP o fechas vencidas).'
                }
              </p>

              <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px;">
                <button type="button" class="btn btn--primary" id="quiz-next-btn">
                  ${index + 1 < rounds.length ? 'Siguiente expediente →' : 'Ver mi veredicto final →'}
                </button>
                <button type="button" class="btn btn--subtle" id="quiz-inspect-btn">
                  Leer ficha completa (${current.id})
                </button>
              </div>
            </div>
          `
          }
        </article>
      </div>
    `;

    if (!revealed) {
      container.querySelectorAll('[data-guess]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const guessedReal = btn.dataset.guess === 'real';
          const correct = guessedReal === actualReal;
          answers.push({ id: current.id, correct, guessedReal });
          revealed = true;
          render();
        });
      });
    } else {
      document.getElementById('quiz-next-btn').addEventListener('click', async () => {
        index += 1;
        revealed = false;
        if (index >= rounds.length && mode === 'daily') {
          const score = answers.filter((a) => a.correct).length;
          saveDailyQuizRecord(todayIso, { answers, score, total: rounds.length });
          recordQuizStreak(todayIso);
          renderSummary();
          const res = await submitDailyQuizAttempt({
            challengeDate: todayIso,
            score,
            total: rounds.length,
            results: answers.map((a) => ({ id: a.id, correct: a.correct }))
          });
          if (res?.ok && res.data?.stats) {
            globalStats = res.data.stats;
            renderSummary();
          }
          return;
        }
        render();
      });
      document.getElementById('quiz-inspect-btn').addEventListener('click', () => {
        onOpenDossier(current.id);
      });
    }
  }

  function renderSummary() {
    const score = answers.filter((a) => a.correct).length;
    const total = rounds.length;
    const rank = getRank(score, total);
    const emojiStrip = answers.map((a) => (a.correct ? '🟩' : '🟥')).join('');
    const dailyStreak = getQuizStreak();
    const challengeTitle =
      mode === 'daily'
        ? `Reto Diario #${String(editionNum).padStart(3, '0')}`
        : 'Reto Práctica';
    const shareText = `Archivo Veredicto · ${challengeTitle} ¿Real o Humo?\n${emojiStrip} (${score}/${total})\nRango: ${rank.title}\n¿Cuántas conspiraciones sabes distinguir tú?`;
    const pageUrl = `${window.location.origin}/`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${pageUrl}`)}`;

    const statsBlock =
      mode === 'daily' && globalStats && globalStats.totalPlayers > 0
        ? `
          <div class="quiz-global-stats">
            <div class="quiz-global-stats__head">
              <strong>Comparativa mundial hoy (${todayIso})</strong>
              <span>${globalStats.totalPlayers} jugadores · Media: ${globalStats.avgScore}/${total} ${dailyStreak.count > 0 ? `· 🔥 Racha: ${dailyStreak.count} día(s)` : ''}</span>
            </div>
            <div class="quiz-round-bars">
              ${rounds
                .map((r, i) => {
                  const ans = answers[i];
                  const stat = globalStats.perRound?.[r.id];
                  const pct = stat ? stat.accuracyPct : null;
                  return `
                    <div class="quiz-round-row">
                      <span>${ans?.correct ? '🟩' : '🟥'} <strong>${r.id}</strong> ${r.title.slice(0, 34)}</span>
                      <span class="dossier-code">${pct !== null ? `${pct}% acertó` : '—'}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>
          </div>
        `
        : '';

    container.innerHTML = `
      <div class="quiz-shell">
        <article class="quiz-card">
          <div class="quiz-card__kicker">
            ${mode === 'daily' ? `RETO DIARIO #${String(editionNum).padStart(3, '0')} COMPLETADO · MISMA TANDA PARA TODOS HOY` : 'PRÁCTICA COMPLETADA'}
          </div>
          <div style="display: flex; align-items: baseline; justify-content: space-between; gap: 16px; flex-wrap: wrap;">
            <div>
              <h3 class="quiz-card__prompt">${rank.title}</h3>
              <p class="quiz-card__clue" style="margin-top: 6px;">${rank.desc}</p>
            </div>
            <div class="quiz-score-big" style="color: ${score >= 4 ? 'var(--status-confirmada)' : 'var(--status-en-curso)'};">
              ${score}/${total}
            </div>
          </div>

          <div class="quiz-result-grid" aria-label="Resumen visual de aciertos">${emojiStrip}</div>

          ${statsBlock}

          <div class="share-canvas-wrap">
            <canvas id="quiz-diploma-canvas" class="share-canvas-preview" aria-label="Diploma descargable del reto"></canvas>
          </div>

          <div class="share-actions-row">
            <button type="button" class="btn btn--accent" id="quiz-copy-wordle">
              Copiar resultado (${emojiStrip})
            </button>
            <button type="button" class="btn btn--primary" id="quiz-download-diploma">
              Descargar diploma PNG
            </button>
            <a class="btn" href="${xUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
              Publicar en X ↗
            </a>
            <a class="btn" href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
              WhatsApp ↗
            </a>
            <button type="button" class="btn btn--subtle" id="quiz-practice-btn">
              Jugar tanda práctica aleatoria ↻
            </button>
          </div>
        </article>
      </div>
    `;

    const canvas = document.getElementById('quiz-diploma-canvas');
    if (canvas) {
      drawQuizDiploma(canvas, {
        score,
        total,
        rankTitle: rank.title,
        rankDesc: rank.desc,
        emojiStrip,
        challengeLabel: `${challengeTitle}: ¿REAL O HUMO?`
      });
    }

    document.getElementById('quiz-copy-wordle').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${pageUrl}`);
        onToast('Resultado estilo Wordle copiado al portapapeles');
      } catch {
        onToast('Resultado listo para compartir');
      }
    });

    document.getElementById('quiz-download-diploma').addEventListener('click', () => {
      if (canvas) {
        downloadShareCard(canvas, `reto-${editionNum}-archivo-veredicto-${score}de${total}`);
        onToast('Diploma PNG descargado');
      }
    });

    document.getElementById('quiz-practice-btn').addEventListener('click', () => {
      mode = 'practice';
      rounds = pickSixDossiers('practice', todayIso);
      index = 0;
      answers = [];
      revealed = false;
      render();
    });
  }

  hydrateStats();

  return {
    render,
    restartPractice() {
      mode = 'practice';
      rounds = pickSixDossiers('practice', todayIso);
      index = 0;
      answers = [];
      revealed = false;
      render();
    }
  };
}
