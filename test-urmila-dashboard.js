const { default: fetch } = require('node-fetch');

async function testUrmilaDashboard() {
    console.log('🔍 Testing Urmila dashboard API...');
    
    try {
        // Login as Urmila
        const loginResponse = await fetch('http://localhost:3001/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                username: 'urmila',
                password: 'eval123',
                role: 'evaluator'
            })
        });

        if (!loginResponse.ok) {
            throw new Error('Login failed for Urmila');
        }

        const loginData = await loginResponse.json();
        console.log('✅ Urmila login successful');
        
        // Test dashboard API
        const dashboardResponse = await fetch('http://localhost:3001/api/evaluator/dashboard-data', {
            headers: { 'Authorization': `Bearer ${loginData.token}` }
        });

        if (!dashboardResponse.ok) {
            throw new Error('Dashboard API failed');
        }

        const dashboardData = await dashboardResponse.json();
        
        console.log('\n📊 Urmila should see these technologies on dashboard:');
        dashboardData.technologies.forEach(tech => {
            console.log(`  - "${tech.technology_name}" in "${tech.batch_name}" (${tech.student_count} students)`);
        });

        console.log('\n📚 Urmila should see these batches:');
        dashboardData.batches.forEach(batch => {
            console.log(`  - "${batch.batch_name}" (${batch.student_count} students) - Active: ${batch.is_active}`);
        });

        // Check if Cloud Computing is in the results
        const hasCloudComputing = dashboardData.technologies.some(tech => 
            tech.technology_name.toLowerCase().includes('cloud')
        );
        
        if (hasCloudComputing) {
            console.log('\n✅ SUCCESS: Cloud Computing is found in Urmila dashboard data!');
        } else {
            console.log('\n❌ ISSUE: Cloud Computing is NOT found in Urmila dashboard data!');
            console.log('Available technologies:', dashboardData.technologies.map(t => t.technology_name));
        }

    } catch (error) {
        console.error('❌ Error:', error.message);
    }
}

testUrmilaDashboard();
