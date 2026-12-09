'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const http = require('node:http');
const vm = require('node:vm');
const express = require('express');
const { JSDOM, requestInterceptor, VirtualConsole } = require('jsdom');
const help = require('../app/src/Help');
const { version } = require('../package.json');
const root = path.join(__dirname, '..');
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8');
const brand = {
    app: { language: 'en-CA', name: 'Operator conference' },
    site: {
        name: 'Operator site',
        logo: '/site-assets/operator-logo.svg',
        description: 'Operator description',
        copyright: 'Operator artwork copyright',
        newRoomTitle: 'Authorized meetings',
        newRoomDescription: 'Choose an approved meeting.',
    },
    login: { heading: 'Operator sign-in', description: 'Use your assigned account.', buttonLabel: 'Continue' },
    siteTranslations: {
        en: { SITE_DESCRIPTION: 'English operator text' },
        ja: { SITE_NAME: '運営者の会議サイト', LOGIN_HEADING: 'サインイン', NEW_ROOM_TITLE: '許可された会議' },
        'fr-CA': { SITE_NAME: 'Réunions de l’organisme' },
    },
    password: 'secret-password',
    users: ['private-account'],
    meetingTranslations: { 'private-meeting': {} },
    about: { html: 'private-unrelated-brand-data' },
};

