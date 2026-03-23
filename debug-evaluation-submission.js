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

async function debugEvaluationSubmission() {
    console.log('🔍 Debugging Evaluation Submission Issue...');
    
    try {
        const evaluatorId = 7; // Urmila's ID
        
        console.log('\n📊 Step 1: Check Evaluator Assignments');
        
        // Check technology assignments
        const [techAssignments] = await pool.execute(
            'SELECT eta.*, t.name as tech_name, b.name as batch_name FROM evaluator_technology_assignments eta JOIN technologies t ON eta.technology_id = t.id JOIN batches b ON eta.batch_id = b.id WHERE eta.evaluator_id = ?',
            [evaluatorId]
        );
        
        console.log('📱 Technology Assignments:');
        techAssignments.forEach(assignment => {
            console.log(`   - ${assignment.tech_name} in ${assignment.batch_name} (ID: ${assignment.technology_id})`);
        });
        
        // Check round assignments
        const [roundAssignments] = await pool.execute(
            'SELECT era.*, er.round_name, et.name as type_name FROM evaluator_round_assignments era JOIN evaluation_rounds er ON era.evaluation_round_id = er.id JOIN evaluation_types et ON er.evaluation_type_id = et.id WHERE era.evaluator_id = ?',
            [evaluatorId]
        );
        
        console.log('🔄 Round Assignments:');
        roundAssignments.forEach(assignment => {
            console.log(`   - ${assignment.round_name} (${assignment.type_name}) (ID: ${assignment.evaluation_round_id})`);
        });
        
        console.log('\n🎯 Step 2: Check What Should Be Available');
        if (techAssignments.length === 0) {
            console.log('❌ No technology assignments found - this is the problem!');
            console.log('🔧 Solution: Admin needs to assign technologies to this evaluator');
        }
        
        if (roundAssignments.length === 0) {
            console.log('❌ No round assignments found - this is the problem!');
            console.log('🔧 Solution: Admin needs to assign evaluation rounds to this evaluator');
        }
        
        console.log('\n📝 Step 3: Check Students Available');
        const [students] = await pool.execute(`
            SELECT DISTINCT
                u.id as student_id,
                u.username,
                u.email,
                u.full_name,
                sba.batch_id,
                b.name as batch_name
            FROM evaluator_batch_assignments eba
            JOIN student_batch_assignments sba ON eba.batch_id = sba.batch_id
            JOIN users u ON sba.student_id = u.id
            JOIN batches b ON sba.batch_id = b.id
            WHERE eba.evaluator_id = ?
            ORDER BY b.name, u.full_name
        `, [evaluatorId]);
        
        console.log('👥 Students Available for Evaluation:');
        students.forEach(student => {
            console.log(`   - ${student.full_name} (@${student.username}) - Batch: ${student.batch_name}`);
        });
        
        console.log('\n🔧 SOLUTION RECOMMENDATIONS:');
        console.log('1. If no technology assignments:');
        console.log('   - Admin must assign technologies to evaluator');
        console.log('   - Go to Admin → Assignments → Create Assignment');
        console.log('   - Select evaluator, technology, and batch');
        
        console.log('2. If no round assignments:');
        console.log('   - Admin must assign evaluation rounds to evaluator');
        console.log('   - Go to Evaluation Rounds → Assign Evaluators');
        console.log('   - Select evaluator, round, and batch');
        
        console.log('3. If both exist but evaluation still fails:');
        console.log('   - Check browser console for exact error');
        console.log('   - Verify API_BASE is correct');
        console.log('   - Clear browser cache and retry');
        
        console.log('\n🎯 CURRENT STATUS:');
        console.log(`✅ Technology Assignments: ${techAssignments.length}`);
        console.log(`✅ Round Assignments: ${roundAssignments.length}`);
        console.log(`✅ Available Students: ${students.length}`);
        
        if (techAssignments.length > 0 && roundAssignments.length > 0 && students.length > 0) {
            console.log('\n🎉 ALL ASSIGNMENTS EXIST - Evaluation should work!');
            console.log('🔧 Issue might be in frontend or API call');
        } else {
            console.log('\n❌ MISSING ASSIGNMENTS - Contact admin to complete assignments');
        }
        
    } catch (error) {
        console.error('❌ Debug error:', error);
    } finally {
        await pool.end();
    }
}

debugEvaluationSubmission();
