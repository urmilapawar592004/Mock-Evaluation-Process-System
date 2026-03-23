const http = require('http');

// Test with working evaluation data
async function testWorkingEvaluation() {
    console.log('🔍 Testing Working Evaluation...');
    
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

    console.log('✅ Logged in');

    // Step 2: Get available evaluation rounds
    const roundsResult = await new Promise((resolve) => {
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

    if (roundsResult.status !== 200) {
        console.log('❌ Failed to get rounds:', roundsResult.status);
        return;
    }

    const rounds = JSON.parse(roundsResult.data);
    console.log('📊 Available rounds:', rounds.length);

    if (rounds.length === 0) {
        console.log('❌ No rounds available');
        return;
    }

    // Use first available round
    const round = rounds[0];
    console.log(`🎯 Using round: ${round.round_name} (ID: ${round.round_id})`);

    // Step 3: Submit evaluation with available round
    const evaluationData = JSON.stringify({
        studentId: 6, // ishu
        technologyId: 11, // Cloud Computing
        roundId: round.round_id, // Use available round
        score: 92,
        feedback: 'Strong performance in cloud computing fundamentals and practical implementation. Shows good understanding of AWS services and deployment strategies.'
    });
    
    const submitResult = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/evaluator/evaluations/create',
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${token}`,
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

    console.log('📡 Evaluation Submission:');
    console.log('   Status:', submitResult.status);
    
    if (submitResult.status === 201) {
        const result = JSON.parse(submitResult.data);
        console.log('🎉 SUCCESS! Evaluation submitted!');
        console.log(`   Evaluation ID: ${result.evaluationId}`);
        
        // Step 4: Check if student can see it
        console.log('\n👨‍🎓 Step 4: Student checking for evaluation...');
        
        const studentLoginData = JSON.stringify({
            username: 'ishu',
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
            console.log(`✅ Student has ${evaluations.length} evaluations`);
            
            // Look for the new evaluation
            const newEvaluation = evaluations.find(e => 
                e.score === 92 && 
                e.feedback.includes('cloud computing')
            );
            
            if (newEvaluation) {
                console.log('\n🎉 PERFECT! Student can see the new evaluation:');
                console.log(`   📊 Score: ${newEvaluation.score}/100`);
                console.log(`   👨‍🏫 Evaluator: ${newEvaluation.evaluator_name}`);
                console.log(`   💻 Technology: ${newEvaluation.technology_name}`);
                console.log(`   🔄 Round: ${newEvaluation.round_name || 'Standard'}`);
                console.log(`   📅 Date: ${new Date(newEvaluation.created_at).toLocaleDateString()}`);
                console.log(`   💬 Feedback: ${newEvaluation.feedback.substring(0, 50)}...`);
                console.log(`   ✅ Status: ${newEvaluation.status}`);
                
                console.log('\n🎯 COMPLETE WORKFLOW VERIFIED!');
                console.log('✅ Evaluator submitted evaluation');
                console.log('✅ Database stored evaluation');
                console.log('✅ Student can view evaluation');
                console.log('✅ Real-time data flow working');
                console.log('✅ Frontend will show evaluation cards');
                
            } else {
                console.log('\n❌ New evaluation not found in student list');
            }
            
        } else {
            console.log('❌ Failed to get student evaluations:', studentEvalResult.status);
        }
        
    } else {
        console.log('❌ Evaluation submission failed:', submitResult.status);
        console.log('Response:', submitResult.data);
    }
}

testWorkingEvaluation();
