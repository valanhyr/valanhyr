// src/components/views/HomeView.js
import { BaseComponent } from '../BaseComponent.js';
import '../layout/AppFooter.js';

export class HomeView extends BaseComponent {
    connectedCallback() {
        this.#render();
        this.#setupRevealObserver();
    }

    #render() {
        this.render(`
            <style>
                :host { display: block; }
                main.content-sections {
                    max-width: 1100px;
                    margin: 0 auto;
                    display: grid;
                    gap: 5rem; /* Espacio equilibrado entre secciones */
                    padding-top: 0;
                    padding-bottom: 4rem;
                }

                @media (max-width: 768px) {
                    main {
                        gap: var(--space-lg);
                    }
                }

                /* Anchor targets rendered here need their own scroll offset. */
                cv-about,
                cv-platform,
                cv-skills,
                cv-experience,
                cv-projects,
                cv-education,
                cv-contact {
                    scroll-margin-top: 96px;
                }

                .reveal-hidden {
                    opacity: 0;
                    transform: translateY(40px);
                    transition: opacity 0.8s var(--ease), transform 0.8s var(--ease);
                    will-change: opacity, transform;
                }

                .reveal-visible {
                    opacity: 1;
                    transform: translateY(0);
                }

                .reveal-visible ui-card {
                    animation: reveal-box 0.8s var(--ease) both;
                }

                @keyframes reveal-box {
                    from {
                        opacity: 0;
                        transform: translateY(20px) scale(0.98);
                        filter: brightness(2);
                    }
                    to {
                        opacity: 1;
                        transform: translateY(0) scale(1);
                        filter: brightness(1);
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .reveal-hidden {
                        transition: none;
                        opacity: 1;
                        transform: none;
                    }
                }
            </style>

            <main id="top" class="content-sections">
                <hero-banner></hero-banner>
                <cv-about id="about" class="reveal-hidden"></cv-about>
                <cv-platform id="platform" class="reveal-hidden"></cv-platform>
                <cv-skills id="skills" class="reveal-hidden"></cv-skills>
                <cv-experience id="experience" class="reveal-hidden"></cv-experience>
                <cv-projects id="projects" class="reveal-hidden"></cv-projects>
                <cv-education id="education" class="reveal-hidden"></cv-education>
                <cv-contact id="contact" class="reveal-hidden"></cv-contact>
                <app-footer></app-footer>
            </main>
        `);
    }

    #setupRevealObserver() {
        const options = {
            root: null,
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        };

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('reveal-visible');
                    // Una vez revelado, dejamos de observar para ahorrar recursos
                    observer.unobserve(entry.target);
                }
            });
        }, options);

        // Observamos todas las secciones con la clase reveal-hidden
        const sections = this.shadowRoot.querySelectorAll('.reveal-hidden');
        sections.forEach(section => observer.observe(section));
    }
}
customElements.define('home-view', HomeView);
