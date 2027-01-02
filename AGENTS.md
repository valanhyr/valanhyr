# AGENTS.md

Vanilla static CV site: ES modules + Web Components (open Shadow DOM). No build step, no bundler, zero dependencies (no `node_modules`). Get explicit agreement before adding any framework/tooling/dependency.

## Commands
- Run: serve repo root with any static server (ES modules don't work via `file://`); entry is `index.html` -> `main.js`.
- Tests: `npm test` (`node --test tests/**/*.test.js`). Single file: `node --test tests/components/navbar.test.js`.
- `npm run generate:favicon` regenerates `favicon.ico` from the SVGs. No linter/typechecker configured.
- `npm run prerender` (`scripts/prerender.mjs`) fetches Sanity and writes static HTML into `index.html` between `PRERENDER` markers for no-JS crawlers/ATS; re-run after CMS content changes. `main.js` replaces it at runtime.
- `.github/copilot-instructions.md` is partly stale (lists `SkillGraph`, per-file `node` test runs); trust this file and the code.

## Architecture
- `main.js` imports every component for its `customElements.define` side effect, awaits `loadCv()`, updates JSON-LD, then injects `<app-navbar>` + `<home-view>` into `#app`.
- Data: `src/store/loadCv.js` fetches from Sanity if `window.__SANITY__` (set in `index.html`) is configured, else/on failure falls back to `src/store/cv.json` (flat array of typed docs, normalized by `_type`). Result goes to `store.state.cv` (`src/store/state.js`, Proxy; top-level key assignment notifies subscribers). Never ship Sanity tokens. Sanity details: `SANITY_SETUP.md`.
- Components: `src/components/{ui,layout,sections,views,graph}`, all extend `BaseComponent`, tag names kebab-case, `customElements.define` at module bottom. Imports use explicit `.js` extensions.
- Styling tokens in `src/styles/theme.css`, resets in `global.css`; components inline `<style>` using `var(--...)`.
- New component: add its import to `main.js`.

## i18n (en default, es at `/es/`)
- Language comes from the URL (`langFromPath` in `src/i18n/index.js`): `/` = en, `/es/` = es. `main.js` sets `store.state.lang` and `<html lang>` before `loadCv(lang)`. Switching language is a plain link navigation (navbar `.langSwitch`), no runtime re-fetch.
- CMS fields that differ per language are stored as `{ en, es }` objects (Sanity types in `../cv-sanity/schemaTypes/locale.js`). `loadCv` resolves them with `localize()` (falls back to `en` if the translation is empty), so components receive plain strings. Shared data (dates, company, stack, links, skills) is not localized.
- UI strings live in `src/i18n/messages.js`; use `t('key')` in components. Every key must exist in both languages (tested).
- Use absolute URLs (`/src/...`, `/main.js`) in HTML since pages are served from `/` and `/es/`.
- `npm run prerender` writes both `index.html` and `es/index.html`; `es/index.html` is generated, do not edit by hand. Adding a language means extending `SUPPORTED_LANGS`, `messages`, the Sanity `LANGUAGES` list, prerender and `sitemap.xml`.

## Testing quirks
- Tests run in plain Node with no DOM: import `tests/test-setup.js` first (mocks `HTMLElement`, `customElements`, `window`, `document`, `IntersectionObserver`), then dynamically `import()` the component.
- Keep I/O (fetch) out of `connectedCallback()` so components stay importable in Node; data loading belongs in `loadCv`/services.
- `.superpowers/`, `conductor/`, `docs/superpowers/` are AI planning/brainstorm artifacts, not app code.
