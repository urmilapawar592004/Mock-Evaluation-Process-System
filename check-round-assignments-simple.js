const mysql = require('mysql2/promise');

async function checkRoundAssignments() {
    console.log('🔍 CHECKING ROUND ASSIGNMENTS IN DATABASE...');
    
    try {
        const connection = await mysql.createConnection({
            host: 'localhost',
            user: 'root',
            password: 'urmila@123',
            database: 'evaluation_system'
        });
        
        // Check evaluator round assignments
        console.log('📋 Checking evaluator round assignments...');
        const [roundAssignments] = await connection.execute(`
            SELECT era.*, er.round_name 
            FROM evaluator_round_assignments era
            LEFT JOIN evaluation_rounds er ON era.round_id = er.id
            WHERE era.evaluator_id = 7
        `);
        
        console.log('✅ Round assignments for evaluator Urmila (ID: 7):');
        roundAssignments.forEach(assignment => {
            console.log(`   - Round ID: ${assignment.round_id}, Name: ${assignment.round_name || 'NULL'}`);
        });
        
        // Check available rounds
        console.log('');
        console.log('🔄 Checking available evaluation rounds...');
        const [availableRounds] = await connection.execute(`
            SELECT id, round_name, status FROM evaluation_rounds
        `);
        
        console.log('✅ Available evaluation rounds:');
        availableRounds.forEach(round => {
            console.log(`   - Round ID: ${round.id}, Name: ${round.round_name}, Status: ${round.status}`);
        });
        
        // Check if evaluator has any round assignments
        if (roundAssignments.length === 0) {
            console.log('');
            console.log('⚠️ No round assignments found for evaluator Urmila');
            console.log('🔧 Creating round assignment...');
            
            // Assign to first available round
            if (availableRounds.length > 0) {
                await connection.execute(`
                    INSERT INTO evaluator_round_assignments (evaluator_id, round_id, assigned_by, assigned_at)
                    VALUES (?, 1, 1, NOW())
                `, [7]);
                
                console.log('✅ Assigned evaluator to Round ID: 1');
            }
        }
        
        await connection.end();
        
    } catch (error) {
        console.error('❌ Database error:', error.message);
    }
}

checkRoundAssignments();
