const mysql = require('mysql2/promise');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function debugStudentEvaluationDisplay() {
    console.log('🔍 DEBUGGING Student Evaluation Display...');
    
    try {
        // Step 1: Check if evaluation exists in database
        const [evalCheck] = await pool.execute(`
            SELECT * FROM evaluations 
            WHERE student_id = 6 AND evaluator_id = 7
            ORDER BY created_at DESC
        `);
        
        console.log('📊 Database Check - ishu evaluations:');
        evalCheck.forEach((eval, index) => {
            console.log(`   ${index + 1}. ID: ${eval.id}, Score: ${eval.score}, Tech: ${eval.technology_id}, Round: ${eval.evaluation_round_id}, Status: ${eval.status}`);
        });
        
        // Step 2: Test student API endpoint directly
        const http = require('http');
        
        // Get student token
        const loginData = JSON.stringify({
            username: 'ishu',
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
            console.log('❌ Could not get student token');
            return;
        }

        console.log('✅ Student token obtained');

        // Step 3: Test student evaluations API
        const apiResult = await new Promise((resolve) => {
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

        console.log('📡 Student API Response:');
        console.log('   Status:', apiResult.status);
        console.log('   Data:', apiResult.data);
        
        if (apiResult.status === 200) {
            const evaluations = JSON.parse(apiResult.data);
            console.log(`✅ API returned ${evaluations.length} evaluations`);
            
            if (evaluations.length === 0) {
                console.log('❌ ISSUE: API returns 0 evaluations but database has records');
                console.log('🔧 Possible causes:');
                console.log('   1. Student ID mismatch in API query');
                console.log('   2. JWT token user ID different from database student ID');
                console.log('   3. API query condition too restrictive');
            } else {
                console.log('✅ API and database match');
            }
        } else {
            console.log('❌ API Error:', apiResult.status);
        }
        
        // Step 4: Check JWT token user ID
        const jwt = require('jsonwebtoken');
        try {
            const decoded = jwt.verify(token, 'your-secret-key');
            console.log('🔑 JWT Token Info:');
            console.log('   User ID:', decoded.userId);
            console.log('   Role:', decoded.role);
            console.log('   Username:', decoded.username);
        } catch (error) {
            console.log('❌ JWT decode error:', error.message);
        }
        
    } catch (error) {
        console.error('❌ Debug error:', error);
    } finally {
        await pool.end();
    }
}

debugStudentEvaluationDisplay();