describe('public help guide and local screenshots', () => {
    it('supports a sanitized localized HELP_LOGIN_INSTRUCTIONS override and default fallback', () => {
        const configured = {
            siteTranslations: {
                en: { HELP_LOGIN_INSTRUCTIONS: 'Use your email [[LOGIN_LABEL]] <literal>.' },
                ja: { HELP_LOGIN_INSTRUCTIONS: 'メールアドレスを入力してください。' },
            },
        };
        const en = new JSDOM(help.renderHelp(configured, 'en-CA')).window.document;
        assert.equal(
            en.querySelector('.help-instructions li').textContent,
            'Use your email [[LOGIN_LABEL]] .'
        );
        assert.equal(en.querySelector('.help-instructions img'), null);
        const ja = new JSDOM(help.renderHelp(configured, 'ja')).window.document;
        assert.equal(ja.querySelector('.help-instructions li').textContent, 'メールアドレスを入力してください。');
        const fallback = new JSDOM(help.renderHelp({}, 'en')).window.document;
        assert.equal(
            fallback.querySelector('.help-instructions li').textContent,
            'Enter the username supplied by your administrator.'
        );
        const nav = [...en.querySelectorAll('.help-sidebar a')];
        assert(nav.every((link) => !/^\d+\./.test(link.textContent)));
        assert.match(read('public/css/help.css'), /list-style: decimal/);
        assert(read('app/src/config.template.js').includes('"HELP_LOGIN_INSTRUCTIONS"'));
    });
    it('quotes resolved control labels in headings and instructions in every guide language', () => {
        for (const language of ['en', 'en-CA', 'ja', 'fr-CA']) {
            const configured = {
                ...brand,
                app: { ...brand.app, joinButtonLabel: 'Enter <approved> meeting' },
                login: { buttonLabel: 'Login [[SCREEN_ON]] <literal>' },
            };
            const dom = new JSDOM(help.renderHelp(configured, language));
            const document = dom.window.document;
            const login = 'Login [[SCREEN_ON]]';
            assert(document.getElementById('help-login-title').textContent.includes(login));
            assert(document.querySelector('.help-instructions ol').textContent.includes(login));
            assert(
                document
                    .querySelectorAll('.help-instructions ol')[1]
                    .textContent.includes('Enter meeting')
            );
            assert.equal(document.querySelector('.help-instructions img'), null);
            dom.window.close();
        }
    });

    it('uses About return-button classes and localized text without a separate language selector', () => {
        const about = new JSDOM(read('public/views/about.html')).window.document;
        const document = new JSDOM(help.renderHelp(brand, 'ja')).window.document;
        assert.equal(document.querySelector('select, form, #preMeetingLanguage'), null);
        const back = document.querySelector('a.button[href="/"]');
        assert.equal(back.className, about.querySelector('a.button[href="/"]').className);
        assert.equal(back.textContent, require('../public/lang/ja.json').about.back);
    });

    it('restricts guide locales to supported configured choices and explains an unsupported-only list', () => {
        const input = { app: { language: 'ja', languages: ['fr-CA', 'ja', 'fr-CA', 'de'] } };
        const document = new JSDOM(help.renderHelp(input, 'en')).window.document;
        assert.deepEqual(JSON.parse(document.documentElement.dataset.helpLanguages), ['fr-CA', 'ja', 'de']);
        assert.equal(document.documentElement.lang, 'en');
        const fallback = new JSDOM(help.renderHelp({ app: { languages: ['de'] } }, 'ja')).window.document;
        assert.equal(fallback.documentElement.lang, 'en');
        assert.match(fallback.body.textContent, /selected interface language is not supported/);
    });

    it('renders maintained guide languages and About return labels with deterministic fallbacks', () => {
        for (const language of ['en', 'en-CA', 'ja', 'fr-CA']) {
            const document = new JSDOM(help.renderHelp({}, language)).window.document;
            assert.equal(document.documentElement.lang, language);
            assert.equal(document.documentElement.dataset.helpLanguage, language);
            assert.equal(
                document.querySelector('a.button[href="/"]').textContent,
                require('../public/lang/' + language + '.json').about.back
            );
        }
        const configured = { app: { language: 'fr-CA', languages: ['fr-CA', 'ja', 'de'] } };
        for (const requested of [undefined, '', 'https://outside.example', ['ja']]) {
            const document = new JSDOM(help.renderHelp(configured, requested)).window.document;
            assert.equal(document.documentElement.lang, 'fr-CA');
        }
        assert.equal(new JSDOM(help.renderHelp(configured, 'en')).window.document.documentElement.lang, 'en');
        const unsupported = new JSDOM(help.renderHelp(configured, 'de')).window.document;
        assert.equal(unsupported.documentElement.lang, 'en');
        assert.equal(unsupported.documentElement.dataset.helpLanguage, 'de');
        assert.match(unsupported.body.textContent, /selected interface language is not supported/);
    });

    it('provides matching section targets, keyboard-friendly navigation and complete localized topics', () => {
        const translations = require('../app/src/templates/HelpTopics.json');
        for (const language of ['en', 'en-CA', 'ja', 'fr-CA']) {
            const document = new JSDOM(help.renderHelp(brand, language)).window.document;
            const links = [...document.querySelectorAll('.help-sidebar a')];
            assert.equal(links.length, translations.en.sections.length + 2);
            assert.equal(new Set(links.map((link) => link.hash)).size, links.length);
            for (const link of links) assert(document.getElementById(link.hash.slice(1)));
            assert(document.querySelector('.help-sidebar details summary'));
            assert.equal(document.querySelectorAll('.help-text-topic').length, translations.en.sections.length);
            assert(document.getElementById('help-chat'));
            assert(document.getElementById('help-whiteboard'));
            assert.equal(document.getElementById('help-collaboration'), null);
            const ids = translations[language === 'en-CA' ? 'en' : language].sections.map((section) => section.id);
            assert.deepEqual(
                ids,
                translations.en.sections.map((section) => section.id)
            );
            assert(!document.body.textContent.includes('[[PREJOIN_LABEL]]'));
        }
    });

    it('keeps revised help terminology and separate collaboration sections aligned across locales', () => {
        const strings = require('../app/src/templates/HelpStrings.json');
        const topics = require('../app/src/templates/HelpTopics.json');
        const tokens = (value) =>
            [...JSON.stringify(value).matchAll(/\[\[([A-Z_]+)\]\]/g)].map((match) => match[1]).sort();
        for (const language of ['en', 'ja', 'fr-CA']) {
            assert.deepEqual(Object.keys(strings[language]), Object.keys(strings.en));
            assert.deepEqual(tokens(strings[language]), tokens(strings.en));
            for (const topic of topics[language].sections) {
                const english = topics.en.sections.find((candidate) => candidate.id === topic.id);
                assert.equal(topic.paragraphs.length, english.paragraphs.length);
                assert.deepEqual(tokens(topic), tokens(english));
            }
        }
        assert.doesNotMatch(
            JSON.stringify([strings, topics]),
            /sign[ -]?(?:in|out)|presenter|présentateur|発表者|操作部品|upstream|PORTREVISION|GH_TAGNAME|Meeting Manager|PR #/i
        );
    });

    it('explains current admission limits, keyboard actions and receiver-only audio in maintained guide languages', () => {
        for (const language of ['en', 'en-CA', 'ja', 'fr-CA']) {
            const document = new JSDOM(help.renderHelp({}, language)).window.document;
            const section = id => document.getElementById(id).parentElement.textContent;
            assert.match(section('help-whiteboard'), /Alt\+Ctrl/);
            assert.match(section('help-whiteboard'), /Alt\+Cmd/);
            assert.match(section('help-whiteboard'), /Ctrl\/Cmd\+Z/);
            assert.doesNotMatch(section('help-whiteboard'), /Alt\+Ctrl\+G/);
            for (const id of ['help-premeeting', 'help-media', 'help-screen', 'help-chat', 'help-whiteboard', 'help-problems']) {
                assert(document.getElementById(id).parentElement.querySelectorAll('p').length >= 2);
            }
            assert.doesNotMatch(document.body.textContent, /MEETING_AUTHORIZATION_MODE|SINGLE_SESSION_PER_ACCOUNT/);
        }
    });

    it('permits only the integrity-pinned navigation script and only same-origin language navigation', () => {
        const crypto = require('node:crypto');
        const source = read('public/js/Help.js');
        const document = new JSDOM(help.renderHelp(brand, 'ja')).window.document;
        const hash = crypto.createHash('sha256').update(source).digest('base64');
        assert.equal(document.querySelector('script').getAttribute('integrity'), `sha256-${hash}`);
        let destination,
            printListener,
            printCalls = 0;
        const printButton = {
            hidden: true,
            addEventListener: (event, handler) => {
                assert.equal(event, 'click');
                printListener = handler;
            },
        };
        const run = (stored, href = 'https://meeting.example/help#help-screen', throws = false) =>
            vm.runInNewContext(source, {
                URL,
                localStorage: {
                    getItem: (key) => {
                        assert.equal(key, 'uiLanguageOverride');
                        if (throws) throw Error('blocked');
                        return stored;
                    },
                },
                document: {
                    getElementById: (id) => id === 'helpPrint' ? printButton : null,
                    documentElement: {
                        dataset: { helpLanguage: 'en', helpLanguages: '["en","en-CA","fr-CA","ja","de"]' },
                    },
                },
                window: {
                    print: () => printCalls++,
                    location: {
                        href,
                        replace: (value) => {
                            destination = value;
                        },
                    },
                },
            });
        run('fr-CA');
        assert.equal(printButton.hidden, false);
        printListener();
        assert.equal(printCalls, 1);
        assert.equal(destination, 'https://meeting.example/help?lang=fr-CA#help-screen');
        for (const [language, href, throws] of [
            ['https://outside.example'],
            ['en'],
            [null],
            ['ja', 'https://meeting.example/help?lang=fr-CA#help-chat'],
            ['ja', undefined, true],
        ]) {
            destination = null;
            run(language, href, throws);
            assert.equal(destination, null);
        }
        run('de', 'https://meeting.example/manual#help-chat');
        assert.equal(destination, 'https://meeting.example/help?lang=de#help-chat');
        assert.equal(new JSDOM(help.renderHelp({}, 'de')).window.document.documentElement.lang, 'en');
        assert.doesNotMatch(
            source,
            /fetch\(|XMLHttpRequest|WebSocket|socket\.io|getUserMedia|getDisplayMedia|setItem|removeItem|sessionStorage/
        );
    });

    it('renders the configured identity and localized text without projecting unrelated data', () => {
        for (const language of ['en', 'en-CA', 'ja', 'fr-CA']) {
            const html = help.renderHelp(brand, language);
            const dom = new JSDOM(html),
                document = dom.window.document;
            assert.equal(document.documentElement.lang, language);
            assert(document.querySelector('#help-login-title').textContent.includes('Continue'));
            assert.equal(
                document.querySelector('.help-header img').getAttribute('src'),
                '/site-assets/operator-logo.svg'
            );
            assert.match(
                document.querySelector('.help-footer').textContent,
                new RegExp(version.replaceAll('.', '\\.'))
            );
            assert.match(document.querySelector('.help-footer').textContent, /Operator artwork copyright/);
            assert.doesNotMatch(html, /secret-password|private-account|private-meeting|private-unrelated-brand-data/);
            assert.doesNotMatch(html, /{{[A-Z_]+}}/);
            if (language === 'ja') {
                assert.equal(document.querySelector('#help-login-heading').textContent.trim(), 'サインイン');
                assert.equal(document.querySelector('#help-choice-heading').textContent.trim(), '許可された会議');
            }
            dom.window.close();
        }
    });

    it('matches the application branding overlay order for visible configuration fields', () => {
        const source = read('public/js/Brand.js');
        const start = source.indexOf('function localizedSiteBrand('),
            end = source.indexOf('let baseSiteBrand', start);
        const context = vm.createContext({});
        vm.runInContext(source.slice(start, end), context);
        const localized = context.localizedSiteBrand(brand, 'ja');
        const dom = new JSDOM(help.renderHelp(brand, 'ja'));
        assert.equal(dom.window.document.querySelector('.help-identity span').textContent, localized.site.name);
        assert.equal(dom.window.document.querySelector('#help-login-heading').textContent.trim(), localized.login.heading);
        assert.equal(
            dom.window.document.querySelector('#help-choice-heading').textContent.trim(),
            localized.site.newRoomTitle
        );
        dom.window.close();
    });

    it('contains no executable application or real credential/meeting controls', () => {
        const dom = new JSDOM(help.renderHelp(brand, 'ja'), { url: 'https://meeting.example/help' });
        const document = dom.window.document;
        assert.equal(document.querySelector('input, iframe, video, audio'), null);
        assert.equal(document.querySelectorAll('script').length, 1);
        assert.equal(document.querySelector('script').getAttribute('src'), '/js/Help.js');
        assert.equal(document.querySelectorAll('form, select').length, 0);
        assert.equal(
            document.querySelector('[inert] script, [inert] form, [inert] input, [inert] select, [inert] button'),
            null
        );
        for (const element of document.querySelectorAll('*')) {
            for (const attribute of element.attributes) assert.equal(/^on/i.test(attribute.name), false);
        }
        assert.equal(document.querySelector('[inert], #username, #selectRoom, .help-mini-tiles'), null);
        const screenshots = [...document.querySelectorAll('.help-screenshot img')];
        assert.equal(screenshots.length, 11);
        for (const image of screenshots) {
            assert.match(image.getAttribute('src'), /^\/images\/help\/ja\/[a-z]+\.webp$/);
            assert(image.alt.length > 0);
            assert(Number(image.width) > 0 && Number(image.height) > 0);
            assert.equal(image.parentElement.getAttribute('href'), image.getAttribute('src'));
            assert.equal(image.parentElement.target, '_blank');
            assert.equal(image.parentElement.rel, 'noopener');
        }
        for (const element of document.querySelectorAll('[src], link[href]')) {
            assert.equal(
                new URL(element.getAttribute('src') || element.getAttribute('href'), dom.window.location.href).origin,
                dom.window.location.origin
            );
        }
        dom.window.close();
    });

    it('packages valid localized lossless WebP images with matching intrinsic sizes and English fallback', () => {
        const manifest = require('../app/src/templates/HelpScreenshots.json');
        for (const locale of ['en', 'en-CA', 'ja', 'fr-CA', 'de']) {
            const document = new JSDOM(help.renderHelp({}, locale)).window.document;
            const folder = ['en-CA', 'de'].includes(locale) ? 'en' : locale;
            for (const image of document.querySelectorAll('.help-screenshot img')) {
                const src = image.getAttribute('src');
                assert(src.startsWith(`/images/help/${folder}/`));
                const bytes = fs.readFileSync(path.join(root, 'public', src));
                assert.equal(bytes.toString('ascii', 0, 4), 'RIFF');
                assert.equal(bytes.readUInt32LE(4) + 8, bytes.length);
                assert.equal(bytes.toString('ascii', 8, 16), 'WEBPVP8L');
                assert.equal(bytes[20], 0x2f);
                const dimensions = bytes.readUInt32LE(21);
                assert.equal((dimensions & 0x3fff) + 1, image.width);
                assert.equal(((dimensions >>> 14) & 0x3fff) + 1, image.height);
                assert.equal(fs.existsSync(path.join(root, 'public', src.replace(/\.webp$/, '.png'))), false);
                assert.deepEqual(manifest[folder][path.basename(src, '.webp')], { width: image.width, height: image.height });
            }
        }
    });

    it('escapes branding as text and refuses remote or active logo sources', () => {
        const hostile = {
            site: {
                name: '<img src=x onerror=alert(1)>',
                description: '</p><script>alert(1)</script>',
                logo: 'https://external.invalid/pixel',
            },
            login: { heading: '<script>secret</script>' },
        };
        const dom = new JSDOM(help.renderHelp(hostile));
        assert.equal(dom.window.document.querySelector('.help-identity').textContent, '');
        assert.equal(dom.window.document.querySelector('script:not([src="/js/Help.js"]), [onerror]'), null);
        assert.equal(dom.window.document.querySelector('.help-header img').getAttribute('src'), '/images/logo.svg');
        for (const logo of [
            'javascript:alert(1)',
            '//external.invalid/pixel',
            '/auth/session/logout',
            'data:image/svg+xml,evil',
        ]) {
            const page = new JSDOM(help.renderHelp({ site: { logo } }));
            assert.equal(page.window.document.querySelector('img').getAttribute('src'), '/images/logo.svg');
            page.window.close();
        }
        dom.window.close();
    });

    it('supports disabled branding and deterministic unsupported-language fallback', () => {
        const dom = new JSDOM(help.renderHelp({ ...brand, htmlInjection: false }, 'ja'));
        assert.equal(dom.window.document.querySelector('.help-identity span').textContent, 'Kaigi');
        assert.doesNotMatch(dom.serialize(), /Operator|secret-password/);
        const fallback = new JSDOM(help.renderHelp({ app: { language: 'ja' } }, ['en', 'ja']));
        assert.equal(fallback.window.document.documentElement.lang, 'ja');
        dom.window.close();
        fallback.window.close();
    });

    it('uses shared site styling with responsive screenshots and footer in normal flow', async () => {
        const requests = [];
        const localStyles = requestInterceptor((request) => {
            const pathname = new URL(request.url).pathname;
            requests.push(pathname);
            if (pathname === '/site-assets/site.css')
                return new Response('', { headers: { 'Content-Type': 'text/css' } });
            assert(pathname.startsWith('/css/') || pathname.startsWith('/vendor/'));
            return new Response(fs.readFileSync(path.join(root, 'public', pathname)), {
                headers: { 'Content-Type': 'text/css' },
            });
        });
        const dom = new JSDOM(help.renderHelp(brand), {
            url: 'https://meeting.example/help',
            resources: { interceptors: [localStyles] },
            virtualConsole: new VirtualConsole(),
        });
        await new Promise((resolve) => dom.window.addEventListener('load', resolve));
        const document = dom.window.document;
        assert(
            requests.includes('/css/login.css') &&
                requests.includes('/css/landing.css') &&
                requests.includes('/site-assets/site.css')
        );
        assert.equal(dom.window.getComputedStyle(document.querySelector('.help-footer')).position, 'static');
        assert.equal(dom.window.getComputedStyle(document.querySelector('.help-screenshot img')).display, 'block');
        const css = read('public/css/help.css');
        assert.match(css, /max-width: 900px/);
        assert.match(css, /max-width: 480px/);
        assert.match(css, /@media print/);
        dom.window.close();
    });

    it('lets printed topics flow while keeping headings and individual screenshots together', () => {
        const { window } = new JSDOM('<style></style>');
        const style = window.document.querySelector('style');
        style.textContent = read('public/css/help.css');
        const rules = [...style.sheet.cssRules];
        const print = rules.filter((rule) => rule.media?.mediaText === 'print');
        assert.equal(print.length, 1);
        const property = (selector, name) =>
            [...print[0].cssRules]
                .filter((rule) => rule.selectorText?.split(',').some((part) => part.trim() === selector))
                .map((rule) => rule.style.getPropertyValue(name))
                .filter(Boolean)
                .at(-1);
        assert.equal(property('.help-page .help-topic', 'break-before'), 'auto');
        assert.equal(property('.help-page .help-screenshot', 'break-inside'), 'avoid');
        assert.equal(property('.help-page .help-screenshot img', 'max-height'), '150mm');
        assert.equal(property('.help-page h2', 'break-after'), 'avoid');
        assert.equal(property('.help-page #helpPrint', 'display'), 'none');
        assert.equal(property('.help-page .help-sidebar', 'display'), 'none');
        assert(!rules.some((rule) => rule.cssText.startsWith('@page')));
        window.close();
    });

    it('serves help publicly with strict independent CSP and no query/header data disclosure', async () => {
        const app = express();
        app.use(require('../app/src/middleware/ResourcePolicy')('https://meeting.example'));
        const source = read('app/src/Server.js');
        const first = source.indexOf("    app.get('/help',"),
            last = source.indexOf('    // local site and open-source information', first);
        assert(first > 0 && last > first);
        vm.runInNewContext(source.slice(first, last), {
            app,
            require: (name) => {
                assert(['./Help', './SecurityPage'].includes(name));
                return name === './Help' ? help : require('../app/src/SecurityPage');
            },
            config: { ui: { brand } },
        });
        const server = app.listen(0, '127.0.0.1');
        await new Promise((resolve) => server.once('listening', resolve));
        function request(route) {
            return new Promise((resolve, reject) => {
                http.get(
                    {
                        host: '127.0.0.1',
                        port: server.address().port,
                        path: route,
                        headers: { Cookie: 'private-session-cookie', Authorization: 'Bearer private-token' },
                    },
                    (response) => {
                        let body = '';
                        response.on('data', (chunk) => (body += chunk));
                        response.on('end', () =>
                            resolve({ status: response.statusCode, headers: response.headers, body })
                        );
                    }
                ).on('error', reject);
            });
        }
        try {
            const response = await request('/help?lang=ja&meeting=private-query-meeting');
            assert.equal(response.status, 200);
            assert.match(response.headers['content-security-policy'], /script-src 'sha256-[A-Za-z0-9+/=]+'/);
            assert.match(response.headers['content-security-policy'], /script-src-attr 'none'/);
            assert.match(response.headers['content-security-policy'], /connect-src 'none'/);
            assert.match(response.headers['content-security-policy'], /form-action 'self'/);
            assert.match(response.headers['content-security-policy'], /, /); // Separate intersecting policies, not duplicate directives.
            assert.match(response.headers['permissions-policy'], /camera=\(\), microphone=\(\), display-capture=\(\)/);
            assert.equal(response.headers['cache-control'], 'no-store');
            assert.doesNotMatch(
                response.body,
                /private-session-cookie|private-token|private-query-meeting|secret-password/
            );
            assert.match(response.body, /lang="ja"/);
            const alias = await request('/manual');
            assert.equal(alias.status, 302);
            assert.equal(alias.headers.location, '/help');
        } finally {
            server.closeAllConnections();
            await new Promise((resolve) => server.close(resolve));
        }
    });
});
