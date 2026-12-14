jest.mock('mermaid', () => ({
    initialize: jest.fn(),
    render: jest.fn().mockResolvedValue({ svg: '<svg>mocked</svg>' }),
}));

import '../src/index';

// Dark code themes (Monokai, Atom One Dark) must win over the page CSS
// (github-markdown `.markdown-body pre` background and highlight-adaptive
// token colors). Otherwise light pages show white tokens on a light block.
describe('Dark code highlight theme on a light page', () => {
    beforeEach(() => {
        document.body.innerHTML = '<div id="markdown-preview"></div>';
        document.getElementById('hljs-override-theme')?.remove();
    });

    test.each(['monokai', 'atom-one-dark'])('%s rules are scoped to #markdown-preview', async (theme) => {
        await window.renderMarkdown('```ts\nApiTimeout(x);\n```', {
            theme: 'light',
            codeHighlightTheme: theme,
        });
        const css = document.getElementById('hljs-override-theme')?.textContent || '';
        const selectors = css.match(/[^{}]+(?=\{)/g) || [];
        expect(selectors.length).toBeGreaterThan(0);
        for (const group of selectors) {
            for (const sel of group.split(',')) {
                expect(sel).toContain('#markdown-preview');
            }
        }
    });

    test('github dark override keeps data-theme on the html ancestor', async () => {
        await window.renderMarkdown('```js\nconst x = 1;\n```', {
            theme: 'dark',
            codeHighlightTheme: 'github',
        });
        const css = document.getElementById('hljs-override-theme')?.textContent || '';
        expect(css).toContain('[data-theme="dark"] #markdown-preview');
        expect(css).not.toContain('#markdown-preview:not(.source-mode) [data-theme');
    });
});
