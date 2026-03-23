const http = require('http');

async function debugAdminToken() {
    console.log('🔍 DEBUGGING ADMIN TOKEN ISSUE...');
    
    try {
        // Step 1: Fresh login to get a valid token
        console.log('🔐 Step 1: Getting fresh admin token...');
        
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
                        data: data ? JSON.parse(data) : {},
                        headers: res.headers
                    });
                });
            });

            req.on('error', reject);
            req.write(loginData);
            req.end();
        });
        
        if (loginResponse.status !== 200) {
            console.log('❌ Login failed:', loginResponse.data.error);
            return;
        }
        
        const token = loginResponse.data.token;
        console.log('✅ Fresh token obtained');
        console.log('   Token length:', token.length);
        
        // Step 2: Test the failing endpoints with fresh token
        console.log('\n🔍 Step 2: Testing failing endpoints with fresh token...');
        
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
                            data: data ? JSON.parse(data) : {},
                            headers: res.headers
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
        
        // Step 3: Decode token to check its contents
        console.log('\n🔍 Step 3: Analyzing fresh token...');
        
        const tokenParts = token.split('.');
        if (tokenParts.length === 3) {
            try {
                const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
                console.log('   Token payload:');
                console.log('     User ID:', payload.userId);
                console.log('     Username:', payload.username);
                console.log('     Role:', payload.role);
                console.log('     Issued At:', new Date(payload.iat * 1000).toLocaleString());
                console.log('     Expires At:', new Date(payload.exp * 1000).toLocaleString());
                
                const now = Math.floor(Date.now() / 1000);
                if (payload.exp < now) {
                    console.log('   ⚠️  Token is EXPIRED!');
                } else {
                    console.log('   ✅ Token is valid');
                }
                
            } catch (error) {
                console.log('   ❌ Failed to decode token:', error.message);
            }
        }
        
        console.log('\n💡 SOLUTION FOR YOUR BROWSER:');
        console.log('1. Open browser console (F12)');
        console.log('2. Run: localStorage.clear()');
        console.log('3. Refresh the page (F5)');
        console.log('4. Login again with admin/admin123');
        console.log('5. This should fix all 403 errors');
        
        console.log('\n🔧 FRESH TOKEN FOR TESTING:');
        console.log('Token:', token);
        console.log('You can use this token in browser console:');
        console.log(`localStorage.setItem('authToken', '${token}')`);
        
    } catch (error) {
        console.error('❌ Debug failed:', error.message);
    }
}

debugAdminToken();
