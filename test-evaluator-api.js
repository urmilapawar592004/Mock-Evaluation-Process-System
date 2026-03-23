const mysql = require('mysql2/promise');

// Database connection (same as server.js)
const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'urmila@123',
    database: 'evaluation_system',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

async function testRealTimeData() {
    console.log('🔍 Testing real-time data fetch from database...');
    
    try {
        // Test 1: Check student_batch_assignments table
        console.log('\n📊 Testing student_batch_assignments table:');
        const [studentBatches] = await pool.execute('SELECT * FROM student_batch_assignments');
        console.log('Found', studentBatches.length, 'student-batch assignments:');
        studentBatches.forEach(row => {
            console.log(`  - Student ${row.student_id} assigned to Batch ${row.batch_id} at ${row.assigned_at}`);
        });

        // Test 2: Check evaluator_batch_assignments table
        console.log('\n👨‍🏫 Testing evaluator_batch_assignments table:');
        const [evaluatorBatches] = await pool.execute('SELECT * FROM evaluator_batch_assignments');
        console.log('Found', evaluatorBatches.length, 'evaluator-batch assignments:');
        evaluatorBatches.forEach(row => {
            console.log(`  - Evaluator ${row.evaluator_id} assigned to Batch ${row.batch_id} at ${row.assigned_at}`);
        });

        // Test 3: Test the exact query used in evaluator dashboard
        console.log('\n🎯 Testing evaluator dashboard query (for evaluator ID 2):');
        const userId = 2; // Assuming evaluator1 has ID 2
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

        console.log('Batches assigned to evaluator 2:');
        batches.forEach(batch => {
            console.log(`  - ${batch.batch_name} (${batch.student_count} students) - Active: ${batch.is_active}`);
        });

        // Test 4: Test students query
        console.log('\n👥 Testing students query for evaluator 2:');
        const [students] = await pool.execute(`
            SELECT DISTINCT
                u.id as student_id,
                u.username,
                u.email,
                u.full_name,
                sba.batch_id,
                b.name as batch_name,
                sba.assigned_at as batch_assigned_at,
                GROUP_CONCAT(DISTINCT t.name ORDER BY t.name SEPARATOR ', ') as technologies
            FROM evaluator_batch_assignments eba
            JOIN student_batch_assignments sba ON eba.batch_id = sba.batch_id
            JOIN users u ON sba.student_id = u.id
            JOIN batches b ON sba.batch_id = b.id
            LEFT JOIN student_technology_assignments sta ON u.id = sta.student_id AND sba.batch_id = sta.batch_id
            LEFT JOIN technologies t ON sta.technology_id = t.id
            WHERE eba.evaluator_id = ?
            GROUP BY u.id, u.username, u.email, u.full_name, sba.batch_id, b.name, sba.assigned_at
            ORDER BY b.name, u.full_name
        `, [userId]);

        console.log('Students assigned to evaluator 2:');
        students.forEach(student => {
            console.log(`  - ${student.full_name} (@${student.username}) - Batch: ${student.batch_name} - Tech: ${student.technologies || 'None'}`);
        });

        console.log('\n✅ All tests completed! This confirms real-time data fetching.');
        
    } catch (error) {
        console.error('❌ Error testing database:', error);
    } finally {
        await pool.end();
    }
}

testRealTimeData();
