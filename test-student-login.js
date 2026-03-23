const http = require('http');

async function testStudentLogin() {
    console.log('🧪 TESTING STUDENT LOGIN...');
    
    const API_BASE = 'http://localhost:3001/api';
    
    // Test different student credentials
    const studentCredentials = [
        { username: 'ishu', password: 'student123' },
        { username: 'ishu', password: 'ishu123' },
        { username: 'student1', password: 'student123' },
        { username: 'shriya', password: 'student123' }
    ];
    
    for (const creds of studentCredentials) {
        try {
            console.log(`\n🔐 Testing login for: ${creds.username}`);
            
            const loginData = JSON.stringify({
                username: creds.username,
                password: creds.password
            });
            
            const loginResponse = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'localhost',
                    port: 3001,
                    path: '/api/auth/login',
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Content-Length': loginData.length
                    }
                };

                const req = http.request(options, (res) => {
                    let data = '';
                    res.on('data', (chunk) => data += chunk);
                    res.on('end', () => {
                        resolve({
                            status: res.statusCode,
                            data: data ? JSON.parse(data) : {}
                        });
                    });
                });

                req.on('error', reject);
                req.write(loginData);
                req.end();
            });
            
            console.log(`📡 Response status: ${loginResponse.status}`);
            
            if (loginResponse.status === 200) {
                console.log('✅ Login successful!');
                console.log('   User:', loginResponse.data.user.full_name);
                console.log('   Role:', loginResponse.data.user.role);
                console.log('   Token received:', loginResponse.data.token ? 'Yes' : 'No');
                
                // Test evaluations API with this student
                console.log('\n📊 Testing evaluations API...');
                
                const evalResponse = await new Promise((resolve, reject) => {
                    const options = {
                        hostname: 'localhost',
                        port: 3001,
                        path: '/api/student/evaluations',
                        method: 'GET',
                        headers: {
                            'Authorization': `Bearer ${loginResponse.data.token}`
                        }
                    };

                    const req = http.request(options, (res) => {
                        let data = '';
                        res.on('data', (chunk) => data += chunk);
                        res.on('end', () => {
                            resolve({
                                status: res.statusCode,
                                data: data ? JSON.parse(data) : {}
                            });
                        });
                    });

                    req.on('error', reject);
                    req.end();
                });
                
                console.log(`📡 Evaluations API status: ${evalResponse.status}`);
                
                if (evalResponse.status === 200) {
                    console.log('✅ Evaluations API working!');
                    console.log(`   Found ${evalResponse.data.length} evaluations`);
                    evalResponse.data.forEach((eval, index) => {
                        console.log(`   ${index + 1}. ${eval.technology_name} - ${eval.score}/100 by ${eval.evaluator_name}`);
                    });
                    return; // Stop testing after finding working credentials
                } else {
                    console.log('❌ Evaluations API failed:', evalResponse.data);
                }
                
            } else {
                console.log('❌ Login failed:', loginResponse.data.error);
            }
            
        } catch (error) {
            console.error('❌ Error testing credentials:', error.message);
        }
    }
    
    console.log('\n🔍 If none of the credentials work, we may need to check student accounts in database.');
}

testStudentLogin();
