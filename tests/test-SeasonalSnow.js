'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(require.resolve('../public/js/Snow.js'), 'utf8');
describe('seasonal landing decoration', () => {
    function fixture({ month = 11, reduced = false, missing = false, complete = false } = {}) {
        const dom = new JSDOM(
            missing ? '' : '<button id="login">Log in</button><div id="snow-container" aria-hidden="true"></div>'
        );
        const { window } = dom,
            timers = new Map(),
            changes = new Set();
        let next = 0;
        const motion = {
            matches: reduced,
            addEventListener(_n, fn) {
                changes.add(fn);
            },
            removeEventListener(_n, fn) {
                changes.delete(fn);
            },
        };
        window.matchMedia = () => motion;
        Object.defineProperty(window.document, 'readyState', { value: complete ? 'complete' : 'loading' });
        const context = vm.createContext({
            window,
            document: window.document,
            Date: class {
                getMonth() {
                    return month;
                }
            },
            setTimeout(fn, delay) {
                timers.set(++next, { fn, delay });
                return next;
            },
            clearTimeout(id) {
                timers.delete(id);
            },
        });
        vm.runInContext(source, context);
        const fire = (delay) => {
            for (const [id, timer] of timers)
                if (timer.delay === delay) {
                    timers.delete(id);
                    timer.fn();
                    break;
                }
        };
        return { dom, window, timers, changes, fire };
    }
    for (const month of [0, 11])
        it(`initializes after DOM/load in seasonal month ${month} and clears itself`, () => {
            const f = fixture({ month });
            try {
                assert.equal(f.window.document.querySelectorAll('.snow').length, 0);
                f.window.dispatchEvent(new f.window.Event('load'));
                assert.equal(f.window.document.querySelectorAll('.snow').length, 30);
                f.fire(60000);
                assert.equal(f.changes.size, 0);
                f.fire(500);
                assert.equal(f.window.document.getElementById('snow-container'), null);
                assert.equal(f.timers.size, 0);
            } finally {
                f.window.close();
            }
        });
    for (const options of [{ month: 5 }, { reduced: true }, { missing: true }])
        it(`does nothing safely for ${JSON.stringify(options)}`, () => {
            const f = fixture(options);
            try {
                assert.equal(f.timers.size, 0);
                assert.equal(f.changes.size, 0);
                assert.equal(f.window.document.getElementById('snow-container'), null);
            } finally {
                f.window.close();
            }
        });
    it('removes listeners on click and on a change to reduced motion', () => {
        for (const action of ['click', 'motion']) {
            const f = fixture({ complete: true });
            try {
                assert.equal(f.window.document.querySelectorAll('.snow').length, 30);
                if (action === 'click') f.window.document.getElementById('login').click();
                else for (const fn of f.changes) fn({ matches: true });
                assert.equal(f.changes.size, 0);
                assert.equal([...f.timers.values()].filter((t) => t.delay === 60000).length, 0);
                f.window.dispatchEvent(new f.window.Event('click'));
                assert.equal(f.timers.size, 1);
                f.fire(500);
                assert.equal(f.window.document.getElementById('snow-container'), null);
            } finally {
                f.window.close();
            }
        }
    });
});
