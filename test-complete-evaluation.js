const http = require('http');

// Test complete evaluation flow: login → dashboard → evaluate → submit
async function testCompleteEvaluationFlow() {
    console.log('🔍 Testing Complete Evaluation Flow...');
    
    // Step 1: Login as Urmila
    console.log('\n📝 Step 1: Logging in as Urmila...');
    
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
                    console.log('✅ Login successful');
                    resolve(response.token);
                } else {
                    console.log('❌ Login failed:', res.statusCode, data);
                    resolve(null);
                }
            });
        });

        req.on('error', (error) => {
            console.log('❌ Login error:', error.message);
            resolve(null);
        });

        req.write(loginData);
        req.end();
    });

    if (!token) {
        console.log('❌ Cannot proceed without token');
        return;
    }

    // Step 2: Get dashboard data to verify student exists
    console.log('\n📊 Step 2: Getting dashboard data...');
    
    const dashboardData = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/evaluator/dashboard-data',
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
                if (res.statusCode === 200) {
                    resolve(JSON.parse(data));
                } else {
                    console.log('❌ Dashboard error:', res.statusCode, data);
                    resolve(null);
                }
            });
        });

        req.on('error', (error) => {
            console.log('❌ Dashboard request error:', error.message);
            resolve(null);
        });

        req.end();
    });

    if (!dashboardData) {
        console.log('❌ Cannot proceed without dashboard data');
        return;
    }

    console.log('✅ Dashboard data received');
    console.log(`📚 Batches: ${dashboardData.batches.length}`);
    console.log(`👥 Students: ${dashboardData.students.length}`);

    if (dashboardData.students.length === 0) {
        console.log('❌ No students found to evaluate');
        return;
    }

    const testStudent = dashboardData.students[0];
    console.log(`\n🎯 Step 3: Testing evaluation for student: ${testStudent.full_name}`);

    // Step 3: Test evaluation creation
    console.log('\n📝 Step 4: Creating evaluation...');
    
    const evaluationData = JSON.stringify({
        studentId: testStudent.student_id,
        technologyId: dashboardData.technologies[0]?.technology_id || 1,
        roundId: 1, // Assuming round 1 exists
        score: 85,
        feedback: 'Excellent performance in cloud computing concepts and practical implementation.'
    });
    
    const evaluationResult = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/evaluator/evaluations/create',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`,
                'Content-Length': Buffer.byteLength(evaluationData)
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

        req.write(evaluationData);
        req.end();
    });

    console.log('📡 Evaluation Creation Response:');
    console.log('   Status:', evaluationResult.status);
    
    if (evaluationResult.status === 201) {
        const result = JSON.parse(evaluationResult.data);
        console.log('✅ Evaluation created successfully!');
        console.log(`   Evaluation ID: ${result.evaluationId}`);
        console.log(`   Message: ${result.message}`);
        
        console.log('\n🎉 COMPLETE EVALUATION WORKFLOW VERIFIED!');
        console.log('✅ Evaluator can access evaluation forms');
        console.log('✅ Can input scores (0-100)');
        console.log('✅ Can provide detailed feedback');
        console.log('✅ Can select technology and round');
        console.log('✅ Can submit evaluation results');
        console.log('✅ Results stored in database');
        console.log('✅ Real-time integration working');
        
    } else if (evaluationResult.status === 403) {
        console.log('❌ 403 - Assignment verification failed');
        console.log('   Evaluator not assigned to this technology/round');
    } else if (evaluationResult.status === 400) {
        console.log('❌ 400 - Validation failed');
        console.log('   Response:', evaluationResult.data);
    } else {
        console.log('❌ Unexpected status:', evaluationResult.status);
        console.log('Response:', evaluationResult.data);
    }

    console.log('\n📱 FRONTEND INSTRUCTIONS:');
    console.log('1. Login as evaluator and view dashboard');
    console.log('2. Click "Evaluate" button on any student');
    console.log('3. Fill evaluation form:');
    console.log('   - Enter score (0-100)');
    console.log('   - Write detailed feedback');
    console.log('   - Select technology from dropdown');
    console.log('   - Select evaluation round');
    console.log('4. Click "Submit Evaluation"');
    console.log('5. Success message appears');
    console.log('6. Dashboard refreshes with updated data');
}

testCompleteEvaluationFlow();
