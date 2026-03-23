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

async function clearExistingEvaluations() {
    console.log('🧹 Clearing Existing Evaluations...');
    
    try {
        // Clear existing evaluations for student ishu (ID: 6)
        const [result] = await pool.execute(`
            DELETE FROM evaluations 
            WHERE student_id = 6 AND evaluator_id = 7
        `);
        
        console.log(`✅ Cleared ${result.affectedRows} existing evaluations`);
        
        // Verify no evaluations exist
        const [verification] = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM evaluations 
            WHERE student_id = 6
        `);
        
        console.log(`📊 Current evaluations for student ishu: ${verification[0].count}`);
        
        if (verification[0].count === 0) {
            console.log('🎉 READY FOR FRESH TEST!');
            console.log('✅ No existing evaluations for ishu');
            console.log('✅ Can submit new evaluation without conflicts');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

clearExistingEvaluations();
