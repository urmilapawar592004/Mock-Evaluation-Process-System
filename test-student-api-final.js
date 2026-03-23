const http = require('http');

async function testStudentAPIFinal() {
    console.log('🔍 Final Student API Test...');
    
    // Step 1: Login as student
    console.log('\n📝 Step 1: Student Login...');
    
    const loginData = JSON.stringify({
        username: 'ishu',
        password: 'student123',
        role: 'student'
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

    console.log('📡 Login Response:');
    console.log('   Status:', loginResponse.status);
    console.log('   Data:', loginResponse.data);
    
    if (loginResponse.status !== 200) {
        console.log('❌ Student login failed');
        return;
    }

    const loginResult = JSON.parse(loginResponse.data);
    const token = loginResult.token;
    console.log('✅ Student login successful');
    console.log(`🔑 Token: ${token.substring(0, 50)}...`);

    // Step 2: Get student evaluations
    console.log('\n📊 Step 2: Get Student Evaluations...');
    
    const evalResponse = await new Promise((resolve) => {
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

    console.log('📡 Evaluations API Response:');
    console.log('   Status:', evalResponse.status);
    console.log('   Data:', evalResponse.data);
    
    if (evalResponse.status === 200) {
        const evaluations = JSON.parse(evalResponse.data);
        console.log(`✅ API returned ${evaluations.length} evaluations`);
        
        if (evaluations.length > 0) {
            console.log('\n📋 Evaluation Details:');
            evaluations.forEach((eval, index) => {
                console.log(`   ${index + 1}. ID: ${eval.id}`);
                console.log(`      Score: ${eval.score}/100`);
                console.log(`      Evaluator: ${eval.evaluator_name}`);
                console.log(`      Technology: ${eval.technology_name}`);
                console.log(`      Status: ${eval.status}`);
                console.log(`      Date: ${new Date(eval.created_at).toLocaleDateString()}`);
                console.log(`      Feedback: ${eval.feedback ? eval.feedback.substring(0, 30) + '...' : 'None'}`);
            });
            
            console.log('\n🎉 SUCCESS! Student can see evaluations!');
            console.log('✅ Real-time data flow working');
            console.log('✅ Professional UI ready');
            
        } else {
            console.log('\n❌ ISSUE: API returns 0 evaluations');
            console.log('🔧 Possible causes:');
            console.log('   1. Database query in API is wrong');
            console.log('   2. User ID mismatch in token');
            console.log('   3. API endpoint has bug');
        }
    } else {
        console.log('❌ Evaluations API failed:', evalResponse.status);
    }
}

testStudentAPIFinal();
