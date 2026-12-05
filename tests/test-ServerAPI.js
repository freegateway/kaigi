'use strict';

// npx mocha test-ServerApi.js

require('should');

const sinon = require('sinon');
const proxyquire = require('proxyquire');
const jwt = require('jsonwebtoken');
const { decryptPayload } = require('../app/src/TokenPayload');
const ServerApi = require('../app/src/ServerApi');
const config = require('../app/src/config');
const { getJwtKeys } = require('../app/src/JwtSecret');

describe('test-ServerAPI', () => {
    let serverApi;
    const host = 'example.com';
    const authorization = 'secret-key';
    const apiKeySecret = 'secret-key';
    const timestamp = new Date().toISOString();

    beforeEach(() => {
        // Mocking config values
        sinon.stub(config.api, 'keySecret').value(apiKeySecret);
        serverApi = new ServerApi(host, authorization);
    });

    afterEach(() => {
        sinon.restore();
    });

    describe('isAuthorized', () => {
        it('should return true when authorization matches the api key secret', () => {
            serverApi.isAuthorized().should.be.true();
        });

        it('should return false when authorization does not match the api key secret', () => {
            serverApi = new ServerApi(host, 'wrong-key');
            serverApi.isAuthorized().should.be.false();
        });
    });

    describe('getStats', () => {
        it('should return total number of rooms and users', () => {
            const roomList = new Map([
                [
                    'room1',
                    {
                        peers: new Map([
                            ['peer1', { peer_info: { peer_name: 'John Doe' } }],
                            ['peer2', { peer_info: { peer_name: 'Jane Doe' } }],
                        ]),
                    },
                ],
                [
                    'room2',
                    {
                        peers: new Map([['peer3', { peer_info: { peer_name: 'Sam Smith' } }]]),
                    },
                ],
            ]);

            const result = serverApi.getStats(roomList, timestamp);

            result.should.deepEqual({
                timestamp: timestamp,
                totalRooms: 2,
                totalUsers: 3,
            });
        });

        it('should return 0 users when there are no peers in any room', () => {
            const roomList = new Map([
                ['room1', { peers: new Map() }],
                ['room2', { peers: new Map() }],
            ]);

            const result = serverApi.getStats(roomList, timestamp);

            result.should.deepEqual({
                timestamp: timestamp,
                totalRooms: 2,
                totalUsers: 0,
            });
        });

        it('should return 0 rooms when roomList is empty', () => {
            const roomList = new Map();

            const result = serverApi.getStats(roomList, timestamp);

            result.should.deepEqual({
                timestamp: timestamp,
                totalRooms: 0,
                totalUsers: 0,
            });
        });
    });

    describe('getMeetings', () => {
        it('should return formatted meetings with peer information', () => {
            const roomList = new Map([
                [
                    'room1',
                    {
                        peers: new Map([
                            [
                                'peer1',
                                {
                                    peer_info: {
                                        peer_name: 'John Doe',
                                        peer_presenter: true,
                                        peer_video: true,
                                        peer_audio: true,
                                        peer_screen: false,
                                        peer_hand: false,
                                        os_name: 'Windows',
                                        os_version: '10',
                                        browser_name: 'Chrome',
                                        browser_version: '100',
                                    },
                                },
                            ],
                        ]),
                    },
                ],
            ]);

            const result = serverApi.getMeetings(roomList);
            result.should.deepEqual([
                {
                    roomId: 'room1',
                    peers: [
                        {
                            name: 'John Doe',
                            presenter: true,
                            video: true,
                            audio: true,
                            screen: false,
                            hand: false,
                            os: 'Windows 10',
                            browser: 'Chrome 100',
                        },
                    ],
                },
            ]);
        });

        it('should handle rooms with no peers', () => {
            const roomList = new Map([['room1', { peers: new Map() }]]);
            const result = serverApi.getMeetings(roomList);
            result.should.deepEqual([{ roomId: 'room1', peers: [] }]);
        });
    });

    describe('opaque meeting navigation', () => {
        it('never embeds meeting keys, tokens, credentials, or media preferences in invitations', () => {
            const data={room:'private-key',token:{username:'secret-user',password:'secret-pass'},noiseSuppression:true};
            serverApi.getMeetingURL().should.equal('https://example.com/');
            serverApi.getJoinURL(data).should.equal('https://example.com/');
        });
    });

    describe('getToken', () => {
        it('should return an encrypted JWT token', () => {
            const jwtSecret = 'test-jwt-secret-0123456789-abcdefghijkl';
            const keys = getJwtKeys(jwtSecret);
            const jwtKey = keys.auth;
            const ServerApi = proxyquire('../app/src/ServerApi', {
                './config': {
                    api: { keySecret: apiKeySecret },
                    security: { jwt: { key: jwtSecret, exp: '1h' } },
                    '@noCallThru': true,
                },
            });
            serverApi = new ServerApi(host, authorization);
            const tokenData = { username: 'user', sessionId: 'session-id', password: 'pass', presenter: true, expire: '1h' };
            const signStub = sinon.stub(jwt, 'sign').returns('jwtToken');

            const result = serverApi.getToken(tokenData);
            result.should.equal('jwtToken');

            const [claims, key, options] = signStub.firstCall.args;
            key.should.equal(jwtKey);
            options.should.deepEqual({ expiresIn: '1h' });
            JSON.parse(decryptPayload(claims.data, keys.authPayload)).should.deepEqual({
                username: 'user', sessionId: 'session-id', presenter: 'false',
            });
            (() => serverApi.getToken({ username: 'user', password: 'pass' })).should.throw(/session required/);

        });

        it('should return an empty string if no token data is provided', () => {
            const result = serverApi.getToken(null);
            result.should.equal('');
        });
    });

    describe('endMeeting', () => {
        it('should end an existing meeting and return success', () => {
            const removePeerStub = sinon.stub();
            const sendToAllStub = sinon.stub();
            const roomList = new Map([
                [
                    'room1',
                    {
                        getPeers: () =>
                            new Map([
                                ['peer1', {}],
                                ['peer2', {}],
                            ]),
                        removePeer: removePeerStub,
                        sendToAll: sendToAllStub,
                    },
                ],
            ]);

            const result = serverApi.endMeeting(roomList, 'room1');

            result.should.deepEqual({ success: true, message: 'Meeting ended', room: 'room1' });
            sendToAllStub.calledOnce.should.be.true();
            sendToAllStub
                .calledWith('cmd', { type: 'ejectAll', peer_name: 'API', broadcast: true, redirect: '' })
                .should.be.true();
            removePeerStub.calledTwice.should.be.true();
            roomList.has('room1').should.be.false();
        });

        it('should pass redirect URL to peers when provided', () => {
            const removePeerStub = sinon.stub();
            const sendToAllStub = sinon.stub();
            const roomList = new Map([
                [
                    'room1',
                    {
                        getPeers: () => new Map([['peer1', {}]]),
                        removePeer: removePeerStub,
                        sendToAll: sendToAllStub,
                    },
                ],
            ]);

            const result = serverApi.endMeeting(roomList, 'room1', 'https://example.com/goodbye');

            result.should.deepEqual({ success: true, message: 'Meeting ended', room: 'room1' });
            sendToAllStub
                .calledWith('cmd', {
                    type: 'ejectAll',
                    peer_name: 'API',
                    broadcast: true,
                    redirect: 'https://example.com/goodbye',
                })
                .should.be.true();
            removePeerStub.calledOnce.should.be.true();
            roomList.has('room1').should.be.false();
        });

        it('should use empty redirect when redirect is not provided', () => {
            const sendToAllStub = sinon.stub();
            const roomList = new Map([
                [
                    'room1',
                    {
                        getPeers: () => new Map([['peer1', {}]]),
                        removePeer: sinon.stub(),
                        sendToAll: sendToAllStub,
                    },
                ],
            ]);

            serverApi.endMeeting(roomList, 'room1');

            sendToAllStub
                .calledWith('cmd', { type: 'ejectAll', peer_name: 'API', broadcast: true, redirect: '' })
                .should.be.true();
        });

        it('should return error when room does not exist', () => {
            const roomList = new Map();

            const result = serverApi.endMeeting(roomList, 'nonexistent');

            result.should.deepEqual({ success: false, error: 'Room not found' });
        });

        it('should pass a normalized reason message to peers when provided', () => {
            const sendToAllStub = sinon.stub();
            const roomList = new Map([
                [
                    'room1',
                    {
                        getPeers: () => new Map([['peer1', {}]]),
                        removePeer: sinon.stub(),
                        sendToAll: sendToAllStub,
                    },
                ],
            ]);

            serverApi.endMeeting(roomList, 'room1', '', '  Session\ntime expired  ');

            sendToAllStub
                .calledWith('cmd', {
                    type: 'ejectAll',
                    peer_name: 'API',
                    broadcast: true,
                    redirect: '',
                    message: 'Session time expired',
                })
                .should.be.true();
        });

        it('should omit the reason message when it is empty or not a string', () => {
            for (const message of ['   ', 123, { text: 'x' }, null]) {
                const sendToAllStub = sinon.stub();
                const roomList = new Map([
                    [
                        'room1',
                        {
                            getPeers: () => new Map(),
                            removePeer: sinon.stub(),
                            sendToAll: sendToAllStub,
                        },
                    ],
                ]);

                serverApi.endMeeting(roomList, 'room1', '', message);

                sendToAllStub.firstCall.args[1].should.not.have.property('message');
            }
        });

        it('should cap the reason message length', () => {
            ServerApi.normalizeEjectMessage('a'.repeat(500)).length.should.equal(200);
        });

        it('should handle room with no peers', () => {
            const sendToAllStub = sinon.stub();
            const roomList = new Map([
                [
                    'room1',
                    {
                        getPeers: () => new Map(),
                        removePeer: sinon.stub(),
                        sendToAll: sendToAllStub,
                    },
                ],
            ]);

            const result = serverApi.endMeeting(roomList, 'room1');

            result.should.deepEqual({ success: true, message: 'Meeting ended', room: 'room1' });
            roomList.has('room1').should.be.false();
        });
    });

    describe('getRandomNumber', () => {
        it('should return a random number between 0 and 999999', () => {
            const result = serverApi.getRandomNumber();
            result.should.be.within(0, 999999);
        });
    });
});
