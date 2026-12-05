'use strict';

const assert = require('assert');
const http = require('http');
const sinon = require('sinon');
const IAMClient = require('../../lib/IAMClient');

describe('agent sockets', () => {
    let server;
    let port;
    let pending;
    let holdResponses;
    let usedSockets;

    function handler(req, res) {
        usedSockets.push(req.socket.remotePort);
        pending.push(res);
        if (!holdResponses || pending.length === holdResponses) {
            pending.forEach(r => r.writeHead(200).end());
            pending = [];
        }
    }

    function healthcheck(client) {
        return new Promise((resolve, reject) => {
            client.healthcheck(null, err => (err ? reject(err) : setImmediate(resolve)));
        });
    }

    beforeEach(done => {
        pending = [];
        usedSockets = [];
        server = http
            .createServer(handler)
            .listen(0, () => {
                port = server.address().port;
                done();
            })
            .on('error', done);
    });

    afterEach(done => {
        server.closeAllConnections();
        server.close(done);
    });

    it('should rotate requests over the pooled sockets', async () => {
        const client = new IAMClient('127.0.0.1', port);

        // open two sockets with concurrent requests
        holdResponses = 2;
        await Promise.all([healthcheck(client), healthcheck(client)]);

        holdResponses = 0;
        usedSockets = [];
        for (let i = 0; i < 4; i++) {
            await healthcheck(client);
        }
        assert.strictEqual(new Set(usedSockets).size, 2);
    });

    it('should renew sockets after their lifetime', async () => {
        const clock = sinon.useFakeTimers({ now: Date.now(), toFake: ['Date'] });
        try {
            const client = new IAMClient('127.0.0.1', port);
            await healthcheck(client);

            clock.tick(2 * 60 * 1000);
            await healthcheck(client);
            assert.strictEqual(usedSockets[1], usedSockets[0]);

            // past the maximum lifetime, the socket is closed once the request is done
            clock.tick(6 * 60 * 1000);
            await healthcheck(client);
            assert.strictEqual(usedSockets[2], usedSockets[0]);

            await healthcheck(client);
            assert.notStrictEqual(usedSockets[3], usedSockets[0]);
        } finally {
            clock.restore();
        }
    });
});
