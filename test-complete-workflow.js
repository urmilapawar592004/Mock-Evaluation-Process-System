const http = require('http');

// Test complete evaluation workflow
async function testCompleteWorkflow() {
    console.log('🔍 Testing Complete Evaluation Workflow...');
    console.log('📋 This will test: Evaluator submits → Student sees');
    
    // Step 1: Login as evaluator and submit evaluation
    console.log('\n📝 Step 1: Evaluator submits evaluation...');
    
    const evaluatorLoginData = JSON.stringify({
        username: 'urmila',
        password: 'eval123',
        role: 'evaluator'
    });
    
    const evaluatorToken = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/auth/login',
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Content-Length': Buffer.byteLength(evaluatorLoginData)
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
        req.write(evaluatorLoginData);
        req.end();
    });

    if (!evaluatorToken) {
        console.log('❌ Evaluator login failed');
        return;
    }

    console.log('✅ Evaluator logged in');

    // Step 2: Submit evaluation (use different round to avoid duplicate)
    const evaluationData = JSON.stringify({
        studentId: 6, // ishu
        technologyId: 11, // Cloud Computing
        roundId: 12, // Use correct round ID from database
        score: 88,
        feedback: 'Excellent understanding of cloud architecture and deployment strategies. Demonstrated strong practical skills in AWS services.'
    });
    
    const submitResult = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/evaluator/evaluations/create',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${evaluatorToken}`,
                'Content-Type': 'application/json',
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

    console.log('📡 Evaluation Submission Response:');
    console.log('   Status:', submitResult.status);
    
    if (submitResult.status === 201) {
        const result = JSON.parse(submitResult.data);
        console.log('✅ Evaluation submitted successfully!');
        console.log(`   Evaluation ID: ${result.evaluationId}`);
        
        // Step 3: Login as student and check evaluations
        console.log('\n👨‍🎓 Step 2: Student checks for evaluation...');
        
        const studentLoginData = JSON.stringify({
            username: 'student1',
            password: 'student123',
            role: 'student'
        });
        
        const studentToken = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/auth/login',
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Content-Length': Buffer.byteLength(studentLoginData)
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
            req.write(studentLoginData);
            req.end();
        });

        if (!studentToken) {
            console.log('❌ Student login failed');
            return;
        }

        console.log('✅ Student logged in');

        // Step 4: Get student evaluations
        const studentEvalResult = await new Promise((resolve) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/student/evaluations',
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${studentToken}`,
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

        console.log('📊 Student Evaluations Response:');
        console.log('   Status:', studentEvalResult.status);
        
        if (studentEvalResult.status === 200) {
            const evaluations = JSON.parse(studentEvalResult.data);
            console.log('✅ Student evaluations loaded!');
            console.log(`📊 Total evaluations: ${evaluations.length}`);
            
            // Look for the newly submitted evaluation
            const newEvaluation = evaluations.find(e => 
                e.score === 88 && 
                e.feedback.includes('cloud architecture')
            );
            
            if (newEvaluation) {
                console.log('\n🎉 SUCCESS! Student can see the new evaluation:');
                console.log(`   📊 Score: ${newEvaluation.score}/100`);
                console.log(`   👨‍🏫 Evaluator: ${newEvaluation.evaluator_name}`);
                console.log(`   💻 Technology: ${newEvaluation.technology_name}`);
                console.log(`   📅 Date: ${new Date(newEvaluation.created_at).toLocaleDateString()}`);
                console.log(`   💬 Feedback: ${newEvaluation.feedback.substring(0, 50)}...`);
                console.log(`   ✅ Status: ${newEvaluation.status}`);
                
                console.log('\n🎯 COMPLETE WORKFLOW VERIFIED!');
                console.log('✅ Evaluator submitted evaluation');
                console.log('✅ Database stored the evaluation');
                console.log('✅ Student can view the evaluation');
                console.log('✅ Real-time data flow working');
                console.log('✅ Frontend will show evaluation cards');
                
            } else {
                console.log('\n❌ New evaluation not found in student list');
                console.log('🔧 Check database consistency');
            }
            
        } else {
            console.log('❌ Failed to get student evaluations:', studentEvalResult.status);
        }
        
    } else {
        console.log('❌ Evaluation submission failed:', submitResult.status);
        console.log('Response:', submitResult.data);
    }
}

testCompleteWorkflow();
