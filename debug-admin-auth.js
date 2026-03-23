const http = require('http');

async function debugAdminAuth() {
    console.log('🔍 DEBUGGING ADMIN AUTHENTICATION...');
    
    try {
        // Step 1: Login as admin
        console.log('🔐 Step 1: Logging in as admin...');
        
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
        
        console.log('📡 Login response status:', loginResponse.status);
        
        if (loginResponse.status === 200) {
            const token = loginResponse.data.token;
            console.log('✅ Admin login successful');
            console.log('   Token received:', token ? 'Yes' : 'No');
            console.log('   User role:', loginResponse.data.user?.role);
            console.log('   Token length:', token ? token.length : 0);
            
            if (token) {
                // Step 2: Test the token with admin endpoints
                console.log('\n🔍 Step 2: Testing admin endpoints with token...');
                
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
                        console.log('   ✅ Success');
                        if (Array.isArray(testResponse.data)) {
                            console.log(`   Data: Array with ${testResponse.data.length} items`);
                        } else {
                            console.log('   Data: Object received');
                        }
                    } else {
                        console.log('   ❌ Failed');
                        console.log(`   Error: ${testResponse.data.error || testResponse.data.message || 'Unknown error'}`);
                    }
                }
                
                // Step 3: Test token decoding
                console.log('\n🔍 Step 3: Analyzing token structure...');
                
                // Split token to see its parts
                const tokenParts = token.split('.');
                console.log('   Token parts:', tokenParts.length);
                
                if (tokenParts.length === 3) {
                    try {
                        // Decode payload (second part)
                        const payload = JSON.parse(Buffer.from(tokenParts[1], 'base64').toString());
                        console.log('   Token payload:');
                        console.log('     User ID:', payload.userId);
                        console.log('     Username:', payload.username);
                        console.log('     Role:', payload.role);
                        console.log('     Issued At:', new Date(payload.iat * 1000).toLocaleString());
                        console.log('     Expires At:', new Date(payload.exp * 1000).toLocaleString());
                        
                        // Check if token is expired
                        const now = Math.floor(Date.now() / 1000);
                        if (payload.exp < now) {
                            console.log('   ⚠️  Token is EXPIRED!');
                        } else {
                            console.log('   ✅ Token is valid');
                        }
                        
                    } catch (error) {
                        console.log('   ❌ Failed to decode token payload:', error.message);
                    }
                } else {
                    console.log('   ❌ Invalid token format');
                }
            }
            
        } else {
            console.log('❌ Admin login failed');
            console.log('   Error:', loginResponse.data.error);
        }
        
    } catch (error) {
        console.error('❌ Debug failed:', error.message);
    }
}

debugAdminAuth();
