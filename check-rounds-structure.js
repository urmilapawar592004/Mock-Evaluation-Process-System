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

async function checkRoundsStructure() {
    console.log('🔍 Checking Evaluation Rounds Table Structure...');
    
    try {
        // Check evaluation_rounds table structure
        const [roundsStructure] = await pool.execute('DESCRIBE evaluation_rounds');
        
        console.log('📊 evaluation_rounds Table Structure:');
        roundsStructure.forEach(column => {
            console.log(`   - ${column.Field}: ${column.Type} ${column.Null === 'NO' ? '(NOT NULL)' : '(NULL)'} ${column.Default ? `DEFAULT ${column.Default}` : ''}`);
        });
        
        // Check evaluator_round_assignments table structure
        const [assignmentsStructure] = await pool.execute('DESCRIBE evaluator_round_assignments');
        
        console.log('\n📋 evaluator_round_assignments Table Structure:');
        assignmentsStructure.forEach(column => {
            console.log(`   - ${column.Field}: ${column.Type} ${column.Null === 'NO' ? '(NOT NULL)' : '(NULL)'} ${column.Default ? `DEFAULT ${column.Default}` : ''}`);
        });
        
        // Check what rounds are actually assigned
        const [assignments] = await pool.execute(`
            SELECT era.*, er.round_name 
            FROM evaluator_round_assignments era
            JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            WHERE era.evaluator_id = 7
        `);
        
        console.log('\n📝 Assigned Rounds for Evaluator Urmila:');
        assignments.forEach((assignment, index) => {
            console.log(`   ${index + 1}. Assignment ID: ${assignment.id}, Round ID: ${assignment.evaluation_round_id} - ${assignment.round_name}`);
        });
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkRoundsStructure();
