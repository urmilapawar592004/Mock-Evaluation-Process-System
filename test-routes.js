const http = require('http');

// Test all evaluator routes to see which ones exist
const testRoutes = [
    '/api/evaluator/batch-assignments',
    '/api/evaluator/technology-assignments', 
    '/api/evaluator/dashboard-data',
    '/api/evaluator/evaluation-rounds'
];

async function testRoute(route) {
    return new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: route,
            method: 'GET',
            headers: {
                'Authorization': 'Bearer test-token',
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => {
                data += chunk;
            });

            res.on('end', () => {
                resolve({
                    route,
                    status: res.statusCode,
                    response: data.substring(0, 100) // First 100 chars
                });
            });
        });

        req.on('error', (error) => {
            resolve({
                route,
                status: 'ERROR',
                error: error.message
            });
        });

        req.end();
    });
}

async function testAllRoutes() {
    console.log('🔍 Testing all evaluator API routes...\n');
    
    for (const route of testRoutes) {
        const result = await testRoute(route);
        
        if (result.status === 404) {
            console.log(`❌ ${route} - NOT FOUND (404)`);
        } else if (result.status === 403) {
            console.log(`🔒 ${route} - AUTH REQUIRED (403)`);
        } else if (result.status === 200) {
            console.log(`✅ ${route} - WORKING (200)`);
        } else {
            console.log(`⚠️  ${route} - STATUS ${result.status}`);
        }
    }
    
    console.log('\n🎯 If /api/evaluator/dashboard-data shows 404, the endpoint is not registered.');
    console.log('🔧 This means server needs to be restarted or there\'s a syntax error.');
}

testAllRoutes();
