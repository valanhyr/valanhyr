import { store } from './state.js';
import { SanityService } from '../services/SanityService.js';
import { localize } from '../i18n/index.js';

const LOCAL_CV_PATH = '/src/store/cv.json';

async function loadLocalCv() {
    const res = await fetch(LOCAL_CV_PATH, { cache: 'no-cache' });
    if (!res.ok) throw new Error(`Failed to load cv.json: ${res.status}`);
    const docs = await res.json();
    return normalizeCvDocs(docs);
}

function normalizeProjects(projects) {
    if (!Array.isArray(projects)) return [];
    return projects.map(p => {
        let imageUrl = p.imageUrl || null;
        if (!imageUrl && p.mainImage) {
            imageUrl = SanityService.urlFor(p.mainImage).width(400).url();
        }
        return { ...p, imageUrl };
    });
}

function normalizeCvDocs(docs) {
    const source = Array.isArray(docs) ? docs : [];
    const byType = (t) => source.filter(d => d?._type === t);
    const byOrder = (t) => byType(t).sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const first = (t) => byType(t)[0] || null;

    return {
        basics: first('basics'),
        hero: first('hero'),
        platform: first('platform'),
        about: first('about'),
        contact: first('contact'),
        navigation: byOrder('navItem'),
        links: byOrder('link'),
        education: byOrder('education'),
        experience: byOrder('experience'),
        projects: normalizeProjects(byOrder('project')),
        skills: byType('skill'),
        // Used by ParticleGraph: expects cv.graph.palette / cv.graph.groups.
        graph: first('graphSettings')
    };
}

/**
 * Loads CV content and stores it in store.state.cv.
 *
 * - If window.__SANITY__ is configured, fetches from real Sanity.
 * - Otherwise falls back to src/store/cv.json.
 * - Localized fields ({ en, es }) are resolved to `lang` (defaults to store.state.lang).
 *
 * Kept out of component connectedCallback() so Node tests can import components without IO.
 */
export async function loadCv(lang = store.state.lang) {
    try {
        let cv;

        if (SanityService.isConfigured()) {
            const query = `{
  "basics": *[_type == "basics"][0],
  "hero": *[_type == "hero"][0],
  "platform": *[_type == "platform"][0],
  "about": *[_type == "about"][0],
  "contact": *[_type == "contact"][0],
  "navigation": *[_type == "navItem"]|order(order asc, _id asc),
  "links": *[_type == "link"]|order(order asc, _id asc),
  "education": *[_type == "education"]|order(order asc, _id asc),
  "experience": *[_type == "experience"]|order(order asc, _id asc),
  "projects": *[_type == "project"]|order(order asc, _id asc),
  "skills": *[_type == "skill"]|order(group asc, name asc),
  "graph": *[_type == "graphSettings"][0]
}`;
            try {
                cv = await SanityService.fetch(query);
                if (cv?.projects) {
                    cv.projects = normalizeProjects(cv.projects);
                }
            } catch (err) {
                console.warn('[loadCv] Sanity fetch failed, falling back to local cv.json.', err);
                cv = await loadLocalCv();
            }
        } else {
            cv = await loadLocalCv();
        }

        cv = localize(cv, lang);

        store.state.cv = cv;
        return cv;
    } catch (err) {
        console.error('[loadCv] Failed to load CV from both Sanity and local source.', err);
        store.state.cv = null;
        return null;
    }
}
