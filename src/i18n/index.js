import { store } from '../store/state.js';
import { messages } from './messages.js';

export const SUPPORTED_LANGS = ['en', 'es'];
export const DEFAULT_LANG = 'en';

export function isSupportedLang(lang) {
    return SUPPORTED_LANGS.includes(lang);
}

/** `/es/...` -> 'es'; anything else -> default language. */
export function langFromPath(pathname = '/') {
    const m = /^\/([a-z]{2})(?:\/|$)/.exec(String(pathname));
    return m && isSupportedLang(m[1]) && m[1] !== DEFAULT_LANG ? m[1] : DEFAULT_LANG;
}

/** Root path for a language: '/' for the default one, '/es/' for the rest. */
export function pathForLang(lang) {
    return lang === DEFAULT_LANG || !isSupportedLang(lang) ? '/' : `/${lang}/`;
}

function isLocaleObject(value) {
    if (!value || typeof value !== 'object' || Array.isArray(value)) return false;
    const keys = Object.keys(value);
    return keys.length > 0 && keys.every((k) => isSupportedLang(k));
}

const isBlank = (v) => v == null || v === '' || (Array.isArray(v) && v.length === 0);

/**
 * Recursively resolves Sanity-style localized values ({ en, es }) into the
 * requested language, falling back to the default language when missing.
 */
export function localize(value, lang = DEFAULT_LANG) {
    if (Array.isArray(value)) return value.map((v) => localize(v, lang));
    if (isLocaleObject(value)) {
        const picked = isBlank(value[lang]) ? value[DEFAULT_LANG] : value[lang];
        return localize(picked, lang);
    }
    if (value && typeof value === 'object') {
        return Object.fromEntries(Object.entries(value).map(([k, v]) => [k, localize(v, lang)]));
    }
    return value;
}

/** Translates a UI string key using the active language (store.state.lang). */
export function t(key, lang = store.state.lang) {
    const table = messages[lang] ?? messages[DEFAULT_LANG];
    return table[key] ?? messages[DEFAULT_LANG][key] ?? key;
}
