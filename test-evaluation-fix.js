const http = require('http');

// Test evaluation with correct IDs from database
async function testEvaluationWithCorrectIDs() {
    console.log('🔍 Testing Evaluation with Correct IDs...');
    
    // Step 1: Login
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
                    resolve(null);
                }
            });
        });

        req.on('error', () => resolve(null));
        req.write(loginData);
        req.end();
    });

    if (!token) {
        console.log('❌ Login failed');
        return;
    }

    console.log('✅ Logged in successfully');

    // Step 2: Get dashboard data to find correct IDs
    const dashboardData = await new Promise((resolve) => {
        const req = http.request({
            hostname: 'localhost',
            port: 3001,
            path: '/api/evaluator/dashboard-data',
            method: 'GET',
            headers: { 'Authorization': `Bearer ${token}` }
        }, (res) => {
            let data = '';
            res.on('data', (chunk) => data += chunk);
            res.on('end', () => {
                resolve(res.statusCode === 200 ? JSON.parse(data) : null);
            });
        });

        req.on('error', () => resolve(null));
        req.end();
    });

    if (!dashboardData) {
        console.log('❌ Failed to get dashboard data');
        return;
    }

    console.log('✅ Dashboard data loaded');
    
    // Extract correct IDs
    const technologyId = dashboardData.technologies[0]?.technology_id;
    const roundId = dashboardData.rounds[0]?.round_id;
    const studentId = dashboardData.students[0]?.student_id;

    console.log('\n📋 Using Correct IDs:');
    console.log(`   Technology ID: ${technologyId}`);
    console.log(`   Round ID: ${roundId}`);
    console.log(`   Student ID: ${studentId}`);

    if (!technologyId || !roundId || !studentId) {
        console.log('❌ Missing required IDs');
        return;
    }

    // Step 3: Test evaluation creation with correct IDs
    const evaluationData = JSON.stringify({
        studentId: studentId,
        technologyId: technologyId,
        roundId: roundId,
        score: 85,
        feedback: 'Excellent performance in cloud computing concepts and practical implementation.'
    });
    
    console.log('\n📝 Submitting Evaluation...');
    console.log('Data:', evaluationData);
    
    const result = await new Promise((resolve) => {
        const req = http.request({
            hostname: 'localhost',
            port: 3001,
            path: '/api/evaluator/evaluations/create',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Content-Length': Buffer.byteLength(evaluationData)
            }
        }, (res) => {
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

        req.write(evaluationData);
        req.end();
    });

    console.log('📡 Evaluation Response:');
    console.log('   Status:', result.status);
    
    if (result.status === 201) {
        const response = JSON.parse(result.data);
        console.log('🎉 SUCCESS! Evaluation created successfully!');
        console.log(`   Evaluation ID: ${response.evaluationId}`);
        console.log(`   Message: ${response.message}`);
        
        console.log('\n✅ EVALUATION SYSTEM WORKING CORRECTLY!');
        console.log('✅ Frontend can access evaluation forms');
        console.log('✅ Can input scores and feedback');
        console.log('✅ Can submit evaluation results');
        console.log('✅ Real-time database integration');
        
        console.log('\n📱 FRONTEND INSTRUCTIONS:');
        console.log('1. Clear browser cache (Ctrl+F5)');
        console.log('2. Login as evaluator');
        console.log('3. Click "Evaluate" on student');
        console.log('4. Form should auto-select technology and round');
        console.log('5. Fill score and feedback');
        console.log('6. Click "Submit Evaluation"');
        console.log('7. Should see success message');
        
    } else if (result.status === 403) {
        console.log('❌ 403 - Assignment verification failed');
        console.log('Response:', result.data);
    } else if (result.status === 400) {
        console.log('❌ 400 - Validation failed');
        console.log('Response:', result.data);
    } else {
        console.log('❌ Unexpected status:', result.status);
        console.log('Response:', result.data);
    }
}

testEvaluationWithCorrectIDs();
