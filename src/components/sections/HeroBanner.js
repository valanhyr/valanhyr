import { BaseComponent } from '../BaseComponent.js';
import { store } from '../../store/state.js';
import { t } from '../../i18n/index.js';

export class HeroBanner extends BaseComponent {
    connectedCallback() {
        this.bindState('cv', () => this.#render());
        this.#render();
    }

    #render() {
        const cv = store.state.cv;

        const name = cv?.basics?.name ?? 'Your Name';
        const role = cv?.basics?.role ?? 'Software Developer';
        const location = cv?.basics?.location ?? 'Remote';
        const status = cv?.basics?.status ?? 'Open to opportunities';

        const headline = cv?.hero?.headline ?? 'Modern web CV, built in vanilla.';
        const subheadline = cv?.hero?.subheadline ?? 'Professional, fast, accessible — without frameworks.';
        const proofs = Array.isArray(cv?.hero?.proofs) ? cv.hero.proofs : [];

        const primary = cv?.hero?.primaryCta ?? { label: 'Contact', href: '#contact' };
        const secondary = cv?.hero?.secondaryCta ?? { label: 'Download PDF', href: '#' };

        this.render(`
            <style>
                :host { 
                    display: block; 
                    padding-top: 80px; /* Offset for fixed header */
                }

                .hero {
                    margin-bottom: var(--space-xl);
                }

                .stage {
                    position: relative;
                    height: 440px;
                    background: var(--bg);
                    overflow: hidden;
                }

                .stage::after {
                    content: "";
                    position: absolute;
                    inset: 0;
                    pointer-events: none;
                    background:
                        radial-gradient(
                            120% 120% at 50% 50%,
                            transparent 0%,
                            transparent 60%,
                            var(--bg) 100%
                        ),
                        linear-gradient(
                            to bottom,
                            var(--bg) 0%,
                            transparent 14%,
                            transparent 86%,
                            var(--bg) 100%
                        );
                    background:
                        radial-gradient(
                            120% 120% at 50% 50%,
                            transparent 0%,
                            transparent 55%,
                            color-mix(in srgb, var(--bg) 85%, transparent) 78%,
                            var(--bg) 100%
                        ),
                        linear-gradient(
                            to bottom,
                            var(--bg) 0%,
                            transparent 14%,
                            transparent 86%,
                            var(--bg) 100%
                        );
                }

                particle-graph {
                    position: absolute;
                    inset: 0;
                }

                .content {
                    margin-top: 3rem;
                    display: grid;
                    gap: 1.5rem;
                    max-width: 920px;
                }

                .kicker {
                    display: flex;
                    flex-wrap: wrap;
                    gap: 0.75rem;
                }

                h1 {
                    font-family: var(--font-display);
                    font-size: clamp(2.5rem, 8vw, 5.5rem);
                    line-height: 0.95;
                    margin: 0;
                    font-weight: 800;
                    letter-spacing: -0.04em;
                    color: var(--text);
                    text-shadow: 0 0 30px rgba(0, 255, 204, 0.15);
                    max-width: 100%;
                    min-width: 0;
                    position: relative;
                }

                /* Hidden copy for measuring the real headline width (doesn't affect layout). */
                .typewriter-measure {
                    position: absolute;
                    inset: 0 auto auto 0;
                    visibility: hidden;
                    pointer-events: none;
                    white-space: nowrap;
                    padding-right: 0.1em;
                }

                /* If a long headline would overflow, tighten the scale a bit on desktop. */
                h1.is-tight {
                    font-size: clamp(2.3rem, 7vw, 5rem);
                    letter-spacing: -0.03em;
                }

                h1.is-tighter {
                    font-size: clamp(2.1rem, 6.2vw, 4.5rem);
                    letter-spacing: -0.02em;
                }

                .typewriter {
                    display: inline-block;
                    max-width: 100%;
                    width: 0;
                    overflow: hidden;
                    border-right: 4px solid var(--primary);
                    white-space: nowrap;
                    padding-right: 0.1em;
                    animation:
                        typing 3s steps(40, end) forwards,
                        blink-caret .75s step-end infinite;
                }

                /*
                  If the headline is too long for the available width, fall back
                  to wrapping (no typewriter animation) instead of overflowing.
                */
                .typewriter.is-wrapping {
                    white-space: normal;
                    overflow: visible;
                    animation: none;
                    border-right: none;
                    max-width: 100%;
                    overflow-wrap: anywhere;
                    word-break: break-word;
                    display: inline;
                }

                @keyframes typing {
                    from { width: 0 }
                    to { width: 100% }
                }

                @keyframes blink-caret {
                    from, to { border-color: transparent }
                    50% { border-color: var(--primary); }
                }

                p { 
                    margin: 0;
                    font-size: 1.25rem;
                    color: var(--text-dim);
                    max-width: 600px;
                }

                .proofs { margin: 0; padding-left: 1.25rem; display: grid; gap: 0.35rem; }
                .proofs li { font-weight: 800; }

                .lighthouse {
                    display: inline-flex;
                    align-items: center;
                    flex-wrap: wrap;
                    gap: 0.5rem 1rem;
                    margin: 0.5rem 0 0;
                    padding: 0.25rem 0 0.25rem 1rem;
                    border-left: 3px solid var(--primary);
                    font-family: var(--font-mono);
                    font-size: 0.75rem;
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.08em;
                    color: var(--text);
                    text-decoration: none;
                }
                .lighthouse:hover .meta { color: var(--text); }
                .lighthouse .score { color: var(--primary); font-size: 1rem; margin-right: 0.35rem; }
                .lighthouse .meta { color: var(--text-dim); }

                .ctaRow {
                    display: flex;
                    gap: 1rem;
                    margin-top: 1rem;
                    flex-wrap: wrap;
                }


                .identity {
                    margin-top: 2rem;
                    font-family: var(--font-mono);
                    font-weight: 700;
                    opacity: 0.6;
                    font-size: 0.9rem;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                }

                @media (max-width: 768px) {
                    .stage { height: 340px; }
                    h1 { font-size: clamp(2rem, 10vw, 3.5rem); }
                    .content { margin-top: 2rem; }
                    .typewriter {
                        white-space: normal;
                        border-right: none;
                        animation: none;
                        max-width: 100%;
                        overflow: visible;
                        overflow-wrap: anywhere;
                        word-break: break-word;
                        display: inline;
                    }
                }
                @media (max-width: 480px) {
                    .stage { height: 280px; }
                }
            </style>

            <section class="hero">
                <div class="stage" role="img" aria-label="${t('hero.stageLabel')}">
                    <particle-graph></particle-graph>
                </div>

                <div class="content">
                    <div class="kicker">
                        <ui-tag variant="primary">${status}</ui-tag>
                        <ui-tag>${role}</ui-tag>
                        <ui-tag>${location}</ui-tag>
                    </div>

                    <h1>
                        <span class="typewriter">${headline}</span>
                        <span class="typewriter-measure" aria-hidden="true">${headline}</span>
                    </h1>
                    <p>${subheadline}</p>
                    ${proofs.length ? `
  <ul class="proofs">
    ${proofs.slice(0, 3).map(p => `<li>${p}</li>`).join('')}
  </ul>
` : ''}

                    <a class="lighthouse" href="https://pagespeed.web.dev/analysis?url=https%3A%2F%2Fvalanhyr.pages.dev%2F" target="_blank" rel="noopener" aria-label="${t('hero.lighthouseLabel')}">
                        <span><span class="score">100</span>${t('hero.performance')}</span>
                        <span><span class="score">100</span>${t('hero.a11y')}</span>
                        <span><span class="score">100</span>${t('hero.bestPractices')}</span>
                        <span><span class="score">100</span>SEO</span>
                        <span class="meta">LCP 0.5s &middot; TBT 0ms &middot; CLS 0</span>
                    </a>

                    <div class="ctaRow">
                        <ui-button variant="primary" href="${primary.href}">${primary.label}</ui-button>
                        <ui-button href="${secondary.href}">${secondary.label}</ui-button>
                        <ui-button href="/Francisco-Raya-CV.pdf" download="Francisco-Raya-CV.pdf">${t('hero.downloadCv')}</ui-button>
                    </div>

                    <div class="identity">${name} // SYSTEM.PROTO</div>
                </div>
            </section>
        `);

        // Avoid horizontal overflow for long headlines on wide screens.
        // Re-check after layout/fonts to prevent late overflow once web fonts load.
        const updateTypewriterWrapping = () => {
            try {
                const sr = this.shadowRoot;
                if (!sr || typeof sr.querySelector !== 'function') return;

                const h1 = sr.querySelector('h1');
                const tw = sr.querySelector('.typewriter');
                const measure = sr.querySelector('.typewriter-measure');
                if (!h1 || !tw || !tw.classList || !h1.classList || !measure) return;

                const getH1Width = () => (typeof h1.getBoundingClientRect === 'function'
                    ? h1.getBoundingClientRect().width
                    : h1.clientWidth);

                const overflows = () => {
                    const w = getH1Width();
                    const textW = measure.scrollWidth;
                    return w ? (textW > w + 1) : false;
                };

                tw.classList.remove('is-wrapping');
                h1.classList.remove('is-tight', 'is-tighter');

                // Try keeping a single-line typewriter by tightening scale a bit.
                if (overflows()) h1.classList.add('is-tight');
                if (overflows()) h1.classList.add('is-tighter');

                // If it still doesn't fit, fall back to wrapping (no animation).
                if (overflows()) {
                    h1.classList.remove('is-tight', 'is-tighter');
                    tw.classList.add('is-wrapping');
                }
            } catch (err) {
                console.warn('[HeroBanner] Failed to compute typewriter wrapping.', err);
            }
        };

        updateTypewriterWrapping();
        if (typeof requestAnimationFrame === 'function') {
            requestAnimationFrame(updateTypewriterWrapping);
        }
        if (typeof setTimeout === 'function') {
            setTimeout(updateTypewriterWrapping, 0);
        }
        if (typeof document !== 'undefined' && document.fonts?.ready) {
            document.fonts.ready
                .then(updateTypewriterWrapping)
                .catch((err) => console.warn('[HeroBanner] document.fonts.ready failed.', err));
        }
    }
}

customElements.define('hero-banner', HeroBanner);
