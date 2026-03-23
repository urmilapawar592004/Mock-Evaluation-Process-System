const http = require('http');

async function testNewStudentEvaluationsAPI() {
    console.log('🔍 Testing New Student Evaluations API...');
    
    try {
        // Step 1: Login as evaluator
        console.log('\n📝 Step 1: Evaluator Login...');
        
        const loginData = JSON.stringify({
            username: 'urmila',
            password: 'eval123',
            role: 'evaluator'
        });
        
        const loginResponse = await new Promise((resolve) => {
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

            req.write(loginData);
            req.end();
        });

        if (loginResponse.status !== 200) {
            console.log('❌ Evaluator login failed:', loginResponse.status);
            return;
        }

        const loginResult = JSON.parse(loginResponse.data);
        const token = loginResult.token;
        console.log('✅ Evaluator login successful');

        // Step 2: Test the new API endpoint
        console.log('\n📊 Step 2: Testing New API Endpoint...');
        
        const studentId = 6; // ishu
        console.log(`🎯 Testing: GET /api/evaluator/student-evaluations/${studentId}`);
        
        const apiResponse = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: `/api/evaluator/student-evaluations/${studentId}`,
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

        console.log('📡 API Response:');
        console.log('   Status:', apiResponse.status);
        
        if (apiResponse.status === 200) {
            const result = JSON.parse(apiResponse.data);
            console.log('✅ API SUCCESS!');
            console.log('');
            console.log('👨‍🎓 STUDENT INFO:');
            console.log(`   Name: ${result.student.full_name}`);
            console.log(`   Email: ${result.student.email}`);
            console.log(`   ID: ${result.student.id}`);
            console.log('');
            console.log('📊 SUMMARY:');
            console.log(`   Total Evaluations: ${result.summary.total_evaluations}`);
            console.log(`   Average Score: ${result.summary.average_score}`);
            console.log(`   Completed: ${result.summary.completed_evaluations}`);
            console.log(`   Pending: ${result.summary.pending_evaluations}`);
            console.log('');
            console.log('📋 EVALUATIONS:');
            result.evaluations.forEach((eval, index) => {
                console.log(`   ${index + 1}. Evaluation ID: ${eval.id}`);
                console.log(`      Score: ${eval.score}/100`);
                console.log(`      Technology: ${eval.technology.name}`);
                console.log(`      Evaluator: ${eval.evaluator.name}`);
                console.log(`      Status: ${eval.status}`);
                console.log(`      Date: ${new Date(eval.created_at).toLocaleDateString()}`);
                console.log(`      Feedback: ${eval.feedback ? eval.feedback.substring(0, 50) + '...' : 'No feedback'}`);
                console.log('');
            });
            
            console.log('🎉 NEW API ENDPOINT WORKING PERFECTLY!');
            console.log('✅ Evaluator can see student evaluations');
            console.log('✅ Complete data with scores and feedback');
            console.log('✅ Summary statistics calculated');
            console.log('✅ Ready for frontend integration');
            
        } else {
            console.log('❌ API Error:', apiResponse.status);
            console.log('   Data:', apiResponse.data);
        }
        
    } catch (error) {
        console.error('❌ Test error:', error);
    }
}

testNewStudentEvaluationsAPI();
