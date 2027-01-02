import { BaseComponent } from '../BaseComponent.js';
import { store } from '../../store/state.js';
import { t, pathForLang, SUPPORTED_LANGS } from '../../i18n/index.js';

export class AppNavbar extends BaseComponent {
    constructor() {
        super();
        this._menuOpen = false;
        this._theme = 'light';
        this._nav = [];
        this._activeId = '';
        this._io = null;

        this._onClick = null;
        this._onChange = null;
        this._onKeyDown = null;
    }

    connectedCallback() {
        this.#initTheme();

        this._onClick = (ev) => {
            const btn = ev.target?.closest?.('button');
            if (btn?.classList?.contains('menuBtn')) {
                ev.preventDefault();
                this.#toggleMenu();
                return;
            }
            if (btn?.classList?.contains('closeBtn')) {
                ev.preventDefault();
                this.#closeMenu();
                return;
            }

            // Click outside drawer closes (backdrop).
            const backdrop = ev.target?.classList?.contains?.('backdrop') ? ev.target : null;
            if (backdrop) {
                this.#closeMenu();
                return;
            }

            const a = ev.target?.closest?.('a');
            if (!a) return;

            const href = a.getAttribute('href') || '';
            if (!href.startsWith('#') || href === '#') return;

            const id = href.slice(1);

            // Anchors don't work across Shadow DOM boundaries. Scroll manually.
            const home = globalThis.document?.querySelector?.('home-view');
            const target = globalThis.document?.getElementById?.(id)
                || home?.shadowRoot?.getElementById?.(id)
                || home?.shadowRoot?.querySelector?.(`#${id}`);

            if (!target) return;

            ev.preventDefault();
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
            globalThis.history?.replaceState?.(null, '', href);
            this.#closeMenu();
        };

        this._onChange = (ev) => {
            const input = ev.target?.closest?.('input[data-theme-toggle]');
            if (!input) return;
            this.#setTheme(input.checked ? 'dark' : 'light');
        };

        this._onKeyDown = (ev) => {
            if (ev.key === 'Escape') this.#closeMenu();
        };

        // In tests, shadowRoot is a minimal mock. Guard DOM APIs.
        this.shadowRoot?.addEventListener?.('click', this._onClick);
        this.shadowRoot?.addEventListener?.('change', this._onChange);
        globalThis.addEventListener?.('keydown', this._onKeyDown);

        this.bindState('cv', () => this.#render());
        this.#render();
    }

    disconnectedCallback() {
        super.disconnectedCallback?.();
        this.shadowRoot?.removeEventListener?.('click', this._onClick);
        this.shadowRoot?.removeEventListener?.('change', this._onChange);
        globalThis.removeEventListener?.('keydown', this._onKeyDown);
        this._onClick = null;
        this._onChange = null;
        this._onKeyDown = null;

        this._io?.disconnect?.();
        this._io = null;

        // Ensure scroll isn't stuck if the component is removed.
        if (this._menuOpen) {
            this._menuOpen = false;
            if (globalThis.document?.body) globalThis.document.body.style.overflow = '';
        }
    }

    #setupScrollSpy() {
        if (!globalThis.document?.querySelector) return;
        if (!globalThis.IntersectionObserver) return;

        const home = globalThis.document.querySelector('home-view');
        const homeRoot = home?.shadowRoot;
        if (!homeRoot?.getElementById) return;

        const nav = Array.isArray(this._nav) ? this._nav : [];
        const ids = nav
            .map(i => String(i?.href || ''))
            .filter(h => h.startsWith('#') && h.length > 1)
            .map(h => h.slice(1));

        const uniqueIds = [...new Set(ids)];
        if (!uniqueIds.length) return;

        const targets = uniqueIds
            .map(id => ({ id, el: globalThis.document.getElementById?.(id) || homeRoot.getElementById(id) }))
            .filter(x => x.el);

        if (!targets.length) return;

        this._io?.disconnect?.();

        this._io = new IntersectionObserver((entries) => {
            const visible = entries
                .filter(e => e.isIntersecting)
                .map(e => ({
                    id: targets.find(t => t.el === e.target)?.id,
                    top: e.boundingClientRect.top,
                    ratio: e.intersectionRatio
                }))
                .filter(v => v.id);

            if (!visible.length) return;

            visible.sort((a, b) => Math.abs(a.top) - Math.abs(b.top) || b.ratio - a.ratio);
            this.#setActiveId(visible[0].id);
        }, {
            root: null,
            threshold: [0.01, 0.1, 0.25, 0.5],
            rootMargin: '-35% 0px -55% 0px'
        });

        for (const t of targets) this._io.observe(t.el);
    }

