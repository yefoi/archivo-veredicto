/**
 * TinfoilRadar | Motor de envío de correo transaccional y boletín semanal sin dependencias npm
 * Soporta automáticamente:
 *   1. Brevo (BREVO_API_KEY + EMAIL_FROM) -> 300 correos/día gratis, permite remitente verificado sin dominio propio.
 *   2. Resend (RESEND_API_KEY + EMAIL_FROM) -> 3.000 correos/mes gratis (requiere dominio propio verificado para terceros).
 */

import crypto from 'node:crypto';
import { fetchJsonWithTimeout, timingSafeEqualStr } from './http.js';
import { DOSSIERS } from '../../data/dossiers.js';
import { computeEvidenceScore } from '../../js/scoring.js';
import { getServerLocale } from './locales.js';

function parseFromHeader(raw) {
  const s = String(raw || '').trim();
  if (!s) return { name: 'TinfoilRadar', email: '' };
  const m = s.match(/^(.+?)\s*<([^>]+)>$/);
  if (m) {
    return {
      name: m[1].trim().replace(/^["']|["']$/g, '') || 'TinfoilRadar',
      email: m[2].trim()
    };
  }
  return { name: 'TinfoilRadar', email: s };
}

export function getMailerConfig() {
  const brevoKey = String(process.env.BREVO_API_KEY || '').trim();
  const resendKey = String(process.env.RESEND_API_KEY || '').trim();
  const rawFrom = String(process.env.EMAIL_FROM || '').trim();
  const parsedFrom = parseFromHeader(rawFrom);

  if (brevoKey && parsedFrom.email) {
    return {
      configured: true,
      provider: 'brevo',
      apiKey: brevoKey,
      fromEmail: parsedFrom.email,
      fromName: parsedFrom.name || 'TinfoilRadar'
    };
  }

  if (resendKey) {
    const email = parsedFrom.email || 'onboarding@resend.dev';
    const name = parsedFrom.name || 'TinfoilRadar';
    return {
      configured: true,
      provider: 'resend',
      apiKey: resendKey,
      fromEmail: email,
      fromName: name
    };
  }

  return {
    configured: false,
    provider: null,
    apiKey: '',
    fromEmail: parsedFrom.email || '',
    fromName: parsedFrom.name || 'TinfoilRadar'
  };
}

function getTokenSecret() {
  return (
    String(process.env.CRON_SECRET || '').trim() ||
    String(process.env.ADMIN_SECRET || '').trim() ||
    String(process.env.SUPABASE_SECRET_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim() ||
    'tinfoilradar-unsub-default'
  );
}

export function buildUnsubscribeToken(email) {
  const clean = String(email || '').trim().toLowerCase();
  return crypto
    .createHmac('sha256', getTokenSecret())
    .update(`unsub:${clean}`)
    .digest('hex')
    .slice(0, 32);
}

export function verifyUnsubscribeToken(email, token, storedToken = null) {
  const provided = String(token || '').trim();
  if (!provided) return false;
  const expected = buildUnsubscribeToken(email);
  if (timingSafeEqualStr(provided, expected)) return true;
  if (storedToken && timingSafeEqualStr(provided, String(storedToken).trim())) return true;
  return false;
}

export function buildUnsubscribeUrl(baseUrl, email) {
  const token = buildUnsubscribeToken(email);
  return `${baseUrl}/api/newsletter?action=unsubscribe&email=${encodeURIComponent(email)}&token=${encodeURIComponent(token)}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

function isSpanishFamily(lang) {
  const l = String(lang || 'es').slice(0, 2).toLowerCase();
  return l === 'es';
}

function localizeDossierForEmail(dossier, lang) {
  if (!dossier) return null;
  const l = String(lang || 'es').slice(0, 2).toLowerCase();
  if (l === 'es') return dossier;
  const loc = getServerLocale(l) || getServerLocale('en');
  const tr = loc?.dossiers?.[dossier.id];
  if (!tr) return dossier;
  return {
    ...dossier,
    title: tr.title || dossier.title,
    subtitle: tr.subtitle || dossier.subtitle,
    summary: tr.summary || dossier.summary
  };
}

function wrapEmailLayout({ preheader, title, bodyHtml, unsubUrl, lang, baseUrl }) {
  const es = isSpanishFamily(lang);
  const footerLine = es
    ? 'Recibes este correo porque te suscribiste en TinfoilRadar. Cero publicidad, cero venta de datos.'
    : 'You are receiving this email because you subscribed on TinfoilRadar. Zero ads, zero data brokers.';
  const unsubLabel = es ? 'Darme de baja en 1 clic' : 'Unsubscribe in 1 click';
  const siteLabel = es ? 'Abrir TinfoilRadar' : 'Open TinfoilRadar';

  return `<!DOCTYPE html>
<html lang="${es ? 'es' : 'en'}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0; padding:0; background-color:#061320; font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color:#eaf1f8;">
  <div style="display:none; max-height:0; overflow:hidden; opacity:0;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color:#061320; padding:24px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellpadding="0" cellspacing="0" style="max-width:600px; width:100%; background-color:#0a1a2b; border:1px solid #1e3852; border-radius:4px; overflow:hidden;">
          <tr>
            <td style="background-color:#040d16; padding:18px 24px; border-bottom:2px solid #fea736;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-family:'Courier New', Courier, monospace; font-size:15px; font-weight:700; letter-spacing:1.2px; color:#fea736;">
                    <img src="${escapeHtml(baseUrl)}/assets/logo-radar.png" alt="TR" width="24" height="24" style="vertical-align:middle; border-radius:4px; border:1px solid #fea736; margin-right:8px;" />TINFOILRADAR
                  </td>
                  <td align="right" style="font-family:'Courier New', Courier, monospace; font-size:11px; color:#6f879f;">
                    EVIDENCE VS. HYPE
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:26px 24px 22px; font-size:15px; line-height:1.6; color:#dce6f0;">
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background-color:#040d16; padding:18px 24px; border-top:1px solid #162f47; font-size:12px; line-height:1.55; color:#6f879f;">
              <p style="margin:0 0 8px;">${escapeHtml(footerLine)}</p>
              <p style="margin:0;">
                <a href="${escapeHtml(baseUrl)}" style="color:#fea736; text-decoration:underline;">${escapeHtml(siteLabel)}</a>
                &nbsp;·&nbsp;
                <a href="https://x.com/TinfoilRadar" style="color:#a8bacd; text-decoration:underline;">@TinfoilRadar</a>
                &nbsp;·&nbsp;
                <a href="${escapeHtml(unsubUrl)}" style="color:#a8bacd; text-decoration:underline;">${escapeHtml(unsubLabel)}</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildWelcomeEmail({ email, lang = 'es', watchedDossierId = null, baseUrl = 'https://tinfoilradar.vercel.app' }) {
  const es = isSpanishFamily(lang);
  const unsubUrl = buildUnsubscribeUrl(baseUrl, email);
  const rawWatched = watchedDossierId
    ? DOSSIERS.find((d) => d.id.toUpperCase() === String(watchedDossierId).toUpperCase())
    : null;
  const watched = rawWatched ? localizeDossierForEmail(rawWatched, lang) : null;
  const watchedEv = watched ? computeEvidenceScore(watched.criteria) : null;
  const langQs = es ? '' : '?lang=en';

  const subject = watched
    ? es
      ? `TinfoilRadar | Alerta activada para ${watched.id} y Parte Semanal`
      : `TinfoilRadar | Countdown alert active for ${watched.id} + Weekly Dispatch`
    : es
    ? 'TinfoilRadar | Suscripción confirmada al Parte Semanal'
    : 'TinfoilRadar | Weekly Dispatch subscription confirmed';

  const watchedBlock = watched
    ? `
      <div style="margin:18px 0; padding:16px; background-color:#061320; border:1px solid #fea736; border-radius:3px;">
        <div style="font-family:'Courier New', Courier, monospace; font-size:11px; font-weight:700; color:#fea736; letter-spacing:0.8px; margin-bottom:6px;">
          ${es ? 'EXPEDIENTE EN SEGUIMIENTO' : 'TRACKED COUNTDOWN'} · ${escapeHtml(watched.id)}
        </div>
        <div style="font-size:16px; font-weight:700; color:#ffffff; margin-bottom:6px;">${escapeHtml(watched.title)}</div>
        <div style="font-size:13px; color:#a8bacd; margin-bottom:10px;">${escapeHtml(watched.subtitle)}</div>
        <div style="font-family:'Courier New', Courier, monospace; font-size:12px; color:#eaf1f8; margin-bottom:12px;">
          ${es ? 'Evidencia documental' : 'Documentary evidence'}: <strong style="color:#fea736;">${watchedEv}%</strong>
          ${watched.deadline ? ` &nbsp;|&nbsp; ${es ? 'Fecha límite' : 'Deadline'}: <strong>${escapeHtml(watched.deadline)}</strong>` : ''}
        </div>
        <a href="${escapeHtml(`${baseUrl}/expediente/${encodeURIComponent(watched.id)}${langQs}`)}" style="display:inline-block; padding:9px 14px; background-color:#fea736; color:#061320; font-family:'Courier New', Courier, monospace; font-size:12px; font-weight:700; text-decoration:none; border-radius:2px;">
          ${es ? `Abrir ${watched.id}` : `Open ${watched.id}`}
        </a>
      </div>
    `
    : '';

  const bodyHtml = es
    ? `
      <h1 style="margin:0 0 12px; font-size:21px; line-height:1.25; color:#ffffff;">Suscripción confirmada</h1>
      <p style="margin:0 0 12px;">Ya estás dentro del <strong>Parte Semanal de TinfoilRadar</strong>. Cada domingo recibirás un correo breve y directo con:</p>
      <ul style="margin:0 0 14px; padding-left:20px; color:#c8d0d8;">
        <li style="margin-bottom:6px;">Las predicciones virales cuyo plazo vence esa semana (o acaba de caducar).</li>
        <li style="margin-bottom:6px;">Un expediente histórico desclasificado resumido con enlaces primarios FOIA.</li>
        <li>Enlace directo al reto diario <em>¿Real o Humo?</em></li>
      </ul>
      ${watchedBlock}
      <p style="margin:14px 0 0; font-size:13px; color:#a8bacd;">Si quieres proponer un expediente o señalar una corrección con fuente verificable, responde directamente o abre cualquier ficha en el archivo.</p>
    `
    : `
      <h1 style="margin:0 0 12px; font-size:21px; line-height:1.25; color:#ffffff;">You are subscribed</h1>
      <p style="margin:0 0 12px;">Welcome to the <strong>TinfoilRadar Weekly Dispatch</strong>. Every Sunday you will get one concise email covering:</p>
      <ul style="margin:0 0 14px; padding-left:20px; color:#c8d0d8;">
        <li style="margin-bottom:6px;">Active viral predictions expiring soon or newly resolved.</li>
        <li style="margin-bottom:6px;">One declassified historical dossier summarized with primary FOIA links.</li>
        <li>Quick access to the daily 6-round <em>Real or Smoke?</em> challenge.</li>
      </ul>
      ${watchedBlock}
      <p style="margin:14px 0 0; font-size:13px; color:#a8bacd;">Spotted a missing primary document or disagree with a score? Every dossier includes a "Report error or source" link.</p>
    `;

  const text = es
    ? `TinfoilRadar | Suscripcion confirmada\n\nCada domingo recibiras las cuentas atras que vencen y un expediente historico desclasificado con fuentes primarias.${watched ? `\n\nSeguimiento activo: ${watched.id} - ${watched.title} (Evidencia: ${watchedEv}%${watched.deadline ? `, Fecha limite: ${watched.deadline}` : ''})\n${baseUrl}/expediente/${watched.id}` : ''}\n\nArchivo: ${baseUrl}\nDarse de baja: ${unsubUrl}`
    : `TinfoilRadar | Subscription confirmed\n\nEvery Sunday you will receive expiring countdowns and one declassified historical dossier with primary links.${watched ? `\n\nTracked file: ${watched.id} - ${watched.title} (Evidence: ${watchedEv}%${watched.deadline ? `, Deadline: ${watched.deadline}` : ''})\n${baseUrl}/expediente/${watched.id}?lang=en` : ''}\n\nArchive: ${baseUrl}/?lang=en\nUnsubscribe: ${unsubUrl}`;

  return {
    subject,
    html: wrapEmailLayout({
      preheader: es ? 'Confirmación de tu suscripción a TinfoilRadar' : 'Your TinfoilRadar Weekly Dispatch is active',
      title: subject,
      bodyHtml,
      unsubUrl,
      lang,
      baseUrl
    }),
    text
  };
}

export function pickWeeklyDeclassifiedDossier(date = new Date()) {
  const confirmed = DOSSIERS.filter((d) => d.status === 'confirmada');
  if (!confirmed.length) return DOSSIERS[0];
  const weekNum = Math.floor(date.getTime() / (7 * 24 * 60 * 60 * 1000));
  return confirmed[Math.abs(weekNum) % confirmed.length];
}

export function buildWeeklyDispatchEmail({
  email,
  lang = 'es',
  baseUrl = 'https://tinfoilradar.vercel.app',
  expired = [],
  upcoming = [],
  date = new Date()
}) {
  const es = isSpanishFamily(lang);
  const langQs = es ? '' : '?lang=en';
  const dateIso = date.toISOString().slice(0, 10);
  const unsubUrl = buildUnsubscribeUrl(baseUrl, email);

  const rawFeatured = pickWeeklyDeclassifiedDossier(date);
  const featured = localizeDossierForEmail(rawFeatured, lang);
  const featuredEv = computeEvidenceScore(featured.criteria);
  const firstSource = featured.sources?.[0] || null;

  // Top 3 closest active countdowns
  const activeCountdowns = DOSSIERS.filter((d) => d.status === 'en_curso' && d.deadline)
    .map((d) => {
      const loc = localizeDossierForEmail(d, lang);
      const daysLeft = Math.ceil((Date.parse(`${d.deadline}T23:59:59Z`) - date.getTime()) / (1000 * 60 * 60 * 24));
      return { ...loc, ev: computeEvidenceScore(d.criteria), daysLeft };
    })
    .sort((a, b) => a.daysLeft - b.daysLeft)
    .slice(0, 4);

  const subject = es
    ? `TinfoilRadar | Parte semanal (${dateIso}): cuentas atrás y ${featured.id}`
    : `TinfoilRadar | Weekly Dispatch (${dateIso}): countdowns & ${featured.id}`;

  const expiredHtml =
    expired.length > 0
      ? `
        <div style="margin:0 0 18px; padding:14px 16px; background-color:#26120c; border:1px solid #ff6b2b; border-radius:3px;">
          <div style="font-family:'Courier New', Courier, monospace; font-size:11px; font-weight:700; color:#ff6b2b; margin-bottom:6px;">
            ${es ? 'PLAZOS VENCIDOS EN REVISIÓN' : 'EXPIRED DEADLINES UNDER REVIEW'}
          </div>
          <ul style="margin:0; padding-left:18px; font-size:13px; color:#f4efe4;">
            ${expired
              .map(
                (e) =>
                  `<li style="margin-bottom:4px;"><strong>${escapeHtml(e.dossier_id)}</strong> (${escapeHtml(e.deadline)}): ${escapeHtml(e.summary)}</li>`
              )
              .join('')}
          </ul>
        </div>
      `
      : '';

  const countdownRowsHtml = activeCountdowns
    .map(
      (c) => `
      <tr>
        <td style="padding:10px 0; border-bottom:1px solid #162f47;">
          <div style="font-family:'Courier New', Courier, monospace; font-size:11px; color:#fea736;">
            ${escapeHtml(c.id)} · ${es ? 'EV' : 'EV'} ${c.ev}% · ${
              c.daysLeft < 0
                ? es
                  ? `VENCIDO (${c.deadline})`
                  : `EXPIRED (${c.deadline})`
                : es
                ? `FALTAN ${c.daysLeft} DÍAS (${c.deadline})`
                : `${c.daysLeft} DAYS LEFT (${c.deadline})`
            }
          </div>
          <a href="${escapeHtml(`${baseUrl}/expediente/${encodeURIComponent(c.id)}${langQs}`)}" style="color:#ffffff; font-weight:600; font-size:14px; text-decoration:none;">
            ${escapeHtml(c.title)}
          </a>
        </td>
      </tr>
    `
    )
    .join('');

  const bodyHtml = `
    <div style="font-family:'Courier New', Courier, monospace; font-size:11px; font-weight:700; color:#fea736; letter-spacing:0.8px; margin-bottom:6px;">
      ${es ? `PARTE SEMANAL · ${dateIso}` : `WEEKLY DISPATCH · ${dateIso}`}
    </div>
    <h1 style="margin:0 0 14px; font-size:21px; line-height:1.25; color:#ffffff;">
      ${es ? 'Cuentas atrás en vigilancia y un expediente desclasificado' : 'Active countdowns & this week’s declassified file'}
    </h1>
    ${expiredHtml}

    <h2 style="margin:18px 0 8px; font-family:'Courier New', Courier, monospace; font-size:12px; letter-spacing:0.8px; color:#6f879f; text-transform:uppercase;">
      ${es ? 'Próximas fechas límite en seguimiento' : 'Closest active countdowns'}
    </h2>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin-bottom:22px;">
      ${countdownRowsHtml}
    </table>

    <div style="padding:18px; background-color:#061320; border:1px solid #22c55e; border-radius:3px; margin-bottom:20px;">
      <div style="font-family:'Courier New', Courier, monospace; font-size:11px; font-weight:700; color:#22c55e; letter-spacing:0.8px; margin-bottom:6px;">
        ${es ? 'EXPEDIENTE DESCLASIFICADO DE LA SEMANA' : 'DECLASSIFIED FILE OF THE WEEK'} · ${escapeHtml(featured.id)} · ${featuredEv}%
      </div>
      <div style="font-size:18px; font-weight:700; color:#ffffff; margin-bottom:8px;">${escapeHtml(featured.title)}</div>
      <p style="margin:0 0 12px; font-size:14px; line-height:1.55; color:#c8d0d8;">${escapeHtml(featured.summary)}</p>
      ${
        firstSource
          ? `<p style="margin:0 0 14px; font-size:12px; color:#6f879f;">${es ? 'Fuente primaria' : 'Primary source'}: <a href="${escapeHtml(firstSource.url)}" style="color:#fea736;">${escapeHtml(firstSource.label)}</a></p>`
          : ''
      }
      <a href="${escapeHtml(`${baseUrl}/expediente/${encodeURIComponent(featured.id)}${langQs}`)}" style="display:inline-block; padding:9px 14px; background-color:#fea736; color:#061320; font-family:'Courier New', Courier, monospace; font-size:12px; font-weight:700; text-decoration:none; border-radius:2px;">
        ${es ? 'Leer expediente completo' : 'Read full dossier'}
      </a>
    </div>

    <p style="margin:0; font-size:13px; color:#a8bacd;">
      ${
        es
          ? `¿Quieres poner a prueba tu criterio en 2 minutos? <a href="${escapeHtml(baseUrl)}" style="color:#fea736;">Juega el reto diario ¿Real o Humo?</a>`
          : `Got 2 minutes? <a href="${escapeHtml(`${baseUrl}/?lang=en`)}" style="color:#fea736;">Play today’s 6-round Real or Smoke? challenge</a>`
      }
    </p>
  `;

  const textLines = [
    es ? `TinfoilRadar | Parte semanal (${dateIso})` : `TinfoilRadar | Weekly Dispatch (${dateIso})`,
    '',
    es ? 'CUENTAS ATRAS EN SEGUIMIENTO:' : 'CLOSEST ACTIVE COUNTDOWNS:',
    ...activeCountdowns.map((c) => `- ${c.id}: ${c.title} (EV ${c.ev}%, ${c.deadline}) -> ${baseUrl}/expediente/${c.id}${langQs}`),
    '',
    es ? `EXPEDIENTE DESCLASIFICADO (${featured.id}, ${featuredEv}%):` : `DECLASSIFIED FILE OF THE WEEK (${featured.id}, ${featuredEv}%):`,
    featured.title,
    featured.summary,
    `${baseUrl}/expediente/${featured.id}${langQs}`,
    '',
    `${es ? 'Darse de baja' : 'Unsubscribe'}: ${unsubUrl}`
  ];

  return {
    subject,
    html: wrapEmailLayout({
      preheader: `${featured.id}: ${featured.title} (${featuredEv}%)`,
      title: subject,
      bodyHtml,
      unsubUrl,
      lang,
      baseUrl
    }),
    text: textLines.join('\n')
  };
}

const STATUS_LABELS_MAIL = {
  es: {
    confirmada: 'Confirmada documentalmente',
    parcial: 'Parcialmente cierta',
    abierto: 'Expediente abierto',
    en_curso: 'Predicción en curso',
    desmentida: 'Desmentida / Bulo / LARP'
  },
  en: {
    confirmada: 'Document-Confirmed',
    parcial: 'Partially True',
    abierto: 'Open Case',
    en_curso: 'Live Prediction',
    desmentida: 'Debunked / Hoax / LARP'
  }
};

export function buildDossierUpdateEmail({
  email,
  lang = 'es',
  baseUrl = 'https://tinfoilradar.vercel.app',
  dossier,
  newStatus = null,
  evidenceScore = null,
  editorialNote = ''
}) {
  const es = isSpanishFamily(lang);
  const langQs = es ? '' : '?lang=en';
  const unsubUrl = buildUnsubscribeUrl(baseUrl, email);
  const loc = localizeDossierForEmail(dossier, lang) || dossier;
  const statusKey = newStatus || loc.status || 'abierto';
  const statusLabel = (STATUS_LABELS_MAIL[es ? 'es' : 'en'] || STATUS_LABELS_MAIL.es)[statusKey] || statusKey;
  const ev = evidenceScore !== null ? evidenceScore : computeEvidenceScore(loc.criteria);
  const dossierUrl = `${baseUrl}/expediente/${encodeURIComponent(loc.id)}${langQs}`;

  const subject = es
    ? `TinfoilRadar | Actualización en ${loc.id}: ${statusLabel} (${ev}%)`
    : `TinfoilRadar | Update on ${loc.id}: ${statusLabel} (${ev}%)`;

  const noteHtml = editorialNote
    ? `<div style="margin:14px 0; padding:12px 14px; background-color:#0e2236; border-left:3px solid #fea736; font-size:14px; color:#eaf1f8;">
         <div style="font-family:'Courier New', Courier, monospace; font-size:11px; color:#fea736; margin-bottom:4px;">${es ? 'NOTA DE REVISIÓN' : 'EDITORIAL REVISION NOTE'}</div>
         ${escapeHtml(editorialNote)}
       </div>`
    : '';

  const bodyHtml = `
    <div style="font-family:'Courier New', Courier, monospace; font-size:11px; font-weight:700; color:#fea736; letter-spacing:0.8px; margin-bottom:6px;">
      ${es ? 'ALERTA DE EXPEDIENTE EN SEGUIMIENTO' : 'TRACKED DOSSIER ALERT'} · ${escapeHtml(loc.id)}
    </div>
    <h1 style="margin:0 0 10px; font-size:21px; line-height:1.25; color:#ffffff;">${escapeHtml(loc.title)}</h1>
    <p style="margin:0 0 14px; font-size:14px; color:#a8bacd;">${escapeHtml(loc.subtitle)}</p>

    <div style="padding:16px; background-color:#061320; border:1px solid #fea736; border-radius:3px; margin-bottom:16px;">
      <div style="font-family:'Courier New', Courier, monospace; font-size:12px; color:#6f879f; margin-bottom:6px;">
        ${es ? 'VEREDICTO ACTUALIZADO' : 'UPDATED VERDICT'}
      </div>
      <div style="font-size:17px; font-weight:700; color:#fea736; margin-bottom:6px;">${escapeHtml(statusLabel)}</div>
      <div style="font-family:'Courier New', Courier, monospace; font-size:13px; color:#eaf1f8;">
        ${es ? 'Índice de Evidencia Documental' : 'Documentary Evidence Index'}: <strong>${ev}%</strong>
      </div>
    </div>

    ${noteHtml}

    <a href="${escapeHtml(dossierUrl)}" style="display:inline-block; padding:10px 16px; background-color:#fea736; color:#061320; font-family:'Courier New', Courier, monospace; font-size:12px; font-weight:700; text-decoration:none; border-radius:2px;">
      ${es ? `Ver ficha completa (${loc.id})` : `Open full dossier (${loc.id})`}
    </a>
  `;

  const text = [
    es ? `TinfoilRadar | Actualizacion en ${loc.id}` : `TinfoilRadar | Update on ${loc.id}`,
    `${loc.title}`,
    `${es ? 'Veredicto' : 'Verdict'}: ${statusLabel} (${ev}%)`,
    editorialNote ? `${es ? 'Nota' : 'Note'}: ${editorialNote}` : '',
    dossierUrl,
    '',
    `${es ? 'Darse de baja' : 'Unsubscribe'}: ${unsubUrl}`
  ]
    .filter(Boolean)
    .join('\n');

  return {
    subject,
    html: wrapEmailLayout({
      preheader: `${loc.id}: ${statusLabel} (${ev}%)`,
      title: subject,
      bodyHtml,
      unsubUrl,
      lang,
      baseUrl
    }),
    text
  };
}

export async function sendEmail({ to, subject, html, text }) {
  const cfg = getMailerConfig();
  if (!cfg.configured) {
    return { ok: false, sent: false, provider: null, error: 'No email provider configured (BREVO_API_KEY or RESEND_API_KEY).' };
  }

  if (cfg.provider === 'brevo') {
    const res = await fetchJsonWithTimeout(
      'https://api.brevo.com/v3/smtp/email',
      {
        method: 'POST',
        headers: {
          'api-key': cfg.apiKey,
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify({
          sender: { name: cfg.fromName, email: cfg.fromEmail },
          to: [{ email: to }],
          subject,
          htmlContent: html,
          textContent: text
        })
      },
      7000
    );
    return {
      ok: res.ok,
      sent: res.ok,
      provider: 'brevo',
      id: res.data?.messageId || null,
      error: res.ok ? null : res.data?.message || `HTTP ${res.status}`
    };
  }

  if (cfg.provider === 'resend') {
    const res = await fetchJsonWithTimeout(
      'https://api.resend.com/emails',
      {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${cfg.apiKey}`,
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          from: `${cfg.fromName} <${cfg.fromEmail}>`,
          to: [to],
          subject,
          html,
          text
        })
      },
      7000
    );
    return {
      ok: res.ok,
      sent: res.ok,
      provider: 'resend',
      id: res.data?.id || null,
      error: res.ok ? null : res.data?.message || `HTTP ${res.status}`
    };
  }

  return { ok: false, sent: false, provider: null, error: 'Unknown provider' };
}
