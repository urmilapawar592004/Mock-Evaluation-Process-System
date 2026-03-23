const http = require('http');

async function checkEvaluatorAssignments() {
    console.log('🔍 CHECKING EVALUATOR ASSIGNMENTS...');
    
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
            console.log('   User ID:', loginResponse.data.user.id);
            console.log('   Role:', loginResponse.data.user.role);
        } else {
            throw new Error('Login failed');
        }
        
        // Step 2: Check technology assignments
        console.log('');
        console.log('📋 Step 2: Checking technology assignments...');
        
        const techResponse = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/evaluator/technology-assignments',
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
        
        console.log('📡 Tech assignments response:', techResponse.status);
        if (techResponse.status === 200) {
            console.log('✅ Technology assignments:');
            techResponse.data.forEach(assignment => {
                console.log(`   - Technology ID: ${assignment.technology_id}, Name: ${assignment.technology_name}`);
            });
        } else {
            console.log('❌ Failed to get tech assignments:', techResponse.data);
        }
        
        // Step 3: Check round assignments
        console.log('');
        console.log('🔄 Step 3: Checking round assignments...');
        
        const roundResponse = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/evaluator/round-assignments',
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
        
        console.log('📡 Round assignments response:', roundResponse.status);
        if (roundResponse.status === 200) {
            console.log('✅ Round assignments:');
            roundResponse.data.forEach(assignment => {
                console.log(`   - Round ID: ${assignment.round_id}, Name: ${assignment.round_name}`);
            });
        } else {
            console.log('❌ Failed to get round assignments:', roundResponse.data);
        }
        
        // Step 4: Check existing evaluations
        console.log('');
        console.log('📊 Step 4: Checking existing evaluations...');
        
        const evalResponse = await new Promise((resolve, reject) => {
            const options = {
                hostname: 'localhost',
                port: 3001,
                path: '/api/evaluator/evaluations',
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
        
        console.log('📡 Existing evaluations response:', evalResponse.status);
        if (evalResponse.status === 200) {
            console.log('✅ Existing evaluations:');
            evalResponse.data.forEach(evaluation => {
                console.log(`   - ID: ${evaluation.id}, Student: ${evaluation.student_name}, Technology: ${evaluation.technology_name}, Score: ${evaluation.score}`);
            });
        } else {
            console.log('❌ Failed to get evaluations:', evalResponse.data);
        }
        
    } catch (error) {
        console.error('❌ Check failed:', error.message);
    }
}

checkEvaluatorAssignments();
