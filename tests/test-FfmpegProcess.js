'use strict';

require('should');

const { EventEmitter } = require('node:events');
const { PassThrough } = require('node:stream');
const proxyquire = require('proxyquire');
const sinon = require('sinon');

describe('test-FfmpegProcess', () => {
    function setup() {
        const child = new EventEmitter();
        child.stdin = new PassThrough();
        child.stdout = new PassThrough();
        child.stderr = new PassThrough();
        child.kill = sinon.stub();

        const spawn = sinon.stub().returns(child);
        const { spawnFfmpeg } = proxyquire('../app/src/FfmpegProcess', {
            'node:child_process': { spawn },
        });

        return { child, spawn, spawnFfmpeg };
    }

    it('spawns FFmpeg with piped input and reports a successful exit', () => {
        const { child, spawn, spawnFfmpeg } = setup();
        const input = new PassThrough();
        const onStart = sinon.spy();
        const onEnd = sinon.spy();

        const process = spawnFfmpeg('/usr/bin/ffmpeg', ['-i', 'pipe:0', 'rtmp://example/live'], input, {
            onStart,
            onEnd,
        });
        child.emit('spawn');
        child.emit('close', 0, null);

        process.should.equal(child);
        spawn
            .calledOnceWithExactly('/usr/bin/ffmpeg', ['-i', 'pipe:0', 'rtmp://example/live'], {
                stdio: ['pipe', 'pipe', 'pipe'],
            })
            .should.be.true();
        onStart.calledOnce.should.be.true();
        onEnd.calledOnce.should.be.true();
    });

    it('reports stderr when FFmpeg exits unsuccessfully', () => {
        const { child, spawnFfmpeg } = setup();
        const onError = sinon.spy();
        const onEnd = sinon.spy();

        spawnFfmpeg('/usr/bin/ffmpeg', ['-version'], null, { onError, onEnd });
        child.stderr.write('invalid output');
        child.emit('close', 1, null);

        onError.calledOnce.should.be.true();
        onError.firstCall.args[0].message.should.equal('FFmpeg exited with code 1');
        onError.firstCall.args[2].should.equal('invalid output');
        onEnd.notCalled.should.be.true();
    });

    it('reports a spawn error once when the process closes', () => {
        const { child, spawnFfmpeg } = setup();
        const onError = sinon.spy();
        const error = new Error('spawn ENOENT');

        spawnFfmpeg('/missing/ffmpeg', [], null, { onError });
        child.emit('error', error);
        child.emit('close', -2, null);

        onError.calledOnceWithExactly(error, '', '').should.be.true();
    });
    it('handles input read errors, stops the child and reports the source failure exactly once', () => {
        const { child, spawnFfmpeg } = setup();
        const input = new PassThrough(), onError = sinon.spy(), onEnd = sinon.spy();
        const error = new Error('input read EISDIR');
        spawnFfmpeg('/usr/bin/ffmpeg', [], input, { onError, onEnd });
        input.emit('error', error);
        child.kill.calledOnceWithExactly('SIGTERM').should.be.true();
        child.emit('close', null, 'SIGTERM'); child.emit('close', null, 'SIGTERM');
        onError.calledOnceWithExactly(error, '', '').should.be.true();
        onEnd.notCalled.should.be.true();input.destroyed.should.be.true();
        (() => input.emit('error', new Error('late failure'))).should.not.throw();
    });
    it('reaps an actual child after its input stream fails', async function () {
        this.timeout(5000);
        const { spawnFfmpeg } = require('../app/src/FfmpegProcess');
        const input = new PassThrough();
        let child;
        await new Promise((resolve, reject) => {
            child = spawnFfmpeg(process.execPath, ['-e', 'process.stdin.resume();setInterval(()=>{},1000)'], input, {
                onStart() { input.destroy(new Error('fixture read failure')); },
                onError(error) { try { error.message.should.equal('fixture read failure'); resolve(); } catch(e) {reject(e);} },
                onEnd() { reject(new Error('unexpected success')); },
            });
        });
        (() => process.kill(child.pid, 0)).should.throw();
    });

});
