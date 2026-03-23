const http = require('http');

async function testEvaluatorConflict() {
    console.log('🧪 TESTING EVALUATOR CONFLICT HANDLING...');
    
    try {
        // Step 1: Login as admin
        console.log('🔐 Step 1: Admin login...');
        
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
        
        if (loginResponse.status !== 200) {
            console.log('❌ Login failed:', loginResponse.data.error);
            return;
        }
        
        const token = loginResponse.data.token;
        console.log('✅ Admin login successful');
        
        // Step 2: Try to assign evaluator to batch that already has one
        console.log('\n🔍 Step 2: Testing conflict scenario...');
        
        const assignmentData = JSON.stringify({
            evaluator_id: '7',  // Urmila
            batch_id: '11'     // Database batch
        });
        
        const conflictResponse = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/admin/assignments/evaluator-batch',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${token}`,
                    'Content-Length': assignmentData.length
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
            req.write(assignmentData);
            req.end();
        });
        
        console.log('📡 Conflict response status:', conflictResponse.status);
        
        if (conflictResponse.status === 409) {
            console.log('✅ Conflict handled correctly');
            console.log('   Error:', conflictResponse.data.error);
            console.log('   Message:', conflictResponse.data.message);
            console.log('   Conflict:', conflictResponse.data.conflict);
            console.log('   Existing evaluator:', conflictResponse.data.existingAssignment?.evaluatorName);
            console.log('   New evaluator:', conflictResponse.data.newEvaluator?.evaluatorName);
            console.log('   Batch:', conflictResponse.data.existingAssignment?.batchName);
            
            console.log('\n💡 FRONTEND SHOULD NOW:');
            console.log('1. Show the conflict message to user');
            console.log('2. Ask if they want to replace the evaluator');
            console.log('3. Handle the user\'s choice appropriately');
            console.log('4. No more "body stream already read" errors');
            
        } else if (conflictResponse.status === 200) {
            console.log('✅ Assignment successful (no conflict)');
        } else {
            console.log('❌ Unexpected response:', conflictResponse.status);
            console.log('   Error:', conflictResponse.data.error);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testEvaluatorConflict();
