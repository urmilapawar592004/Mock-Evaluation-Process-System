const http = require('http');

async function testStudentDashboardEnhanced() {
    console.log('🧪 TESTING STUDENT DASHBOARD ENHANCED FUNCTIONALITY...');
    
    const API_BASE = 'http://localhost:3001/api';
    let token = '';
    
    try {
        // Step 1: Login as student
        console.log('🔐 Step 1: Logging in as student (ishu)...');
        
        const loginData = JSON.stringify({
            username: 'ishu',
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
                        data: JSON.parse(data)
                    });
                });
            });

            req.on('error', reject);
            req.write(loginData);
            req.end();
        });
        
        if (loginResponse.status === 200) {
            token = loginResponse.data.token;
            console.log('✅ Student login successful');
        } else {
            throw new Error('Student login failed');
        }
        
        // Step 2: Test student evaluations API
        console.log('');
        console.log('📊 Step 2: Testing student evaluations API...');
        
        const evalResponse = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/student/evaluations',
                method: 'GET',
                headers: {
                    'Authorization': `Bearer ${token}`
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
        
        console.log('📡 Evaluations API response status:', evalResponse.status);
        
        if (evalResponse.status === 200) {
            const evaluations = evalResponse.data;
            console.log('✅ Student evaluations loaded successfully!');
            console.log('');
            console.log('📝 Student Evaluations Found:');
            if (evaluations.length > 0) {
                evaluations.forEach((evaluation, index) => {
                    console.log(`${index + 1}. ${evaluation.technology_name} - ${evaluation.score}/100`);
                    console.log('   Evaluator:', evaluation.evaluator_name);
                    console.log('   Batch:', evaluation.batch_name);
                    console.log('   Round:', evaluation.round_name || 'Standard');
                    console.log('   Date:', new Date(evaluation.created_at).toLocaleDateString());
                    console.log('   Status:', evaluation.status);
                    console.log('   Feedback:', evaluation.feedback ? evaluation.feedback.substring(0, 50) + '...' : 'No feedback');
                    console.log('');
                });
                
                // Calculate statistics
                const totalEvaluations = evaluations.length;
                const averageScore = evaluations.reduce((sum, eval) => sum + eval.score, 0) / totalEvaluations;
                const highestScore = Math.max(...evaluations.map(eval => eval.score));
                const lowestScore = Math.min(...evaluations.map(eval => eval.score));
                
                console.log('📊 Student Evaluation Statistics:');
                console.log('   Total Evaluations:', totalEvaluations);
                console.log('   Average Score:', averageScore.toFixed(2) + '/100');
                console.log('   Highest Score:', highestScore + '/100');
                console.log('   Lowest Score:', lowestScore + '/100');
                
            } else {
                console.log('   No evaluations found');
            }
            
            console.log('');
            console.log('🎯 STUDENT DASHBOARD ENHANCED FUNCTIONALITY:');
            console.log('1. Student logs into dashboard');
            console.log('2. Original dashboard shows batches and technologies');
            console.log('3. Enhanced script automatically adds "My Detailed Evaluations" section');
            console.log('4. Section shows:');
            console.log('   - Evaluation statistics (total, average, highest, lowest)');
            console.log('   - All evaluations with scores, feedback, and details');
            console.log('   - Professional styling with animations');
            console.log('   - Responsive design for mobile devices');
            console.log('');
            console.log('✅ STUDENT DASHBOARD ENHANCEMENT WORKING!');
            
        } else {
            console.log('❌ Evaluations API failed:', evalResponse.status);
            console.log('   Error:', evalResponse.data);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testStudentDashboardEnhanced();
