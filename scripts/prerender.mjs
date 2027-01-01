// Zero-dependency pre-render: fetches CV content from Sanity and writes static,
// semantic HTML into index.html between the PRERENDER markers inside #app.
// main.js replaces #app content once JS runs, so this only serves crawlers/ATS without JS.
// Usage: node scripts/prerender.mjs
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const INDEX = fileURLToPath(new URL('../index.html', import.meta.url));
const CFG = { projectId: 'hlfbx6im', dataset: 'production', apiVersion: '2024-01-01' };
const START = '<!-- PRERENDER:START -->';
const END = '<!-- PRERENDER:END -->';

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

export function render(cv) {
  const { basics: b = {}, hero = {}, about = {}, platform = {}, contact = {} } = cv;
  const skills = {};
  for (const s of cv.skills || []) (skills[s.group] ||= []).push(s.name);

  return `
<main>
<header>
<h1>${esc(b.name)} — ${esc(b.role)}</h1>
<p>${esc(hero.subheadline)}</p>
<p>${esc(b.location)}${b.workMode ? ` · ${esc(b.workMode)}` : ''}</p>
${b.availability ? `<p>${esc(b.availability)}</p>` : ''}
${Array.isArray(b.languages) && b.languages.length ? `<p>Languages: ${b.languages.map((l) => `${esc(l.name)} (${esc(l.level)})`).join(', ')}</p>` : ''}
</header>
<section id="about"><h2>About</h2>${(about.paragraphs || []).map((p) => `<p>${esc(p)}</p>`).join('')}${list(about.highlights)}</section>
<section id="platform"><h2>${esc(platform.title || 'Platform & Architecture')}</h2>${list(platform.bullets)}</section>
<section id="skills"><h2>Skills</h2>${Object.entries(skills).map(([g, n]) => `<h3>${esc(g)}</h3>${list(n)}`).join('')}</section>
<section id="experience"><h2>Experience</h2>${(cv.experience || []).map((e) => `
<article><h3>${esc(e.role)} — ${esc(e.company)}</h3>
<p>${esc(e.period)}${e.location ? ` · ${esc(e.location)}` : ''}</p>${list(e.achievements)}${e.stack?.length ? `<p>Stack: ${esc(e.stack.join(', '))}</p>` : ''}</article>`).join('')}</section>
<section id="projects"><h2>Projects</h2>${(cv.projects || []).map((p) => `
<article><h3>${esc(p.name)}</h3><p>${esc(p.description)}</p>${list(p.highlights)}${p.stack?.length ? `<p>Stack: ${esc(p.stack.join(', '))}</p>` : ''}
${(p.links || []).map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(' ')}</article>`).join('')}</section>
<section id="education"><h2>Education</h2>${(cv.education || []).map((e) => `
<article><h3>${esc(e.title)} — ${esc(e.org)}</h3><p>${esc(e.period)}</p>${list(e.details)}</article>`).join('')}</section>
<section id="contact"><h2>Contact</h2><p>${esc(contact.cta)}</p>
${(cv.links || []).map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join(' ')}</section>
</main>
`;
}

async function main() {
  const url = `https://${CFG.projectId}.apicdn.sanity.io/v${CFG.apiVersion}/data/query/${CFG.dataset}?query=${encodeURIComponent(query)}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Sanity fetch failed: ${res.status}`);
  const { result } = await res.json();

  const html = readFileSync(INDEX, 'utf8');
  const block = `${START}${render(result)}${END}`;
  const re = new RegExp(`${START}[\\s\\S]*?${END}`);
  const next = re.test(html)
    ? html.replace(re, () => block)
    : html.replace('<div id="app"></div>', () => `<div id="app">${block}</div>`);
  writeFileSync(INDEX, next);
  console.log('index.html pre-rendered.');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) await main();
