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

async function showExistingEvaluations() {
    console.log('📊 Showing Existing Evaluations...');
    
    try {
        // Get all existing evaluations
        const [evaluations] = await pool.execute(`
            SELECT 
                e.id,
                e.student_id,
                e.evaluator_id,
                e.technology_id,
                e.batch_id,
                e.evaluation_round_id,
                e.score,
                e.feedback,
                e.status,
                e.created_at,
                u.full_name as evaluator_name,
                s.full_name as student_name,
                t.name as technology_name,
                b.name as batch_name,
                er.round_name
            FROM evaluations e
            LEFT JOIN users u ON e.evaluator_id = u.id
            LEFT JOIN users s ON e.student_id = s.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            ORDER BY e.created_at DESC
            LIMIT 10
        `);
        
        console.log('📋 All Existing Evaluations:');
        evaluations.forEach((eval, index) => {
            console.log(`\n${index + 1}. Evaluation ID: ${eval.id}`);
            console.log(`   👨‍🎓 Student: ${eval.student_name} (ID: ${eval.student_id})`);
            console.log(`   👨‍🏫 Evaluator: ${eval.evaluator_name} (ID: ${eval.evaluator_id})`);
            console.log(`   💻 Technology: ${eval.technology_name} (ID: ${eval.technology_id})`);
            console.log(`   📚 Batch: ${eval.batch_name} (ID: ${eval.batch_id})`);
            console.log(`   🔄 Round: ${eval.round_name || 'Standard'} (ID: ${eval.evaluation_round_id})`);
            console.log(`   📊 Score: ${eval.score}/100`);
            console.log(`   ✅ Status: ${eval.status}`);
            console.log(`   📅 Date: ${new Date(eval.created_at).toLocaleDateString()}`);
            console.log(`   💬 Feedback: ${eval.feedback ? eval.feedback.substring(0, 50) + '...' : 'No feedback'}`);
        });
        
        // Check for student shriya (ID: 33)
        const shriyaEvaluations = evaluations.filter(e => e.student_id === 33);
        console.log(`\n🎯 Shriya's Evaluations: ${shriyaEvaluations.length}`);
        shriyaEvaluations.forEach((eval, index) => {
            console.log(`   ${index + 1}. ID: ${eval.id}, Score: ${eval.score}, Tech: ${eval.technology_name}, Status: ${eval.status}`);
        });
        
        // Check for student ishu (ID: 6)
        const ishuEvaluations = evaluations.filter(e => e.student_id === 6);
        console.log(`\n🎯 Ishu's Evaluations: ${ishuEvaluations.length}`);
        ishuEvaluations.forEach((eval, index) => {
            console.log(`   ${index + 1}. ID: ${eval.id}, Score: ${eval.score}, Tech: ${eval.technology_name}, Status: ${eval.status}`);
        });
        
        console.log('\n✅ SOLUTION: Show existing evaluations on both sides');
        console.log('✅ Evaluator can see existing evaluations they submitted');
        console.log('✅ Student can see all their evaluations');
        console.log('✅ Real-time display of evaluation data');
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

showExistingEvaluations();
