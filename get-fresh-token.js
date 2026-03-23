const http = require('http');

// Get fresh evaluator token
async function getFreshToken() {
    console.log('🔑 Getting Fresh Evaluator Token...');
    
    const loginData = JSON.stringify({
        username: 'urmila',
        password: 'eval123',
        role: 'evaluator'
    });
    
    const token = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(loginData)
            }
        };

        const req = http.request(options, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                if (res.statusCode === 200) {
                    const response = JSON.parse(data);
                    resolve(response.token);
                } else {
                    console.log('❌ Login failed:', res.statusCode, data);
                    resolve(null);
                }
            });
        });

        req.on('error', (error) => {
            console.log('❌ Request error:', error.message);
            resolve(null);
        });

        req.write(loginData);
        req.end();
    });

    if (token) {
        console.log('✅ Fresh token received:');
        console.log(`   Token: ${token.substring(0, 50)}...`);
        console.log(`   Length: ${token.length}`);
        
        // Test evaluator dashboard with fresh token
        console.log('\n📊 Testing Dashboard with Fresh Token...');
        
        const dashboardResult = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/evaluator/dashboard-data',
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json'
                }
            };

            const req = http.request(options, (res) => {
                let data = '';
                res.on('data', (chunk) => data += chunk);
                res.on('end', () => {
                    resolve({
                        status: res.statusCode,
                        data: data
                    });
                });
            });

            req.on('error', (error) => {
                resolve({
                    status: 'ERROR',
                    error: error.message
                });
            });

            req.end();
        });

        console.log('📡 Dashboard Response:');
        console.log('   Status:', dashboardResult.status);
        
        if (dashboardResult.status === 200) {
            console.log('✅ Dashboard working with fresh token!');
            const dashboardData = JSON.parse(dashboardResult.data);
            console.log(`📊 Batches: ${dashboardData.batches?.length || 0}`);
            console.log(`👥 Students: ${dashboardData.students?.length || 0}`);
        } else {
            console.log('❌ Dashboard failed:', dashboardResult.status);
        }
    } else {
        console.log('❌ Failed to get token');
    }
}

getFreshToken();
