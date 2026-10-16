import '../test-setup.js';
import test from 'node:test';
import assert from 'node:assert';
import { CvExperience } from '../../src/components/sections/CvExperience.js';
import { store } from '../../src/store/state.js';

test('CvExperience Component', async (t) => {
    await t.test('should show skeleton when cv is not yet loaded', () => {
        store.state.cv = null;
        const component = new CvExperience();
        component.connectedCallback();
        
        // Should show skeleton initially
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);
    });

    await t.test('should render experience from store.state.cv', () => {
        store.state.cv = {
            experience: [
                {
                    role: 'Lead Developer',
                    company: 'Tech Corp',
                    period: '2022 — Present',
                    location: 'Remote',
                    achievements: ['Delivered zero-dependency web components'],
                    stack: ['JavaScript', 'Web Components']
                }
            ]
        };

        const component = new CvExperience();
        component.connectedCallback();

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /Experience/i);
        assert.match(component.shadowRoot.innerHTML, /timeline-slot/);
        assert.match(component.shadowRoot.innerHTML, /Tech Corp/);

        store.state.cv = null;
    });

    await t.test('should update reactively when store receives experience', () => {
        store.state.cv = null;
        const component = new CvExperience();
        component.connectedCallback();
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);

        store.state.cv = {
            experience: [
                {
                    role: 'Architect',
                    company: 'Global Systems',
                    period: '2024 — Present'
                }
            ]
        };

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /Global Systems/);

        store.state.cv = null;
    });
});
