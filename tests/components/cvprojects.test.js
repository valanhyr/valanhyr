import '../test-setup.js';
import test from 'node:test';
import assert from 'node:assert';
import { CvProjects } from '../../src/components/sections/CvProjects.js';
import { store } from '../../src/store/state.js';

test('CvProjects Component', async (t) => {
    await t.test('should show skeleton when cv is not yet loaded', () => {
        store.state.cv = null;
        const component = new CvProjects();
        component.connectedCallback();
        
        // Should show skeleton initially
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);
    });

    await t.test('should render projects from store.state.cv', () => {
        store.state.cv = {
            projects: [
                {
                    name: 'Valanhyr Portfolio',
                    description: 'Zero dependency vanilla web components portfolio',
                    stack: ['Vanilla JS', 'Web Components'],
                    links: [{ label: 'Source', href: 'https://github.com' }]
                }
            ]
        };

        const component = new CvProjects();
        component.connectedCallback();

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /Projects/i);
        assert.match(component.shadowRoot.innerHTML, /Valanhyr Portfolio/);

        store.state.cv = null;
    });

    await t.test('should update reactively when store receives projects', () => {
        store.state.cv = null;
        const component = new CvProjects();
        component.connectedCallback();
        assert.match(component.shadowRoot.innerHTML, /skeleton/i);

        store.state.cv = {
            projects: [
                {
                    name: 'Mana Forge',
                    description: 'AI Distributed engine',
                    stack: ['Python', 'FastAPI']
                }
            ]
        };

        assert.doesNotMatch(component.shadowRoot.innerHTML, /skeleton/i);
        assert.match(component.shadowRoot.innerHTML, /Mana Forge/);

        store.state.cv = null;
    });
});
