import '../test-setup.js';
import test from 'node:test';
import assert from 'node:assert';
import { UiButton } from '../../src/components/ui/UiButton.js';

test('UiButton Component', async (t) => {
    const button = new UiButton();

    await t.test('should register custom element', () => {
        assert.ok(global.customElements.get('ui-button'));
    });

    await t.test('should render button element', () => {
        button.connectedCallback();
        assert.match(button.shadowRoot.innerHTML, /<button/);
    });

    await t.test('should intercept hash href clicks and scroll to target', () => {
        const hashBtn = new UiButton();
        hashBtn.setAttribute('href', '#about');

        let scrolled = false;
        let defaultPrevented = false;

        const mockTarget = {
            scrollIntoView: () => { scrolled = true; }
        };

        const origGetEl = global.document.getElementById;
        global.document.getElementById = (id) => (id === 'about' ? mockTarget : null);

        hashBtn.connectedCallback();

        const clickEvent = {
            preventDefault: () => { defaultPrevented = true; }
        };
        hashBtn._onClick(clickEvent);

        assert.strictEqual(defaultPrevented, true);
        assert.strictEqual(scrolled, true);

        global.document.getElementById = origGetEl;
    });

    await t.test('should not intercept external href clicks', () => {
        const extBtn = new UiButton();
        extBtn.setAttribute('href', 'https://example.com');

        let defaultPrevented = false;
        extBtn.connectedCallback();

        const clickEvent = {
            preventDefault: () => { defaultPrevented = true; }
        };
        extBtn._onClick(clickEvent);

        assert.strictEqual(defaultPrevented, false);
    });
});
