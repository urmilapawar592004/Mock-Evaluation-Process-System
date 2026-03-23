const http = require('http');

async function testFrontendAccess() {
    console.log('🔍 TESTING FRONTEND ACCESS...');
    
    try {
        // Test if the frontend HTML file is accessible
        const response = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/evaluator-dashboard.html',
                method: 'GET'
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

        console.log('📡 Frontend Access Response:');
        console.log('   Status:', response.status);
        
        if (response.status === 200) {
            console.log('✅ Frontend is accessible!');
            console.log('📱 You can access the evaluator dashboard at:');
            console.log('   http://localhost:3001/evaluator-dashboard.html');
            console.log('');
            console.log('🔧 STEPS TO VIEW THE FRONTEND:');
            console.log('1. Open your web browser');
            console.log('2. Go to: http://localhost:3001/evaluator-dashboard.html');
            console.log('3. Login with: username="urmila", password="eval123"');
            console.log('4. You should see the complete dashboard with:');
            console.log('   - 📝 Assigned Students section');
            console.log('   - 📊 Evaluated Students section');
            console.log('   - Summary statistics cards');
            console.log('   - Evaluation modal');
            console.log('   - Real-time updates');
        } else {
            console.log('❌ Frontend not accessible:', response.status);
            console.log('   Error:', response.error || response.data);
        }
        
    } catch (error) {
        console.error('❌ Test error:', error);
    }
}

testFrontendAccess();
