/**
 * Carga estática de los 4 paquetes de traducción para Vercel Serverless (OG + SSR).
 * Los imports estáticos garantizan que el trazador de archivos de Vercel incluya siempre todos los locales.
 */

import enLocale from '../../data/locales/en.js';
import ptLocale from '../../data/locales/pt.js';
import frLocale from '../../data/locales/fr.js';
import deLocale from '../../data/locales/de.js';

export const VALID_LANGS = new Set(['es', 'en', 'pt', 'fr', 'de']);

const SERVER_CATEGORIES = {
  es: {
    'Inteligencia y Estado': 'Inteligencia y Estado',
    'Internet Lore & 4chan': 'Internet Lore & 4chan',
    'Geopolítica y Predicción': 'Geopolítica y Predicción',
    'OVNI / UAP': 'OVNI / UAP',
    'Tecnología y Economía': 'Tecnología y Economía',
    'Salud y Ciencia': 'Salud y Ciencia'
  },
  en: {
    'Inteligencia y Estado': 'Intelligence & State',
    'Internet Lore & 4chan': 'Internet Lore & 4chan',
    'Geopolítica y Predicción': 'Geopolitics & Forecasts',
    'OVNI / UAP': 'UFO / UAP',
    'Tecnología y Economía': 'Tech & Economy',
    'Salud y Ciencia': 'Health & Science'
  },
  pt: {
    'Inteligencia y Estado': 'Inteligência e Estado',
    'Internet Lore & 4chan': 'Lore da Internet & 4chan',
    'Geopolítica y Predicción': 'Geopolítica e Previsões',
    'OVNI / UAP': 'OVNI / UAP',
    'Tecnología y Economía': 'Tecnologia e Economia',
    'Salud y Ciencia': 'Saúde e Ciência'
  },
  fr: {
    'Inteligencia y Estado': 'Renseignement & État',
    'Internet Lore & 4chan': 'Lore Internet & 4chan',
    'Geopolítica y Predicción': 'Géopolitique & Prédictions',
    'OVNI / UAP': 'OVNI / PAN',
    'Tecnología y Economía': 'Tech & Économie',
    'Salud y Ciencia': 'Santé & Science'
  },
  de: {
    'Inteligencia y Estado': 'Geheimdienste & Staat',
    'Internet Lore & 4chan': 'Internet-Lore & 4chan',
    'Geopolítica y Predicción': 'Geopolitik & Prognosen',
    'OVNI / UAP': 'UFO / UAP',
    'Tecnología y Economía': 'Tech & Wirtschaft',
    'Salud y Ciencia': 'Gesundheit & Wissenschaft'
  }
};

const LOCALES = {
  en: enLocale,
  pt: ptLocale,
  fr: frLocale,
  de: deLocale
};

export function getServerLocale(lang) {
  return LOCALES[lang] || null;
}

export function getServerCategory(categoryEs, lang = 'es') {
  const table = SERVER_CATEGORIES[lang] || SERVER_CATEGORIES.es;
  return table[categoryEs] || categoryEs;
}
