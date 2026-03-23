const http = require('http');

// Test complete flow: login → get dashboard data
async function testCompleteFlow() {
    console.log('🔍 Testing complete evaluator flow...');
    
    // Step 1: Login as Urmila
    console.log('\n📝 Step 1: Logging in as Urmila...');
    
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
                    console.log('✅ Login successful');
                    resolve(response.token);
                } else {
                    console.log('❌ Login failed:', res.statusCode, data);
                    resolve(null);
                }
            });
        });

        req.on('error', (error) => {
            console.log('❌ Login error:', error.message);
            resolve(null);
        });

        req.write(loginData);
        req.end();
    });

    if (!token) {
        console.log('❌ Cannot proceed without token');
        return;
    }

    console.log('🔑 Token received:', token.substring(0, 20) + '...');

    // Step 2: Test dashboard with real token
    console.log('\n📊 Step 2: Testing dashboard with real token...');
    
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

    console.log('📡 Dashboard API Response:');
    console.log('   Status:', dashboardResult.status);
    
    if (dashboardResult.status === 200) {
        const dashboardData = JSON.parse(dashboardResult.data);
        console.log('✅ Dashboard data received successfully!');
        console.log('📊 Summary:', dashboardData.summary);
        console.log('📚 Batches:', dashboardData.batches.length);
        console.log('💻 Technologies:', dashboardData.technologies.length);
        console.log('👥 Students:', dashboardData.students.length);
        
        console.log('\n🎯 Expected Display for Urmila:');
        dashboardData.batches.forEach(batch => {
            console.log(`   📚 "${batch.batch_name}" (${batch.student_count} students)`);
        });
    } else if (dashboardResult.status === 404) {
        console.log('❌ 404 - Endpoint not found!');
        console.log('🔧 This means the endpoint is not registered in server.js');
    } else if (dashboardResult.status === 403) {
        console.log('❌ 403 - Authentication failed!');
        console.log('🔧 Token might be invalid or expired');
    } else {
        console.log('❌ Unexpected status:', dashboardResult.status);
        console.log('Response:', dashboardResult.data);
    }

    console.log('\n🔧 Browser Issue Diagnosis:');
    console.log('If browser gets 404 but our test gets 200:');
    console.log('1. Clear browser cache (Ctrl+F5)');
    console.log('2. Check browser console for exact URL');
    console.log('3. Verify API_BASE is correct in script.js');
    console.log('4. Check if script.js file is updated');
}

testCompleteFlow();
