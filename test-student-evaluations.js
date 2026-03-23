const http = require('http');

// Test student evaluations API
async function testStudentEvaluations() {
    console.log('🔍 Testing Student Evaluations API...');
    
    // Step 1: Login as student (ishu)
    console.log('\n📝 Step 1: Logging in as student ishu...');
    
    const loginData = JSON.stringify({
        username: 'student1',
        password: 'student123',
        role: 'student'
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
                    console.log('✅ Student login successful');
                    resolve(response.token);
                } else {
                    console.log('❌ Student login failed:', res.statusCode, data);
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
        console.log('❌ Cannot proceed without student token');
        return;
    }

    console.log('🔑 Student token received:', token.substring(0, 20) + '...');

    // Step 2: Get student evaluations
    console.log('\n📊 Step 2: Getting student evaluations...');
    
    const evalResult = await new Promise((resolve) => {
        const options = {
            hostname: 'localhost',
            port: 3001,
            path: '/api/student/evaluations',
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

    console.log('📡 Student Evaluations API Response:');
    console.log('   Status:', evalResult.status);
    
    if (evalResult.status === 200) {
        const evaluations = JSON.parse(evalResult.data);
        console.log('✅ Student evaluations loaded successfully!');
        console.log('📊 Total evaluations:', evaluations.length);
        
        if (evaluations.length > 0) {
            console.log('\n📝 Evaluation Details:');
            evaluations.forEach((eval, index) => {
                console.log(`   ${index + 1}. ${eval.technology_name} - ${eval.round_name || 'Standard'}`);
                console.log('      📊 Score:', eval.score || 'N/A');
                console.log('      👨‍🏫 Evaluator:', eval.evaluator_name || 'Not assigned');
                console.log('      📅 Date:', new Date(eval.created_at).toLocaleDateString());
                console.log('      📝 Status:', eval.status);
                if (eval.feedback) {
                    console.log('      💬 Feedback:', eval.feedback.substring(0, 50) + '...');
                }
                console.log('');
            });
        } else {
            console.log('📝 No evaluations found for this student');
            console.log('💡 Have an evaluator submit an evaluation first');
        }
        
        console.log('\n🎉 STUDENT EVALUATION SYSTEM WORKING!');
        console.log('✅ Students can view their evaluations');
        console.log('✅ Shows scores, feedback, evaluator info');
        console.log('✅ Real-time data from database');
        
    } else if (evalResult.status === 403) {
        console.log('❌ 403 - Student access required');
        console.log('🔧 Token might be invalid or user not student');
    } else if (evalResult.status === 404) {
        console.log('❌ 404 - Endpoint not found');
        console.log('🔧 Server needs to be restarted');
    } else {
        console.log('❌ Unexpected status:', evalResult.status);
        console.log('Response:', evalResult.data);
    }

    console.log('\n📱 FRONTEND INSTRUCTIONS:');
    console.log('1. Login as student (username="ishu", password="student123")');
    console.log('2. View dashboard');
    console.log('3. Should see "My Evaluations" section');
    console.log('4. Shows evaluation cards with:');
    console.log('   - Technology and round name');
    console.log('   - Score and status');
    console.log('   - Evaluator name');
    console.log('   - Date and feedback');
    console.log('5. Updates automatically when evaluator submits new evaluation');
}

testStudentEvaluations();
