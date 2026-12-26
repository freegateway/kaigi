'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const room = fs.readFileSync('public/js/Room.js', 'utf8');
const clientSource = fs.readFileSync('public/js/RoomClient.js', 'utf8');
const extract = name => room.match(new RegExp('function ' + name + '\\([^)]*\\) \\{[\\s\\S]*?\\n\\}'))[0];

describe('F58 independent controls', () => {
    it('ignores the obsolete combined preference and restores only individual off choices', () => {
        for (const [saved, available, expected] of [
            [{audio: true, video: false, audioVideo: false}, [true,true], [true,false]],
            [{audio: false, video: true, audioVideo: false}, [true,true], [false,true]],
            [{audio: true, video: true, audioVideo: false}, [true,false], [true,false]],
            [{audio: false, video: false, audioVideo: true}, [true,true], [false,false]],
        ]) {
            const context = vm.createContext({
                lS: {getLocalStorageInitConfig: () => saved},
                isAudioAllowed: available[0], isVideoAllowed: available[1],
                handleAudio() { context.isAudioAllowed = !context.isAudioAllowed; },
                handleVideo() { context.isVideoAllowed = !context.isVideoAllowed; },
            });
            vm.runInContext(extract('checkInitConfig') + '; checkInitConfig()', context);
            assert.deepEqual([context.isAudioAllowed, context.isVideoAllowed], expected);
        }
    });
    it('preserves the other preference on the first independent write', () => {
        const dom = new JSDOM('', {url:'https://meet.example'});
        try {
            dom.window.localStorage.setItem('INIT_CONFIG', JSON.stringify({audio:false,video:false,audioVideo:false}));
            const context = vm.createContext({localStorage:dom.window.localStorage});
            vm.runInContext(fs.readFileSync('public/js/LocalStorage.js','utf8') + ';globalThis.ls=new LocalStorage()',context);
            context.ls.setInitConfig('video', true);
            assert.deepEqual(JSON.parse(dom.window.localStorage.getItem('INIT_CONFIG')), {audio:false,video:true});
        } finally { dom.window.close(); }
    });
    it('keeps words and identifiers intact while replacing standalone or unambiguous emoji', () => {
        const mapping = room.match(/^const chatInputEmoji = \{[\s\S]*?^\};/m)[0];
        const context = vm.createContext({});
        vm.runInContext(mapping + '\n' + extract('replaceEmojiShortcuts'),context);
        for (const value of ['Agenda:Demo','price:$5','issue:#12','FOXDIE','10:30','https://example.test:443','mailto:me@a.com','議題:Demo'])
            assert.equal(context.replaceEmojiShortcuts(value),value);
        assert.equal(context.replaceEmojiShortcuts(':D hello:) XD i<3u'), '😀 hello😃 😆 i❤️u');
    });
    it('uses document-owned fullscreen exit and refuses false URL schemes', () => {
        const dom = new JSDOM('<video id="video"></video>');
        try {
            let exits=0;
            dom.window.document.exitFullscreen=()=>{exits++};
            const context=vm.createContext({window:dom.window,document:dom.window.document,URL:dom.window.URL});
            vm.runInContext(clientSource+';globalThis.proto=RoomClient.prototype;',context);
            const client=Object.create(context.proto);
            client.goOutFullscreen();
            assert.equal(exits,1);
            for(const value of ['Agenda: demo','javascript:alert(1)','data:text/html,test','https:foo','https://foo bar'])
                assert.equal(client.isValidHttpURL(value),false);
            assert.equal(client.isValidHttpURL('https://example.test/path?q=1'),true);
        } finally { dom.window.close(); }
    });
    it('uses the instance configuration in preference to inherited file-sharing values', () => {
        const os = require('node:os'), path = require('node:path');
        const { spawnSync } = require('node:child_process');
        const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'kaigi-f58-config-'));
        try {
            const base = 'WEB_LISTEN_PORT=7443\nWEB_URL=https://example.test\nMEDIA_MIN_PORT=40000\nMEDIA_MAX_PORT=40100\nMEDIA_ANNOUNCED_IP=127.0.0.1\n';
            const env = {...process.env, KAIGI_INSTANCE:'test', KAIGI_CONFIG_DIR:dir,
                KAIGI_STATE_DIR:path.join(dir,'state'), ENABLE_FILE_SHARING:'true'};
            for (const [value, expected] of [['false','false'],['true','true'],['invalid',null]]) {
                fs.writeFileSync(path.join(dir,'kaigi.conf'),base+'ENABLE_FILE_SHARING='+value+'\n');
                const result=spawnSync(process.execPath,['-e',"console.log(require('./app/src/config').ui.buttons.settings.fileSharing)"],{env,encoding:'utf8'});
                if (expected === null) assert.notEqual(result.status,0);
                else { assert.equal(result.status,0,result.stderr); assert.equal(result.stdout.trim().split('\n').pop(),expected); }
            }
        } finally { fs.rmSync(dir,{recursive:true,force:true}); }
    });
    it('does not start client file transfer or open picker with the instance restriction', async () => {
        const context=vm.createContext({BUTTONS:{settings:{fileSharing:false}}});
        vm.runInContext(clientSource+';globalThis.proto=RoomClient.prototype;',context);
        const client=Object.create(context.proto);
        client.socket={emit(){throw Error('unexpected packet')}};
        client.openFilePickerModal=()=>{throw Error('unexpected modal')};
        await client.selectFileToShare('peer');
        client.sendFileInformations({},'peer'); client.sendFileData('peer',false);
        client.handleDD('video','peer');
    });
});
