'use strict';
const fs = require('node:fs');
const assert = require('node:assert/strict');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const read = name => fs.readFileSync(path.join(root, name), 'utf8');
describe('Digital Sovereignty policy', () => {
    it('has no hosted provider routes or HTTP credential/grant transport', () => {
        const server = read('app/src/Server.js');
        assert.doesNotMatch(server, /users_from_db|users_api_|api_room_exists|source: 'http'|getChatGPT| getDeepSeek|talkToOpenAI|recSyncFinalize|ngrokStart|new S3Client|new Discord|new Mattermost|Sentry\.init|startRTMP/);
        assert.match(server, /\['local', 'ldap'\]\.includes\(session.source\)/);
        assert.match(server, /recSyncFixWebm/);
        assert.match(server, /getWhisperTranscription/); // explicit legacy denial, no backend
        assert.doesNotMatch(read('app/src/config.template.js'), /HOST_USERS_FROM_DB|USERS_API_|CHATGPT_API_KEY|DEEP_SEEK_API_KEY|WHISPER_API_KEY|S3_ACCESS_KEY_ID|MATTERMOST_TOKEN|DISCORD_TOKEN|NGROK_AUTH_TOKEN|SENTRY_DSN|RTMP_SERVER|WIDGET_ROOM_ID/);
    });
    it('does not include proprietary API requests, streaming or iframe embedding in browser code', () => {
        assert.doesNotMatch(read('public/js/RoomClient.js'), /\.request\('getChatGPT|\.request\('getDeepSeek|recSyncFinalize|getYoutubeEmbed|rtmp\.youtube\.com|live-api-s\.facebook\.com|live\.twitch\.tv/);
        for (const file of ['app/src/Discord.js', 'app/src/Mattermost.js', 'app/src/RtmpStreamer.js', 'app/src/lib/whisper.js', 'public/js/RemoteControlSetup.js', 'public/js/RtmpStreamer.js', 'public/js/WhisperTranscription.js']) {
            assert.equal(fs.existsSync(path.join(root, file)), false, file);
        }
    });
});
