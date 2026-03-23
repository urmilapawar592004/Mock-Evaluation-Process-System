const http = require('http');

async function testLoginFormVariations() {
    console.log('🧪 TESTING DIFFERENT LOGIN FORMATS...');
    
    const testCases = [
        {
            name: 'Standard JSON',
            data: JSON.stringify({
                username: 'admin',
                password: 'admin123'
            }),
            contentType: 'application/json'
        },
        {
            name: 'Form URL Encoded',
            data: 'username=admin&password=admin123',
            contentType: 'application/x-www-form-urlencoded'
        },
        {
            name: 'JSON with extra fields',
            data: JSON.stringify({
                username: 'admin',
                password: 'admin123',
                remember: 'true'
            }),
            contentType: 'application/json'
        }
    ];
    
    for (const testCase of testCases) {
        try {
            console.log(`\n🔍 Testing: ${testCase.name}`);
            
            const loginResponse = await new Promise((resolve, reject) => {
                const options = {
                    hostname: 'localhost',
                    port: 3001,
                    path: '/api/auth/login',
                    method: 'POST',
                    headers: {
                        'Content-Type': testCase.contentType,
                        'Content-Length': testCase.data.length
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
                req.write(testCase.data);
                req.end();
            });
            
            console.log(`   Status: ${loginResponse.status}`);
            if (loginResponse.status === 200) {
                console.log('   ✅ Success');
                console.log(`   Token: ${loginResponse.data.token ? 'Received' : 'Not received'}`);
            } else {
                console.log('   ❌ Failed');
                console.log(`   Error: ${loginResponse.data.error}`);
            }
            
        } catch (error) {
            console.error(`   ❌ Error: ${error.message}`);
        }
    }
    
    console.log('\n💡 If all tests pass, the issue is with frontend form submission');
    console.log('   Check browser network tab to see what data is being sent');
}

testLoginFormVariations();
