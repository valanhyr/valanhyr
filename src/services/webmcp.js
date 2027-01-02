const EMPTY = { type: 'object', properties: {}, additionalProperties: false };

const asResult = (data) => ({
    content: [{ type: 'text', text: JSON.stringify(data ?? null) }]
});

export function buildTools(cv) {
    const safe = cv || {};
    return [
        {
            name: 'get_profile',
            description: 'Returns name, role, location, summary and contact links of the CV owner.',
            inputSchema: EMPTY,
            execute: async () => asResult({
                basics: safe.basics,
                contact: safe.contact,
                links: safe.links
            })
        },
        {
            name: 'get_experience',
            description: 'Returns work experience (company, role, period, stack, achievements). Optionally filter by company name.',
            inputSchema: {
                type: 'object',
                properties: { company: { type: 'string', description: 'Case-insensitive company name filter.' } },
                additionalProperties: false
            },
            execute: async ({ company } = {}) => {
                const list = Array.isArray(safe.experience) ? safe.experience : [];
                const q = String(company || '').toLowerCase();
                return asResult(q ? list.filter(e => String(e?.company || '').toLowerCase().includes(q)) : list);
            }
        },
        {
            name: 'get_skills',
            description: 'Returns skills with group and level. Optionally filter by group (e.g. frontend, backend, tools, ai).',
            inputSchema: {
                type: 'object',
                properties: { group: { type: 'string', description: 'Skill group name.' } },
                additionalProperties: false
            },
            execute: async ({ group } = {}) => {
                const list = Array.isArray(safe.skills) ? safe.skills : [];
                const g = String(group || '').toLowerCase();
                return asResult(g ? list.filter(s => String(s?.group || '').toLowerCase() === g) : list);
            }
        },
        {
            name: 'get_projects',
            description: 'Returns personal and professional projects with stack, highlights and links.',
            inputSchema: EMPTY,
            execute: async () => asResult(safe.projects)
        },
        {
            name: 'get_education',
            description: 'Returns education and training entries.',
            inputSchema: EMPTY,
            execute: async () => asResult(safe.education)
        },
        {
            name: 'get_cv_pdf_url',
            description: 'Returns the URLs of the downloadable CV in PDF format (English and Spanish).',
            inputSchema: EMPTY,
            execute: async () => {
                const origin = globalThis.location?.origin || 'https://valanhyr.pages.dev';
                const en = new URL('/Francisco-Raya-CV.pdf', origin).href;
                const es = new URL('/Francisco-Raya-CV-es.pdf', origin).href;
                return asResult({ url: en, urls: { en, es } });
            }
        }
    ];
}

export function registerWebMcp(cv) {
    const mc = globalThis.navigator?.modelContext;
    if (!mc) return false;
    try {
        for (const tool of buildTools(cv)) {
            if (typeof mc.registerTool === 'function') mc.registerTool(tool);
        }
        return true;
    } catch (err) {
        console.warn('[webmcp] Failed to register tools.', err);
        return false;
    }
}
