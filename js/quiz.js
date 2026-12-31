/**
 * Archivo Veredicto — Reto Viral «¿Real o Humo?» (6 rondas rápidas + resultado tipo Wordle)
 */

import { DOSSIERS, STATUS_META } from '../data/dossiers.js';
import { computeEvidenceScore } from './scoring.js';
import { drawQuizDiploma, downloadShareCard } from './shareCard.js';

// Cases with a clear, unambiguous verdict for rapid-fire gameplay
const QUIZ_POOL_IDS = [
  'EXP-001', // MKUltra — real
  'EXP-002', // PRISM/NSA — real
  'EXP-003', // Northwoods — real
  'EXP-004', // Paperclip — real
  'EXP-005', // Tuskegee — real
  'EXP-007', // Stargate — real program (parcial -> base real)
  'EXP-008', // Phoebus Cartel — base real
  'EXP-013', // 4chan Trantaloids — humo
  'EXP-016', // Alien 4chan 2017 — humo
  'EXP-017', // Blue Beam — humo
  'EXP-018'  // Fin del mundo 2012 — humo
];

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

function pickSixDossiers() {
  const pool = QUIZ_POOL_IDS.map((id) => DOSSIERS.find((d) => d.id === id)).filter(Boolean);
  const reals = pool.filter(isRealBase).sort(() => Math.random() - 0.5);
  const humos = pool.filter((d) => !isRealBase(d)).sort(() => Math.random() - 0.5);
  // Always include 3 real-base + 3 humo/bulo so the game is punchy and balanced, guaranteeing EXP-013 appears often
  const trantaloids = humos.find((d) => d.id === 'EXP-013');
  const pickedHumos = trantaloids
    ? [trantaloids, ...humos.filter((d) => d.id !== 'EXP-013').slice(0, 2)]
    : humos.slice(0, 3);
  return [...reals.slice(0, 3), ...pickedHumos].sort(() => Math.random() - 0.5);
}

export function createQuizController(container, { onOpenDossier, onToast }) {
  let rounds = pickSixDossiers();
  let index = 0;
  let answers = []; // { id, correct, guessedReal }
  let revealed = false;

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

    container.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-header">
          <span>RONDA ${index + 1} DE ${rounds.length} ${streak >= 2 ? `· RACHA ×${streak}` : ''}</span>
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
      document.getElementById('quiz-next-btn').addEventListener('click', () => {
        index += 1;
        revealed = false;
        render();
      });
      document.getElementById('quiz-inspect-btn').addEventListener('click', () => {
        onOpenDossier(current.id);
      });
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

  function renderSummary() {
    const score = answers.filter((a) => a.correct).length;
    const total = rounds.length;
    const rank = getRank(score, total);
    const emojiStrip = answers.map((a) => (a.correct ? '🟩' : '🟥')).join('');
    const shareText = `Archivo Veredicto · Reto ¿Real o Humo?\n${emojiStrip} (${score}/${total})\nRango: ${rank.title}\n¿Cuántas conspiraciones sabes distinguir tú?`;
    const pageUrl = `${window.location.origin}${window.location.pathname}`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${pageUrl}`)}`;

    container.innerHTML = `
      <div class="quiz-shell">
        <article class="quiz-card">
          <div class="quiz-card__kicker">RESULTADO FINAL DEL RETO · COMPÁRTELO</div>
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
            <button type="button" class="btn btn--subtle" id="quiz-restart-btn">
              Jugar otra tanda ↻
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
        emojiStrip
      });
    }

    document.getElementById('quiz-copy-wordle').addEventListener('click', async () => {
      try {
        await navigator.clipboard.writeText(`${shareText}\n${pageUrl}`);
        onToast('Resultado copiado al portapapeles para pegar en X o WhatsApp');
      } catch {
        onToast(`${emojiStrip} (${score}/${total})`);
      }
    });

    document.getElementById('quiz-download-diploma').addEventListener('click', () => {
      if (canvas) {
        downloadShareCard(canvas, `reto-archivo-veredicto-${score}-de-${total}`);
        onToast('Diploma PNG descargado');
      }
    });

    document.getElementById('quiz-restart-btn').addEventListener('click', () => {
      rounds = pickSixDossiers();
      index = 0;
      answers = [];
      revealed = false;
      render();
    });
  }

  return {
    render,
    reset() {
      rounds = pickSixDossiers();
      index = 0;
      answers = [];
      revealed = false;
      render();
    }
  };
}
