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

async function checkExactAssignments() {
    console.log('🔍 Checking Exact Evaluator Assignments...');
    
    try {
        // Check technology assignments
        const [techAssignments] = await pool.execute(`
            SELECT eta.*, t.name as technology_name, b.name as batch_name
            FROM evaluator_technology_assignments eta
            JOIN technologies t ON eta.technology_id = t.id
            JOIN batches b ON eta.batch_id = b.id
            WHERE eta.evaluator_id = 7
        `);
        
        console.log('📱 Technology Assignments:');
        techAssignments.forEach((assignment, index) => {
            console.log(`   ${index + 1}. Tech ID: ${assignment.technology_id} - ${assignment.technology_name} (Batch: ${assignment.batch_name}, Batch ID: ${assignment.batch_id})`);
        });
        
        // Check round assignments
        const [roundAssignments] = await pool.execute(`
            SELECT era.*, er.round_name, b.name as batch_name
            FROM evaluator_round_assignments era
            JOIN evaluation_rounds er ON era.evaluation_round_id = er.id
            LEFT JOIN batches b ON era.batch_id = b.id
            WHERE era.evaluator_id = 7
        `);
        
        console.log('\n🔄 Round Assignments:');
        roundAssignments.forEach((assignment, index) => {
            console.log(`   ${index + 1}. Round ID: ${assignment.evaluation_round_id} - ${assignment.round_name} (Batch: ${assignment.batch_name || 'Any'}, Batch ID: ${assignment.batch_id || 'Any'})`);
        });
        
        // Check which combinations are valid
        console.log('\n✅ Valid Evaluation Combinations:');
        techAssignments.forEach(tech => {
            roundAssignments.forEach(round => {
                const isValid = !round.batch_id || round.batch_id === tech.batch_id;
                console.log(`   Tech ${tech.technology_name} + Round ${round.round_name}: ${isValid ? '✅ VALID' : '❌ INVALID'} ${isValid ? '(same batch)' : '(different batch)'}`);
            });
        });
        
        // Get a valid combination
        const validTech = techAssignments[0]; // Cloud Computing
        const validRound = roundAssignments.find(r => !r.batch_id || r.batch_id === validTech.batch_id);
        
        if (validRound) {
            console.log('\n🎯 Use this valid combination:');
            console.log(`   Technology ID: ${validTech.technology_id} (${validTech.technology_name})`);
            console.log(`   Round ID: ${validRound.evaluation_round_id} (${validRound.round_name})`);
            console.log(`   Batch ID: ${validTech.batch_id} (${validTech.batch_name})`);
        } else {
            console.log('\n❌ No valid technology+round combination found');
            console.log('🔧 Need to assign evaluator to same batch for both technology and round');
        }
        
    } catch (error) {
        console.error('❌ Error:', error);
    } finally {
        await pool.end();
    }
}

checkExactAssignments();
