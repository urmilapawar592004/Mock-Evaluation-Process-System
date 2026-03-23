const http = require('http');

// Test evaluation rounds endpoint
async function testEvaluationRounds() {
    console.log('🔍 Testing Evaluation Rounds API...');
    
    // Step 1: Login as evaluator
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

        req.on('error', () => resolve(null));
        req.write(loginData);
        req.end();
    });

    if (!token) {
        console.log('❌ Cannot proceed without token');
        return;
    }

    console.log('✅ Logged in successfully');

    // Step 2: Test evaluation rounds endpoint
    const evalRoundsResult = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/evaluator/evaluation-rounds',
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

    console.log('📡 Evaluation Rounds API Response:');
    console.log('   Status:', evalRoundsResult.status);
    
    if (evalRoundsResult.status === 200) {
        const rounds = JSON.parse(evalRoundsResult.data);
        console.log('✅ Evaluation rounds loaded successfully!');
        console.log('📊 Total rounds:', rounds.length);
        
        rounds.forEach((round, index) => {
            console.log(`   ${index + 1}. ${round.round_name} (${round.evaluation_type_name})`);
        });
        
        console.log('\n🎉 EVALUATION ROUNDS API WORKING!');
        console.log('✅ Evaluator can access assigned rounds');
        console.log('✅ Data fetched from database');
        
    } else if (evalRoundsResult.status === 403) {
        console.log('❌ 403 - Access forbidden');
        console.log('🔧 Token might be invalid or expired');
    } else if (evalRoundsResult.status === 404) {
        console.log('❌ 404 - Endpoint not found');
        console.log('🔧 Server needs to be restarted');
    } else {
        console.log('❌ Unexpected status:', evalRoundsResult.status);
        console.log('Response:', evalRoundsResult.data);
    }
}

testEvaluationRounds();
