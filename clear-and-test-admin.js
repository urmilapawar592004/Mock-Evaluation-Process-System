const http = require('http');

async function clearAndTestAdmin() {
    console.log('🧹 CLEARING TOKEN AND TESTING FRESH ADMIN LOGIN...');
    
    try {
        // Step 1: Fresh login as admin
        console.log('🔐 Step 1: Fresh admin login...');
        
        const loginData = JSON.stringify({
            username: 'admin',
            password: 'admin123'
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
        
        console.log('📡 Fresh login response status:', loginResponse.status);
        
        if (loginResponse.status === 200) {
            const token = loginResponse.data.token;
            console.log('✅ Fresh admin login successful');
            console.log('   New token length:', token.length);
            console.log('   User role:', loginResponse.data.user?.role);
            
            // Step 2: Test with fresh token
            console.log('\n🔍 Step 2: Testing admin endpoints with fresh token...');
            
            const endpoints = [
                '/api/users',
                '/api/admin/assignments',
                '/api/admin/assignment-data'
            ];
            
            for (const endpoint of endpoints) {
                console.log(`\n📡 Testing: ${endpoint}`);
                
                const testResponse = await new Promise((resolve, reject) => {
                    const options = {
                        hostname: 'localhost',
                        port: 3001,
                        path: endpoint,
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
                                data: data ? JSON.parse(data) : {}
                            });
                        });
                    });

                    req.on('error', reject);
                    req.end();
                });
                
                console.log(`   Status: ${testResponse.status}`);
                if (testResponse.status === 200) {
                    console.log('   ✅ Success with fresh token');
                } else {
                    console.log('   ❌ Failed');
                    console.log(`   Error: ${testResponse.data.error || testResponse.data.message || 'Unknown error'}`);
                }
            }
            
            console.log('\n💡 SOLUTION FOR FRONTEND:');
            console.log('1. Open browser developer tools (F12)');
            console.log('2. Go to Application/Storage tab');
            console.log('3. Clear localStorage: localStorage.clear()');
            console.log('4. Refresh the page');
            console.log('5. Login again as admin (admin/admin123)');
            console.log('6. This should fix the 403 errors');
            
        } else {
            console.log('❌ Fresh admin login failed');
            console.log('   Error:', loginResponse.data.error);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

clearAndTestAdmin();
