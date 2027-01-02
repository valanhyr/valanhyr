// Zero-dependency pre-render: fetches CV content from Sanity and writes static,
// semantic HTML for every supported language:
//   - index.html      (default language) between the PRERENDER markers inside #app
//   - es/index.html   derived from index.html with localized <head> and body
// main.js replaces #app content once JS runs, so this only serves crawlers/ATS without JS.
// Usage: node scripts/prerender.mjs
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { localize } from '../src/i18n/index.js';
import { messages } from '../src/i18n/messages.js';

const INDEX = fileURLToPath(new URL('../index.html', import.meta.url));
const ES_INDEX = fileURLToPath(new URL('../es/index.html', import.meta.url));
const CFG = { projectId: 'hlfbx6im', dataset: 'production', apiVersion: '2024-01-01' };
const ORIGIN = 'https://valanhyr.pages.dev';
const START = '<!-- PRERENDER:START -->';
const END = '<!-- PRERENDER:END -->';

// English strings must match index.html <head>; Spanish ones replace them in es/index.html.
const HEAD_TEXT = {
  description: {
    en: 'Lead Frontend Developer specialised in team leadership, technical evolution, performance and applied AI across microfrontend architectures.',
    es: 'Lead Frontend Developer especializado en liderazgo de equipo, evolución técnica, performance e IA aplicada en arquitecturas de microfrontends.'
  },
  social: {
    en: 'Professional portfolio of Francisco José Raya Carmona. Technical leadership, AI and performance optimisation in large-scale ecosystems.',
    es: 'Portfolio profesional de Francisco José Raya Carmona. Liderazgo técnico, IA y optimización de performance en ecosistemas masivos.'
  }
};

const LABELS = {
  en: { stack: 'Stack', languages: 'Languages' },
  es: { stack: 'Stack', languages: 'Idiomas' }
};

const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const list = (items) => Array.isArray(items) && items.length ? `<ul>${items.map((i) => `<li>${esc(i)}</li>`).join('')}</ul>` : '';

const query = `{
  "basics": *[_type == "basics"][0],
  "hero": *[_type == "hero"][0],
  "about": *[_type == "about"][0],
  "platform": *[_type == "platform"][0],
  "contact": *[_type == "contact"][0],
  "links": *[_type == "link"]|order(order asc),
  "education": *[_type == "education"]|order(order asc),
  "experience": *[_type == "experience"]|order(order asc),
  "projects": *[_type == "project"]|order(order asc),
  "skills": *[_type == "skill"]|order(group asc, name asc)
}`;

export function render(cv, lang = 'en') {
  const { basics: b = {}, hero = {}, about = {}, platform = {}, contact = {} } = cv;
  const m = messages[lang];
  const L = LABELS[lang];
  const skills = {};
  for (const s of cv.skills || []) (skills[s.group] ||= []).push(s.name);

  return `
<main>
<header>
<h1>${esc(b.name)} — ${esc(b.role)}</h1>
<p>${esc(hero.subheadline)}</p>
<p>${esc(b.location)}${b.workMode ? ` · ${esc(b.workMode)}` : ''}</p>
${b.availability ? `<p>${esc(b.availability)}</p>` : ''}
${Array.isArray(b.languages) && b.languages.length ? `<p>${L.languages}: ${b.languages.map((l) => `${esc(l.name)} (${esc(l.level)})`).join(', ')}</p>` : ''}
</header>
<section id="about"><h2>${esc(about.title || m['about.title'])}</h2>${(about.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}${list(about.highlights)}</section>
<section id="platform"><h2>${esc(platform.title || 'Platform & Architecture')}</h2>${list(platform.bullets)}</section>
<section id="skills"><h2>${m['skills.title']}</h2>${Object.entries(skills).map(([g, n]) => `<h3>${esc(g)}</h3>${list(n)}`).join('')}</section>
<section id="experience"><h2>${m['experience.title']}</h2>${(cv.experience || []).map((e) => `
<article><h3>${esc(e.role)} — ${esc(e.company)}</h3>
<p>${esc(e.period)}${e.location ? ` · ${esc(e.location)}` : ''}</p>${list(e.achievements)}${e.stack?.length ? `<p>${L.stack}: ${esc(e.stack.join(', '))}</p>` : ''}</article>`).join('')}</section>
<section id="projects"><h2>${m['projects.title']}</h2>${(cv.projects || []).map((p) => `
<article><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>${list(p.highlights)}${p.stack?.length ? `<p>${L.stack}: ${esc(p.stack.join(', '))}</p>` : ''}
${(p.links || []).map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(' ')}</article>`).join('')}</section>
<section id="education"><h2>${m['education.title']}</h2>${(cv.education || []).map((e) => `
<article><h3>${esc(e.title)} — ${esc(e.org)}</h3><p>${esc(e.period)}</p>${list(e.details)}</article>`).join('')}</section>
<section id="contact"><h2>${m['contact.title']}</h2><p>${esc(contact.cta)}</p>
${(cv.links || []).map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(' ')}</section>
</main>
`;
}

function inject(html, block) {
  const re = new RegExp(`${START}[\\s\\S]*?${END}`);
  return re.test(html)
    ? html.replace(re, () => block)
    : html.replace('<div id="app"></div>', () => `<div id="app">${block}</div>`);
}

function swap(html, from, to) {
  if (!html.includes(from)) throw new Error(`index.html head is missing expected text: ${from.slice(0, 60)}...`);
  return html.split(from).join(to);
}

// Derives the Spanish page from the (already prerendered) default-language page.
function buildEs(enHtml, esBlock) {
  const i = enHtml.indexOf('</head>');
  let head = enHtml.slice(0, i);
  const body = enHtml.slice(i);

  head = swap(head, '<html lang="en"', '<html lang="es"');
  head = swap(head, HEAD_TEXT.description.en, HEAD_TEXT.description.es);
  head = swap(head, HEAD_TEXT.social.en, HEAD_TEXT.social.es);
  head = swap(head, '<link rel="canonical" href="https://valanhyr.pages.dev/">', `<link rel="canonical" href="${ORIGIN}/es/">`);
  head = swap(head, '<meta property="og:url" content="https://valanhyr.pages.dev/">', `<meta property="og:url" content="${ORIGIN}/es/">`);
  head = swap(head, '<meta property="og:locale" content="en_US">', '<meta property="og:locale" content="es_ES">');
  head = swap(head, '<meta property="og:locale:alternate" content="es_ES">', '<meta property="og:locale:alternate" content="en_US">');
  // JSON-LD (ids/urls) — only the self-referencing ones, hreflang alternates stay untouched.
  head = head.replace(/"(@id|url)": "https:\/\/valanhyr\.pages\.dev\/(#\w+)?"/g, (_, k, frag) => `"${k}": "${ORIGIN}/es/${frag ?? ''}"`);

  return inject(head + body, `${START}${esBlock}${END}`);
}

async function main() {
  const url = `https://${CFG.projectId}.apicdn.sanity.io/v${CFG.apiVersion}/data/query/${CFG.dataset}?query=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sanity fetch failed: ${res.status}`);
  const { result } = await res.json();

  const enHtml = inject(readFileSync(INDEX, 'utf8'), `${START}${render(localize(result, 'en'), 'en')}${END}`);
  writeFileSync(INDEX, enHtml);

  mkdirSync(new URL('../es/', import.meta.url), { recursive: true });
  writeFileSync(ES_INDEX, buildEs(enHtml, render(localize(result, 'es'), 'es')));

  console.log('index.html and es/index.html pre-rendered.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
