const http = require('http');

const postData = JSON.stringify({
    email: 'test@example.com',
    password: 'password123',
    re_password: 'password123',
    full_name: 'Test User'
});

const options = {
    hostname: '127.0.0.1',
    port: 8000,
    path: '/auth/register',
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(postData)
    }
};

console.log('Attempting registration...');

const req = http.request(options, (res) => {
    let data = '';

    console.log(`Status Code: ${res.statusCode}`);

    res.on('data', (chunk) => {
        data += chunk;
    });

    res.on('end', () => {
        console.log('Response:', data);
        if (res.statusCode === 200 || res.statusCode === 201) {
            console.log('SUCCESS: User registered');
            attemptLogin(); // Verify login immediately
        } else if (res.statusCode === 400) {
            console.log('User already exists or bad request. Response:', data);
            attemptLogin();
        } else {
            console.log('Failed:', data);
        }
    });
});

req.on('error', (e) => {
    console.error(`Problem with request: ${e.message}`);
});

req.write(postData);
req.end();


function attemptLogin() {
    console.log('Attempting login...');
    // Login requires form-urlencoded
    const loginData = new URLSearchParams({
        'username': 'test@example.com', // OAuth2 form uses username for email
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
        let snippet = '';
        res.on('data', (chunk) => snippet += chunk);
        res.on('end', () => {
            console.log(`Login Status: ${res.statusCode}`);
            console.log(`Login Response: ${snippet}`);
        });
    });

    loginReq.on('error', (e) => console.error(e));
    loginReq.write(loginData);
    loginReq.end();
}
