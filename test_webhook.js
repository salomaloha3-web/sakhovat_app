const https = require('https');

const payload = JSON.stringify({
    update_id: 1,
    message: {
        message_id: 1,
        from: { id: 123, is_bot: false, first_name: "Test" },
        chat: { id: 123, type: "private" },
        date: 1600000000,
        text: "/start"
    }
});

const options = {
    hostname: 'telegram-ooj2icdyn-lols-projects-7b2f8cd7.vercel.app',
    path: '/api/webhook',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': payload.length
    }
};

const req = https.request(options, (res) => {
    console.log(`STATUS: ${res.statusCode}`);
    res.on('data', (d) => process.stdout.write(d));
});

req.on('error', (e) => console.error(e));
req.write(payload);
req.end();