    #setActiveId(id) {
        if (!id) return;
        if (this._activeId === id) return;
        this._activeId = id;

        const links = this.shadowRoot?.querySelectorAll?.('a[href^="#"]');
        if (!links) return;

        for (const a of links) {
            const href = a.getAttribute?.('href') || '';
            const isActive = href === `#${id}`;
            if (isActive) a.setAttribute?.('data-active', 'true');
            else a.removeAttribute?.('data-active');
        }
    }

    #openMenu() {
        if (this._menuOpen) return;
        this._menuOpen = true;
        if (globalThis.document?.body) globalThis.document.body.style.overflow = 'hidden';
        this.#render();
    }

    #closeMenu() {
        if (!this._menuOpen) return;
        this._menuOpen = false;
        if (globalThis.document?.body) globalThis.document.body.style.overflow = '';
        this.#render();
    }

    #toggleMenu() {
        if (this._menuOpen) this.#closeMenu();
        else this.#openMenu();
    }

    #initTheme() {
        const docEl = globalThis.document?.documentElement;
        if (!docEl) return;

        const stored = globalThis.localStorage?.getItem?.('theme');
        const prefersDark = !!globalThis.matchMedia?.('(prefers-color-scheme: dark)')?.matches;

        const theme = stored || (prefersDark ? 'dark' : 'light');
        this._theme = theme;

        docEl.setAttribute('data-theme', theme);
    }

    #setTheme(theme) {
        const docEl = globalThis.document?.documentElement;
        if (!docEl) return;

        // System Reboot Trigger
        document.body.classList.add('rebooting');
        
        globalThis.setTimeout(() => {
            docEl.setAttribute('data-theme', theme);
            
            globalThis.localStorage?.setItem?.('theme', theme);
            this._theme = theme;
            this.#render();

            globalThis.setTimeout(() => {
                document.body.classList.remove('rebooting');
            }, 200);
        }, 200);
    }

    #render() {
        const cv = store.state.cv;

        const brand = cv?.basics?.name ?? 'CV.SYS';
        const role = cv?.basics?.role ?? 'Software Developer';
        const nav = Array.isArray(cv?.navigation) && cv.navigation.length
            ? cv.navigation
            : [
                { label: t('nav.home'), href: '#top' },
                { label: t('nav.about'), href: '#about' },
                { label: t('nav.skills'), href: '#skills' },
                { label: t('nav.experience'), href: '#experience' },
                { label: t('nav.projects'), href: '#projects' },
                { label: t('nav.education'), href: '#education' },
                { label: t('nav.contact'), href: '#contact' }
            ];

        const menuOpen = this._menuOpen;
        const themeIsDark = this._theme === 'dark';
        const otherLang = SUPPORTED_LANGS.find(l => l !== store.state.lang) ?? 'en';

        this._nav = nav;

        const themeToggle = `
            <label class="themeToggle" title="${t('ui.toggleDark')}">
                <input data-theme-toggle type="checkbox" ${themeIsDark ? 'checked' : ''} aria-label="${t('ui.toggleDark')}" />
                <span class="toggleText">${t('ui.dark')}</span>
            </label>
        `;

        const themeToggleCompact = `
            <label class="themeToggle compact" title="${t('ui.toggleDark')}">
                <input data-theme-toggle type="checkbox" ${themeIsDark ? 'checked' : ''} aria-label="${t('ui.toggleDark')}" />
                <span class="toggleText">${t('ui.dark')}</span>
            </label>
        `;

        this.render(`
            <style>
                header {
                    position: fixed;
                    top: 0;
                    left: 0;
                    width: 100%;
                    z-index: 1000;
                    background: var(--glass-bg);
                    backdrop-filter: blur(var(--glass-blur));
                    -webkit-backdrop-filter: blur(var(--glass-blur));
                    border-bottom: 1px solid var(--glass-border);
                }

                .wrap {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    gap: var(--space-sm);
                    padding: 0.75rem 1rem;
                    max-width: 1200px;
                    margin: 0 auto;
                }

                .brand {
                    display: grid;
                    gap: 0.1rem;
                    min-width: 0;
                    flex-shrink: 1;
                }

                .brand .name {
                    font-family: var(--font-display);
                    font-size: clamp(1rem, 4vw, 1.4rem);
                    font-weight: 800;
                    letter-spacing: -0.02em;
                    text-transform: uppercase;
                    color: var(--primary);
                    white-space: nowrap;
                    overflow: hidden;
                    text-overflow: ellipsis;
                }

                .brand .role {
                    font-family: var(--font-mono);
                    font-weight: 700;
                    opacity: 0.5;
                    font-size: 0.7rem;
                    letter-spacing: 0.1em;
                    text-transform: uppercase;
                }

                .actions {
                    display: flex;
                    align-items: center;
                    justify-content: flex-end;
                    gap: 1.5rem;
                }

                .desktopNav {
                    display: flex;
                    gap: 0.25rem;
                    align-items: center;
                }

                a {
                    text-decoration: none;
                    color: var(--text-dim);
                    padding: 0.5rem 1rem;
                    border-radius: var(--radius);
                    font-family: var(--font-mono);
                    font-weight: 700;
                    font-size: 0.85rem;
                    text-transform: uppercase;
                    transition: all var(--dur) var(--ease);
                }

                a:hover {
                    background: rgba(0, 255, 204, 0.05);
                    color: var(--primary);
                }

                a:focus-visible { 
                    outline: 2px solid var(--primary); 
                    outline-offset: 4px; 
                }

                a[data-active="true"] {
                    color: var(--primary);
                    background: rgba(0, 255, 204, 0.1);
                    box-shadow: 0 0 15px rgba(0, 255, 204, 0.1);
                }

                .langSwitch {
                    border: 1px solid var(--glass-border);
                    padding: 0.35rem 0.7rem;
                    font-size: 0.75rem;
                    letter-spacing: 0.08em;
                }

                .themeToggle {
                    display: inline-flex;
                    align-items: center;
                    gap: 0.5rem;
                    font-family: var(--font-mono);
                    font-weight: 700;
                    font-size: 0.8rem;
                    cursor: pointer;
                    user-select: none;
                }

                .themeToggle input {
                    appearance: none;
                    width: 44px;
                    height: 22px;
                    border-radius: 20px;
                    border: 1px solid var(--glass-border);
                    background: var(--surface-2);
                    position: relative;
                    cursor: pointer;
                    transition: all 0.3s ease;
                }

                .themeToggle input::after {
                    content: '';
                    position: absolute;
                    top: 3px;
                    left: 3px;
                    width: 14px;
                    height: 14px;
                    border-radius: 50%;
                    background: var(--text-dim);
                    transition: transform 0.3s cubic-bezier(0.4, 0, 0.2, 1), background 0.3s ease;
                }

                .themeToggle input:checked { 
                    background: rgba(0, 255, 255, 0.2);
                    border-color: var(--primary);
                }
                .themeToggle input:checked::after { 
                    transform: translateX(22px); 
                    background: var(--primary);
                }

                .themeToggle.compact .toggleText { display: none; }

                .menuBtn {
                    display: none;
                    align-items: center;
                    justify-content: center;
                    width: 40px;
                    height: 40px;
                    border-radius: 50%;
                    border: 1px solid var(--glass-border);
                    background: var(--surface-2);
                    color: var(--text);
                    cursor: pointer;
                    transition: all var(--dur) var(--ease);
                }

                .menuBtn:hover {
                    background: rgba(255, 255, 255, 0.05);
                    border-color: var(--primary);
                }

                .backdrop {
                    position: fixed;
                    inset: 0;
                    background: rgba(0,0,0,0.6);
                    backdrop-filter: blur(4px);
                    opacity: 0;
                    pointer-events: none;
                    transition: opacity 300ms ease;
                    z-index: 1000;
                }

                .backdrop[data-open="true"] {
                    opacity: 1;
                    pointer-events: auto;
                }

                .drawer {
                    position: absolute;
                    top: 0;
                    right: 0;
                    height: 100vh;
                    width: min(80vw, 300px);
                    background: var(--glass-bg);
                    backdrop-filter: blur(var(--glass-blur));
                    border-left: 1px solid var(--glass-border);
                    transform: translateX(100%);
                    transition: transform 400ms cubic-bezier(0.4, 0, 0.2, 1);
                    display: grid;
                    grid-template-rows: auto 1fr;
                }

                .backdrop[data-open="true"] .drawer { transform: translateX(0); }

                .drawerTop {
                    display: flex;
                    align-items: center;
                    justify-content: space-between;
                    padding: 1.5rem;
                    border-bottom: 1px solid var(--glass-border);
                }

                .drawerTitle {
                    font-weight: 800;
                    text-transform: uppercase;
                    letter-spacing: 0.1em;
                    color: var(--primary);
                }

                .drawerActions {
                    display: flex;
                    align-items: center;
                    gap: 1rem;
                }

                .closeBtn {
                    width: 32px;
                    height: 32px;
                    border-radius: 50%;
                    border: 1px solid var(--glass-border);
                    background: transparent;
                    color: var(--text);
                    cursor: pointer;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                }

                .mobileNav {
                    padding: 1.5rem;
                    display: grid;
                    gap: 0.75rem;
                    align-content: start;
                }

                .mobileNav a {
                    display: block;
                    padding: 1rem;
                    border-radius: 12px;
                    background: rgba(255, 255, 255, 0.02);
                }

                .mobileNav a[data-active="true"] {
                    background: rgba(0, 255, 255, 0.1);
                    border: 1px solid rgba(0, 255, 255, 0.2);
                }

                @media (max-width: 768px) {
                    .desktopNav { display: none; }
                    .menuBtn { display: inline-flex; }
                }
            </style>

            <header>
                <div class="wrap">
                    <div class="brand">
                        <div class="name">${brand}</div>
                        <div class="role">${role}</div>
                    </div>

                    <div class="actions">
                        <nav class="desktopNav" aria-label="${t('ui.navPrimary')}">
                            ${nav.map(item => `<a href="${item.href}">${item.label}</a>`).join('')}
                        </nav>
                        
                        ${themeToggle}

                        <a class="langSwitch" href="${pathForLang(otherLang)}" hreflang="${otherLang}" lang="${otherLang}" title="${t('ui.langTitle')}" aria-label="${t('ui.langTitle')}">${t('ui.langLabel')}</a>

                        <button class="menuBtn" type="button" aria-label="${t('ui.menu')}" aria-expanded="${menuOpen ? 'true' : 'false'}" aria-controls="mobileMenu">☰</button>
                    </div>
                </div>

                <div class="backdrop" data-open="${menuOpen ? 'true' : 'false'}" ${menuOpen ? '' : 'inert'}>
                    <aside class="drawer" id="mobileMenu" role="dialog" aria-modal="true" aria-label="${t('ui.menu')}">
                        <div class="drawerTop">
                            <div class="drawerTitle">${t('ui.menu')}</div>
                            <div class="drawerActions">
                                ${themeToggleCompact}
                                <button class="closeBtn" type="button" aria-label="${t('ui.closeMenu')}">✕</button>
                            </div>
                        </div>
                        <nav class="mobileNav" aria-label="${t('ui.navPrimaryMobile')}">
                            ${nav.map(item => `<a href="${item.href}">${item.label}</a>`).join('')}
                        </nav>
                    </aside>
                </div>
            </header>
        `);

        // After render, attach/refresh scrollspy (home-view exists in DOM).
        globalThis.setTimeout?.(() => this.#setupScrollSpy(), 0);
    }
}
customElements.define('app-navbar', AppNavbar);
