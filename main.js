import './src/components/layout/AppNavbar.js';
import './src/components/views/HomeView.js';

import './src/components/ui/UiButton.js';
import './src/components/ui/UiCard.js';
import './src/components/ui/UiTag.js';

import './src/components/graph/ParticleGraph.js';
import './src/components/sections/HeroBanner.js';
import './src/components/sections/CvAbout.js';
import './src/components/sections/CvPlatform.js';
import './src/components/sections/CvSkills.js';
import './src/components/sections/CvExperience.js';
import './src/components/sections/CvProjects.js';
import './src/components/sections/CvEducation.js';
import './src/components/sections/CvContact.js';

import { loadCv } from './src/store/loadCv.js';
import { store } from './src/store/state.js';
import { langFromPath } from './src/i18n/index.js';
import { registerWebMcp } from './src/services/webmcp.js';

const app = document.getElementById('app');

async function init() {
    const lang = langFromPath(globalThis.location?.pathname);
    store.state.lang = lang;
    document.documentElement.lang = lang;

    // Load data early so header/hero can render from JSON.
    const cv = await loadCv(lang);
    updateStructuredData(cv);
    registerWebMcp(cv);

    app.innerHTML = `
        <div id="custom-cursor"></div>
        <app-navbar></app-navbar>
        <home-view></home-view>
    `;

    initCursor();
    initHashNavigation();
}

function updateStructuredData(cv) {
    try {
        const doc = globalThis.document;
        if (!doc) return;

        const el = doc.getElementById('structured-data');
        if (!el) return;

        const canonical = doc.querySelector('link[rel="canonical"]')?.href
            || (globalThis.location ? `${globalThis.location.origin}${globalThis.location.pathname}` : '');

        const baseUrl = String(canonical || '').replace(/#.*$/, '');
        if (!baseUrl) return;

        const description = doc.querySelector('meta[name="description"]')?.getAttribute('content') || undefined;

        const name = cv?.basics?.name && cv.basics.name !== 'Your Name'
            ? cv.basics.name
            : (doc.title || 'CV');

        const jobTitle = cv?.basics?.role || undefined;

        const sameAs = Array.isArray(cv?.links)
            ? cv.links.map(l => String(l?.href || '')).filter(h => /^https?:\/\//i.test(h))
            : [];

        const emailHref = cv?.contact?.email
            ? `mailto:${cv.contact.email}`
            : (Array.isArray(cv?.links)
                ? cv.links.map(l => String(l?.href || '')).find(h => /^mailto:/i.test(h))
                : null);

        const current = Array.isArray(cv?.experience)
            ? (cv.experience.find(e => !e?.endDate) || cv.experience[0])
            : null;
        const companyName = current?.company || undefined;
        const knowsAbout = Array.isArray(cv?.skills)
            ? [...new Set(cv.skills.map(s => s?.name).filter(Boolean))]
            : [];
        const alumniOf = Array.isArray(cv?.education)
            ? [...new Set(cv.education.map(e => e?.org).filter(Boolean))]
                .map(n => ({ '@type': 'EducationalOrganization', name: n }))
            : [];
        const knowsLanguage = Array.isArray(cv?.basics?.languages)
            ? cv.basics.languages.map(l => l?.code).filter(Boolean)
            : [];
        const [locality, country] = String(cv?.basics?.location || '').split(',').map(s => s.trim());

        const jsonLd = {
            '@context': 'https://schema.org',
            '@graph': [
                {
                    '@type': 'Person',
                    '@id': `${baseUrl}#person`,
                    name,
                    ...(jobTitle ? { jobTitle } : {}),
                    url: baseUrl,
                    ...(description ? { description } : {}),
                    ...(emailHref ? { email: emailHref } : {}),
                    ...(sameAs.length ? { sameAs } : {}),
                    ...(companyName ? { worksFor: { '@type': 'Organization', name: companyName } } : {}),
                    ...(knowsAbout.length ? { knowsAbout } : {}),
                    ...(alumniOf.length ? { alumniOf } : {}),
                    ...(knowsLanguage.length ? { knowsLanguage } : {}),
                    ...(locality ? { address: { '@type': 'PostalAddress', addressLocality: locality, ...(country ? { addressCountry: country } : {}) } } : {}),
                    mainEntityOfPage: { '@id': `${baseUrl}#webpage` }
                },
                {
                    '@type': 'ProfilePage',
                    '@id': `${baseUrl}#webpage`,
                    url: baseUrl,
                    name: doc.title || name,
                    ...(description ? { description } : {}),
                    isPartOf: { '@id': `${baseUrl}#website` },
                    about: { '@id': `${baseUrl}#person` }
                },
                {
                    '@type': 'WebSite',
                    '@id': `${baseUrl}#website`,
                    url: baseUrl,
                    name: doc.title || name,
                    ...(description ? { description } : {}),
                    publisher: { '@id': `${baseUrl}#person` }
                }
            ]
        };

        el.textContent = JSON.stringify(jsonLd, null, 2);
    } catch (err) {
        console.warn('[structured-data] Failed to update JSON-LD from CV data.', err);
    }
}

function initCursor() {
    const cursor = document.getElementById('custom-cursor');
    if (!cursor) return;

    window.addEventListener('mousemove', (e) => {
        cursor.style.left = e.clientX + 'px';
        cursor.style.top = e.clientY + 'px';
    });

    // Reactive interaction for all interactive elements
    document.addEventListener('mouseover', (e) => {
        const target = e.target;
        const isInteractive = 
            target.closest('ui-button') || 
            target.closest('a') || 
            target.closest('button') || 
            target.closest('input') ||
            (target.closest('ui-card') && target.closest('ui-card').hasAttribute('interactive'));
        
        if (isInteractive) {
            document.body.classList.add('cursor-hover');
        }
    });

    document.addEventListener('mouseout', (e) => {
        document.body.classList.remove('cursor-hover');
    });
}


function initHashNavigation() {
    const scrollToHash = () => {
        const hash = globalThis.location?.hash;
        if (!hash || hash.length <= 1) return;
        const id = hash.slice(1);
        const home = globalThis.document?.querySelector?.('home-view');
        const target = globalThis.document?.getElementById?.(id)
            || home?.shadowRoot?.getElementById?.(id)
            || home?.shadowRoot?.querySelector?.('#' + id);
        if (target) {
            target.scrollIntoView?.({ behavior: 'smooth', block: 'start' });
        }
    };

    if (globalThis.location?.hash) {
        setTimeout(scrollToHash, 150);
    }

    globalThis.addEventListener?.('hashchange', scrollToHash);
}

init();
