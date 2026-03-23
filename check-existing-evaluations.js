const mysql = require('mysql2/promise');

async function checkExistingEvaluations() {
    console.log('🔍 CHECKING EXISTING EVALUATIONS IN DATABASE...');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'urmila@123',
            database: 'evaluation_system'
        });
        
        // Check all evaluations with student and evaluator details
        console.log('📊 Checking all evaluations with student and evaluator details...');
        const [evaluations] = await connection.execute(`
            SELECT 
                e.id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                s.full_name as student_name,
                s.email as student_email,
                s.username as student_username,
                eval.full_name as evaluator_name,
                eval.email as evaluator_email,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users s ON e.student_id = s.id
            LEFT JOIN users eval ON e.evaluator_id = eval.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            ORDER BY e.created_at DESC
            LIMIT 10
        `);
        
        console.log('✅ Existing evaluations:');
        evaluations.forEach((eval, index) => {
            console.log(`${index + 1}. Evaluation ID: ${eval.id}`);
            console.log(`   Student: ${eval.student_name} (${eval.student_email})`);
            console.log(`   Evaluator: ${eval.evaluator_name} (${eval.evaluator_email})`);
            console.log(`   Technology: ${eval.technology_name}`);
            console.log(`   Batch: ${eval.batch_name}`);
            console.log(`   Round: ${eval.round_name || 'Standard'}`);
            console.log(`   Score: ${eval.score}/100`);
            console.log(`   Feedback: ${eval.feedback ? eval.feedback.substring(0, 50) + '...' : 'No feedback'}`);
            console.log(`   Status: ${eval.status}`);
            console.log(`   Date: ${new Date(eval.created_at).toLocaleDateString()}`);
            console.log('');
        });
        
        // Check specific student evaluations
        console.log('🎓 Checking evaluations for student ishu (ID: 6)...');
        const [studentEvals] = await connection.execute(`
            SELECT 
                e.id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                eval.full_name as evaluator_name,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users eval ON e.evaluator_id = eval.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            WHERE e.student_id = 6
            ORDER BY e.created_at DESC
        `);
        
        console.log(`✅ Found ${studentEvals.length} evaluations for student ishu:`);
        studentEvals.forEach((eval, index) => {
            console.log(`${index + 1}. Score: ${eval.score}/100`);
            console.log(`   Evaluator: ${eval.evaluator_name}`);
            console.log(`   Technology: ${eval.technology_name}`);
            console.log(`   Feedback: ${eval.feedback ? eval.feedback.substring(0, 30) + '...' : 'No feedback'}`);
            console.log(`   Date: ${new Date(eval.created_at).toLocaleDateString()}`);
            console.log('');
        });
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkExistingEvaluations();
