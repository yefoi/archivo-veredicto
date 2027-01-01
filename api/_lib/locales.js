/**
 * Carga estática de los 4 paquetes de traducción para Vercel Serverless (OG + SSR).
 * Los imports estáticos garantizan que el trazador de archivos de Vercel incluya siempre todos los locales.
 */

import enLocale from '../../data/locales/en.js';
import ptLocale from '../../data/locales/pt.js';
import frLocale from '../../data/locales/fr.js';
import deLocale from '../../data/locales/de.js';

export const VALID_LANGS = new Set(['es', 'en', 'pt', 'fr', 'de']);

const LOCALES = {
  en: enLocale,
  pt: ptLocale,
  fr: frLocale,
  de: deLocale
};

export function getServerLocale(lang) {
  return LOCALES[lang] || null;
}
