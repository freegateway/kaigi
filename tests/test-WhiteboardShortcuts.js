'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(require.resolve('../public/js/Room.js'), 'utf8');
const shortcuts = source.slice(source.indexOf('function setupWhiteboardShortcuts()'), source.indexOf('// HANDLE PARTICIPANTS'));
const textTarget = source.slice(source.indexOf('function isTextEntryTarget('), source.indexOf('function getSettingsNavTabs('));

describe('whiteboard keyboard actions and editing boundaries', () => {
    let dom, calls, context;
    beforeEach(() => {
        dom = new JSDOM('<input><textarea></textarea><div contenteditable="true"></div>');
        calls = [];
        const record = name => arg => calls.push(arg === undefined ? name : `${name}:${arg}`);
        context = vm.createContext({ document: dom.window.document, wbIsOpen: true, wbIsVanishing: false,
            wbCanvas: { getActiveObject: () => null }, whiteboardCloneObject: record('clone'),
            whiteboardEraseObject: record('erase'), whiteboardDeleteObject: record('delete'),
            whiteboardAction: record('action'), getWhiteboardAction: action => action,
            whiteboardAddObj: record('add'), whiteboardResetAllMode() {},
            whiteboardIsVanishingMode: record('vanishing'), confirmClearBoard: record('clear') });
        vm.runInContext(textTarget + shortcuts + '\nsetupWhiteboardShortcuts();', context);
    });
    afterEach(() => dom.window.close());
    function press(key, code, mods = {}, target = dom.window.document.body) {
        const event = new dom.window.KeyboardEvent('keydown', { key, code, bubbles: true, cancelable: true, ...mods });
        target.dispatchEvent(event);
        return event.defaultPrevented;
    }
    it('creates circles and triangles without dispatching clone or general shortcuts', () => {
        for (const modifier of ['ctrlKey', 'metaKey']) {
            assert(press('c', 'KeyC', { [modifier]: true, altKey: true }));
            assert(press('k', 'KeyK', { [modifier]: true, altKey: true }));
            for (const key of ['x', 'z', 'y', 'g']) assert.equal(press(key, `Key${key.toUpperCase()}`, { [modifier]: true, altKey: true }), false);
        }
        assert.deepEqual(calls, ['add:circle', 'add:triangle', 'add:circle', 'add:triangle']);
        assert.match(fs.readFileSync(require.resolve('../public/views/Room.html'), 'utf8'), />K<\/span> = Triangle/);
    });
    it('keeps clone, erase, deletion and undo/redo outside text editing', () => {
        for (const [key, mods] of [['C', { ctrlKey: true }], ['x', { metaKey: true }],
            ['z', { ctrlKey: true }], ['Z', { metaKey: true, shiftKey: true }], ['y', { ctrlKey: true }], ['Delete', {}]]) {
            assert(press(key, '', mods));
        }
        assert.deepEqual(calls, ['clone', 'erase', 'action:undo', 'action:redo', 'action:redo', 'delete']);
    });
    it('leaves clipboard, deletion, shapes and undo to focused text fields and Fabric text editing', () => {
        const doc = dom.window.document;
        const editable = doc.querySelector('[contenteditable]');
        Object.defineProperty(editable, 'isContentEditable', { value: true });
        for (const target of [doc.querySelector('input'), doc.querySelector('textarea'), editable]) {
            for (const key of ['c', 'x', 'z', 'y', 'Delete', 'Backspace']) assert.equal(press(key, '', { ctrlKey: true }, target), false);
            assert.equal(press('c', 'KeyC', { ctrlKey: true, altKey: true }, target), false);
        }
        context.wbCanvas.getActiveObject = () => ({ isEditing: true });
        assert.equal(press('Delete', ''), false);
        assert.equal(press('k', 'KeyK', { metaKey: true, altKey: true }), false);
        assert.deepEqual(calls, []);
    });
    it('does not intercept IME composition or keys when the board is closed', () => {
        assert.equal(press('c', 'KeyC', { ctrlKey: true, isComposing: true }), false);
        context.wbIsOpen = false;
        assert.equal(press('c', 'KeyC', { ctrlKey: true }), false);
        assert.deepEqual(calls, []);
    });
});
