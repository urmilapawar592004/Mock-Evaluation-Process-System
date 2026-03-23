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

async function checkAllEvaluations() {
    console.log('🔍 Checking All Evaluations...');
    
    try {
        const [evaluations] = await pool.execute(`
            SELECT e.*, u.full_name as evaluator_name, t.name as technology_name, 
                   b.name as batch_name, er.round_name
            FROM evaluations e
            LEFT JOIN users u ON e.evaluator_id = u.id
            LEFT JOIN technologies t ON e.technology_id = t.id
            LEFT JOIN batches b ON e.batch_id = b.id
            LEFT JOIN evaluation_rounds er ON e.evaluation_round_id = er.id
            ORDER BY e.created_at DESC
            LIMIT 10
        `);
        
        console.log('📊 All Evaluations in Database:');
        evaluations.forEach((eval, index) => {
            console.log(`   ${index + 1}. ID: ${eval.id}, Student: ${eval.student_id}, Evaluator: ${eval.evaluator_name}, Score: ${eval.score}, Tech: ${eval.technology_name || 'N/A'}, Round: ${eval.round_name || 'N/A'}`);
        });
        
        // Check for ishu (ID: 6) evaluations
        const ishuEvaluations = evaluations.filter(e => e.student_id === 6);
        console.log(`\n👨‍🎓 ishu's Evaluations: ${ishuEvaluations.length}`);
        ishuEvaluations.forEach((eval, index) => {
            console.log(`   ${index + 1}. ID: ${eval.id}, Score: ${eval.score}, Tech: ${eval.technology_name || 'N/A'}, Round: ${eval.round_name || 'N/A'}, Status: ${eval.status}`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkAllEvaluations();
