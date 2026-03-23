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

async function testBatchAssignments() {
    console.log('🔍 Testing Batch Assignments from Admin to Evaluator...');
    
    try {
        // 1. Check all batch assignments from admin
        console.log('\n📋 All evaluator batch assignments in database:');
        const [allAssignments] = await pool.execute(`
            SELECT 
                eba.id,
                eba.evaluator_id,
                u.username as evaluator_username,
                u.full_name as evaluator_name,
                eba.batch_id,
                b.name as batch_name,
                b.description,
                b.start_date,
                b.end_date,
                b.is_active,
                eba.assigned_at,
                eba.assigned_by
            FROM evaluator_batch_assignments eba
            JOIN users u ON eba.evaluator_id = u.id
            JOIN batches b ON eba.batch_id = b.id
            ORDER BY u.full_name, b.name
        `);
        
        console.log(`Found ${allAssignments.length} batch assignments:`);
        allAssignments.forEach(assignment => {
            console.log(`\n👨‍🏫 Evaluator: ${assignment.evaluator_name} (@${assignment.evaluator_username})`);
            console.log(`📚 Batch: "${assignment.batch_name}"`);
            console.log(`📅 Duration: ${assignment.start_date} to ${assignment.end_date}`);
            console.log(`✅ Active: ${assignment.is_active}`);
            console.log(`📝 Description: ${assignment.description || 'No description'}`);
            console.log(`🕐 Assigned: ${assignment.assigned_at} by Admin ID: ${assignment.assigned_by}`);
        });

        // 2. Test specific evaluator dashboard query for batches
        console.log('\n🎯 Testing evaluator dashboard batch query for Urmila (ID: 7):');
        const userId = 7;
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

        console.log(`\n📊 Batches Urmila should see on dashboard:`);
        if (batches.length === 0) {
            console.log('❌ No batches assigned to Urmila');
        } else {
            batches.forEach(batch => {
                console.log(`\n📚 "${batch.batch_name}"`);
                console.log(`📅 ${batch.start_date} to ${batch.end_date}`);
                console.log(`👥 ${batch.student_count} students assigned`);
                console.log(`✅ Active: ${batch.is_active}`);
                console.log(`🕐 Assigned by admin on: ${batch.assigned_at}`);
                if (batch.description) {
                    console.log(`📝 ${batch.description}`);
                }
            });
        }

        // 3. Check students in those batches
        console.log('\n👥 Students in Urmila\'s assigned batches:');
        const [students] = await pool.execute(`
            SELECT DISTINCT
                u.id as student_id,
                u.username,
                u.email,
                u.full_name,
                sba.batch_id,
                b.name as batch_name,
                sba.assigned_at as batch_assigned_at
            FROM evaluator_batch_assignments eba
            JOIN student_batch_assignments sba ON eba.batch_id = sba.batch_id
            JOIN users u ON sba.student_id = u.id
            JOIN batches b ON sba.batch_id = b.id
            WHERE eba.evaluator_id = ?
            ORDER BY b.name, u.full_name
        `, [userId]);

        console.log(`\n👥 Students Urmila should see (${students.length} total):`);
        if (students.length === 0) {
            console.log('❌ No students found in Urmila\'s assigned batches');
        } else {
            students.forEach(student => {
                console.log(`👤 ${student.full_name} (@${student.username})`);
                console.log(`   📧 ${student.email}`);
                console.log(`   📚 Batch: ${student.batch_name}`);
                console.log(`   🕐 Assigned: ${student.batch_assigned_at}`);
                console.log('');
            });
        }

        // 4. Summary
        console.log('\n📈 SUMMARY:');
        console.log(`✅ Total batch assignments in system: ${allAssignments.length}`);
        console.log(`✅ Batches assigned to Urmila: ${batches.length}`);
        console.log(`✅ Students in Urmila's batches: ${students.length}`);
        
        if (batches.length > 0) {
            console.log('\n✅ SUCCESS: Admin batch assignments are properly configured!');
            console.log('✅ Evaluator dashboard should show these batches in real-time!');
        } else {
            console.log('\n❌ ISSUE: No batches assigned to Urmila');
            console.log('❌ Admin needs to assign batches to this evaluator');
        }

    } catch (error) {
        console.error('❌ Error testing batch assignments:', error);
    } finally {
        await pool.end();
    }
}

testBatchAssignments();
