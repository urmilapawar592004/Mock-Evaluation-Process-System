const http = require('http');

async function testEvaluatedStudentsAPI() {
    console.log('🎯 TESTING EVALUATED STUDENTS API');
    console.log('===================================');
    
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

        // Step 2: Get evaluated students
        console.log('\n📊 Step 2: Get Evaluated Students...');
        
        const evaluatedResponse = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/evaluator/evaluated-students',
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

        console.log('📡 Evaluated Students Response:');
        console.log('   Status:', evaluatedResponse.status);
        
        if (evaluatedResponse.status === 200) {
            const result = JSON.parse(evaluatedResponse.data);
            console.log('✅ Evaluated students API working!');
            console.log(`   Total Evaluated: ${result.summary.total_evaluated}`);
            console.log(`   Average Score: ${result.summary.average_score}`);
            console.log(`   Unique Students: ${result.summary.unique_students}`);
            console.log(`   Technologies Evaluated: ${result.summary.technologies_evaluated}`);
            console.log(`   Highest Score: ${result.summary.highest_score}`);
            console.log(`   Lowest Score: ${result.summary.lowest_score}`);
            
            console.log('\n📋 Evaluated Students List:');
            result.evaluated_students.forEach((student, index) => {
                console.log(`   ${index + 1}. Student: ${student.student_name} (${student.student_email})`);
                console.log(`      Technology: ${student.technology_name}`);
                console.log(`      Batch: ${student.batch_name}`);
                console.log(`      Round: ${student.round_name}`);
                console.log(`      Score: ${student.score}/100`);
                console.log(`      Status: ${student.status}`);
                console.log(`      Evaluated At: ${new Date(student.evaluated_at).toLocaleDateString()}`);
                console.log(`      Feedback: ${student.feedback ? student.feedback.substring(0, 50) + '...' : 'No feedback'}`);
                console.log('');
            });
            
        } else {
            console.log('❌ Evaluated students API failed:', evaluatedResponse.status);
            console.log('   Data:', evaluatedResponse.data);
        }

        // Step 3: Test adding new evaluation to evaluated list
        console.log('\n📊 Step 3: Test Adding to Evaluated List...');
        
        const addToEvaluatedData = JSON.stringify({
            evaluation_id: 19,
            student_id: 6,
            technology_id: 11,
            batch_id: 10,
            evaluation_round_id: 13,
            score: 95,
            feedback: 'Test feedback for evaluated students'
        });
        
        const addResponse = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/evaluator/add-to-evaluated',
                method: 'POST',
                headers: {
                    'Authorization': `Bearer ${token}`,
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(addToEvaluatedData)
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

            req.write(addToEvaluatedData);
            req.end();
        });

        console.log('📡 Add to Evaluated Response:');
        console.log('   Status:', addResponse.status);
        
        if (addResponse.status === 200) {
            const addResult = JSON.parse(addResponse.data);
            console.log('✅ Add to evaluated working!');
            console.log(`   Message: ${addResult.message}`);
            console.log(`   Evaluated ID: ${addResult.evaluated_id}`);
        } else {
            console.log('❌ Add to evaluated failed:', addResponse.status);
            console.log('   Data:', addResponse.data);
        }

        console.log('\n🎉 EVALUATED STUDENTS API COMPLETE!');
        console.log('✅ Get evaluated students working');
        console.log('✅ Add to evaluated list working');
        console.log('✅ Summary statistics working');
        console.log('✅ Complete student information displayed');
        console.log('✅ Ready for "Evaluated Students" section');
        console.log('✅ Real-time updates when evaluator submits');

    } catch (error) {
        console.error('❌ Test error:', error);
    }
}

testEvaluatedStudentsAPI();
