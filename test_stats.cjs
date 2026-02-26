const http = require('http');

// 1. Login to get token
const loginData = new URLSearchParams({
    'username': 'test@example.com',
    'password': 'password123'
}).toString();

const loginOptions = {
    hostname: '127.0.0.1',
    port: 8000,
    path: '/auth/login',
    method: 'POST',
    headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(loginData)
    }
};

const loginReq = http.request(loginOptions, (res) => {
    let data = '';
    res.on('data', (chunk) => data += chunk);
    res.on('end', () => {
        if (res.statusCode === 200) {
            const token = JSON.parse(data).access_token;
            console.log('Login successful. Token obtained.');
            getStats(token);
        } else {
            console.error('Login failed:', res.statusCode, data);
        }
    });
});

loginReq.write(loginData);
loginReq.end();

// 2. Call stats endpoint
function getStats(token) {
    const options = {
        hostname: '127.0.0.1',
        port: 8000,
        path: '/log-work/stats',
        method: 'GET',
        headers: {
            'Authorization': `Bearer ${token}`
        }
    };

    const req = http.request(options, (res) => {
        let data = '';
        res.on('data', (chunk) => data += chunk);
        res.on('end', () => {
            console.log(`Stats Endpoint Status: ${res.statusCode}`);
            console.log('Stats Response:', data);
        });
    });

    req.on('error', (e) => console.error(e));
    req.end();
}
