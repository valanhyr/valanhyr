import '../test-setup.js';
import test from 'node:test';
import assert from 'node:assert';
import { CvSkills } from '../../src/components/sections/CvSkills.js';
import { store } from '../../src/store/state.js';

test('CvSkills Component', async (t) => {
    await t.test('should show skeleton when cv is not yet loaded', () => {
        store.state.cv = null;
        const component = new CvSkills();
        component.connectedCallback();
        
        // Should show skeleton initially
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);
    });

    await t.test('should render skills from store.state.cv', () => {
        store.state.cv = {
            skills: [
                { group: 'frontend', name: 'JavaScript' },
                { group: 'frontend', name: 'CSS' }
            ]
        };

        const component = new CvSkills();
        component.connectedCallback();

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /Skills/i);
        assert.match(component.shadowRoot.innerHTML, /class="box"/);

        store.state.cv = null;
    });

    await t.test('should update reactively when store receives skills', () => {
        store.state.cv = null;
        const component = new CvSkills();
        component.connectedCallback();
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);

        store.state.cv = {
            skills: [
                { group: 'backend', name: 'Node.js' }
            ]
        };

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /backend/i);
        assert.match(component.shadowRoot.innerHTML, /Node\.js/);

        store.state.cv = null;
    });
});
