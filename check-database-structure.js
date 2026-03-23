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

async function checkDatabaseStructure() {
    console.log('🔍 Checking Database Structure...');
    
    try {
        // Check evaluations table structure
        console.log('\n📊 Evaluations Table Structure:');
        const [structure] = await pool.execute('DESCRIBE evaluations');
        
        structure.forEach(column => {
            console.log(`   - ${column.Field}: ${column.Type} ${column.Null === 'NO' ? '(NOT NULL)' : '(NULL)'} ${column.Default ? `DEFAULT ${column.Default}` : ''}`);
        });
        
        // Check if there are any existing evaluations
        console.log('\n📋 Existing Evaluations:');
        const [existing] = await pool.execute('SELECT COUNT(*) as count FROM evaluations');
        console.log(`   Total evaluations: ${existing[0].count}`);
        
        if (existing[0].count > 0) {
            const [samples] = await pool.execute('SELECT * FROM evaluations LIMIT 3');
            console.log('\n📝 Sample evaluations:');
            samples.forEach(eval => {
                console.log(`   - ID: ${eval.id}, Student: ${eval.student_id}, Evaluator: ${eval.evaluator_id}, Score: ${eval.score}`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkDatabaseStructure();
