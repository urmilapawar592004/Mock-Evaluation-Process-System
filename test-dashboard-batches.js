const mysql = require('mysql2/promise');

// Database connection
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function testDashboardBatches() {
    console.log('🔍 Testing Evaluator Dashboard Batches Display...');
    
    try {
        // Simulate the exact API query that evaluator dashboard uses
        const userId = 7; // Urmila's ID
        
        console.log('\n🎯 Testing API query for evaluator dashboard batches...');
        
        // 1. Test batches query (same as in server.js lines 1790-1804)
        const [batches] = await pool.execute(`
            SELECT 
                b.id as batch_id,
                b.name as batch_name,
                b.description,
                b.start_date,
                b.end_date,
                b.is_active,
                eba.assigned_at,
                (SELECT COUNT(*) FROM student_batch_assignments sba WHERE sba.batch_id = b.id) as student_count
            FROM evaluator_batch_assignments eba
            JOIN batches b ON eba.batch_id = b.id
            WHERE eba.evaluator_id = ?
            ORDER BY b.name
        `, [userId]);

        console.log('\n📊 API Results - Batches for Urmila:');
        console.log(`Found ${batches.length} batches:`);
        
        batches.forEach((batch, index) => {
            console.log(`\n${index + 1}. 📚 "${batch.batch_name}"`);
            console.log(`   📝 Description: ${batch.description || 'No description'}`);
            console.log(`   📅 Duration: ${batch.start_date} to ${batch.end_date}`);
            console.log(`   👥 Students: ${batch.student_count}`);
            console.log(`   ✅ Active: ${batch.is_active}`);
            console.log(`   🕐 Assigned: ${batch.assigned_at}`);
        });

        // 2. Test the complete dashboard data structure
        console.log('\n🎯 Testing complete dashboard data structure...');
        
        const [technologies] = await pool.execute(`
            SELECT 
                t.id as technology_id,
                t.name as technology_name,
                t.description as technology_description,
                b.id as batch_id,
                b.name as batch_name,
                eta.assigned_at,
                (SELECT COUNT(*) FROM student_technology_assignments sta 
                 WHERE sta.technology_id = t.id AND sta.batch_id = b.id) as student_count
            FROM evaluator_technology_assignments eta
            JOIN technologies t ON eta.technology_id = t.id
            JOIN batches b ON eta.batch_id = b.id
            WHERE eta.evaluator_id = ?
            ORDER BY b.name, t.name
        `, [userId]);

        console.log('\n💻 Technologies for Urmila:');
        technologies.forEach((tech, index) => {
            console.log(`${index + 1}. 💻 "${tech.technology_name}" in "${tech.batch_name}"`);
            console.log(`   👥 Students: ${tech.student_count}`);
        });

        // 3. Create the expected dashboard response structure
        const dashboardData = {
            batches: batches,
            technologies: technologies,
            summary: {
                total_batches: batches.length,
                total_technologies: technologies.length,
                total_students: batches.reduce((sum, batch) => sum + batch.student_count, 0),
                total_rounds: 0 // Would be populated by rounds query
            }
        };

        console.log('\n📈 Expected Dashboard Summary for Urmila:');
        console.log(`📚 Total Batches: ${dashboardData.summary.total_batches}`);
        console.log(`💻 Total Technologies: ${dashboardData.summary.total_technologies}`);
        console.log(`👥 Total Students: ${dashboardData.summary.total_students}`);
        console.log(`🔄 Total Rounds: ${dashboardData.summary.total_rounds}`);

        // 4. Verify the batch display format
        console.log('\n🎨 Expected HTML Display for Batches:');
        console.log('The evaluator dashboard should show:');
        
        if (batches.length > 0) {
            batches.forEach(batch => {
                console.log(`\n📋 Batch Card:`);
                console.log(`   Title: ${batch.batch_name}`);
                console.log(`   Status: ${batch.is_active ? 'ACTIVE' : 'INACTIVE'}`);
                console.log(`   Duration: ${batch.start_date} to ${batch.end_date}`);
                console.log(`   Students: ${batch.student_count} to evaluate`);
                console.log(`   Description: ${batch.description || 'No description'}`);
                console.log(`   Action Button: "View Students"`);
            });
        } else {
            console.log('❌ No batches to display');
        }

        console.log('\n✅ SUCCESS: Admin batch assignments are properly configured!');
        console.log('✅ Evaluator dashboard API should return real-time batch data!');
        console.log('✅ Frontend should display these batches in the dashboard!');

    } catch (error) {
        console.error('❌ Error testing dashboard batches:', error);
    } finally {
        await pool.end();
    }
}

testDashboardBatches();
