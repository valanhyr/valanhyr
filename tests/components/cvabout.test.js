import '../test-setup.js';
import test from 'node:test';
import assert from 'node:assert';
import { CvAbout } from '../../src/components/sections/CvAbout.js';
import { store } from '../../src/store/state.js';

test('CvAbout Component', async (t) => {
    await t.test('should show skeleton when cv is not yet loaded', () => {
        store.state.cv = null;
        const component = new CvAbout();
        component.connectedCallback();
        
        // Should show skeleton initially
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);
    });

    await t.test('should render immediately from store.state.cv when available', () => {
        store.state.cv = {
            about: {
                title: 'Instant About',
                paragraphs: ['Fast paragraph'],
                highlights: ['No fetch needed']
            }
        };

        const component = new CvAbout();
        component.connectedCallback();

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /Instant About/i);
        assert.match(component.shadowRoot.innerHTML, /Fast paragraph/i);

        store.state.cv = null;
    });

    await t.test('should update when store receives cv data', () => {
        store.state.cv = null;
        const component = new CvAbout();
        component.connectedCallback();
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);

        store.state.cv = {
            about: {
                title: 'Updated About',
                paragraphs: ['Reactive paragraph'],
                highlights: ['Auto updated']
            }
        };

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /Updated About/i);
        assert.match(component.shadowRoot.innerHTML, /Reactive paragraph/i);

        store.state.cv = null;
    });
});
