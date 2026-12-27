'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const net = require('node:net');
const tls = require('node:tls');
const { execFileSync } = require('node:child_process');
const nodemailer = require('nodemailer');

describe('Nodemailer explicit SMTP TLS transport', function () {
    this.timeout(6000);
    let directory, key, cert;
    before(() => {
        directory = fs.mkdtempSync(path.join(os.tmpdir(), 'kaigi-smtp-tls-'));
        execFileSync('openssl', ['req','-x509','-newkey','rsa:2048','-nodes','-days','1',
            '-subj','/CN=localhost','-addext','subjectAltName=DNS:localhost',
            '-keyout',path.join(directory,'key.pem'),'-out',path.join(directory,'cert.pem')],
            {stdio:'ignore'});
        key = fs.readFileSync(path.join(directory,'key.pem'));
        cert = fs.readFileSync(path.join(directory,'cert.pem'));
    });
    after(() => { if (directory) fs.rmSync(directory,{recursive:true,force:true}); });

    for (const secure of [true,false]) {
        it('verifies the certificate and sends an authenticated envelope over ' + (secure?'implicit TLS':'STARTTLS'), async () => {
            const sockets = new Set(), commands = [];
            const context = tls.createSecureContext({key,cert});
            let dataMode = false, delivered = false;
            const handle = (socket, encrypted, greeting) => {
                sockets.add(socket);
                socket.on('error',()=>{});
                if (greeting) socket.write('220 localhost fixture\r\n');
                let buffer='';
                const onData=chunk=>{
                    buffer+=chunk.toString();
                    let end;
                    while ((end=buffer.indexOf('\r\n'))>=0) {
                        const line=buffer.slice(0,end); buffer=buffer.slice(end+2);
                        if (dataMode) {
                            if (line==='.') {dataMode=false;delivered=true;socket.write('250 queued\r\n');}
                            continue;
                        }
                        commands.push({line,encrypted});
                        if (/^EHLO /.test(line)) socket.write(encrypted?'250-localhost\r\n250 AUTH PLAIN\r\n':'250-localhost\r\n250 STARTTLS\r\n');
                        else if (line==='STARTTLS') {
                            socket.removeListener('data',onData);
                            socket.write('220 Ready for TLS\r\n',()=>{
                                const upgraded=new tls.TLSSocket(socket,{isServer:true,secureContext:context});
                                handle(upgraded,true,false);
                            });
                            return;
                        } else if (/^AUTH /.test(line)) socket.write('235 authenticated\r\n');
                        else if (/^DATA/.test(line)) {dataMode=true;socket.write('354 go ahead\r\n');}
                        else if (/^QUIT/.test(line)) socket.end('221 bye\r\n');
                        else socket.write('250 ok\r\n');
                    }
                };
                socket.on('data',onData);
            };
            const server=secure?tls.createServer({key,cert},socket=>handle(socket,true,true)):
                net.createServer(socket=>handle(socket,false,true));
            await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
            const transport=nodemailer.createTransport({host:'127.0.0.1',port:server.address().port,
                secure, requireTLS:!secure, tls:{ca:cert,servername:'localhost',rejectUnauthorized:true},
                auth:{user:'fixture',pass:'fixture-password'},connectionTimeout:2000,socketTimeout:2000});
            try {
                const info=await transport.sendMail({from:'sender@example.test',to:'recipient@example.test',
                    subject:'fixture',text:'test'});
                assert.equal(info.envelope.from,'sender@example.test');
                assert.deepEqual(info.envelope.to,['recipient@example.test']);
                assert(delivered);
                assert(commands.some(c=>/^AUTH /.test(c.line) && c.encrypted));
                assert(commands.filter(c=>/^(AUTH|MAIL FROM|RCPT TO|DATA)/.test(c.line)).every(c=>c.encrypted));
                if (!secure) assert(commands.some(c=>c.line==='STARTTLS' && !c.encrypted));
            } finally {
                transport.close();
                for (const socket of sockets) socket.destroy();
                await new Promise(resolve=>server.close(resolve));
            }
        });
    }
});
