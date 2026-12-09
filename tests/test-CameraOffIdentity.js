'use strict';
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync(require.resolve('../public/js/RoomClient.js'), 'utf8');
function fixture() {
    const dom = new JSDOM('<div id="initVideoOff" style="display:flex"><div id="initVideoOffAvatar"></div><span id="initVideoOffName"></span></div><input id="usernameInput">', { url: 'https://meet.example' });
    const context = vm.createContext({ document: dom.window.document, window: dom.window, console, swalBackground: '#111', Swal: { fire: options => { context.lastDialog = options; } } });
    vm.runInContext(source + ';globalThis.Client = RoomClient;', context);
    return { dom, context, Client: context.Client, client: Object.create(context.Client.prototype) };
}
describe('camera-off full names and compact avatar initials', () => {
    it('uses first/last initials with grapheme boundaries and preserves supplied name order', () => {
        const f = fixture();
        try {
            for (const [name, expected] of [['John Doe','JD'],['Jean Dupont','JD'],['山田 太郎','山太'],['山田太郎','山'],['Madonna','M'],['  John\tRonald Tolkien ','JT'],['E\u0301lodie O’Neill','E\u0301O'],['👩‍💻 John Doe','JD'],['',''],['…','']]) {
                assert.equal(f.Client.getAvatarInitials(name), expected, name);
                const svg = new JSDOM(decodeURIComponent(f.client.genAvatarSvg(name,32).split(',')[1]), { contentType: 'image/svg+xml' });
                assert.equal(svg.window.document.querySelector('text')?.textContent || '', expected);
                assert.equal(svg.window.document.querySelector('script, image, foreignObject'), null);
                svg.window.close();
            }
        } finally { f.dom.window.close(); }
    });
    it('renders full names as untranslated direction-aware text with a separate camera status', () => {
        const f = fixture();
        try {
            for (const name of ['John Doe','山田 太郎','Jean Dupont','Camera is off','<img src=x onerror=alert(1)> & "Name"','長い名前 '.repeat(50)]) {
                const avatar = f.dom.window.document.createElement('img'); avatar.id = 'peer__img';
                const identity = f.client.createCameraOffIdentity(name,avatar), label = identity.querySelector('.camera-off-name');
                assert.equal(label.textContent,name); assert.equal(label.title,name); assert.equal(label.dir,'auto'); assert(label.classList.contains('notranslate'));
                assert.equal(identity.querySelectorAll('img').length,1); assert.equal(identity.querySelector('[onerror], script'),null);
                assert.equal(identity.querySelector('.camera-off-status').textContent,'Camera is off'); assert.equal(avatar.id,'peer__img');
                assert.equal(label.tagName,'BUTTON'); label.click(); assert.equal(f.context.lastDialog.html.textContent,name);
                const popup=f.dom.window.document.createElement('div');f.context.lastDialog.willOpen(popup);
                assert.equal(popup.getAttribute('aria-labelledby'),f.context.lastDialog.html.id);
                assert.equal(f.context.lastDialog.html.querySelector('img, script'),null); assert(f.context.lastDialog.html.classList.contains('notranslate'));
                const svg = new JSDOM(decodeURIComponent(f.Client.getAvatarSvg(name,250,true).split(',')[1]), { contentType: 'image/svg+xml' });
                assert.equal(svg.window.document.querySelector('text'),null); assert(svg.window.document.querySelector('path')); svg.window.close();
            }
        } finally { f.dom.window.close(); }
    });
    it('retains same-origin custom avatars and restores the person silhouette on reset', () => {
        const f = fixture();
        try {
            const img = f.dom.window.document.createElement('img'); img.id='peer__img'; f.dom.window.document.body.append(img);
            f.client.getId=id=>f.dom.window.document.getElementById(id); f.client.isValidAvatarURL=url=>url==='https://meet.example/photo.png';
            f.client.setVideoAvatarImgName(img.id,'John Doe','https://meet.example/photo.png'); assert.equal(img.src,'https://meet.example/photo.png');
            for (const avatar of [false,'https://outside.example/photo.png']) {
                f.client.setVideoAvatarImgName(img.id,'John Doe',avatar); assert.equal(img.src,f.Client.getAvatarSvg('John Doe',250,true));
            }
            vm.runInContext('cfg.useAvatarSvg = false',f.context); f.client.setVideoAvatarImgName(img.id,'John Doe',false);
            assert.equal(img.getAttribute('src'),vm.runInContext('image.avatar',f.context));
        } finally { f.dom.window.close(); }
    });
    it('shows the full pre-meeting name even when a custom avatar has already loaded', () => {
        const f = fixture();
        try {
            const document=f.dom.window.document, images=[];
            Object.assign(f.context,{getId:id=>document.getElementById(id),initVideoSelect:{options:[{}]},peer_avatar:false,initGravatarToken:0,initGravatarTimer:null,clearTimeout,isValidAvatarURL:()=>true,Image:function(){const img=document.createElement('img');images.push(img);return img;}});
            const room=fs.readFileSync(require.resolve('../public/js/Room.js'),'utf8'), start=room.indexOf('function updateInitVideoOffAvatar()');
            vm.runInContext(room.slice(start,room.indexOf('function handleInitVideoOffClick()',start)),f.context);
            document.getElementById('usernameInput').value='John Doe'; f.context.updateInitVideoOffAvatar();
            assert.equal(document.getElementById('initVideoOffName').textContent,'John Doe'); assert.equal(document.querySelector('#initVideoOffAvatar img').src,f.Client.getAvatarSvg('John Doe',88,true));
            f.context.peer_avatar='https://meet.example/photo.png'; f.context.updateInitVideoOffAvatar(); images[0].onload();
            document.getElementById('usernameInput').value='山田 太郎'; f.context.updateInitVideoOffAvatar();
            assert.equal(document.getElementById('initVideoOffName').textContent,'山田 太郎'); assert.equal(document.querySelector('#initVideoOffAvatar img').src,'https://meet.example/photo.png');
        } finally { f.dom.window.close(); }
    });
});
