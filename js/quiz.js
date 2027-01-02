/**
 * TinfoilRadar | Reto Diario Determinista: ¿Real o Humo?
 * Todos los jugadores reciben exactamente las mismas 6 rondas cada día UTC, con modo práctica extra.
 */

import { DOSSIERS } from '../data/dossiers.js?v=6.6';
import { computeEvidenceScore } from './scoring.js?v=6.6';
import { drawQuizDiploma, downloadShareCard } from './shareCard.js?v=6.6';
import {
  getDailyQuizRecord,
  saveDailyQuizRecord,
  getQuizStreak,
  recordQuizStreak,
  getSubscribedEmail,
  saveSubscribedEmail
} from './storage.js?v=6.6';
import { fetchDailyQuizStats, submitDailyQuizAttempt, subscribeNewsletter } from './api.js?v=6.6';
import { t, getLang, getStatusText, getCategoryLabel, localizeDossier } from './i18n.js?v=6.6';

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
  'EXP-051', // Operación Rubicon / Crypto AG — real
  'EXP-052', // Irán-Contra — real
  'EXP-053', // Proyecto Azorian / K-129 — real
  'EXP-054', // Operación Cóndor — real
  'EXP-055', // Proyecto SHAD / 112 — real
  'EXP-056', // Roswell / Proyecto Mogul — base real parcial
  'EXP-057', // Bilderberg & Bohemian Grove — base real parcial
  'EXP-058', // Stuxnet — base real parcial
  'EXP-059', // De Beers — base real parcial
  'EXP-060', // Tratado Antártico — base real parcial
  'EXP-074', // Proyecto Pegasus: real
  'EXP-075', // Dieselgate Volkswagen: real
  'EXP-076', // Operación Snow White: real
  'EXP-077', // Cambridge Analytica: real
  'EXP-078', // Archivos Epstein (fallos DOJ / EFTA): base real parcial
  'EXP-079', // Asesinato JFK (Warren / HSCA / NARA 2025): base real parcial
  'EXP-086', // Anonymous / LulzSec / Sabu FBI: real
  'EXP-087', // Proyecto Chanology (Anonymous 2008): real
  'EXP-088', // Anonymous avisos virales vs filtraciones reales: base real parcial
  'EXP-089', // FIFAgate (DOJ 2015): real
  'EXP-090', // Calciopoli (Italia 2006): real
  'EXP-091', // Mundial Argentina 1978 y 6-0 a Perú: base real parcial
  'EXP-092', // Bolas calientes/frías UEFA/FIFA: base real parcial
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
  'EXP-050', // CERN / Efecto Mandela — humo
  'EXP-067', // 4chan fábrica submarina UAP — humo
  'EXP-068', // Birds Aren't Real — sátira/humo
  'EXP-069', // 5G grafeno/enfermedades — humo
  'EXP-070', // Tartaria mud flood: humo
  'EXP-083', // The Bloop monstruo abisal: humo (iceberg)
  'EXP-084', // Monstruo del Lago Ness: humo
  'EXP-085'  // Paul is Dead: humo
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
  const pick = (key) => {
    const pair = t(key);
    return Array.isArray(pair) ? { title: pair[0], desc: pair[1] } : { title: String(pair), desc: '' };
  };
  if (ratio === 1) return pick('quizRank5');
  if (ratio >= 0.8) return pick('quizRank4');
  if (ratio >= 0.6) return pick('quizRank3');
  if (ratio >= 0.4) return pick('quizRank2');
  return pick('quizRank0');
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

    const current = localizeDossier(rounds[index]);
    const ev = computeEvidenceScore(current.criteria);
    const actualReal = isRealBase(current);
    const statusLabel = getStatusText(current.status, false);
    const lastAnswer = revealed ? answers[answers.length - 1] : null;
    const streak = computeStreak();
    const dailyStreak = getQuizStreak();
    const modeLabel =
      mode === 'daily'
        ? t('quizDailyBadge', { num: String(editionNum).padStart(3, '0'), date: todayIso })
        : t('quizPracticeBadge');

    container.innerHTML = `
      <div class="quiz-shell">
        <div class="quiz-header">
          <span>
            ${modeLabel} · ${t('quizRound', { i: index + 1, n: rounds.length })}
            ${streak >= 2 ? ` · ×${streak}` : ''}
            ${dailyStreak.count > 0 ? ` · ${t('quizStreak', { n: dailyStreak.count })}` : ''}
          </span>
          <div class="quiz-progress" aria-label="Progress">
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
            ${current.id} · ${getCategoryLabel(current.category).toUpperCase()} · ${current.originYear}
          </div>

          <h3 class="quiz-card__prompt">${current.title}</h3>
          <p class="quiz-card__clue">${current.subtitle}</p>

          ${
            !revealed
              ? `
            <div class="quiz-choices">
              <button type="button" class="quiz-choice quiz-choice--real" data-guess="real">
                ${t('quizBtnReal')}
              </button>
              <button type="button" class="quiz-choice quiz-choice--humo" data-guess="humo">
                ${t('quizBtnSmoke')}
              </button>
            </div>
          `
              : `
            <div class="quiz-reveal">
              <div class="quiz-reveal__top">
                <strong style="font-family: var(--font-mono); font-size: 0.96rem; color: ${
                  lastAnswer.correct ? 'var(--status-confirmada)' : 'var(--status-desmentida)'
                };">
                  ${lastAnswer.correct ? t('quizHit') : t('quizMiss')} · ${t('evLabelShort')} ${ev}/100
                </strong>
                <span class="stamp stamp--${current.status} stamp--slam">${statusLabel}</span>
              </div>

              <p style="margin: 0; font-size: 0.92rem; color: var(--ink-secondary);">
                ${current.summary}
              </p>

              <div style="display: flex; flex-wrap: wrap; gap: 10px; margin-top: 6px;">
                <button type="button" class="btn btn--primary" id="quiz-next-btn">
                  ${index + 1 < rounds.length ? t('quizNext') : t('quizFinish')}
                </button>
                <button type="button" class="btn btn--subtle" id="quiz-inspect-btn">
                  ${t('spotlightOpen')} (${current.id})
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
        ? `#${String(editionNum).padStart(3, '0')}`
        : t('quizDonePractice');
    const shareText = `TinfoilRadar · ${t('navQuiz')} ${challengeTitle}\n${emojiStrip} (${score}/${total})\n${rank.title}`;
    const pageUrl = `${window.location.origin}/`;
    const xUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(shareText)}&url=${encodeURIComponent(pageUrl)}`;
    const waUrl = `https://wa.me/?text=${encodeURIComponent(`${shareText}\n${pageUrl}`)}`;

    const statsBlock =
      mode === 'daily' && globalStats && globalStats.totalPlayers > 0
        ? `
          <div class="quiz-global-stats">
            <div class="quiz-global-stats__head">
              <strong>${t('quizGlobalToday', { date: todayIso })}</strong>
              <span>${t('quizPlayersAvg', { players: globalStats.totalPlayers, avg: globalStats.avgScore, total })} ${dailyStreak.count > 0 ? `· ${t('quizStreak', { n: dailyStreak.count })}` : ''}</span>
            </div>
            <div class="quiz-round-bars">
              ${rounds
                .map((rawR, i) => {
                  const r = localizeDossier(rawR);
                  const ans = answers[i];
                  const stat = globalStats.perRound?.[r.id];
                  const pct = stat ? stat.accuracyPct : null;
                  return `
                    <div class="quiz-round-row">
                      <span>${ans?.correct ? '🟩' : '🟥'} <strong>${r.id}</strong> ${r.title.slice(0, 34)}</span>
                      <span class="dossier-code">${pct !== null ? t('quizPctCorrect', { pct }) : '--'}</span>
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
            ${mode === 'daily' ? t('quizDoneDaily', { num: String(editionNum).padStart(3, '0') }) : t('quizDonePractice')}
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

          <div class="quiz-result-grid" aria-label="Results">${emojiStrip}</div>

          ${statsBlock}

          <div class="share-canvas-wrap">
            <canvas id="quiz-diploma-canvas" class="share-canvas-preview" aria-label="Diploma"></canvas>
          </div>

          <div class="share-actions-row">
            <button type="button" class="btn btn--accent" id="quiz-copy-wordle">
              ${t('quizCopyWordle', { strip: emojiStrip })}
            </button>
            <button type="button" class="btn btn--primary" id="quiz-download-diploma">
              ${t('quizDownloadDiploma')}
            </button>
            <a class="btn" href="${xUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
              ${t('shareX')}
            </a>
            <a class="btn" href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration: none;">
              ${t('shareWa')}
            </a>
            <button type="button" class="btn btn--subtle" id="quiz-practice-btn">
              ${t('quizPlayPractice')}
            </button>
          </div>

          ${
            !getSubscribedEmail()
              ? `
            <div class="inline-digest-box">
              <p>${t('newsDesc')}</p>
              <form id="quiz-digest-form" class="inline-digest-form">
                <input type="email" name="email" required placeholder="${t('newsPlaceholder')}" aria-label="Email" />
                <button type="submit" class="btn btn--primary btn--sm">${t('newsSubmit')}</button>
              </form>
            </div>
          `
              : ''
          }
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
        downloadShareCard(canvas, `reto-${editionNum}-tinfoilradar-${score}de${total}`);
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

    const digestForm = document.getElementById('quiz-digest-form');
    if (digestForm) {
      digestForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const input = digestForm.querySelector('input[name="email"]');
        const btn = digestForm.querySelector('button[type="submit"]');
        const email = String(input?.value || '').trim();
        if (!email || !email.includes('@')) return;
        btn.disabled = true;
        const res = await subscribeNewsletter(email, 'quiz_summary', { lang: getLang() });
        btn.disabled = false;
        if (!res.unavailable && !res.ok) {
          onToast(res.data?.error || 'Error');
          return;
        }
        saveSubscribedEmail(email);
        const box = digestForm.closest('.inline-digest-box');
        const okMsg = res.data?.message || `${t('newsTitle')}: ${email}`;
        if (box) {
          box.innerHTML = `<p style="color:var(--status-confirmada); font-weight:600; margin:0;">${okMsg}</p>`;
        }
        onToast(okMsg);
      });
    }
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
