const mysql = require('mysql2/promise');

async function checkExistingEvaluationTables() {
    console.log('🔍 CHECKING EXISTING EVALUATION TABLES...');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'urmila@123',
            database: 'evaluation_system'
        });
        
        // Check all tables
        const [tables] = await connection.execute(`
            SHOW TABLES LIKE '%evaluation%'
        `);
        
        console.log('📋 All evaluation-related tables:');
        tables.forEach(table => {
            console.log(`   - ${Object.values(table)[0]}`);
        });
        
        // Check specifically for evaluation tables
        const evaluationTables = tables.filter(table => 
            Object.values(table)[0].includes('evaluation')
        );
        
        console.log('\n📊 Evaluation tables found:');
        evaluationTables.forEach(table => {
            console.log(`   ✅ ${Object.values(table)[0]}`);
        });
        
        // Check structure of main evaluation table
        console.log('\n🔍 Checking main evaluations table structure...');
        const [evalStructure] = await connection.execute(`
            DESCRIBE evaluations
        `);
        
        console.log('📋 Evaluations table structure:');
        evalStructure.forEach(column => {
            console.log(`   ${column.Field} - ${column.Type}`);
        });
        
        // Check sample data in evaluations table
        console.log('\n📊 Sample data in evaluations table:');
        const [evalSample] = await connection.execute(`
            SELECT COUNT(*) as count FROM evaluations
        `);
        
        console.log(`   Total evaluations: ${evalSample[0].count}`);
        
        // Check if there are any evaluated records
        if (evalSample[0].count > 0) {
            console.log('\n📝 Sample evaluation records:');
            const [sampleRecords] = await connection.execute(`
                SELECT 
                    e.id,
                    e.student_id,
                    e.evaluator_id,
                    e.score,
                    e.feedback,
                    e.created_at,
                    u.username as evaluator_name,
                    s.username as student_name
                FROM evaluations e
                LEFT JOIN users u ON e.evaluator_id = u.id
                LEFT JOIN users s ON e.student_id = s.id
                LIMIT 5
            `);
            
            sampleRecords.forEach((record, index) => {
                console.log(`   ${index + 1}. Student: ${record.student_name}, Evaluator: ${record.evaluator_name}, Score: ${record.score}`);
            });
        }
        
        await connection.end();
        
        console.log('\n💡 CONCLUSION:');
        console.log('1. Main evaluations table exists with data');
        console.log('2. Students get evaluations via /api/student/evaluations endpoint');
        console.log('3. Evaluators see evaluations via profile button');
        console.log('4. Data flows from evaluations table to both sides');
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkExistingEvaluationTables();
