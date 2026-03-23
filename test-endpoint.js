const http = require('http');

// Test the endpoint directly
function testEndpoint() {
    const options = {
        hostname: 'localhost',
        port: 3001,
        path: '/api/evaluator/dashboard-data',
        method: 'GET',
        headers: {
            'Authorization': 'Bearer test-token',
            'Content-Type': 'application/json'
        }
    };

    const req = http.request(options, (res) => {
        console.log(`📡 Status: ${res.statusCode}`);
        console.log(`📡 Headers:`, res.headers);

        let data = '';
        res.on('data', (chunk) => {
            data += chunk;
        });

        res.on('end', () => {
            console.log('📡 Response:', data);
            if (res.statusCode === 404) {
                console.log('❌ Endpoint not found (404)');
            } else if (res.statusCode === 403) {
                console.log('🔒 Authentication required (403)');
            } else if (res.statusCode === 200) {
                console.log('✅ Endpoint working (200)');
            }
        });
    });

    req.on('error', (error) => {
        console.error('❌ Request error:', error.message);
    });

    req.end();
}

console.log('🔍 Testing /api/evaluator/dashboard-data endpoint...');
testEndpoint();
