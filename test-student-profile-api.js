const http = require('http');

async function testStudentProfileAPI() {
    console.log('🧪 TESTING STUDENT PROFILE API...');
    
    const API_BASE = 'http://localhost:3001/api';
    let token = '';
    
    try {
        // Step 1: Login as evaluator
        console.log('🔐 Step 1: Logging in as evaluator...');
        
        const loginData = JSON.stringify({
            username: 'urmila',
            password: 'eval123'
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
            console.log('✅ Login successful');
        } else {
            throw new Error('Login failed');
        }
        
        // Step 2: Test student profile API for student ishu (ID: 6)
        console.log('');
        console.log('👤 Step 2: Testing student profile API for student ishu (ID: 6)...');
        
        const profileResponse = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/evaluator/student-profile/6',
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
        
        console.log('📡 Profile API response status:', profileResponse.status);
        
        if (profileResponse.status === 200) {
            const profileData = profileResponse.data;
            console.log('✅ Student profile loaded successfully!');
            console.log('');
            console.log('📋 Student Information:');
            console.log('   Name:', profileData.student.full_name);
            console.log('   Username:', profileData.student.username);
            console.log('   Email:', profileData.student.email);
            console.log('   Joined:', new Date(profileData.student.created_at).toLocaleDateString());
            
            console.log('');
            console.log('📚 Batch Assignments:');
            if (profileData.batch_assignments.length > 0) {
                profileData.batch_assignments.forEach((batch, index) => {
                    console.log(`   ${index + 1}. ${batch.batch_name} - ${batch.technology_name || 'No technology'}`);
                });
            } else {
                console.log('   No batch assignments found');
            }
            
            console.log('');
            console.log('📊 Evaluation Statistics:');
            console.log('   Total Evaluations:', profileData.statistics.total_evaluations);
            console.log('   Average Score:', profileData.statistics.average_score);
            console.log('   Highest Score:', profileData.statistics.highest_score);
            console.log('   Lowest Score:', profileData.statistics.lowest_score);
            console.log('   Technologies Evaluated:', profileData.statistics.technologies_evaluated);
            
            console.log('');
            console.log('📝 Evaluations Given:');
            if (profileData.evaluations.length > 0) {
                profileData.evaluations.forEach((evaluation, index) => {
                    console.log(`   ${index + 1}. ${evaluation.technology_name} - ${evaluation.score}/100`);
                    console.log('      Batch:', evaluation.batch_name);
                    console.log('      Round:', evaluation.round_name || 'Standard');
                    console.log('      Date:', new Date(evaluation.created_at).toLocaleDateString());
                    console.log('      Status:', evaluation.status);
                    console.log('      Feedback:', evaluation.feedback ? evaluation.feedback.substring(0, 50) + '...' : 'No feedback');
                    console.log('');
                });
            } else {
                console.log('   No evaluations found');
            }
            
            console.log('');
            console.log('🎯 FRONTEND BEHAVIOR:');
            console.log('1. Evaluator clicks "📋 Profile" button on student');
            console.log('2. JavaScript calls viewStudentProfile(studentId)');
            console.log('3. API request sent to /api/evaluator/student-profile/:studentId');
            console.log('4. Server returns complete student data with evaluations');
            console.log('5. displayStudentProfileModal() creates professional modal');
            console.log('6. Modal shows:');
            console.log('   - Student information (name, email, username, join date)');
            console.log('   - Batch assignments with technologies');
            console.log('   - Evaluation statistics (total, average, highest, lowest)');
            console.log('   - All evaluations given by evaluator with scores and feedback');
            console.log('');
            console.log('✅ STUDENT PROFILE FUNCTIONALITY WORKING!');
            
        } else {
            console.log('❌ Profile API failed:', profileResponse.status);
            console.log('   Error:', profileResponse.data);
        }
        
    } catch (error) {
        console.error('❌ Test failed:', error.message);
    }
}

testStudentProfileAPI();
