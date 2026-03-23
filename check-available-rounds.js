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

async function checkAvailableRounds() {
    console.log('🔍 Checking Available Evaluation Rounds...');
    
    try {
        // Check evaluator round assignments
        const [roundAssignments] = await pool.execute(`
            SELECT 
                era.id,
                er.round_name,
                er.evaluation_type_name,
                et.name as type_name
            FROM evaluator_round_assignments era
            JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            JOIN evaluation_types et ON er.evaluation_type_id = et.id
            WHERE era.evaluator_id = 7
            ORDER BY er.round_name
        `);
        
        console.log('📋 Available Rounds for Evaluator Urmila (ID: 7):');
        roundAssignments.forEach((assignment, index) => {
            console.log(`   ${index + 1}. Round ID: ${assignment.id} - ${assignment.round_name} (${assignment.type_name})`);
        });
        
        if (roundAssignments.length === 0) {
            console.log('❌ No round assignments found for this evaluator');
        } else {
            console.log('\n💡 Use these Round IDs in evaluation submission:');
            roundAssignments.forEach(assignment => {
                console.log(`   Round ID: ${assignment.id} - "${assignment.round_name}"`);
            });
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkAvailableRounds();
