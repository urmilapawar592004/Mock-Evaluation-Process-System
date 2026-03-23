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

async function clearIshuEvaluations() {
    console.log('🧹 Clearing ishu Evaluations...');
    
    try {
        // Clear all existing evaluations for student ishu (ID: 6)
        const [result] = await pool.execute(`
            DELETE FROM evaluations 
            WHERE student_id = 6
        `);
        
        console.log(`✅ Cleared ${result.affectedRows} evaluations for ishu`);
        
        // Verify no evaluations exist for ishu
        const [verification] = await pool.execute(`
            SELECT COUNT(*) as count 
            FROM evaluations 
            WHERE student_id = 6
        `);
        
        console.log(`📊 ishu's current evaluations: ${verification[0].count}`);
        
        if (verification[0].count === 0) {
            console.log('🎉 READY! ishu has no evaluations');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

clearIshuEvaluations();
