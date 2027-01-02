import { BaseComponent } from '../BaseComponent.js';
import { store } from '../../store/state.js';
import { t } from '../../i18n/index.js';

export class CvAbout extends BaseComponent {
    connectedCallback() {
        this.bindState('cv', (cv) => this.#onCvUpdate(cv));
        this.#onCvUpdate(store.state.cv);
    }

    #onCvUpdate(cv) {
        if (!cv) {
            this.showSkeleton('<div class="skeleton" style="height: 200px;"></div>');
            return;
        }

        const data = cv.about;
        if (!data || Object.keys(data).length === 0) {
            this.#renderEmpty();
            return;
        }

        this.#render(data);
    }

    #renderEmpty() {
        this.render(`
            <style>
                .empty { padding: 2rem; text-align: center; opacity: 0.5; font-family: var(--font-mono); }
            </style>
            <ui-card>
                <div class="empty">BIO_NOT_FOUND_IN_SYSTEM</div>
            </ui-card>
        `);
    }

    #render(data = {}) {
        const title = data.title ?? t('about.title');
        const paragraphs = Array.isArray(data.paragraphs) ? data.paragraphs : [
            'Write a short summary about your profile, values, and what you enjoy building.',
            'Keep it clear, specific, and impact-focused.'
        ];

        const highlights = Array.isArray(data.highlights) ? data.highlights : [
            'Performance-first mindset',
            'Accessibility by default',
            'Clean architecture, zero-fluff code'
        ];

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
                h2 {
                    margin: 0;
                    font-size: 1.4rem;
                    letter-spacing: 0.02em;
                    text-transform: uppercase;
                }
                .hint {
                    font-family: monospace;
                    font-weight: 800;
                    opacity: 0.75;
                }
                .grid {
                    display: grid;
                    grid-template-columns: 1.35fr 1fr;
                    gap: var(--space-lg);
                }
                p { margin: 0 0 var(--space-sm) 0; }
                ul {
                    margin: 0;
                    padding-left: 1.25rem;
                    display: grid;
                    gap: 0.35rem;
                }
                li { font-weight: 700; }
                @media (max-width: 768px) {
                    .grid { grid-template-columns: 1fr; }
                }
            </style>

            <section id="about" aria-label="${title}">
                <div class="top">
                    <h2>${title}</h2>
                    <div class="hint">${t('about.hint')}</div>
                </div>

                <div class="grid">
                    <div>
                        ${paragraphs.map(p => `<p>${p}</p>`).join('')}
                    </div>
                    <div>
                        <ui-card>
                            <ul>
                                ${highlights.map(h => `<li>${h}</li>`).join('')}
                            </ul>
                        </ui-card>
                    </div>
                </div>
            </section>
        `);
    }
}

customElements.define('cv-about', CvAbout);
