import '../test-setup.js';
import test from 'node:test';
import assert from 'node:assert';
import { CvContact } from '../../src/components/sections/CvContact.js';
import { store } from '../../src/store/state.js';

test('CvContact Component', async (t) => {
    await t.test('should render contact section with mailto on transmission and email link', async () => {
        store.state.cv = {
            contact: {
                cta: 'Reach Out',
                email: 'test@example.com'
            },
            links: [
                { label: 'Email', href: 'test@example.com' },
                { label: 'GitHub', href: 'https://github.com/test' }
            ]
        };

        const contact = new CvContact();
        contact.connectedCallback();

        const html = contact.shadowRoot.innerHTML;
        assert.match(html, /Contact/i);
        assert.match(html, /href="mailto:test@example\.com"/);
        
        const emailLinkMatch = html.match(/<ui-button[^>]*href="mailto:test@example\.com"[^>]*>Email<\/ui-button>/);
        assert.ok(emailLinkMatch, 'Email link button must have mailto: prefix');

        store.state.cv = null;
    });
});
