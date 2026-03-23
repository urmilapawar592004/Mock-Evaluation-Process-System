const http = require('http');

// Simple student login test
async function testStudentLogin() {
    console.log('🔍 Testing Simple Student Login...');
    
    const loginData = JSON.stringify({
        username: 'ishu',
        password: 'student123',
        role: 'student'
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
        console.log('✅ Student login successful!');
        console.log(`🔑 Token: ${token.substring(0, 30)}...`);
        
        // Test student evaluations endpoint
        const evalResult = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/student/evaluations',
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

        console.log('📊 Student Evaluations Response:');
        console.log('   Status:', evalResult.status);
        
        if (evalResult.status === 200) {
            const evaluations = JSON.parse(evalResult.data);
            console.log(`✅ Student has ${evaluations.length} evaluations`);
            
            if (evaluations.length === 0) {
                console.log('🎉 SUCCESS! Student can see evaluations (currently 0)');
                console.log('✅ Ready for evaluator to submit new evaluation');
            } else {
                console.log('✅ Student can see existing evaluations');
            }
        } else {
            console.log('❌ Failed to get evaluations:', evalResult.status);
        }
    } else {
        console.log('❌ Student login failed');
    }
}

testStudentLogin();
