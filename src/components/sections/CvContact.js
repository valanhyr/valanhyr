import { BaseComponent } from '../BaseComponent.js';
import { store } from '../../store/state.js';
import { t } from '../../i18n/index.js';

export class CvContact extends BaseComponent {
    connectedCallback() {
        this.bindState('cv', () => this.#render());
        this.#render();
    }

    #render() {
        const cv = store.state.cv;
        const contact = cv?.contact ?? {};

        const email = contact.email ?? cv?.links?.find(l => String(l?.label).toLowerCase() === 'email')?.href?.replace('mailto:', '') ?? 'you@example.com';
        const cta = contact.cta ?? 'Let’s build something great.';

        this.render(`
            <style>
                :host { display: block; }
                section { scroll-margin-top: 96px; }
                .top {
                    display: flex;
                    align-items: baseline;
                    justify-content: space-between;
                    gap: var(--space-md);
                    flex-wrap: wrap;
                    margin-bottom: var(--space-md);
                }
                h2 { margin: 0; font-size: 1.4rem; letter-spacing: 0.02em; text-transform: uppercase; }
                .hint { font-family: monospace; font-weight: 800; opacity: 0.75; }
                .grid {
                    display: grid;
                    grid-template-columns: 1fr 1fr;
                    gap: 1.5rem;
                    align-items: stretch;
                }
                .stack {
                    display: flex;
                    flex-direction: column;
                    gap: 1.25rem;
                    height: 100%;
                }
                .cta { 
                    font-family: var(--font-display);
                    font-weight: 800; 
                    font-size: 1.5rem; 
                    line-height: 1.1;
                    color: var(--primary);
                }
                .label {
                    font-family: var(--font-mono);
                    font-size: 0.75rem;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                    opacity: 0.5;
                    margin-bottom: 0.25rem;
                }
                .email-val {
                    font-family: var(--font-mono);
                    font-weight: 700;
                    font-size: 1rem;
                    color: var(--text);
                }
                .row { 
                    display: flex; 
                    gap: 0.75rem; 
                    flex-wrap: wrap; 
                    margin-top: auto; 
                }
                @media (max-width: 768px) { 
                    .grid { grid-template-columns: 1fr; } 
                }
            </style>

            <section id="contact" aria-label="${t('contact.title')}">
                <div class="top">
                    <h2>${t('contact.title')}</h2>
                    <div class="hint">${t('contact.hint')}</div>
                </div>

                <div class="grid">
                    <ui-card surface="2">
                        <div class="stack">
                            <div class="cta">${cta}</div>
                            <div>
                                <div class="label">${t('contact.primaryChannel')}</div>
                                <div class="email-val">${email}</div>
                            </div>
                            <div class="row">
                                <ui-button variant="primary" href="mailto:${email}" target="_blank" rel="noopener noreferrer">${t('contact.send')}</ui-button>
                                <ui-button href="/Francisco-Raya-CV.pdf" download="Francisco-Raya-CV.pdf">${t('hero.downloadCv')}</ui-button>
                            </div>
                        </div>
                    </ui-card>
                    
                    <ui-card surface="2">
                        <div class="stack">
                            <div>
                                <div class="label">${t('contact.links')}</div>
                                <div class="row" style="margin-top: 0.5rem;">
                                    ${(Array.isArray(cv?.links) ? cv.links : []).slice(0, 4).map(l => {
                                        const rawHref = String(l?.href || '');
                                        const isEmail = String(l?.label || '').toLowerCase() === 'email' || (rawHref.includes('@') && !rawHref.startsWith('http'));
                                        const href = isEmail && !rawHref.startsWith('mailto:') ? `mailto:${rawHref}` : rawHref;
                                        const isExternal = /^(https?:|mailto:)/i.test(href);
                                        return `<ui-button href="${href}"${isExternal ? ' target="_blank" rel="noopener noreferrer"' : ''}>${l?.label || ''}</ui-button>`;
                                    }).join('')}
                                </div>
                            </div>
                            ${cv?.basics?.workMode || cv?.basics?.availability ? `
                            <div>
                                <div class="label">${t('contact.workPreferences')}</div>
                                ${cv.basics.workMode ? `<div class="email-val">${cv.basics.workMode}</div>` : ''}
                                ${cv.basics.availability ? `<div style="opacity:0.75; font-size:0.9rem; margin-top:0.25rem;">${cv.basics.availability}</div>` : ''}
                            </div>` : ''}
                            ${Array.isArray(cv?.basics?.languages) && cv.basics.languages.length ? `
                            <div>
                                <div class="label">${t('contact.languages')}</div>
                                <div style="font-size:0.9rem;">${cv.basics.languages.map(l => `${l.name} (${l.level})`).join(' · ')}</div>
                            </div>` : ''}
                            <div style="margin-top: auto; opacity: 0.4; font-size: 0.8rem; font-family: var(--font-mono);">
                                SYSTEM.STATUS: READY<br>
                                LOCATION: ${cv?.basics?.location ?? 'REMOTE'}
                            </div>
                        </div>
                    </ui-card>
                </div>
            </section>
        `);
    }
}

customElements.define('cv-contact', CvContact);
