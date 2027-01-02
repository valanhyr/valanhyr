import './../test-setup.js';
import test from 'node:test';
import assert from 'node:assert';

const { localize, langFromPath, pathForLang, t } = await import('../../src/i18n/index.js');
const { messages } = await import('../../src/i18n/messages.js');
const { store } = await import('../../src/store/state.js');

test('langFromPath', () => {
    assert.equal(langFromPath('/'), 'en');
    assert.equal(langFromPath('/es'), 'es');
    assert.equal(langFromPath('/es/'), 'es');
    assert.equal(langFromPath('/es/index.html'), 'es');
    assert.equal(langFromPath('/fr/'), 'en');
    assert.equal(langFromPath('/escape'), 'en');
});

test('pathForLang', () => {
    assert.equal(pathForLang('en'), '/');
    assert.equal(pathForLang('es'), '/es/');
    assert.equal(pathForLang('xx'), '/');
});

test('localize resolves { en, es } values recursively', () => {
    const doc = {
        title: { en: 'About', es: 'Sobre mí' },
        bullets: { en: ['a', 'b'], es: ['x', 'y'] },
        plain: 'keep',
        nested: [{ label: { en: 'Web', es: 'Sitio' }, href: '#' }],
        groups: { frontend: ['Angular'] }
    };

    assert.deepEqual(localize(doc, 'es'), {
        title: 'Sobre mí',
        bullets: ['x', 'y'],
        plain: 'keep',
        nested: [{ label: 'Sitio', href: '#' }],
        groups: { frontend: ['Angular'] }
    });
    assert.equal(localize(doc, 'en').title, 'About');
});

test('localize falls back to the default language when a translation is missing', () => {
    const doc = { a: { en: 'Hello' }, b: { en: 'Hi', es: '' }, c: { en: ['x'], es: [] } };
    assert.deepEqual(localize(doc, 'es'), { a: 'Hello', b: 'Hi', c: ['x'] });
});

test('localize leaves non-localized data untouched', () => {
    assert.equal(localize(null, 'es'), null);
    assert.equal(localize('text', 'es'), 'text');
    assert.deepEqual(localize({ en: 1, frontend: 2 }, 'es'), { en: 1, frontend: 2 });
});

test('t uses the active language and falls back to English', () => {
    store.state.lang = 'es';
    assert.equal(t('nav.home'), 'Inicio');
    store.state.lang = 'en';
    assert.equal(t('nav.home'), 'Home');
    assert.equal(t('nav.home', 'es'), 'Inicio');
    assert.equal(t('missing.key'), 'missing.key');
});

test('every English message has a Spanish translation and vice versa', () => {
    assert.deepEqual(Object.keys(messages.es).sort(), Object.keys(messages.en).sort());
});
