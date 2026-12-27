'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const { JSDOM } = require('jsdom');
const source = fs.readFileSync('public/js/RoomClient.js', 'utf8');
const roomSource = fs.readFileSync('public/js/Room.js', 'utf8');
const validator = require('../app/src/Validator');

describe('F59 camera capability and notification validation', () => {
    let dom, select, context, Client;
    beforeEach(() => {
        dom = new JSDOM('<select>' + ['default','qvga','vga','hd','fhd','2k','4k','6k','8k']
            .map(value => '<option value="' + value + '">' + value + '</option>').join('') + '</select>');
        select = dom.window.document.querySelector('select');
        context = vm.createContext({ videoQuality: select, videoFps: {value:'30'}, console: { log(){}, warn(){}, error(){} },
            BUTTONS: {main:{startVideoButton:true}}, navigator:{mediaDevices:{}}, isMediaStreamTrackAndTransformerSupported:false,
            setTimeout, clearTimeout });
        vm.runInContext(source + ';globalThis.Client=RoomClient;globalThis.types=mediaType;', context);
        Client = context.Client;
    });
    afterEach(() => dom.window.close());

    function track(width, height) {
        return {readyState:'live', getCapabilities:()=>({width:{max:width},height:{max:height}}),
            getConstraints:()=>({deviceId:{exact:'camera'}}), stop(){this.readyState='ended';}};
    }
    function unavailable() { return Array.from(select.options).filter(o=>o.disabled).map(o=>o.value); }
    it('filters both orientations and restores options after a camera change', () => {
        select.value='8k';
        assert.equal(Client.updateCameraQualityOptions(track(1920,1080)),true);
        assert.deepEqual(unavailable(),['2k','4k','6k','8k']);
        assert.equal(select.value,'default');
        select.value='fhd';
        assert.equal(Client.updateCameraQualityOptions(track(1080,1920)),false);
        assert.equal(select.value,'fhd');
        assert.deepEqual(unavailable(),['2k','4k','6k','8k']);
        Client.updateCameraQualityOptions(track(7680,4320));
        assert.deepEqual(unavailable(),[]);
    });
    it('leaves options available for missing, partial, throwing or ended capabilities', () => {
        for (const candidate of [null,{readyState:'live'},track(1920,undefined),
            {readyState:'live',getCapabilities(){throw Error('unsupported');}},
            {...track(1,1),readyState:'ended'}]) {
            Client.updateCameraQualityOptions(track(640,480));
            Client.updateCameraQualityOptions(candidate);
            assert.deepEqual(unavailable(),[]);
        }
    });
    it('does not publish a camera closed while applying the fallback constraints', async () => {
        select.value='8k';
        const input=track(1920,1080);
        let finish, called=0;
        input.applyConstraints=(constraints)=>{
            assert.equal(constraints.width.ideal,1280);
            assert.equal(constraints.deviceId.exact,'camera');
            called++;
            return new Promise(resolve=>{finish=resolve;});
        };
        const stream={getTracks:()=>[input],getVideoTracks:()=>[input]};
        context.navigator.mediaDevices.getUserMedia=async()=>stream;
        const client=Object.assign(Object.create(Client.prototype),{
            cameraRequest:0, peer_info:{}, producerLabel:new Map(), device:{canProduce:()=>true},
            getId:()=>null, getSelectedIndexValue:s=>s.value, isMobileDevice:false,
            producerTransport:{produce(){assert.fail('stale camera published');}}
        });
        const pending=client.produce(context.types.video,'camera');
        await new Promise(resolve=>setImmediate(resolve));
        assert.equal(called,1);
        client.closeProducer(context.types.video);
        finish();
        await pending;
        assert.equal(input.readyState,'ended');
    });
    it('does not start a camera when changing quality or frame rate while video is off', () => {
        assert.match(roomSource,/videoQuality\.onchange = \(\) => \{\s*if \(video\) rc\.closeThenProduce/);
        assert.match(roomSource,/videoFps\.onchange = \(\) => \{\s*if \(video\) rc\.closeThenProduce/);
        assert.match(roomSource,/RoomClient\.updateCameraQualityOptions\(camStream\.getVideoTracks\(\)\[0\]\)/);
    });
    it('matches server mailbox validation without changing identity classification', () => {
        const client=Object.create(Client.prototype);
        for (const [value,expected] of [['a..b@example.test',false],['a@example.test\n',false],
            ['a@-example.test',false],['a@x..test',false],['a.b+tag@example.test',true],
            ['a_b%c-d@sub.example.test',true],[null,false]]) {
            assert.equal(client.isValidNotificationEmail(value),expected);
            assert.equal(validator.isValidEmail(value),expected);
        }
        assert.equal(client.isValidEmail('a..b@example.test'),true);
    });
});
