const http = require('http');

async function testStudentEvaluatedTable() {
    console.log('🧪 TESTING STUDENT EVALUATED TABLE FUNCTIONALITY...');
    
    try {
        // Step 1: Login as student
        console.log('🔐 Step 1: Logging in as student (student1)...');
        
        const loginData = JSON.stringify({
            username: 'student1',
            password: 'student123'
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
            console.log('❌ Student login failed:', loginResponse.data.error);
            return;
        }
        
        const token = loginResponse.data.token;
        console.log('✅ Student login successful');
        
        // Step 2: Test the new endpoint
        console.log('\n🔍 Step 2: Testing /api/student/evaluations-from-evaluated-table...');
        
        const testResponse = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/student/evaluations-from-evaluated-table',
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
        
        console.log('📡 Evaluated table API response status:', testResponse.status);
        
        if (testResponse.status === 200) {
            console.log('✅ Student evaluations from evaluated_student table loaded successfully!');
            console.log('   Message:', testResponse.data.message);
            console.log('   Evaluations found:', testResponse.data.evaluations.length);
            
            if (testResponse.data.evaluations.length > 0) {
                console.log('\n📊 Evaluation Statistics:');
                console.log('   Total Evaluations:', testResponse.data.stats.totalEvaluations);
                console.log('   Average Score:', testResponse.data.stats.averageScore);
                console.log('   Highest Score:', testResponse.data.stats.highestScore);
                console.log('   Lowest Score:', testResponse.data.stats.lowestScore);
                
                console.log('\n📝 Sample Evaluations:');
                testResponse.data.evaluations.forEach((evaluation, index) => {
                    console.log(`${index + 1}. ${evaluation.technology_name} - ${evaluation.score}/100`);
                    console.log(`   Evaluator: ${evaluation.evaluator_name}`);
                    console.log(`   Batch: ${evaluation.batch_name}`);
                    console.log(`   Date: ${new Date(evaluation.evaluation_date).toLocaleDateString()}`);
                    console.log(`   Feedback: ${evaluation.feedback ? evaluation.feedback.substring(0, 50) + '...' : 'No feedback'}`);
                });
            } else {
                console.log('   No evaluations found in evaluated_student table');
            }
            
        } else {
            console.log('❌ Evaluated table API failed:', testResponse.status);
            console.log('   Error:', testResponse.data.error);
        }
        
        console.log('\n🎯 FRONTEND BEHAVIOR:');
        console.log('1. Student logs into dashboard');
        console.log('2. Original dashboard shows batches and technologies');
        console.log('3. New script automatically adds "My Evaluations (Completed)" section');
        console.log('4. Section shows evaluations from evaluated_student table');
        console.log('5. Displays statistics and detailed evaluation cards');
        console.log('6. Shows evaluator names, scores, feedback, and dates');
        console.log('7. Professional styling with animations and responsive design');
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testStudentEvaluatedTable();
